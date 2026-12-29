/** Grabaciones en línea: se descargan una vez, se guardan y no bloquean la partida si falla la red. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCampaign } from '../src/engine/narrative/campaign';
import { sceneKeys } from '../src/engine/narrative/recording';

class FakeCache {
  store = new Map<string, Response>();
  match = async (u: string) => this.store.get(u)?.clone();
  put = async (u: string, r: Response) => void this.store.set(u, r);
  keys = async () => [...this.store.keys()].map((url) => ({ url }));
  delete = async (r: { url: string }) => this.store.delete(r.url);
}
const audio = () => new Response('mp3', { headers: { 'content-type': 'audio/mpeg' } });
let cache: FakeCache;
let net: ReturnType<typeof vi.fn>;
let mod: typeof import('../src/services/clips');
let keys: string[];

beforeEach(async () => {
  vi.resetModules();
  cache = new FakeCache();
  net = vi.fn(async () => audio());
  vi.stubGlobal('caches', { open: async () => cache });
  vi.stubGlobal('fetch', net);
  mod = await import('../src/services/clips');
  keys = Object.keys(mod.clips).slice(0, 6);
});

describe('grabaciones en línea', () => {
  it('cada una se descarga una sola vez, aunque se pida dos veces a la vez', async () => {
    await Promise.all([mod.fetchClip(keys[0]!), mod.fetchClip(keys[0]!)]);
    await mod.fetchClip(keys[0]!);
    expect(net).toHaveBeenCalledTimes(1);
  });

  it('la dirección lleva la huella: una toma nueva se vuelve a descargar y la vieja se borra', async () => {
    const k = keys[0]!;
    expect(mod.clipUrl(k)).toContain(`${k}.mp3?v=${mod.clips[k]![1]}`);
    await cache.put(`http://localhost/voice/${k}.mp3?v=vieja`, audio());
    expect(await mod.missingClips([k])).toEqual([k]);
    await mod.fetchClip(k);
    await mod.pruneClips();
    expect(cache.store.size).toBe(1);
    expect(await mod.missingClips([k])).toEqual([]);
  });

  it('no guarda una página de error como si fuera una voz', async () => {
    net.mockResolvedValue(new Response('<html>', { headers: { 'content-type': 'text/html' } }));
    await expect(mod.fetchClip(keys[0]!)).rejects.toThrow();
    net.mockResolvedValue(new Response('', { status: 404 }));
    await expect(mod.fetchClip(keys[0]!)).rejects.toThrow();
    expect(cache.store.size).toBe(0);
  });

  it('si la red va muy lenta se rinde, y habla la voz del móvil', async () => {
    net.mockReturnValue(new Promise(() => undefined));
    await expect(mod.clipInTime(keys[0]!, 20)).rejects.toThrow('tarda');
  });

  it('descarga varias, sigue por donde iba y no insiste sin conexión', async () => {
    await mod.fetchClip(keys[0]!);
    expect(await mod.downloadClips(keys)).toBe(0);
    expect(net).toHaveBeenCalledTimes(6);
    net.mockClear();
    net.mockRejectedValue(new Error('sin red'));
    const all = Object.keys(mod.clips);
    expect(await mod.downloadClips(all)).toBe(all.length - 6);
    expect(net.mock.calls.length).toBeLessThan(15);
  });

  it('sin Cache Storage también suena', async () => {
    vi.resetModules();
    vi.stubGlobal('caches', undefined);
    const m = await import('../src/services/clips');
    expect((await m.fetchClip(keys[0]!)).size).toBe(3);
  });
});

it('cada escena sabe qué voces va a necesitar, y son una parte pequeña del total', () => {
  const c = getCampaign('habitacion17');
  const all = Object.keys(mod.clips).length;
  for (const s of c.scenes) {
    const k = sceneKeys(c, s.id, ['Eleanor Shaw']);
    expect(k.length, s.id).toBeGreaterThan(100); // las tiradas ya son cien
    expect(k.length, s.id).toBeLessThan(all / 4);
  }
});
