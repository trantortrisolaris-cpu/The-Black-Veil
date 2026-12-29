/**
 * Esquema del contenido de campaña (DATA_MODEL.md §Contenido).
 *
 * El contenido es dato declarativo y serializable (sin funciones), validado con
 * Zod en las pruebas. Así lo puede leer el motor, lo puede documentar la mesa y,
 * en fases posteriores, se puede entregar a la IA como contexto del máster.
 *
 * Los textos admiten marcadores que el motor sustituye al narrar:
 *   {actor} {noteAuthor} {photoA} {photoB} {hora}
 */
import { z } from 'zod';
import { ATTRIBUTES, SKILL_IDS, type StatId } from '../rules/skills';
import { FlagValue, OperationSchema } from '../state/operations';

const SkillIdSchema = z.enum(SKILL_IDS as [string, ...string[]]);
const AttributeIdSchema = z.enum(ATTRIBUTES);
export const StatIdSchema = z.union([SkillIdSchema, AttributeIdSchema, z.literal('estabilidad')]) as unknown as z.ZodType<StatId, StatId>;

// ---------------------------------------------------------------------------
// Investigadores pregenerados
// ---------------------------------------------------------------------------

export const InvestigatorTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number().int(),
  pronouns: z.string(),
  profession: z.string(),
  personality: z.string(),
  background: z.string(),
  appearance: z.string(),
  /** Para recomendar perfiles complementarios con 3 jugadores. */
  role: z.enum(['investigacion', 'medicina', 'social_ocultismo']),
  attributes: z.record(AttributeIdSchema, z.number().int().min(1).max(100)),
  skills: z.partialRecord(SkillIdSchema, z.number().int().min(1).max(99)),
  highlighted: z.array(SkillIdSchema).min(1),
  hp: z.number().int().min(1),
  stability: z.number().int().min(45).max(70),
  money: z.number().int().min(0),
  items: z.array(z.object({ id: z.string(), name: z.string(), note: z.string().optional() })),
  motivation: z.string(),
  secret: z.string(),
  incompleteMemory: z.string(),
  personalQuestion: z.string(),
  bonds: z.array(z.object({ with: z.string(), text: z.string() })),
  portrait: z.object({ color: z.string(), accent: z.string(), emblem: z.string() }),
});
export type InvestigatorTemplate = z.infer<typeof InvestigatorTemplateSchema>;

// ---------------------------------------------------------------------------
// Pistas, documentos y mensajes privados
// ---------------------------------------------------------------------------

export const ClueDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Visible para jugadores. */
  location: z.string(),
  /** Texto visible por nivel de detalle alcanzado. */
  levels: z.object({ base: z.string(), detalle: z.string().optional(), critico: z.string().optional() }),
  document: z.string().optional(),
  // --- Solo para el máster (nunca se muestra a los jugadores) ---
  type: z.enum(['esencial', 'adicional', 'peligrosa', 'senuelo']),
  proves: z.string(),
  supports: z.array(z.string()),
  doesNotProve: z.string(),
  gmNotes: z.string().optional(),
});
export type ClueDef = z.infer<typeof ClueDefSchema>;

export const DocumentDefSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(['carta', 'nota', 'fotografia', 'agenda', 'telegrama', 'recorte', 'tarjeta']),
  /** Párrafos. Admiten marcadores. */
  body: z.array(z.string()),
  /** Firma, pie o reverso. */
  footer: z.string().optional(),
  /** Lista opcional (p. ej., nombres del reverso de la fotografía). */
  list: z.array(z.string()).optional(),
  /** Quién lo lee en voz alta (id del reparto); por defecto, el narrador. */
  reader: z.string().optional(),
});
export type DocumentDef = z.infer<typeof DocumentDefSchema>;

export const PrivateMessageDefSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  /** Ilustración que solo ve quien recibe la nota («privadas/…»). */
  art: z.string().optional(),
});
export type PrivateMessageDef = z.infer<typeof PrivateMessageDefSchema>;

// ---------------------------------------------------------------------------
// Condiciones, acciones, elementos, momentos (beats) y sucesos
// ---------------------------------------------------------------------------

/** `minutesAtLeast` y `doneCountAtLeast` cuentan desde que empezó la escena actual. */
export type Condition =
  | { flag: string; equals?: z.infer<typeof FlagValue> }
  | { notFlag: string }
  | { clue: string }
  | { done: string }
  | { minutesAtLeast: number }
  | { doneCountAtLeast: number }
  | { present: string }
  | { all: Condition[] }
  | { any: Condition[] }
  /** Se cumplen al menos `atLeast` de las condiciones de `of` (p. ej. cuatro pistas de siete). */
  | { atLeast: number; of: Condition[] };

