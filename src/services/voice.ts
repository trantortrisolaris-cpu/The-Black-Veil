/**
 * Voz del máster: el móvil narra en voz alta.
 *
 * - Primero busca la grabación de cada frase (voces neuronales con
 *   interpretación y sala propias; ver engine/narrative/recording.ts).
 * - Si una frase no está grabada (contenido nuevo, nombres inventados, voz grabada
 *   desactivada), la dice el motor de voz del sistema:
 * - En Android usa el motor nativo (Google TTS u otro instalado) mediante el
 *   plugin de Capacitor; en el navegador, la Web Speech API.
 * - Cada papel del reparto (narrador, inspector, portero…) tiene tono y
 *   velocidad propios y, si hay varias voces en español, una voz distinta.
 * - Se eligen primero las voces de más calidad del dispositivo (las «network»
 *   de Google, las «Natural» de Microsoft…), con respaldo local si fallan.
 * - Cada fragmento se dice frase a frase con la entonación de prosody.ts:
 *   pausas, preguntas, emoción del personaje y ambiente del momento.
 * - La asignación de voces es una preferencia del dispositivo (localStorage),
 *   no del estado de la partida.
 * - Nunca se narran en voz alta los secretos ni las notas privadas, salvo que
 *   el jugador lo pida dentro de la vista privada (con auriculares).
 */
import { Capacitor } from '@capacitor/core';
import { TextToSpeech, QueueStrategy, type SpeechSynthesisVoice } from '@capacitor-community/text-to-speech';
import type { Mood, VoiceProfile } from '../engine/narrative/content-schema';
import { EMOTIONS, MOOD_EMOTION, phrasesOf, type Phrase } from '../engine/narrative/prosody';
import { findRecording, presentation, unitsOf } from '../engine/narrative/recording';
import { playRecording, preloadRecording, recordingsAvailable, stopRecording } from './recordings';
import { NARRATOR, type SpeechSegment } from '../engine/narrative/speech-text';

export interface DeviceVoice {
  /** Posición en la lista del motor (lo que espera el plugin). */
  index: number;
  name: string;
  lang: string;
  uri: string;
  gender?: 'f' | 'm';
  /** Calidad estimada (más es mejor). */
  quality: number;
  /** Variante local de la misma voz, por si la de red falla sin conexión. */
  fallbackIndex?: number;
}

// Pistas de calidad en los nombres de las voces de Android, Windows, macOS y Chrome.
const HIGH_QUALITY = /network|online|natural|neural|wavenet|enhanced|premium|studio/i;
const LOW_QUALITY = /compact|espeak|eloquence|novelty/i;

function qualityOf(name: string, uri: string, local: boolean): number {
  const id = `${name} ${uri}`;
  let q = 0;
  if (HIGH_QUALITY.test(id)) q += 3;
  if (LOW_QUALITY.test(id)) q -= 3;
  if (/google/i.test(id)) q += 1;
  if (!local) q += 1;
  return q;
}

/** Código de timbre de una voz de Google («es-es-x-eed-network» → «es-es-x-eed»). */
function timbreOf(v: { name: string; uri: string }): string {
  return (v.uri || v.name).replace(/-(network|local)$/i, '').toLowerCase();
}

const PREFS_KEY = 'tbv:voces';

// Nombres habituales de voces en español (Microsoft, Apple, Google).
const FEMALE = /laura|helena|elvira|m[oó]nica|paulina|luc[ií]a|conchita|elena|marisol|sabina|abril|paloma|esperanza|teresa|ximena|dalia|elsa|ir[eé]ne|carmen|isabel|female|mujer|-eea-|-eec-|-eee-/i;
const MALE = /pablo|jorge|diego|enrique|[aá]lvaro|juan|carlos|ra[uú]l|dar[ií]o|gonzalo|arnau|tom[aá]s|alonso|jos[eé]|male|hombre|-eed-|-eef-/i;

function guessGender(name: string): 'f' | 'm' | undefined {
  if (FEMALE.test(name)) return 'f';
  if (MALE.test(name)) return 'm';
  return undefined;
}

