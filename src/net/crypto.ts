/**
 * Cifrado de extremo a extremo de la mesa.
 *
 * Los servidores MQTT gratuitos son públicos: cualquiera puede escuchar lo que
 * pasa por ellos. Por eso nada viaja en claro:
 *
 * - Del código de la sala salen (PBKDF2) el nombre del canal y una clave común.
 *   Quien mire el servidor no ve el código ni puede leer los saludos.
 * - Cada dispositivo tiene su par de claves (ECDH P-256). Lo que el máster manda
 *   a un móvil solo lo abre ese móvil: ni siquiera otro jugador de la misma sala.
 *
 * El identificador de un dispositivo es la huella de su clave pública, así que
 * nadie puede hacerse pasar por otro sin tener su clave privada.
 */
const enc = new TextEncoder();
const dec = new TextDecoder();
const subtle = () => {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error('Este navegador no permite conexiones cifradas. Abre el juego con https o instala la app.');
  return s;
};
type Bytes = Uint8Array<ArrayBuffer>;

export function toB64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromB64(t: string): Bytes {
  const s = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export interface Room {
  code: string;
  /** Nombre del canal en el servidor; no permite deducir el código. */
  channel: string;
  key: CryptoKey;
}

export async function openRoom(code: string): Promise<Room> {
  const base = await subtle().importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await subtle().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('the-black-veil/sala/1'), iterations: 150_000 }, base, 384));
  return { code, channel: toB64(bits.slice(0, 16)), key: await aes(bits.slice(16)) };
}

const aes = (raw: Bytes) => subtle().importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

export interface Identity {
  id: string;
  /** Clave pública en base64url. */
  pub: string;
  priv: CryptoKey;
}

export async function deviceId(pub: string): Promise<string> {
  return toB64(new Uint8Array(await subtle().digest('SHA-256', fromB64(pub))).slice(0, 12));
}

const EC = { name: 'ECDH', namedCurve: 'P-256' };

export interface StoredIdentity {
  pub: string;
  jwk: JsonWebKey;
}

export async function newIdentity(): Promise<StoredIdentity> {
  const pair = (await subtle().generateKey(EC, true, ['deriveBits'])) as CryptoKeyPair;
  return { pub: toB64(new Uint8Array(await subtle().exportKey('raw', pair.publicKey))), jwk: await subtle().exportKey('jwk', pair.privateKey) };
}

export async function loadIdentity(s: StoredIdentity): Promise<Identity> {
  return { id: await deviceId(s.pub), pub: s.pub, priv: await subtle().importKey('jwk', s.jwk, EC, false, ['deriveBits']) };
}

/** Clave que comparten solo dos dispositivos, ligada además a la sala. */
export async function pairKey(me: Identity, otherPub: string, room: Room): Promise<CryptoKey> {
  const pub = await subtle().importKey('raw', fromB64(otherPub), EC, false, []);
  const secret = await subtle().deriveBits({ name: 'ECDH', public: pub }, me.priv, 256);
  const hk = await subtle().importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return aes(new Uint8Array(await subtle().deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode(room.channel), info: enc.encode('par/1') }, hk, 256)));
}

/** iv (12) + texto cifrado. Los mensajes largos se comprimen antes. */
export async function seal(key: CryptoKey, data: unknown): Promise<Bytes> {
  const plain = await pack(enc.encode(JSON.stringify(data)));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, key, plain));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv);
  out.set(ct, 12);
  return out;
}

/** Devuelve undefined si no se puede abrir (otra clave, mensaje manipulado…). */
export async function unseal(key: CryptoKey, data: Uint8Array): Promise<unknown> {
  try {
    const b = new Uint8Array(data);
    const plain = new Uint8Array(await subtle().decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)));
    return JSON.parse(dec.decode(await unpack(plain)));
  } catch {
    return undefined;
  }
}

async function through(data: Bytes, t: { readable: ReadableStream; writable: WritableStream }): Promise<Bytes> {
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(t as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
}
async function pack(data: Bytes): Promise<Bytes> {
  const zip = data.length > 900 && typeof CompressionStream !== 'undefined';
  const body = zip ? await through(data, new CompressionStream('gzip')) : data;
  const out = new Uint8Array(body.length + 1);
  out[0] = zip ? 1 : 0;
  out.set(body, 1);
  return out;
}
async function unpack(data: Bytes): Promise<Bytes> {
  const body = data.slice(1);
  return data[0] === 1 ? through(body, new DecompressionStream('gzip')) : body;
}