export const ConditionSchema: z.ZodType<Condition> = z.lazy(() =>
  z.union([
    z.object({ flag: z.string(), equals: FlagValue.optional() }).strict(),
    z.object({ notFlag: z.string() }).strict(),
    z.object({ clue: z.string() }).strict(),
    z.object({ done: z.string() }).strict(),
    z.object({ minutesAtLeast: z.number() }).strict(),
    z.object({ doneCountAtLeast: z.number() }).strict(),
    z.object({ present: z.string() }).strict(),
    z.object({ all: z.array(ConditionSchema) }).strict(),
    z.object({ any: z.array(ConditionSchema) }).strict(),
    z.object({ atLeast: z.number().int().min(1), of: z.array(ConditionSchema) }).strict(),
  ]),
);

export const OutcomeSchema = z.object({
  text: z.string(),
  ops: z.array(OperationSchema).default([]),
  /** Suena el móvil de quien actúa y solo esa persona oye la voz. El momento siguiente lo lanza el máster. */
  call: z.boolean().optional(),
});
export type Outcome = z.input<typeof OutcomeSchema>;

export const ActionDefSchema = z.object({
  id: z.string(),
  label: z.string(),
  hint: z.string().optional(),
  /** Otras formas de pedirlo de palabra («forzar la cerradura», «echar la puerta abajo»). */
  keywords: z.array(z.string()).default([]),
  kind: z.enum(['check', 'free']),
  /** Habilidades válidas; la primera es la sugerida. El jugador puede argumentar otra. */
  skills: z.array(StatIdSchema).optional(),
  /** Sugerencia de ventaja/penalización con su motivo; la mesa decide. */
  modifierHint: z.object({ modifier: z.enum(['ventaja', 'penalizacion']), reason: z.string() }).optional(),
  /** Minutos de juego que consume la acción (además de los que añadan los resultados). */
  time: z.number().int().min(0).default(5),
  /** Si es false, la acción puede repetirse. */
  once: z.boolean().default(true),
  requires: ConditionSchema.optional(),
  /** Si no se cumple `requires`, se muestra deshabilitada con este texto (si no, se oculta). */
  lockedHint: z.string().optional(),
  /** Para kind = 'check'. Si falta critico se usa exito; si falta pifia se usa fallo. */
  outcomes: z
    .object({ critico: OutcomeSchema.optional(), exito: OutcomeSchema, fallo: OutcomeSchema, pifia: OutcomeSchema.optional() })
    .optional(),
  /** Para kind = 'free'. */
  result: OutcomeSchema.optional(),
});
export type ActionDef = z.input<typeof ActionDefSchema>;

export const ElementDefSchema = z.object({
  id: z.string(),
  label: z.string(),
  /** Descripción visible al acercarse (sin tirada). */
  description: z.string(),
  /** Posición en el plano SVG (0–100). */
  map: z.object({ x: z.number(), y: z.number() }),
  /** Posición (en %) sobre la panorámica de la escena, si la tiene. */
  view: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).optional(),
  icon: z.string(),
  /** Otros nombres con los que un jugador puede referirse a él. */
  keywords: z.array(z.string()).default([]),
  /** Zona del tablero desde la que se puede examinar. */
  zone: z.string().optional(),
  /** Posición (en %) sobre el plano ilustrado del tablero. */
  pin: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).optional(),
  visibleIf: ConditionSchema.optional(),
  actions: z.array(ActionDefSchema),
});
export type ElementDef = z.input<typeof ElementDefSchema>;

/** Estado de ánimo musical de una escena o momento. */
export const MoodSchema = z.enum(['calma', 'investigacion', 'tension', 'horror', 'silencio']);
export type Mood = z.infer<typeof MoodSchema>;

export const BeatDefSchema = z.object({
  id: z.string(),
  title: z.string(),
  narration: z.array(z.string()).min(1),
  /** Consejos de dirección, solo para el máster. */
  gm: z.array(z.string()).default([]),
  /** Operaciones al entrar en el momento (una sola vez). */
  onEnter: z.array(OperationSchema).default([]),
  /** Acciones propias del momento (además de los elementos si exploration = true). */
  actions: z.array(ActionDefSchema).default([]),
  /** Si true, los elementos del escenario están disponibles para examinar. */
  exploration: z.boolean().default(false),
  /** Sonido característico puntual al entrar. */
  sting: z.enum(['telefono', 'golpe', 'campana', 'ninguno']).default('ninguno'),
  /** Estado de ánimo de la música; si falta, el de la escena. */
  mood: MoodSchema.optional(),
  /** Si true, es el cierre de la escena: desde aquí se toman las salidas (`scene.exits`). */
  ending: z.boolean().default(false),
  /** Si está, este momento es un desenlace: la campaña termina con él. */
  final: z.object({ id: z.string(), title: z.string() }).optional(),
});
export type BeatDef = z.input<typeof BeatDefSchema>;

