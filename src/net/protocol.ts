/** Mensajes entre los móviles y el máster. Siempre viajan cifrados (ver crypto.ts). */
import { z } from 'zod';
import type { AnyView } from '../engine/table/views';

/** Sube si cambia el formato: dispositivos con versiones distintas no se entienden. */
export const PROTOCOL = 1;

export const RoleSchema = z.enum(['tablero', 'jugador']);
export type Role = z.infer<typeof RoleSchema>;

/** Saludo, cifrado con la clave de la sala. */
export const HelloSchema = z.object({ t: z.literal('hola'), v: z.number(), pub: z.string().max(200), role: RoleSchema });

/** Del dispositivo al máster, con la clave de los dos. */
export const UpSchema = z.discriminatedUnion('t', [
  z.object({ t: z.literal('sigo'), seen: z.number() }),
  z.object({ t: z.literal('intencion'), id: z.string().max(40), intent: z.unknown() }),
  z.object({ t: z.literal('ocupar'), id: z.string().max(40), playerId: z.string() }),
  z.object({ t: z.literal('adios') }),
]);
export type Up = z.infer<typeof UpSchema>;

/** Del máster a un dispositivo. */
export type Down =
  | { t: 'vista'; n: number; view: AnyView }
  | { t: 'hecho'; id: string; error?: string }
  | { t: 'sigo'; n: number }
  | { t: 'fuera'; reason: string };

/** Del máster a todos, con la clave de la sala. */
export const BeaconSchema = z.object({ t: z.literal('master'), v: z.number(), pub: z.string(), /** Cambia cada vez que el máster abre la app: los móviles vuelven a saludar. */ session: z.string() });

export const topics = (channel: string) => ({
  hello: `tbv1/${channel}/hola`,
  beacon: `tbv1/${channel}/master`,
  up: (id: string) => `tbv1/${channel}/s/${id}`,
  down: (id: string) => `tbv1/${channel}/b/${id}`,
});

export const PING_MS = 4000;
/** Sin noticias en este tiempo, se da por ausente. */
export const LOST_MS = 13_000;
