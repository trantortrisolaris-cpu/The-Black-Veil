/**
 * Estado persistente de una partida (DATA_MODEL.md §Estado).
 *
 * Es la única fuente de verdad: la narración y la interfaz se derivan de él.
 * No se depende del historial de mensajes como memoria.
 */
import { z } from 'zod';
import { ClueDetail, FlagValue, IntensitySchema } from './operations';

export const SCHEMA_VERSION = 1;

export const SecretStatus = z.enum(['oculto', 'insinuado', 'compartido', 'descubierto', 'resuelto']);
export type SecretStatus = z.infer<typeof SecretStatus>;

export const EvidenceStatus = z.enum(['descubierta', 'analizada', 'compartida', 'malinterpretada']);
export type EvidenceStatus = z.infer<typeof EvidenceStatus>;

export const PlayerSchema = z.object({ id: z.string(), name: z.string().min(1) });
export type Player = z.infer<typeof PlayerSchema>;

export const InvestigatorStateSchema = z.object({
  id: z.string(), // id de plantilla
  playerId: z.string(),
  name: z.string(),
  pronouns: z.string(),
  appearance: z.string(),
  hp: z.number().int(),
  maxHp: z.number().int(),
  stability: z.number().int(),
  startStability: z.number().int(),
  money: z.number().int(),
  items: z.array(z.object({ id: z.string(), name: z.string(), note: z.string().optional() })),
  conditions: z.array(z.string()),
  journal: z.string(),
  secretStatus: SecretStatus,
  privateSheetSeen: z.boolean(),
});
export type InvestigatorState = z.infer<typeof InvestigatorStateSchema>;

export const EvidenceEntrySchema = z.object({
  status: EvidenceStatus,
  detail: ClueDetail,
  knownBy: z.array(z.string()),
  discoveredBy: z.string(),
  minute: z.number().int(),
});
export type EvidenceEntry = z.infer<typeof EvidenceEntrySchema>;

export const PrivateMessageSchema = z.object({
  id: z.string(),
  source: z.string(),
  to: z.string(),
  title: z.string(),
  body: z.string(),
  delivered: z.boolean(),
  minute: z.number().int(),
});
export type PrivateMessage = z.infer<typeof PrivateMessageSchema>;

export const PendingCheckSchema = z.object({
  id: z.string(),
  investigatorId: z.string(),
  intensity: IntensitySchema,
  reason: z.string(),
});
export type PendingCheck = z.infer<typeof PendingCheckSchema>;

export const LogEntrySchema = z.object({
  id: z.string(),
  minute: z.number().int(),
  kind: z.enum(['narracion', 'tirada', 'pista', 'privado', 'sistema', 'evento', 'accion']),
  text: z.string(),
  /** Entrada relativa a información privada: se puede ocultar del registro común. */
  private: z.boolean().default(false),
});
export type LogEntry = z.infer<typeof LogEntrySchema>;

export const SettingsSchema = z.object({
  diceMode: z.enum(['fisico', 'digital']).default('fisico'),
  hidePrivateInLog: z.boolean().default(true),
  sound: z.boolean().default(true),
  volume: z.number().min(0).max(1).default(0.6),
  /** El móvil narra en voz alta (narrador y personajes). */
  voice: z.boolean().default(true),
  /** Velocidad general de la narración (1 = normal). */
  voiceSpeed: z.number().min(0.7).max(1.4).default(1),
  /** Tras narrar un párrafo, pasa solo al siguiente. */
  autoAdvance: z.boolean().default(true),
  /** Música generativa (además de los sonidos de ambiente). */
  music: z.boolean().default(true),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const GameStateSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  id: z.string(),
  tableName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  /** Contador para generar identificadores estables. */
  seq: z.number().int().min(0),
  phase: z.enum(['seleccion', 'fichas', 'introduccion', 'juego']),
  settings: SettingsSchema,
  players: z.array(PlayerSchema).min(1).max(6),
  investigators: z.array(InvestigatorStateSchema),
  campaign: z.object({
    id: z.string(),
    chapter: z.number().int(),
    sceneId: z.string(),
    beatId: z.string(),
    /** Momentos ya visitados (sus onEnter ya se aplicaron). */
    beatsEntered: z.array(z.string()),
    flags: z.record(z.string(), FlagValue),
    vars: z.object({
      noteAuthor: z.string(),
      photoA: z.string(),
      photoB: z.string(),
    }),
    /** Acciones realizadas: "elemento/accion" o "beat/accion". */
    actionsDone: z.array(z.string()),
    eventsFired: z.array(z.string()),
  }),
  clock: z.object({ start: z.string(), minutes: z.number().int().min(0) }),
  evidence: z.record(z.string(), EvidenceEntrySchema),
  privateMessages: z.array(PrivateMessageSchema),
  pendingChecks: z.array(PendingCheckSchema),
  log: z.array(LogEntrySchema),
});
export type GameState = z.infer<typeof GameStateSchema>;