export const EventDefSchema = z.object({
  id: z.string(),
  /** Se comprueba tras cada acción; el primero que se cumpla interrumpe la exploración. */
  trigger: ConditionSchema,
  beat: z.string(),
});

/** Camino hacia otra escena. Con una sola salida abierta se sigue; con varias, elige el grupo. */
export const ExitDefSchema = z.object({
  id: z.string(),
  label: z.string(),
  hint: z.string().optional(),
  scene: z.string(),
  /** Minutos de juego que lleva llegar (pueden ser días). */
  minutes: z.number().int().min(0).default(0),
  /** Hora de llegada («23:50»): tras `minutes`, el reloj avanza hasta la próxima vez que sea esa hora. */
  arrive: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  requires: ConditionSchema.optional(),
  lockedHint: z.string().optional(),
  /** Flag que queda puesto al tomarla: así una votación decide algo más que el destino. */
  flag: z.object({ key: z.string(), value: z.union([z.boolean(), z.string()]) }).optional(),
  keywords: z.array(z.string()).default([]),
});
export type ExitDef = z.input<typeof ExitDefSchema>;

export const SceneDefSchema = z.object({
  id: z.string(),
  title: z.string(),
  location: z.string(),
  ambience: z.array(z.enum(['lluvia', 'reloj', 'dron', 'fuego', 'viento', 'tren'])),
  mood: MoodSchema.default('investigacion'),
  /** Ilustración panorámica explorable («escenas/…») y el punto (en %) hacia el que se mira al entrar. */
  panorama: z.object({ art: z.string(), start: z.number().min(0).max(100) }).optional(),
  /** Tablero: plano ilustrado y zonas por las que se mueven las fichas. */
  board: z
    .object({
      art: z.string(),
      /** Zona en la que empiezan las fichas. */
      start: z.string(),
      zones: z.array(
        z.object({
          id: z.string(),
          label: z.string(),
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
          /** Radios (en %) de la zona iluminada. */
          rx: z.number(),
          ry: z.number(),
          requires: ConditionSchema.optional(),
          lockedHint: z.string().optional(),
          keywords: z.array(z.string()).default([]),
        }),
      ),
    })
    .optional(),
  startBeat: z.string(),
  beats: z.array(BeatDefSchema),
  elements: z.array(ElementDefSchema),
  events: z.array(EventDefSchema),
  /** Acción de «dar por terminada la escena»; garantiza las pistas esenciales. */
  leave: z.object({ label: z.string(), requires: ConditionSchema, beat: z.string(), essentialRecoveryText: z.string() }),
  exits: z.array(ExitDefSchema).default([]),
});
export type SceneDef = z.input<typeof SceneDefSchema>;

/** Voz de un personaje (o del narrador) para la síntesis de voz del móvil. */
export const VoiceProfileSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/),
  name: z.string(),
  /** Preferencia de timbre; se usa para elegir entre las voces instaladas. */
  gender: z.enum(['f', 'm']),
  /** Tono relativo (1 = normal). */
  pitch: z.number().min(0.5).max(1.6),
  /** Velocidad relativa (1 = normal). */
  rate: z.number().min(0.6).max(1.4),
  description: z.string(),
});
export type VoiceProfile = z.infer<typeof VoiceProfileSchema>;

/** Acto (capítulo) de la campaña: agrupa escenas y se abre con una portada narrada. */
export const ActDefSchema = z.object({
  id: z.string(),
  number: z.number().int().min(1),
  title: z.string(),
  /** Narración de apertura, con la portada en el tablero. En el acto I la sustituye la introducción. */
  opening: z.array(z.string()),
  /** «Anteriormente…»: para retomar la campaña otro día. */
  recap: z.array(z.string()).default([]),
  scenes: z.array(z.string()).min(1),
});
export type ActDef = z.input<typeof ActDefSchema>;

/** Lo que un personaje contesta sobre un tema. */
export const TopicDefSchema = z.object({
  id: z.string(),
  /** Palabras o giros que llevan a este tema. */
  keywords: z.array(z.string()).min(1),
  /** Solo en estas escenas (si falta, en todas). */
  scenes: z.array(z.string()).optional(),
  requires: ConditionSchema.optional(),
  /** La primera vez, la segunda… Párrafos con su marca de hablante. */
  say: z.array(z.string()).min(1),
  /** Consecuencias, la primera vez que se dice. */
  ops: z.array(OperationSchema).default([]),
});

