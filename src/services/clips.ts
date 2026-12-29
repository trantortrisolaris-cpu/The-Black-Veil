/**
 * De dónde salen las grabaciones de voz.
 *
 * No van dentro del APK: se piden a la web del juego y se guardan en el
 * dispositivo la primera vez que hacen falta (Cache Storage), así que cada una
 * se descarga una sola vez. En la web salen de su propia carpeta `voice/`.
 * El manifiesto lista las grabaciones: [segundos, huella del archivo]. Si una
 * frase se vuelve a grabar, cambia su huella y se descarga de nuevo.
 */
import manifest from '../data/voice/manifest.json';

export const clips = manifest as unknown as Record<string, [seconds: number, stamp: string]>;

const CACHE = 'grabaciones';
/** Con mala conexión no se deja la mesa en silencio: pasado esto, habla la voz del móvil. */
const PATIENCE = 6000;
const AT_ONCE = 4;

const base = (): string => __VOICE_URL__ || `${import.meta.env.BASE_URL}voice/`;

export function clipUrl(key: string): string {
  return `${base()}${key}.mp3?v=${clips[key]?.[1] ?? ''}`;
}

const absolute = (key: string) => new URL(clipUrl(key), typeof location === 'undefined' ? 'http://localhost/' : location.href).href;

let store: Promise<Cache | null> | null = null;
/** Sin Cache Storage (navegación privada, http sin cifrar) se juega igual, pero sin guardar. */
function open(): Promise<Cache | null> {
  store ??= typeof caches === 'undefined' ? Promise.resolve(null) : caches.open(CACHE).catch(() => null);
  return store;
}

const pending = new Map<string, Promise<Blob>>();

async function download(key: string): Promise<Blob> {
  const url = absolute(key);
  const cache = await open();
  const saved = await cache?.match(url).catch(() => undefined);
  if (saved) return saved.blob();
  const r = await fetch(url);
  // Una página de error o la portada de una wifi de hotel no son una grabación.
  if (!r.ok || !/audio|octet-stream/.test(r.headers.get('content-type') ?? '')) throw new Error(`sin grabación (${r.status})`);
  const blob = await r.blob();
  // Sin sitio en el dispositivo, suena pero no se guarda.
  await cache?.put(url, new Response(blob, { headers: { 'content-type': 'audio/mpeg' } })).catch(() => undefined);
  return blob;
}

/** Una grabación, del dispositivo o de la red. Las peticiones iguales a la vez se comparten. */
export function fetchClip(key: string): Promise<Blob> {
  let p = pending.get(key);
  if (!p) {
    p = download(key).finally(() => pending.delete(key));
    pending.set(key, p);
  }
  return p;
}

/** Como fetchClip, pero se rinde si tarda. La descarga sigue y servirá para la próxima vez. */
export function clipInTime(key: string, patience = PATIENCE): Promise<Blob> {
  const p = fetchClip(key);
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('la grabación tarda demasiado')), patience);
    p.then(resolve, reject).finally(() => clearTimeout(t));
  });
}

/** Grabaciones que aún no están en el dispositivo. */
export async function missingClips(keys: string[] = Object.keys(clips)): Promise<string[]> {
  const cache = await open();
  if (!cache) return keys;
  const saved = new Set((await cache.keys()).map((r) => r.url));
  return keys.filter((k) => k in clips && !saved.has(absolute(k)));
}

/** Descarga varias, de pocas en pocas. Devuelve cuántas no han llegado. */
export async function downloadClips(keys: string[], opts: { signal?: AbortSignal; onProgress?: (done: number, total: number) => void } = {}): Promise<number> {
  const todo = await missingClips([...new Set(keys)]);
  let next = 0;
  let done = 0;
  let streak = 0;
  const worker = async () => {
    // Varios fallos seguidos: no hay conexión, no se insiste.
    while (next < todo.length && !opts.signal?.aborted && streak < 8) {
      try {
        await fetchClip(todo[next++]!);
        done++;
        streak = 0;
        opts.onProgress?.(done, todo.length);
      } catch {
        streak++;
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return todo.length - done;
}

/** Borra las tomas antiguas (frases que ya no existen o se han vuelto a grabar). */
export async function pruneClips(): Promise<void> {
  const cache = await open();
  if (!cache) return;
  const wanted = new Set(Object.keys(clips).map(absolute));
  for (const r of await cache.keys()) if (!wanted.has(r.url)) await cache.delete(r);
}

/** Pide al sistema que no borre lo descargado cuando falte espacio. */
export async function keepClips(): Promise<void> {
  await navigator.storage?.persist?.().catch(() => false);
}
