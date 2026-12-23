/** Un móvil de jugador o el tablero: recibe su vista y manda intenciones. */
import type { BoardIntent, PlayerIntent } from '../engine/table/intents';
import type { AnyView } from '../engine/table/views';
import { openRoom, pairKey, seal, unseal, type Identity, type Room } from './crypto';
import { BeaconSchema, LOST_MS, PING_MS, PROTOCOL, topics, type Down, type Role, type Up } from './protocol';
import type { Transport } from './transport';

export type LinkState = 'conectando' | 'buscando' | 'en_mesa' | 'sin_red' | 'sin_master' | 'fuera';

export interface ClientHooks {
  onView: (view: AnyView) => void;
  onState: (s: LinkState, reason?: string) => void;
}

const RETRY_MS = 900;

interface Waiting {
  msg: Up & { id: string };
  tries: number;
  sent: number;
  resolve: (error?: string) => void;
}

export class Client {
  private key?: CryptoKey;
  private hostPub?: string;
  private session = '';
  private n = 0;
  private heard = 0;
  private net_ = false;
  private out = false;
  private timer?: ReturnType<typeof setInterval>;
  private waiting = new Map<string, Waiting>();
  private queue: Promise<unknown> = Promise.resolve();
  private seq = 0;
  private closed = false;
  private state: LinkState = 'conectando';

  private constructor(
    private room: Room,
    private me: Identity,
    private role: Role,
    private net: Transport,
    private hooks: ClientHooks,
    /** Clave del máster de esta sala, si ya se conocía: evita que otro lo suplante. */
    private pinned: { get: () => string | null; set: (pub: string) => void },
  ) {}

  static async join(code: string, me: Identity, role: Role, net: Transport, hooks: ClientHooks, pinned: { get: () => string | null; set: (pub: string) => void }): Promise<Client> {
    const c = new Client(await openRoom(code), me, role, net, hooks, pinned);
    c.start();
    return c;
  }

  get device(): string {
    return this.me.id;
  }

  private start(): void {
    const t = topics(this.room.channel);
    this.net.subscribe(t.beacon, (d) => this.enqueue(() => this.beacon(d)));
    this.net.subscribe(t.down(this.me.id), (d) => this.enqueue(() => this.receive(d)));
    this.net.onStatus((on) => {
      this.net_ = on;
      if (on) {
        this.set('buscando');
        void this.hello();
      } else this.set('sin_red');
    });
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private enqueue(fn: () => Promise<void>): void {
    this.queue = this.queue.then(() => (this.closed ? undefined : fn())).catch((e: unknown) => console.error('[mesa]', e));
  }

  private set(s: LinkState, reason?: string): void {
    if (this.out && s !== 'fuera') return;
    if (s === this.state && !reason) return;
    this.state = s;
    this.hooks.onState(s, reason);
  }

  private async hello(): Promise<void> {
    if (this.out) return;
    this.net.publish(topics(this.room.channel).hello, await seal(this.room.key, { t: 'hola', v: PROTOCOL, pub: this.me.pub, role: this.role }));
  }

  private async beacon(data: Uint8Array): Promise<void> {
    const m = BeaconSchema.safeParse(await unseal(this.room.key, data));
    if (!m.success) return;
    const known = this.pinned.get();
    if (known && known !== m.data.pub) return; // no es el máster con el que se abrió esta sala
    const first = this.hostPub !== m.data.pub || this.session !== m.data.session;
    this.session = m.data.session;
    if (this.hostPub !== m.data.pub) {
      this.hostPub = m.data.pub;
      this.key = await pairKey(this.me, m.data.pub, this.room);
      this.pinned.set(m.data.pub);
    }
    if (m.data.v !== PROTOCOL) return this.set('fuera', 'El máster tiene otra versión del juego. Actualizad los dos dispositivos.');
    if (first || this.state !== 'en_mesa') await this.hello();
  }

  private async receive(data: Uint8Array): Promise<void> {
    if (!this.key) return;
    const m = (await unseal(this.key, data)) as Down | undefined;
    if (!m) return;
    this.heard = Date.now();
    if (m.t === 'fuera') {
      this.out = true;
      return this.set('fuera', m.reason);
    }
    if (m.t === 'vista') {
      if (m.n <= this.n) return;
      this.n = m.n;
      this.set('en_mesa');
      return this.hooks.onView(m.view);
    }
    this.set('en_mesa');
    if (m.t === 'hecho') {
      const w = this.waiting.get(m.id);
      this.waiting.delete(m.id);
      w?.resolve(m.error);
    }
  }

  private ticks = 0;
  private tick(): void {
    this.ticks++;
    if (!this.net_ || this.out) return;
    if (this.state === 'en_mesa' && Date.now() - this.heard > LOST_MS) this.set('sin_master');
    if (this.ticks % Math.round(PING_MS / 1000) === 0) {
      if (this.state === 'en_mesa') void this.sendUp({ t: 'sigo', seen: this.n });
      else void this.hello();
    }
    for (const w of this.waiting.values()) {
      if (Date.now() - w.sent < RETRY_MS) continue;
      if (++w.tries > 20) {
        this.waiting.delete(w.msg.id);
        w.resolve('El máster no responde. Inténtalo otra vez.');
      } else {
        w.sent = Date.now();
        void this.sendUp(w.msg);
      }
    }
  }

  /** El jugador vuelve a mirar el móvil: se pone al día sin esperar al siguiente aviso. */
  wake(): void {
    if (this.closed || this.out) return;
    this.net.check();
    if (!this.net_) return;
    if (this.state === 'en_mesa') void this.sendUp({ t: 'sigo', seen: this.n });
    else void this.hello();
  }

  private async sendUp(m: Up): Promise<void> {
    if (this.key) this.net.publish(topics(this.room.channel).up(this.me.id), await seal(this.key, m));
  }

  private ask(m: { t: 'intencion'; intent: unknown } | { t: 'ocupar'; playerId: string }): Promise<string | undefined> {
    const id = `${Date.now().toString(36)}-${++this.seq}`;
    return new Promise((resolve) => {
      const msg = { ...m, id } as Waiting['msg'];
      this.waiting.set(id, { msg, tries: 0, sent: Date.now(), resolve });
      void this.sendUp(msg);
    });
  }

  /** Devuelve undefined si el máster la aceptó, o el motivo del rechazo. */
  send(intent: PlayerIntent | BoardIntent): Promise<string | undefined> {
    return this.ask({ t: 'intencion', intent });
  }

  claimSeat(playerId: string): Promise<string | undefined> {
    return this.ask({ t: 'ocupar', playerId });
  }

  async leave(): Promise<void> {
    await this.sendUp({ t: 'adios' });
    this.close();
  }

  close(): void {
    this.closed = true;
    clearInterval(this.timer);
    this.net.close();
  }
}
