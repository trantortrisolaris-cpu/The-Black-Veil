/** Lo que este dispositivo recuerda entre partidas: su identidad, la última sala y su nombre. */
import { KeepAwake } from '@capacitor-community/keep-awake';
import { useEffect } from 'react';
import { loadIdentity, newIdentity, type Identity, type StoredIdentity } from '../net/crypto';
import type { Role } from '../net/protocol';
import { customBroker } from '../net/mqtt';

const ID = 'tbv:identidad';
let identity: Promise<Identity> | undefined;

export function myIdentity(): Promise<Identity> {
  identity ??= (async () => {
    let stored: StoredIdentity | null = null;
    try {
      stored = JSON.parse(localStorage.getItem(ID) ?? 'null') as StoredIdentity | null;
      if (stored) return await loadIdentity(stored);
    } catch {
      // Guardado ilegible: se crea otra identidad.
    }
    stored = await newIdentity();
    localStorage.setItem(ID, JSON.stringify(stored));
    return loadIdentity(stored);
  })();
  return identity;
}

export interface Seat {
  code: string;
  role: Role;
  name: string;
}
const SEAT = 'tbv:silla';
export function lastSeat(): Seat | null {
  try {
    return JSON.parse(localStorage.getItem(SEAT) ?? 'null') as Seat | null;
  } catch {
    return null;
  }
}
export function rememberSeat(s: Seat | null): void {
  if (s) localStorage.setItem(SEAT, JSON.stringify(s));
  else localStorage.removeItem(SEAT);
}

/** Clave del máster de cada sala, para que nadie lo suplante después. */
export function pinnedMaster(code: string) {
  const k = `tbv:master:${code}`;
  return { get: () => localStorage.getItem(k), set: (pub: string) => localStorage.setItem(k, pub) };
}

const PUBLIC_URL = 'https://trantortrisolaris-cpu.github.io/The-Black-Veil/';
/** Dirección que abre el QR. Desde la app de Android se usa la versión web pública. */
export function joinUrl(code: string, role?: Role): string {
  const web = /^https?:$/.test(location.protocol) && !(location.hostname === 'localhost' && !location.port);
  const own = customBroker();
  const base = web ? location.origin + location.pathname : PUBLIC_URL;
  return `${base}${own ? `?servidor=${encodeURIComponent(own)}` : ''}#sala=${code}${role === 'tablero' ? '&tablero' : ''}`;
}

export function codeFromHash(): { code: string; role: Role } | null {
  const m = /sala=([A-Za-z0-9]+)/.exec(location.hash);
  return m ? { code: m[1]!.toUpperCase(), role: /tablero/.test(location.hash) ? 'tablero' : 'jugador' } : null;
}

/** Llama a `fn` cada vez que la app vuelve a primer plano o recupera la red. */
export function onWake(fn: () => void): () => void {
  const seen = () => void (document.visibilityState === 'visible' && fn());
  document.addEventListener('visibilitychange', seen);
  window.addEventListener('pageshow', seen);
  window.addEventListener('online', seen);
  return () => {
    document.removeEventListener('visibilitychange', seen);
    window.removeEventListener('pageshow', seen);
    window.removeEventListener('online', seen);
  };
}

/** La pantalla no se apaga durante la partida. */
export function useAwake(): void {
  useEffect(() => {
    const on = () => void (document.visibilityState === 'visible' && KeepAwake.keepAwake().catch(() => undefined));
    on();
    document.addEventListener('visibilitychange', on);
    return () => {
      document.removeEventListener('visibilitychange', on);
      void KeepAwake.allowSleep().catch(() => undefined);
    };
  }, []);
}
