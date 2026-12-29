/**
 * Narración grabada: qué frases se graban y cómo se localiza cada grabación.
 *
 * Cada fragmento hablado se parte en unidades de una a tres frases. Cada unidad
 * se graba en `public/voice/<clave>.mp3` (en la web; el APK los descarga), donde la clave depende solo del papel
 * y del texto: si el contenido cambia, la clave deja de existir y el móvil lee
 * esa frase con la voz del sistema hasta que se vuelva a grabar
 * (`npm run voice:lines` + `scripts/voice/render.py`; ver docs/AUDIO.md).
 *
 * Código puro: lo comparten el reproductor, el estudio de grabación y las pruebas.
 */
import { DEGREE_LABEL } from '../rules/dice';
import type { Campaign } from './campaign';
import type { Mood } from './content-schema';
import { DIRECTOR_EMOTION, directorLines } from './director-lines';
import { MOOD_EMOTION, normalizeForSpeech, numberWords, sentences } from './prosody';
import { NARRATOR, splitSpeech, type SpeechSegment } from './speech-text';

/** Longitud orientativa de una unidad: suficiente para que la entonación respire. */
const MAX_UNIT = 170;

/** Cómo se nombra a un investigador con nombre propio inventado por la mesa. */
const GENERIC = 'uno de vosotros';

export interface VoiceUnit {
  voice: string;
  text: string;
  emotion?: string;
}

/** Unidades en que se dice un fragmento (frases ya normalizadas y agrupadas). */
export function unitsOf(seg: SpeechSegment): VoiceUnit[] {
  const out: string[] = [];
  for (const s of sentences(normalizeForSpeech(seg.text))) {
    const last = out[out.length - 1];
    if (last && last.length + s.length < MAX_UNIT) out[out.length - 1] = `${last} ${s}`;
    else out.push(s);
  }
  return out.map((text) => ({ voice: seg.voice, text, ...(seg.emotion ? { emotion: seg.emotion } : {}) }));
}

