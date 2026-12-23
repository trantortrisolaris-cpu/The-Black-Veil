/** Salas: cifrado, vistas por dispositivo, reenvíos y reconexión (servidor en memoria). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../src/engine/state/schema';
import { applyBoardIntent, applyPlayerIntent } from '../src/engine/table/intents';
import { boardView, playerView, type AnyView, type BoardView, type PlayerView } from '../src/engine/table/views';
import { sendSecret } from '../src/engine/table/table';
import { createGame } from '../src/engine/state/engine';
import { Client, type LinkState } from '../src/net/client';
import { loadIdentity, newIdentity, openRoom, pairKey, seal, unseal } from '../src/net/crypto';
import { Host, type Claim, type Device } from '../src/net/host';
import { newCode, normalizeCode } from '../src/net/mqtt';
import { MemoryBroker } from '../src/net/transport';
import { campaign } from './helpers';

const CODE = 'A7KQPX';
const open: { close(): void }[] = [];
afterEach(() => open.splice(0).forEach((x) => x.close()));

async function until(ok: () => boolean, ms = 9000): Promise<void> {
  const end = Date.now() + ms;
  while (!ok()) {
    if (Date.now() > end) throw new Error('No ha ocurrido a tiempo');
    await new Promise((r) => setTimeout(r, 15));
  }
}

class Master {
  state: GameState = createGame({ id: 'g', tableName: 'Mesa', campaign, now: '2026-01-01T00:00:00Z' });
  devices: Device[] = [];
  claims: Claim[] = [];
  host!: Host;
  applied = 0;
  broken = '';
  async open(b: MemoryBroker, me: Awaited<ReturnType<typeof loadIdentity>>) {
    this.host = await Host.open(CODE, me, b.connect(), {
      view: (d, role) => {
        if (d === this.broken) throw new Error('vista rota');
        return role === 'tablero' ? boardView(this.state, campaign) : playerView(this.state, campaign, d);
      },
      intent: (d, role, i) => {
        this.applied++;
        this.set(role === 'tablero' ? applyBoardIntent(this.state, campaign, i) : applyPlayerIntent(this.state, campaign, d, i));
      },
      onDevices: (d, c) => ((this.devices = d), (this.claims = c)),
      onStatus: () => undefined,
    });
    open.push(this.host);
    return this;
  }
  set(s: GameState) {
    this.state = s;
    this.host.refresh();
  }
}

async function phone(b: MemoryBroker, role: 'jugador' | 'tablero', id?: Awaited<ReturnType<typeof loadIdentity>>) {
  let pin: string | null = null;
  const net = b.connect();
  const p = { view: null as AnyView | null, state: '' as LinkState | '', reason: '' as string | undefined, net, client: null as unknown as Client };
  p.client = await Client.join(CODE, id ?? (await loadIdentity(await newIdentity())), role, net, { onView: (v) => (p.view = v), onState: (s, r) => ((p.state = s), (p.reason = r)) }, { get: () => pin, set: (x) => (pin = x) });
  open.push(p.client);
  return p;
}
const pv = (p: { view: AnyView | null }) => p.view as PlayerView;

describe('códigos', () => {
  it('se escriben como sea y no llevan letras dudosas', () => {
    expect(normalizeCode(' a7k-qpx ')).toBe('A7KQPX');
    for (let i = 0; i < 50; i++) expect(newCode('B')).toMatch(/^B[A-HJKMNP-Z2-9]{5}$/);
  });
});

describe('cifrado', () => {
  it('solo el destinatario abre lo suyo', async () => {
    const [a, b, c] = await Promise.all([1, 2, 3].map(async () => loadIdentity(await newIdentity())));
    const room = await openRoom(CODE);
    const box = await seal(await pairKey(a!, b!.pub, room), { hola: 'ñandú', largo: 'x'.repeat(5000) });
    expect(await unseal(await pairKey(b!, a!.pub, room), box)).toMatchObject({ hola: 'ñandú' });
    expect(await unseal(await pairKey(c!, a!.pub, room), box)).toBeUndefined();
    expect(await unseal(room.key, box)).toBeUndefined();
    box[20]! ^= 1;
    expect(await unseal(await pairKey(b!, a!.pub, room), box)).toBeUndefined();
  });
});

describe('sala', () => {
  it('jugadores y tablero entran, actúan y cada uno ve lo suyo', async () => {
    const b = new MemoryBroker();
    const m = await new Master().open(b, await loadIdentity(await newIdentity()));
    const [ana, bea, board] = await Promise.all([phone(b, 'jugador'), phone(b, 'jugador'), phone(b, 'tablero')]);
    await until(() => Boolean(ana.view && bea.view && board.view));
    expect(await ana.client.send({ t: 'sentarse', name: 'Ana' })).toBeUndefined();
    expect(await bea.client.send({ t: 'sentarse', name: 'Bea' })).toBeUndefined();
    expect(await ana.client.send({ t: 'elegir', template: 'shaw' })).toBeUndefined();
    expect(await bea.client.send({ t: 'elegir', template: 'shaw' })).toContain('ya lo ha elegido');
    expect(await bea.client.send({ t: 'elegir', template: 'vale' })).toBeUndefined();
    await until(() => (board.view as BoardView).party.length === 2);
    m.set(sendSecret(m.state, { to: ['vale'], body: 'PALABRA-SECRETA' }));
    await until(() => pv(bea).messages.length === 1 && pv(ana).messages.length === 1);
    expect(pv(bea).messages[0]!.body).toBe('PALABRA-SECRETA');
    expect(JSON.stringify([ana.view, board.view])).not.toContain('PALABRA-SECRETA');
    // En el servidor no se lee nada: ni el código, ni los nombres, ni el secreto.
    const wire = b.traffic.map((t) => t.topic + Buffer.from(t.data).toString('latin1')).join('\n');
    for (const w of [CODE, 'Ana', 'PALABRA', 'jugador', 'vista']) expect(wire).not.toContain(w);
  });

  it('una intención reenviada no se aplica dos veces', async () => {
    const b = new MemoryBroker();
    const m = await new Master().open(b, await loadIdentity(await newIdentity()));
    const ana = await phone(b, 'jugador');
    await until(() => Boolean(ana.view));
    const before = b.traffic.length;
    await ana.client.send({ t: 'sentarse', name: 'Ana' });
    const up = b.traffic.slice(before).find((t) => t.topic.includes('/s/'))!;
    const n = m.applied;
    const evil = b.connect();
    evil.publish(up.topic, up.data);
    evil.publish(up.topic, new Uint8Array([1, 2, 3]));
    await new Promise((r) => setTimeout(r, 150));
    expect(m.applied).toBe(n);
    expect(m.state.players).toHaveLength(1);
  });

  it('si el máster cierra y vuelve a abrir, la mesa sigue donde estaba', async () => {
    const b = new MemoryBroker();
    const me = await loadIdentity(await newIdentity());
    const m = await new Master().open(b, me);
    const ana = await phone(b, 'jugador');
    await until(() => Boolean(ana.view));
    await ana.client.send({ t: 'sentarse', name: 'Ana' });
    m.host.close();
    const again = new Master();
    again.state = { ...m.state, tableName: 'Mesa reabierta' };
    await again.open(b, me);
    await until(() => pv(ana).table === 'Mesa reabierta');
    expect(pv(ana).playerName).toBe('Ana');
    // Un impostor con el mismo código no puede hacerse pasar por el máster.
    const fake = new Master();
    fake.state = { ...m.state, tableName: 'Mesa falsa' };
    again.host.close();
    await fake.open(b, await loadIdentity(await newIdentity()));
    await new Promise((r) => setTimeout(r, 300));
    expect(pv(ana).table).toBe('Mesa reabierta');
  }, 15_000);

  it('un corte de red se recupera y lo enviado mientras tanto llega', async () => {
    const b = new MemoryBroker();
    const m = await new Master().open(b, await loadIdentity(await newIdentity()));
    const ana = await phone(b, 'jugador');
    await until(() => Boolean(ana.view));
    ana.net.drop(true);
    expect(ana.state).toBe('sin_red');
    const sent = ana.client.send({ t: 'sentarse', name: 'Ana' });
    m.set({ ...m.state, tableName: 'Otra' });
    ana.net.drop(false);
    expect(await sent).toBeUndefined();
    await until(() => pv(ana).table === 'Otra' && pv(ana).playerName === 'Ana');
  }, 15_000);

  it('un móvil en segundo plano se pone al día al volver, aunque la partida empezara sin él', async () => {
    const b = new MemoryBroker();
    const m = await new Master().open(b, await loadIdentity(await newIdentity()));
    const [ana, bea] = await Promise.all([phone(b, 'jugador'), phone(b, 'jugador')]);
    await until(() => Boolean(ana.view && bea.view));
    // Ana suelta el móvil: aún recibe lo que hacen los demás, pero deja de dar señales.
    ana.net.mute(true);
    const now = Date.now;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now() + 13_500);
    try {
      m.set({ ...m.state, tableName: 'Bea elige' });
      await until(() => pv(ana).table === 'Bea elige');
      await until(() => m.devices.some((d) => d.id === ana.client.device && !d.online));
      m.set({ ...m.state, tableName: 'Empieza' });
      await until(() => pv(bea).table === 'Empieza');
      ana.net.mute(false);
      await until(() => pv(ana).table === 'Empieza', 7000);
    } finally {
      clock.mockRestore();
    }
  }, 25_000);

  it('un navegador sin descompresión también recibe la partida', async () => {
    vi.stubGlobal('DecompressionStream', undefined);
    try {
      const b = new MemoryBroker();
      const m = await new Master().open(b, await loadIdentity(await newIdentity()));
      const ana = await phone(b, 'jugador');
      await until(() => Boolean(ana.view));
      await ana.client.send({ t: 'sentarse', name: 'Ana' });
      await ana.client.send({ t: 'elegir', template: 'shaw' });
      await until(() => pv(ana).me?.id === 'shaw', 3000);
      expect(JSON.stringify(ana.view).length).toBeGreaterThan(900);
      expect(m.state.investigators).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
    }
  }, 15_000);

  it('si la vista de un móvil falla, los demás reciben la suya', async () => {
    const b = new MemoryBroker();
    const m = await new Master().open(b, await loadIdentity(await newIdentity()));
    const ana = await phone(b, 'jugador');
    await until(() => Boolean(ana.view));
    const bea = await phone(b, 'jugador');
    await until(() => Boolean(bea.view));
    m.broken = ana.client.device;
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    m.set({ ...m.state, tableName: 'Sigue' });
    await until(() => pv(bea).table === 'Sigue', 3000);
    m.broken = '';
    await until(() => pv(ana).table === 'Sigue', 6000);
    quiet.mockRestore();
  }, 15_000);

  it('otro móvil pide la silla y el máster puede echar a alguien', async () => {
    const b = new MemoryBroker();
    const m = await new Master().open(b, await loadIdentity(await newIdentity()));
    const x = await phone(b, 'jugador');
    await until(() => Boolean(x.view));
    await x.client.claimSeat('J1');
    expect(m.claims).toEqual([{ device: x.client.device, playerId: 'J1' }]);
    m.host.kick(x.client.device);
    await until(() => x.state === 'fuera');
    expect(m.claims).toEqual([]);
  });
});