let voicesCache: DeviceVoice[] | null = null;
let speaking = false;
let token = 0;
const listeners = new Set<(speaking: boolean) => void>();

function setSpeaking(on: boolean): void {
  if (speaking === on) return;
  speaking = on;
  listeners.forEach((l) => l(on));
}

/** Avisa cuando el móvil empieza o deja de hablar (p. ej., para bajar la música). */
export function onSpeakingChange(fn: (speaking: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isSpeaking(): boolean {
  return speaking;
}

const RECORDED_KEY = 'tbv:voz-grabada';

/** ¿Se usan las grabaciones incluidas? (preferencia del dispositivo; sí por defecto) */
export function recordedVoice(): boolean {
  return recordingsAvailable() && localStorage.getItem(RECORDED_KEY) !== 'no';
}

export function setRecordedVoice(on: boolean): void {
  localStorage.setItem(RECORDED_KEY, on ? 'si' : 'no');
}

/** ¿Puede narrar este dispositivo (con grabaciones o con la voz del sistema)? */
export function voiceAvailable(): boolean {
  return recordingsAvailable() || deviceVoiceAvailable();
}

/** ¿Tiene voz de sistema? */
export function deviceVoiceAvailable(): boolean {
  if (Capacitor.isNativePlatform()) return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/** Voces en español instaladas en el dispositivo (las de España primero). */
export async function spanishVoices(): Promise<DeviceVoice[]> {
  if (voicesCache && voicesCache.length) return voicesCache;
  if (!deviceVoiceAvailable()) return [];
  let list: SpeechSynthesisVoice[] = [];
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      list = (await TextToSpeech.getSupportedVoices()).voices;
    } catch {
      list = [];
    }
    if (list.length) break;
    // En algunos navegadores la lista llega con retraso.
    await new Promise((r) => setTimeout(r, 250));
  }
  const all: DeviceVoice[] = list.map((v, index) => ({
    index,
    name: v.name,
    lang: v.lang.replace('_', '-'),
    uri: v.voiceURI,
    gender: guessGender(`${v.name} ${v.voiceURI}`),
    quality: qualityOf(v.name, v.voiceURI, v.localService),
  }));
  const es = all.filter((v) => v.lang.toLowerCase().startsWith('es'));
  // Una entrada por timbre: la de más calidad, con la otra como respaldo.
  const byTimbre = new Map<string, DeviceVoice>();
  for (const v of es) {
    const k = timbreOf(v);
    const prev = byTimbre.get(k);
    if (!prev) byTimbre.set(k, v);
    else if (v.quality > prev.quality) byTimbre.set(k, { ...v, fallbackIndex: prev.index });
    else if (prev.fallbackIndex === undefined) prev.fallbackIndex = v.index;
  }
  const unique = [...byTimbre.values()];
  // España primero; dentro, la mejor calidad.
  unique.sort((a, b) => Number(b.lang === 'es-ES') - Number(a.lang === 'es-ES') || b.quality - a.quality);
  voicesCache = unique;
  return unique;
}

type Prefs = Record<string, string>; // id del papel → uri de la voz

function loadPrefs(): Prefs {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as Prefs;
  } catch {
    return {};
  }
}

export function setVoiceFor(roleId: string, uri: string | null): void {
  const p = loadPrefs();
  if (uri) p[roleId] = uri;
  else delete p[roleId];
  localStorage.setItem(PREFS_KEY, JSON.stringify(p));
}

/**
 * Voz asignada a cada papel. Respeta la elección del usuario; si no la hay,
 * reparte las voces instaladas según el timbre para que no suenen iguales. Con
 * alguna voz de España, solo esas: antes el mismo timbre que otro acento.
 */