/** Conversación libre con un personaje: lo que sale cuando nadie ha elegido una acción del guion. */
export const TalkDefSchema = z.object({
  /** Único. Es también su voz del reparto, salvo que se diga otra. */
  id: z.string(),
  voice: z.string().optional(),
  /** Cómo se le puede llamar. */
  keywords: z.array(z.string()).min(1),
  /** Dónde está: en esos momentos, o mientras se vea ese elemento al explorar; sin ninguno de los dos, en toda la escena. */
  where: z.array(z.object({ scene: z.string(), beats: z.array(z.string()).optional(), element: z.string().optional() })).min(1),
  topics: z.array(TopicDefSchema),
  look: z.array(z.string()).min(1),
  greet: z.array(z.string()).min(1),
  thanks: z.array(z.string()).min(1),
  bye: z.array(z.string()).min(1),
  /** No sabe de qué le hablan. */
  unknown: z.array(z.string()).min(2),
  /** Ya lo ha contado todo sobre eso. */
  again: z.array(z.string()).min(1),
  /** Le han amenazado o insultado; desde entonces no contesta (`offended`) hasta que se disculpen (`calm`). */
  threat: z.array(z.string()).min(1),
  offended: z.array(z.string()).min(1),
  calm: z.array(z.string()).min(1),
});
export type TalkDef = z.input<typeof TalkDefSchema>;

const ImprovOutcomeSchema = z.object({ say: z.array(z.string()).min(1), minutes: z.number().int().min(0).default(2), ops: z.array(OperationSchema).default([]) });
/** Respuesta del máster a algo que no está en el guion. */
export const ImprovDefSchema = z.object({
  id: z.string(),
  /** Familias o sentidos de los verbos (understand/synonyms.ts). */
  on: z.array(z.string()).default([]),
  /** Si las lleva, hay que nombrar alguna. */
  keywords: z.array(z.string()).default([]),
  scenes: z.array(z.string()).optional(),
  /** Solo si hay algún personaje delante (true) o si no lo hay (false). */
  company: z.boolean().optional(),
  /** Sin tirada: qué ocurre. */
  result: ImprovOutcomeSchema.optional(),
  /** Con tirada: con qué, y qué ocurre según salga. */
  check: z.object({ label: z.string(), stats: z.array(StatIdSchema).min(1), exito: ImprovOutcomeSchema, fallo: ImprovOutcomeSchema }).optional(),
});
export type ImprovDef = z.input<typeof ImprovDefSchema>;

/** Un sitio real en el plano de Londres (en % del dibujo). */
export const PlaceDefSchema = z.object({
  scene: z.string(),
  name: z.string(),
  area: z.string(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  /** Lado del rótulo, para que no se pisen. */
  side: z.enum(['izq', 'der']).default('der'),
  /** Cuándo se puede ir, en palabras. La espera la calcula `ExitDef.arrive`. */
  hours: z.string().optional(),
});
export type PlaceDef = z.input<typeof PlaceDefSchema>;

/** Algo que ocurre un día a una hora, estén donde estén: la prensa de la mañana. */
export const NewsDefSchema = z.object({
  id: z.string(),
  /** Días desde el comienzo (0 es el primero). */
  day: z.number().int().min(0),
  at: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  document: z.string(),
});
export type NewsDef = z.input<typeof NewsDefSchema>;

export const CampaignDefSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  startTime: z.string(),
  introduction: z.array(z.string()),
  invitationDocument: z.string(),
  acts: z.array(ActDefSchema).min(1),
  scenes: z.array(SceneDefSchema),
  clues: z.array(ClueDefSchema),
  documents: z.array(DocumentDefSchema),
  privateMessages: z.array(PrivateMessageDefSchema),
  /** Reparto de voces: el narrador ('narrador') y cada personaje que habla. */
  cast: z.array(VoiceProfileSchema),
  /** Conversación libre con los personajes. */
  talks: z.array(TalkDefSchema).default([]),
  /** Respuestas a lo que no está en el guion; gana la más concreta. */
  improv: z.array(ImprovDefSchema).default([]),
  /** Plano de la ciudad y calendario. */
  places: z.array(PlaceDefSchema).default([]),
  news: z.array(NewsDefSchema).default([]),
  npcs: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      age: z.number().int().optional(),
      description: z.string(),
      voice: z.string(),
      goal: z.string(),
      fear: z.string(),
      knows: z.array(z.string()),
      lies: z.array(z.string()),
      ifIgnored: z.string(),
      canChangeMind: z.string(),
    }),
  ),
});
export type CampaignDef = z.input<typeof CampaignDefSchema>;
