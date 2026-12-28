/**
 * El dispositivo que abre la sala (la tableta que dirige sola o el móvil del máster): tiene la partida entera y es la única autoridad.
 * Los demás reciben su vista y mandan intenciones.
 */
import type { AnyView } from '../engine/table/views';
import { deviceId, openRoom, pairKey, seal, unseal, type Identity, type Room } from './crypto';
import { BeaconSchema, HelloSchema, LOST_MS, PING_MS, PROTOCOL, topics, UpSchema, type Down, type Role, type Up } from './protocol';
import type { Transport } from './transport';

export interface Device {
  id: string;
  role: Role;
  online: boolean;
}
/** Un móvil nuevo quiere sentarse en la silla de alguien: se decide en el dispositivo que dirige. */
export interface Claim {
  device: string;
  playerId: string;
}

interface Peer extends Device {
  key: CryptoKey;
  seen: number;
  n: number;
  last: string;
  done: Map<string, string | undefined>;
}

export interface HostHooks {
  view: (device: string, role: Role) => AnyView;
  /** Aplica la intención; lanza un error con el motivo si no se puede. */
  intent: (device: string, role: Role, intent: unknown) => void;
  onDevices: (devices: Device[], claims: Claim[]) => void;
  onStatus: (online: boolean) => void;
}

export class Host {
  private peers = new Map<string, Peer>();
  private claims: Claim[] = [];
  private banned = new Set<string>();
  private timer?: ReturnType<typeof setInterval>;
  private pending = false;
  private queue: Promise<unknown> = Promise.resolve();
  private closed = false;
  private session = Math.random().toString(36).slice(2);

  private constructor(
    private room: Room,
    private me: Identity,
    private net: Transport,
    private hooks: HostHooks,
  ) {}

  static async open(code: string, me: Identity, net: Transport, hooks: HostHooks): Promise<Host> {
    const h = new Host(await openRoom(code), me, net, hooks);
    h.start();
    return h;
  }

  private start(): void {
    const t = topics(this.room.channel);
    this.net.subscribe(t.hello, (d) => this.enqueue(() => this.hello(d)));
    this.net.onStatus((on) => {
      this.hooks.onStatus(on);
      if (on) void this.beacon();
    });
    this.timer = setInterval(() => this.tick(), PING_MS);
    void this.beacon();
  }

  /** Los mensajes se atienden de uno en uno y en orden. */
  private enqueue(fn: () => Promise<void>): void {
    this.queue = this.queue.then(() => (this.closed ? undefined : fn())).catch((e: unknown) => console.error('[mesa]', e));
  }

  private async beacon(): Promise<void> {
    this.net.publish(topics(this.room.channel).beacon, await seal(this.room.key, BeaconSchema.parse({ t: 'master', v: PROTOCOL, pub: this.me.pub, session: this.session })));
  }

  private tick(): void {
    void this.beacon();
    let changed = false;
    for (const p of this.peers.values()) {
      const online = Date.now() - p.seen < LOST_MS;
      if (online !== p.online) changed = true;
      p.online = online;
    }
    if (changed) this.notify();
  }

  private notify(): void {
    this.hooks.onDevices([...this.peers.values()].map(({ id, role, online }) => ({ id, role, online })), [...this.claims]);
  }

  private async hello(data: Uint8Array): Promise<void> {
    const m = HelloSchema.safeParse(await unseal(this.room.key, data));
    if (!m.success) return;
    const { pub, role, v } = m.data;
    const id = await deviceId(pub);
    if (id === this.me.id) return;
    let p = this.peers.get(id);
    if (!p) {
      p = { id, role, online: true, key: await pairKey(this.me, pub, this.room), seen: Date.now(), n: Date.now(), last: '', done: new Map() };
      this.peers.set(id, p);
      this.net.subscribe(topics(this.room.channel).up(id), (d) => this.enqueue(() => this.receive(id, d)));
    }
    // Quien acaba de llegar aún no conoce la clave del máster.
    await this.beacon();
    if (v !== PROTOCOL) return this.send(p, { t: 'fuera', reason: 'Este dispositivo tiene otra versión del juego. Actualízalo (o recarga la página) y vuelve a entrar.' });
    if (this.banned.has(id)) return this.send(p, { t: 'fuera', reason: 'Te han retirado de la mesa.' });
    p.role = role;
    p.seen = Date.now();
    p.online = true;
    p.last = '';
    await this.sendView(p);
    this.notify();
  }