export function assignVoices(cast: VoiceProfile[], voices: DeviceVoice[]): Record<string, DeviceVoice | undefined> {
  const prefs = loadPrefs();
  const out: Record<string, DeviceVoice | undefined> = {};
  if (!voices.length) return out;
  const spain = voices.filter((v) => v.lang.toLowerCase() === 'es-es');
  const near = spain.length ? spain : voices;
  // Primero las voces del timbre pedido; después las de timbre desconocido.
  const byGender = (g: 'f' | 'm') => {
    const pool = [...near.filter((v) => v.gender === g), ...near.filter((v) => !v.gender)];
    return pool.length ? pool : near;
  };
  const used: Record<'f' | 'm', number> = { f: 0, m: 0 };
  // El narrador elige primero: la primera voz de su timbre.
  const ordered = [...cast].sort((a, b) => Number(b.id === NARRATOR) - Number(a.id === NARRATOR));
  for (const role of ordered) {
    const chosen = prefs[role.id] ? voices.find((v) => v.uri === prefs[role.id]) : undefined;
    if (chosen) {
      out[role.id] = chosen;
      continue;
    }
    const pool = byGender(role.gender);
    out[role.id] = pool[used[role.gender] % pool.length];
    used[role.gender]++;
  }
  return out;
}

export interface NarrateOptions {
  cast: VoiceProfile[];
  speed?: number;
  /** Ambiente del momento: da el tono al narrador. */
  mood?: Mood;
  /** Nombres de los investigadores en juego (para usar las tomas genéricas si son inventados). */
  names?: string[];
  /** Solo se narra si es true (ajuste «narración en voz alta»). */
  enabled?: boolean;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Una frase lista para decirse: grabada (con su clave) o para la voz del sistema. */
interface Line {
  seg: SpeechSegment;
  text: string;
  key?: string;
}

function linesOf(segments: SpeechSegment[], opts: NarrateOptions): Line[] {
  const use = recordedVoice();
  return segments.flatMap((seg) =>
    unitsOf(seg).map((u) => ({ seg, text: u.text, key: use ? findRecording(u, recordingsAvailable.has, opts.names) : undefined })),
  );
}

/** Respiro entre frases grabadas: más largo al cambiar de voz y según la emoción. */
function breath(line: Line, next: Line | undefined, opts: NarrateOptions): number {
  if (!next) return 0;
  const emotion = line.seg.emotion ?? (line.seg.voice === NARRATOR ? MOOD_EMOTION[opts.mood ?? 'investigacion'] : 'neutra');
  const base = line.seg.voice !== next.seg.voice ? 260 : /[…]$/.test(line.text) ? 620 : /[?!]$/.test(line.text) ? 420 : 340;
  return base * (EMOTIONS[emotion]?.pause ?? 1);
}

async function sayLine(line: Line, opts: NarrateOptions, my: number): Promise<void> {
  if (line.key) {
    try {
      await playRecording(line.key, opts.speed ?? 1);
      return;
    } catch {
      if (my !== token) return; // interrumpida
      // El archivo no se pudo reproducir: lo dice la voz del sistema.
    }
  }
  if (!deviceVoiceAvailable()) return;
  const assigned = assignVoices(opts.cast, await spanishVoices());
  if (my !== token) return;
  await sayOne({ ...line.seg, text: line.text }, opts, assigned, my);
}

async function sayOne(seg: SpeechSegment, opts: NarrateOptions, assigned: Record<string, DeviceVoice | undefined>, my: number): Promise<void> {
  const role = opts.cast.find((c) => c.id === seg.voice) ?? opts.cast.find((c) => c.id === NARRATOR);
  const v = assigned[role?.id ?? NARRATOR];
  const emotion = seg.emotion ?? (seg.voice === NARRATOR ? MOOD_EMOTION[opts.mood ?? 'investigacion'] : 'neutra');
  const phrases = phrasesOf(seg.text, { rate: (role?.rate ?? 1) * (opts.speed ?? 1), pitch: role?.pitch ?? 1 }, emotion);
  for (const ph of phrases) {
    if (my !== token) return;
    await sayPhrase(ph, v, my);
    if (ph.pauseAfter && my === token) await sleep(ph.pauseAfter);
  }
}

async function sayPhrase(ph: Phrase, v: DeviceVoice | undefined, my: number): Promise<void> {
  // Algunos motores no avisan al terminar (o se cortan en textos largos): margen de seguridad.
  const estimate = (ph.text.length / 13 / ph.rate) * 1000 * 1.6 + 2500;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const safety = new Promise<void>((resolve) => (timer = setTimeout(resolve, estimate)));
  try {
    await Promise.race([speakNow(ph, v?.index, v?.lang), safety]);
  } catch (e) {
    // Si la voz de red falla (sin conexión), se repite con su variante local o la voz por defecto.
    if (my !== token) throw e;
    await Promise.race([speakNow(ph, v?.fallbackIndex, v?.lang), safety]);
  } finally {
    clearTimeout(timer);
  }
}

function speakNow(ph: Phrase, voiceIndex: number | undefined, lang = 'es-ES'): Promise<void> {
  return TextToSpeech.speak({
    text: ph.text,
    lang,
    rate: ph.rate,
    pitch: ph.pitch,
    volume: ph.volume,
    voice: voiceIndex,
    queueStrategy: QueueStrategy.Flush,
  });
}

async function run(segments: SpeechSegment[], opts: NarrateOptions): Promise<boolean> {
  const my = ++token;
  stopRecording();
  const lines = linesOf(segments, opts);
  setSpeaking(true);
  try {
    for (const [i, line] of lines.entries()) {
      if (my !== token) return false;
      const next = lines[i + 1];
      if (next?.key) preloadRecording(next.key);
      await sayLine(line, opts, my);
      const pause = breath(line, next, opts);
      if (pause && my === token) await sleep(pause);
    }
    return my === token;
  } catch {
    // Interrumpida (stop) o error del motor: se sigue jugando en silencio.
    return false;
  } finally {
    if (my === token) setSpeaking(false);
  }
}

/** Va trayendo las grabaciones de lo que está a punto de decirse. */
export function prepareVoices(segments: SpeechSegment[], names?: string[]): void {
  if (!recordedVoice()) return;
  for (const line of linesOf(segments, { cast: [], names })) if (line.key) preloadRecording(line.key);
}

let interruptions = 0;
let current: Promise<boolean> = Promise.resolve(true);

/**
 * Narra los fragmentos en orden, cada uno con su voz. Devuelve true si llegó
 * al final y false si se interrumpió (por hush() o por otra narración).
 * Con `queued`, espera a que termine lo que se está diciendo en vez de cortarlo.
 */
export function narrate(segments: SpeechSegment[], opts: NarrateOptions, queued = false): Promise<boolean> {
  if (opts.enabled === false || !voiceAvailable() || !segments.length) return Promise.resolve(false);
  let p: Promise<boolean>;
  if (queued) {
    const base = interruptions;
    p = current.catch(() => false).then(() => (base === interruptions ? run(segments, opts) : false));
  } else {
    interruptions++;
    p = run(segments, opts);
  }
  current = p;
  return p;
}

/** Calla al narrador inmediatamente. */
export function hush(): void {
  token++;
  interruptions++;
  setSpeaking(false);
  stopRecording();
  if (deviceVoiceAvailable()) void TextToSpeech.stop().catch(() => undefined);
}

/** Prueba una voz concreta (pantalla de reparto). */
export async function previewVoice(role: VoiceProfile, voice: DeviceVoice | undefined, speed = 1): Promise<void> {
  hush();
  const my = ++token;
  current = Promise.resolve(true);
  setSpeaking(true);
  try {
    if (recordedVoice()) {
      for (const line of linesOf([{ voice: role.id, text: presentation(role) }], { cast: [role] })) {
        if (my !== token) break;
        if (line.key) await playRecording(line.key, speed);
      }
      return;
    }
    for (const ph of phrasesOf(presentation(role), { rate: role.rate * speed, pitch: role.pitch }, 'neutra')) {
      if (my !== token) break;
      await sayPhrase(ph, voice, my);
      if (ph.pauseAfter) await sleep(ph.pauseAfter);
    }
  } catch {
    /* interrumpida */
  } finally {
    if (my === token) setSpeaking(false);
  }
}

/** Abre la instalación de voces del sistema (solo Android). */
export async function openVoiceInstall(): Promise<void> {
  if (Capacitor.isNativePlatform()) await TextToSpeech.openInstall().catch(() => undefined);
}
