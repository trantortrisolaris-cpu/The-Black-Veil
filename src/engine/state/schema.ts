/**
 * Estado persistente de una partida (DATA_MODEL.md §Estado).
 *
 * Es la única fuente de verdad: la narración y la interfaz se derivan de él.
 * No se depende del historial de mensajes como memoria.
 */
import { z } from 'zod';
import { ClueDetail, FlagValue, IntensitySchema } from './operations';
import { MoodSchema, StatIdSchema } from '../narrative/content-schema';

/** 2: edición de mesa (varios dispositivos). La 1 se migra en services/storage.ts. */
export const SCHEMA_VERSION = 2;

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

/** Fragmento para decir en voz alta (ver narrative/speech-text.ts). */
export const SpeechSchema = z.object({ voice: z.string(), text: z.string(), emotion: z.string().optional() });

export const PrivateMessageSchema = z.object({
  id: z.string(),
  source: z.string(),
  to: z.string(),
  title: z.string(),
  body: z.string(),
  /** El jugador la ha abierto en su móvil. */
  delivered: z.boolean(),
  /**
   * nota: del guion o del máster · senuelo: «nada para ti» (para que nadie sepa quién recibe algo)
   * jugador: de otro investigador · llamada: suena el móvil y la voz se oye solo ahí.
   */
  kind: z.enum(['nota', 'senuelo', 'jugador', 'llamada']).default('nota'),
  /** Ilustración que solo ve quien la recibe. */
  art: z.string().optional(),
  /** Voz de la llamada, dividida por papeles. */
  speech: z.array(SpeechSchema).optional(),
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

// ---------------------------------------------------------------------------
// La mesa: lo que comparten el máster, el tablero y los móviles
// ---------------------------------------------------------------------------

export const ActionRefSchema = z.object({ scope: z.enum(['beat', 'element']), owner: z.string(), action: z.string() });

/** Algo que un jugador pide al máster desde su móvil. */
export const RequestSchema = z.object({
  id: z.string(),
  investigatorId: z.string(),
  /** accion: del guion · libre: con sus palabras · susurro: mensaje secreto al máster. */
  kind: z.enum(['accion', 'libre', 'susurro']),
  ref: ActionRefSchema.optional(),
  text: z.string().default(''),
  /** Acción improvisada que espera su tirada (id de `campaign.improv`). */
  improv: z.string().optional(),
  /** Con máster humano: lo que la aplicación propone contestar. */
  suggest: z.string().optional(),
  minute: z.number().int(),
});
export type TableRequest = z.infer<typeof RequestSchema>;

/** Tirada pedida por el máster. `result` llega del móvil del jugador (o del máster si es secreta). */
export const RollRequestSchema = z.object({
  id: z.string(),
  investigatorId: z.string(),
  stats: z.array(StatIdSchema).min(1),
  modifier: z.enum(['normal', 'ventaja', 'penalizacion']),
  reason: z.string(),
  /** Por qué hay ventaja o penalización. */
  note: z.string().optional(),
  /** El máster tira tras la pantalla: ni el jugador ni el tablero lo saben. */
  secret: z.boolean(),
  requestId: z.string().optional(),
  result: z
    .object({
      stat: StatIdSchema,
      value: z.number().int(),
      rolls: z.array(z.number().int()),
      kept: z.number().int(),
      degree: z.enum(['critico', 'exito', 'fallo', 'pifia']),
    })
    .optional(),
});
export type RollRequest = z.infer<typeof RollRequestSchema>;

/** Lo que enseña el tablero central. */
export const StageSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('plano') }),
  z.object({ kind: z.literal('arte'), art: z.string(), title: z.string().default('') }),
  z.object({ kind: z.literal('panorama') }),
  z.object({ kind: z.literal('documento'), id: z.string() }),
  z.object({ kind: z.literal('pista'), id: z.string() }),
  z.object({ kind: z.literal('teorias') }),
]);
export type Stage = z.infer<typeof StageSchema>;

/** Orden de sonido para el tablero. Cada `n` se ejecuta una sola vez. */
export const CueSchema = z.object({
  n: z.number().int(),
  speech: z.array(SpeechSchema).default([]),
  sting: z.enum(['telefono', 'golpe', 'campana', 'ninguno']).default('ninguno'),
  /** Muestra el texto en el tablero mientras se narra. */
  caption: z.boolean().default(true),
});
export type Cue = z.infer<typeof CueSchema>;

/** Último resultado aplicado: el máster decide si lo lee, lo proyecta o lo hace oír a uno solo. */
export const OutcomeCardSchema = z.object({
  id: z.string(),
  actorId: z.string(),
  title: z.string(),
  text: z.string(),
  speech: z.array(SpeechSchema),
  /** Ya lo ha oído, en su móvil, solo quien actuó. */
  privately: z.boolean().default(false),
});