  private async receive(id: string, data: Uint8Array): Promise<void> {
    const p = this.peers.get(id);
    if (!p || this.banned.has(id)) return;
    const m = UpSchema.safeParse(await unseal(p.key, data));
    if (!m.success) return;
    const up: Up = m.data;
    p.seen = Date.now();
    if (!p.online) {
      p.online = true;
      this.notify();
    }
    if (up.t === 'sigo') {
      // Se compara también con la partida de ahora mismo: pudo cambiar mientras el móvil no respondía.
      if (up.seen !== p.n) p.last = '';
      if (!(await this.sendView(p))) await this.send(p, { t: 'sigo', n: p.n });
      return;
    }
    if (up.t === 'adios') {
      p.online = false;
      p.seen = 0;
      return this.notify();
    }
    // Una intención repetida (reenvío por mala cobertura) no se aplica dos veces.
    if (p.done.has(up.id)) return this.send(p, { t: 'hecho', id: up.id, error: p.done.get(up.id) });
    let error: string | undefined;
    if (up.t === 'ocupar') {
      this.claims = [...this.claims.filter((c) => c.device !== id), { device: id, playerId: up.playerId }];
      this.notify();
    } else {
      try {
        this.hooks.intent(id, p.role, up.intent);
      } catch (e) {
        error = e instanceof Error && !('issues' in e) ? e.message : 'No se ha entendido esa acción.';
      }
    }
    p.done.set(up.id, error);
    if (p.done.size > 60) p.done.delete(p.done.keys().next().value!);
    await this.send(p, { t: 'hecho', id: up.id, error });
  }

  private async send(p: Peer, m: Down): Promise<void> {
    this.net.publish(topics(this.room.channel).down(p.id), await seal(p.key, m));
  }

  /** Devuelve true si había algo nuevo que enviar. */
  private async sendView(p: Peer): Promise<boolean> {
    const view = this.hooks.view(p.id, p.role);
    const json = JSON.stringify(view);
    if (json === p.last) return false;
    p.last = json;
    p.n += 1;
    await this.send(p, { t: 'vista', n: p.n, view });
    return true;
  }

  /** La partida ha cambiado: cada dispositivo recibe su vista (si le afecta). */
  refresh(): void {
    if (this.pending) return;
    this.pending = true;
    setTimeout(() => {
      this.pending = false;
      this.enqueue(async () => {
        // También a los que parecen ausentes: un móvil en segundo plano recibe aunque no conteste.
        for (const p of this.peers.values()) {
          if (this.banned.has(p.id)) continue;
          try {
            await this.sendView(p);
          } catch (e) {
            // El problema de un dispositivo no deja a los demás sin su vista.
            console.error('[mesa]', p.id, e);
          }
        }
      });
    }, 40);
  }

  /** La app vuelve a estar a la vista: se avisa a todos y se comprueba la conexión. */
  wake(): void {
    this.net.check();
    void this.beacon();
    this.refresh();
  }

  resolveClaim(device: string): void {
    this.claims = this.claims.filter((c) => c.device !== device);
    this.notify();
  }

  kick(device: string): void {
    const p = this.peers.get(device);
    this.banned.add(device);
    if (p) void this.send(p, { t: 'fuera', reason: 'Te han retirado de la mesa.' });
    this.peers.delete(device);
    this.resolveClaim(device);
  }

  close(): void {
    this.closed = true;
    clearInterval(this.timer);
    this.net.close();
  }
}