/** Clave estable de una unidad (cyrb53 en base 36). */
export function unitKey(voice: string, text: string): string {
  const str = `${voice}|${text.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/**
 * Clave de la grabación de una unidad, si existe. Con nombres de investigador
 * cambiados por la mesa, se usa la toma genérica («uno de vosotros empuja…»).
 */
export function findRecording(unit: VoiceUnit, has: (key: string) => boolean, names: string[] = []): string | undefined {
  const exact = unitKey(unit.voice, unit.text);
  if (has(exact)) return exact;
  let text = unit.text;
  for (const n of names) {
    const spoken = normalizeForSpeech(n);
    if (!spoken || text.replace(/[.\s]/g, '') === spoken.replace(/[.\s]/g, '')) continue; // solo el nombre: lo dice la voz del móvil
    text = text.split(spoken).join(GENERIC);
  }
  if (text === unit.text) return undefined;
  const generic = unitKey(unit.voice, text);
  return has(generic) ? generic : undefined;
}

export function rollLine(kept: number): string {
  return `El dado marca ${kept === 100 ? 'cien' : spokenNumber(kept)}.`;
}

/** 1–99 en palabras, en masculino. */
export function spokenNumber(n: number): string {
  if (n === 1) return 'uno';
  if (n < 60) return numberWords(n);
  const tens = ['sesenta', 'setenta', 'ochenta', 'noventa'][Math.floor(n / 10) - 6]!;
  const u = n % 10;
  return u ? `${tens} y ${u === 1 ? 'uno' : numberWords(u)}` : tens;
}

/** Todas las unidades que el máster puede llegar a decir en una campaña. */
export function allUnits(c: Campaign, investigators: string[], degrees: string[]): (VoiceUnit & { key: string })[] {
  const found = new Map<string, VoiceUnit & { key: string }>();
  const people = [...investigators, GENERIC];
  const addSegment = (seg: SpeechSegment, mood: Mood) => {
    const emotion = seg.emotion ?? (seg.voice === NARRATOR ? MOOD_EMOTION[mood] : 'neutra');
    for (const u of unitsOf(seg)) {
      const key = unitKey(u.voice, u.text);
      if (!found.has(key)) found.set(key, { ...u, emotion, key });
    }
  };
  /** Añade un texto del contenido, con cada persona posible en sus marcadores. */
  const add = (text: string, mood: Mood, split: (t: string) => SpeechSegment[] = splitSpeech) => {
    const marks = [...new Set(text.match(/\{(?:actor|noteAuthor|photoA|photoB)\}/g) ?? [])];
    if (!marks.length) return split(text).forEach((s) => addSegment(s, mood));
    for (const p of people) split(marks.reduce((t, m) => t.replaceAll(m, p), text)).forEach((s) => addSegment(s, mood));
  };
  const say = (voice: string, emotion?: string) => (text: string): SpeechSegment[] => [{ voice, text, ...(emotion ? { emotion } : {}) }];

  c.introduction.forEach((t) => add(t, 'calma', say(NARRATOR, 'misterio')));
  for (const act of c.acts) [...act.opening, ...act.recap].forEach((t) => add(t, 'calma', (x) => splitSpeech(x).map((seg) => (seg.voice === NARRATOR && !seg.emotion ? { ...seg, emotion: 'misterio' } : seg))));
  directorLines().forEach((t) => add(t, 'calma', say(NARRATOR, DIRECTOR_EMOTION)));
  for (const scene of c.scenes) {
    const action = (a: { result?: { text: string }; outcomes?: Record<string, { text: string } | undefined> }, mood: Mood) => {
      if (a.result?.text) add(a.result.text, mood);
      for (const o of Object.values(a.outcomes ?? {})) if (o?.text) add(o.text, mood);
    };
    for (const b of scene.beats) {
      const mood = b.mood ?? scene.mood;
      b.narration.forEach((t) => add(t, mood));
      b.actions.forEach((a) => action(a, mood));
    }
    for (const e of scene.elements) {
      add(e.description, 'horror');
      e.actions.forEach((a) => action(a, 'horror'));
    }
    add(scene.leave.essentialRecoveryText, 'horror');
  }
  for (const cl of c.clues) if (cl.type === 'esencial') add(`${cl.name}.`, 'horror');
  for (const d of c.documents) documentLines(d).forEach((t) => add(t, 'calma', say(d.reader ?? NARRATOR, d.reader ? undefined : 'misterio')));
  for (const m of c.privateMessages) [m.title, m.body].forEach((t) => add(t, 'horror', say(NARRATOR, 'misterio')));
  for (let n = 1; n <= 100; n++) add(rollLine(n), 'investigacion');
  degrees.forEach((d) => add(`${d}.`, 'investigacion'));
  for (const t of c.talks) {
    const lines = [t.look, t.greet, t.thanks, t.bye, t.unknown, t.again, t.threat, t.offended, t.calm, ...t.topics.map((x) => x.say)].flat();
    lines.forEach((x) => add(x, 'investigacion'));
  }
  for (const d of c.improv) [d.result, d.check?.exito, d.check?.fallo].forEach((r) => r?.say.forEach((x) => add(x, 'investigacion')));
  for (const v of c.cast) add(presentation(v), 'calma', say(v.id));
  return [...found.values()];
}

/** Lo que se puede oír en una escena (y las tiradas), para descargarlo con tiempo. */
export function sceneKeys(c: Campaign, sceneId: string, names: string[]): string[] {
  const only = { ...c, introduction: [], acts: [], scenes: c.scenes.filter((s) => s.id === sceneId), clues: [], documents: [], privateMessages: [], talks: [], improv: [], cast: [] };
  return allUnits(only, names, Object.values(DEGREE_LABEL)).map((u) => u.key);
}

/** Frase de muestra de cada papel en la pantalla del reparto. */
export function presentation(v: { name: string; description: string }): string {
  const name = v.name.replace(/^(Narrador|Inspector|Sargento)/, (t) => `el ${t.toLowerCase()}`).replace(/^Enfermera/, 'la enfermera').replace(/^Dr\./, 'el doctor');
  return `Soy ${name}. ${v.description}`;
}

/** Párrafos de un documento tal como se leen en voz alta (con marcadores). */
export function documentLines(doc: Campaign['documents'][number]): string[] {
  return [
    ...doc.body,
    ...(doc.list ?? []).map((item) => (item.startsWith('~~') ? 'Un nombre tachado, ilegible.' : item)),
    ...(doc.kind === 'carta' && doc.footer ? [doc.footer] : []),
  ]
    .map((p) => p.replace(/^—\s*/gm, '').replace(/\.?\n+/g, '. '))
    .filter(Boolean);
}
