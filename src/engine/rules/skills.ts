/**
 * Atributos y catálogo de habilidades (RULES.md §3.4–3.5).
 *
 * Cada habilidad deriva de un atributo. Si una ficha no define un porcentaje
 * para una habilidad, su valor base es ⌊atributo / 4⌋ (mínimo 5).
 */

export const ATTRIBUTES = ['fisico', 'agilidad', 'intelecto', 'voluntad', 'presencia', 'percepcion'] as const;
export type AttributeId = (typeof ATTRIBUTES)[number];

export const ATTRIBUTE_LABEL: Record<AttributeId, string> = {
  fisico: 'Físico',
  agilidad: 'Agilidad',
  intelecto: 'Intelecto',
  voluntad: 'Voluntad',
  presencia: 'Presencia',
  percepcion: 'Percepción',
};

interface SkillDef {
  label: string;
  attribute: AttributeId;
}

export const SKILLS = {
  antropologia: { label: 'Antropología', attribute: 'intelecto' },
  arqueologia: { label: 'Arqueología', attribute: 'intelecto' },
  arte_falsificacion: { label: 'Arte y falsificación', attribute: 'percepcion' },
  atletismo: { label: 'Atletismo', attribute: 'fisico' },
  buscar_examinar: { label: 'Buscar / Examinar', attribute: 'percepcion' },
  ciencias_naturales: { label: 'Ciencias naturales', attribute: 'intelecto' },
  cerrajeria: { label: 'Cerrajería', attribute: 'agilidad' },
  disfraz: { label: 'Disfraz', attribute: 'presencia' },
  elocuencia: { label: 'Elocuencia', attribute: 'presencia' },
  empatia: { label: 'Empatía', attribute: 'percepcion' },
  historia: { label: 'Historia', attribute: 'intelecto' },
  idiomas: { label: 'Idiomas', attribute: 'intelecto' },
  investigacion_documental: { label: 'Investigación documental', attribute: 'intelecto' },
  investigacion_policial: { label: 'Investigación policial', attribute: 'percepcion' },
  medicina: { label: 'Medicina', attribute: 'intelecto' },
  ocultismo: { label: 'Ocultismo', attribute: 'intelecto' },
  persuasion: { label: 'Persuasión', attribute: 'presencia' },
  primeros_auxilios: { label: 'Primeros auxilios', attribute: 'intelecto' },
  psicologia: { label: 'Psicología', attribute: 'percepcion' },
  quimica: { label: 'Química', attribute: 'intelecto' },
  sigilo: { label: 'Sigilo', attribute: 'agilidad' },
  supervivencia: { label: 'Supervivencia', attribute: 'fisico' },
  trato_social: { label: 'Trato social', attribute: 'presencia' },
  armas_fuego: { label: 'Usar armas de fuego', attribute: 'agilidad' },
  armas_cuerpo: { label: 'Usar armas cuerpo a cuerpo', attribute: 'fisico' },
  conducir_equitacion: { label: 'Conducir / Equitación', attribute: 'agilidad' },
  contabilidad: { label: 'Contabilidad', attribute: 'intelecto' },
  fotografia: { label: 'Fotografía', attribute: 'intelecto' },
  teologia: { label: 'Teología', attribute: 'intelecto' },
} as const satisfies Record<string, SkillDef>;

export type SkillId = keyof typeof SKILLS;
export const SKILL_IDS = Object.keys(SKILLS) as SkillId[];

/** Pruebas que no usan una habilidad sino un atributo o la Estabilidad. */
export type StatId = SkillId | AttributeId | 'estabilidad';

export function isSkillId(id: string): id is SkillId {
  return id in SKILLS;
}

export function isAttributeId(id: string): id is AttributeId {
  return (ATTRIBUTES as readonly string[]).includes(id);
}

export function statLabel(id: StatId): string {
  if (id === 'estabilidad') return 'Estabilidad';
  if (isAttributeId(id)) return ATTRIBUTE_LABEL[id];
  return SKILLS[id].label;
}

export function baseSkillValue(attributeValue: number): number {
  return Math.max(5, Math.floor(attributeValue / 4));
}