/** Voto para dar por terminada la escena (los demás votos son ids de salidas). */
export const LEAVE_VOTE = '$terminar';

/** Voto para salir de la introducción y empezar a jugar (solo con director automático). */
export const READY_VOTE = '$listos';

/** Respuesta del director a una sola persona. Cada `n` se enseña (y se dice) una vez. */
export const ReplySchema = z.object({
  n: z.number().int(),
  /** Lo que el director ha entendido que dijo. */
  heard: z.string().default(''),
  text: z.string(),
  speech: z.array(SpeechSchema).default([]),
  /** Si hay duda: qué puede haber querido decir. Se contesta con el intent `escoger`. */
  options: z.array(z.object({ id: z.string(), label: z.string() })).default([]),
});
export type Reply = z.infer<typeof ReplySchema>;

/** Lo que puede hacer un jugador de palabra (mismo contrato que `Move` en understand/types.ts). */
export const MoveSchema = z.discriminatedUnion('do', [
  z.object({ do: z.literal('accion'), ref: ActionRefSchema, goTo: z.string().optional() }),
  z.object({ do: z.literal('mover'), zone: z.string() }),
  z.object({ do: z.literal('votar'), choice: z.string() }),
  z.object({ do: z.literal('nota'), to: z.string(), text: z.string() }),
  z.object({ do: z.literal('mostrar'), clue: z.string(), to: z.string().nullable() }),
  z.object({ do: z.literal('tirada'), roll: z.string(), rolls: z.array(z.number().int()), stat: z.string().optional() }),
  z.object({ do: z.literal('consulta'), about: z.enum(['opciones', 'lugar', 'pistas', 'estado', 'repetir', 'hora']) }),
]);

/** Algo que el director dice o enseña en el tablero. Se atienden en orden, de una en una. */
export const LineSchema = z.object({
  /** De qué se trata: «introduccion», «acto:…», «momento:…», «resultado», «pista:…», «aviso»… */
  id: z.string(),
  speech: z.array(SpeechSchema).default([]),
  sting: z.enum(['telefono', 'golpe', 'campana', 'ninguno']).default('ninguno'),
  /** Lo que enseña el tablero mientras tanto; sin ella, no cambia. */
  stage: StageSchema.optional(),
  /** Milisegundos que se deja en pantalla al terminar de decirlo. */
  hold: z.number().default(0),
});
export type Line = z.infer<typeof LineSchema>;

/**
 * Memoria del director automático (`src/engine/director/`). Se guarda con la
 * partida para seguir donde iba. Los tiempos son milisegundos del reloj real y
 * se ponen a cero al retomar (`resume`). Nunca sale en ninguna vista tal cual.
 */
export const DirectorSchema = z.object({
  paused: z.boolean().default(false),
  /** Lo que queda por decir. */
  queue: z.array(LineSchema).default([]),
  /** Lo que se está diciendo: orden de sonido `cue`, desde `since`; `until`, si ya solo se está enseñando. */
  current: z.object({ line: LineSchema, cue: z.number().int(), since: z.number(), until: z.number().nullable() }).nullable().default(null),
  /** Última narración, para repetirla. */
  last: z.array(LineSchema).default([]),
  /** Lo que ya se ha contado (ids de `Line`), para no contarlo dos veces. */
  told: z.array(z.string()).default([]),
  /** Momento anunciado en el tablero: va por detrás del real mientras se narra lo anterior. */
  beat: z.string().nullable().default(null),
  /** Momento que sigue a la última acción, en cuanto se termine de narrar. */
  next: z.string().nullable().default(null),
  /** Salida ya elegida por el grupo. */
  exit: z.string().nullable().default(null),
  /** Desde cuándo se espera cada cosa (tiradas, pruebas, mensajes sin abrir, votos). */
  waits: z.record(z.string(), z.number()).default({}),
  /** Desde cuándo falta cada investigador sin conexión. */
  away: z.record(z.string(), z.number()).default({}),
  /** Investigadores que la mesa ha dado por ausentes aunque su móvil siga conectado. */
  benched: z.array(z.string()).default([]),
  /** Última vez que alguien hizo algo, y la huella con que se detecta. */
  activity: z.number().default(0),
  mark: z.string().default(''),
  /** Con qué personaje hablaba cada investigador, y cuántas veces se ha dado cada respuesta improvisada. */
  talking: z.record(z.string(), z.string()).default({}),
  said: z.record(z.string(), z.number()).default({}),
  /** Indicaciones dadas desde la última actividad. */
  hints: z.number().int().default(0),
  /** Qué hace cada opción ofrecida a un jugador cuando había dudas. */
  choices: z.record(z.string(), z.array(z.object({ id: z.string(), label: z.string(), move: MoveSchema }))).default({}),
});
export type DirectorState = z.infer<typeof DirectorSchema>;

