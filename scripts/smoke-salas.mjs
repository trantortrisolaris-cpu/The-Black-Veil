/**
 * Comprueba los servidores públicos de salas con el código real del juego:
 * abre una sala en cada uno, entran un jugador y un tablero, y viaja un secreto.
 * `node scripts/smoke-salas.mjs` (necesita internet). Falla solo si no queda ninguno.
 */
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (p) => vite.ssrLoadModule(p);
const [{ BROKERS, connectMqtt, newCode }, { Host }, { Client }, { loadIdentity, newIdentity }] = await Promise.all(['/src/net/mqtt.ts', '/src/net/host.ts', '/src/net/client.ts', '/src/net/crypto.ts'].map(load));
const me = async () => loadIdentity(await newIdentity());
const until = async (ok, what) => {
  const end = Date.now() + 25000;
  while (!ok()) {
    if (Date.now() > end) throw new Error(`sin respuesta: ${what}`);
    await new Promise((r) => setTimeout(r, 20));
  }
};

async function check({ letter, url }) {
  const code = newCode(letter);
  const open = [];
  const t0 = Date.now();
  try {
    const got = [];
    const host = await Host.open(code, await me(), connectMqtt(url), {
      view: (device, role) => ({ role, secret: role === 'jugador' ? 'ñ'.repeat(4000) : null }),
      intent: (_d, _r, i) => void got.push(i),
      onDevices: () => undefined,
      onStatus: () => undefined,
    });
    open.push(host);
    const join = async (role) => {
      const p = { view: null, pin: null };
      p.client = await Client.join(code, await me(), role, connectMqtt(url), { onView: (v) => (p.view = v), onState: () => undefined }, { get: () => p.pin, set: (x) => (p.pin = x) });
      open.push(p.client);
      return p;
    };
    const [player, board] = await Promise.all([join('jugador'), join('tablero')]);
    await until(() => player.view && board.view, 'entrar en la sala');
    const joined = Date.now() - t0;
    const trips = [];
    for (let i = 0; i < 8; i++) {
      const t1 = Date.now();
      await player.client.send({ t: 'hola', i });
      trips.push(Date.now() - t1);
    }
    if (got.length !== 8) throw new Error('las peticiones no llegaron una sola vez');
    if (player.view.secret?.length !== 4000 || board.view.secret !== null) throw new Error('las vistas no llegaron bien');
    console.log(`✓ ${url}: entrar ${joined} ms, ida y vuelta ${trips.join(', ')} ms`);
    return true;
  } catch (e) {
    console.log(`✗ ${url}: ${e.message}`);
    return false;
  } finally {
    open.forEach((x) => x.close());
  }
}
const list = process.env.SERVIDOR ? [{ letter: 'Z', url: process.env.SERVIDOR }] : BROKERS;
const ok = (await Promise.all(list.map(check))).filter(Boolean).length;
console.log(`${ok} de ${list.length} servidores funcionan`);
await vite.close();
process.exit(ok ? 0 : 1);