/** Lo que alguien cree que ha pasado. El juego no dice si acierta. */
export const TheorySchema = z.object({
  id: z.string(),
  by: z.string(),
  text: z.string(),
  clues: z.array(z.string()).default([]),
  votes: z.record(z.string(), z.enum(['creo', 'dudo'])).default({}),
  minute: z.number().int(),
});
export type Theory = z.infer<typeof TheorySchema>;

export const TableSchema = z.object({
  /** Código de la sala (el mismo aunque el máster cierre y vuelva a abrir). */
  room: z.string().default(''),
  /** Silla de cada dispositivo: id del dispositivo → id del jugador. */
  seats: z.record(z.string(), z.string()).default({}),
  /** Zona del plano en la que está cada investigador. */
  zones: z.record(z.string(), z.string()).default({}),
  /** Zonas ya pisadas: en el tablero se levanta la niebla. */
  explored: z.array(z.string()).default([]),
  /** El máster puede bloquear el movimiento libre de las fichas. */
  frozen: z.boolean().default(false),
  requests: z.array(RequestSchema).default([]),
  rolls: z.array(RollRequestSchema).default([]),
  /** Investigadores que deben elegir una reacción temporal. */
  reactions: z.array(z.string()).default([]),
  /** Momentos que el guion propone lanzar; decide el máster. */
  suggestions: z.array(z.string()).default([]),
  stage: StageSchema.default({ kind: 'plano' }),
  cue: CueSchema.nullable().default(null),
  outcome: OutcomeCardSchema.nullable().default(null),
  /** Última tirada pública, para enseñarla en el tablero. */
  lastRoll: z.object({ n: z.number().int(), investigatorId: z.string(), label: z.string(), kept: z.number().int(), degree: z.enum(['critico', 'exito', 'fallo', 'pifia']) }).nullable().default(null),
  /** Música elegida a mano por el máster (si no, la del momento). */
  mood: MoodSchema.nullable().default(null),
  /** Lo que el director automático contesta a cada investigador, solo en su móvil. */
  replies: z.record(z.string(), ReplySchema).default({}),
  /** Lo que propone cada investigador al decidir en grupo: id de una salida o `LEAVE_VOTE`. */
  votes: z.record(z.string(), z.string()).default({}),
  /** Tablero de teorías, común a toda la mesa. */
  theories: z.array(TheorySchema).default([]),
  /** Con cada secreto, los demás reciben un señuelo. */
  decoys: z.boolean().default(true),
  /** Memoria del director automático. */
  director: DirectorSchema.prefault({}),
});
export type TableState = z.infer<typeof TableSchema>;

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
  /** app: dirige el propio dispositivo del tablero · humano: dirige una persona con el móvil del máster. */
  director: z.enum(['app', 'humano']).default('humano'),
  diceMode: z.enum(['fisico', 'digital']).default('fisico'),
  /** Mesa para jugar solo o probar: basta un jugador en vez de tres. */
  solo: z.boolean().default(false),
  hidePrivateInLog: z.boolean().default(true),
  sound: z.boolean().default(true),
  volume: z.number().min(0).max(1).default(0.6),
  /** Volumen propio de la música y del ambiente (lluvia, reloj, fuego…), dentro del general. */
  musicVolume: z.number().min(0).max(1).default(0.7),
  ambience: z.boolean().default(true),
  ambienceVolume: z.number().min(0).max(1).default(0.7),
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
  phase: z.enum(['seleccion', 'introduccion', 'juego']),
  settings: SettingsSchema,
  players: z.array(PlayerSchema).max(6),
  investigators: z.array(InvestigatorStateSchema),
  campaign: z.object({
    id: z.string(),
    chapter: z.number().int(),
    sceneId: z.string(),
    beatId: z.string(),
    /** Escenas ya visitadas, en orden (incluida la actual). */
    scenesVisited: z.array(z.string()).default([]),
    /** Agenda: cuándo se llegó a cada sitio y qué prensa ha salido. */
    visits: z.array(z.object({ scene: z.string(), minute: z.number().int() })).default([]),
    news: z.array(z.object({ id: z.string(), minute: z.number().int() })).default([]),
    /** Reloj y acciones al entrar en la escena: base de `minutesAtLeast` y `doneCountAtLeast`. */
    sceneStart: z.object({ minutes: z.number().int(), done: z.number().int() }).default({ minutes: 0, done: 0 }),
    /** Portada de un acto nuevo en pantalla; la escena empieza al cerrarla. */
    interlude: z.string().nullable().default(null),
    /** Desenlace alcanzado (`beat.final`). */
    ended: z.string().nullable().default(null),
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
  table: TableSchema,
});
export type GameState = z.infer<typeof GameStateSchema>;
