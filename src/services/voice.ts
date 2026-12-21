/**
 * Voz del máster: el móvil narra en voz alta con el motor de voz del sistema.
 *
 * - En Android usa el motor nativo (Google TTS u otro instalado) mediante el
 *   plugin de Capacitor; en el navegador, la Web Speech API.
 * - Cada papel del reparto (narrador, inspector, portero…) tiene tono y
 *   velocidad propios y, si hay varias voces en español, una voz distinta.
 * - La asignación de voces es una preferencia del dispositivo (localStorage),
 *   no del estado de la partida.
 * - Nunca se narran en voz alta los secretos ni las notas privadas, salvo que
 *   el jugador lo pida dentro de la vista privada (con auriculares).
 */
import { Capacitor } from '@capacitor/core';
import { TextToSpeech, QueueStrategy, type SpeechSynthesisVoice } from '@capacitor-community/text-to-speech';
import type { VoiceProfile } from '../engine/narrative/content-schema';
import { NARRATOR, type SpeechSegment } from '../engine/narrative/speech-text';

export interface DeviceVoice {
  /** Posición en la lista del motor (lo que espera el plugin). */
  index: number;
  name: string;
  lang: string;
  uri: string;
  gender?: 'f' | 'm';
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

/** ¿Puede hablar este dispositivo? */
export function voiceAvailable(): boolean {
  if (Capacitor.isNativePlatform()) return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/** Voces en español instaladas en el dispositivo (las de España primero). */
export async function spanishVoices(): Promise<DeviceVoice[]> {
  if (voicesCache && voicesCache.length) return voicesCache;
  if (!voiceAvailable()) return [];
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
  const all = list.map((v, index) => ({ index, name: v.name, lang: v.lang.replace('_', '-'), uri: v.voiceURI, gender: guessGender(`${v.name} ${v.voiceURI}`) }));
  const es = all.filter((v) => v.lang.toLowerCase().startsWith('es'));
  es.sort((a, b) => Number(b.lang === 'es-ES') - Number(a.lang === 'es-ES'));
  voicesCache = es;
  return es;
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
 * reparte las voces instaladas según el timbre para que no suenen iguales.
 */
export function assignVoices(cast: VoiceProfile[], voices: DeviceVoice[]): Record<string, DeviceVoice | undefined> {
  const prefs = loadPrefs();
  const out: Record<string, DeviceVoice | undefined> = {};
  if (!voices.length) return out;
  // Primero las voces del timbre pedido; después las de timbre desconocido.
  const byGender = (g: 'f' | 'm') => {
    const pool = [...voices.filter((v) => v.gender === g), ...voices.filter((v) => !v.gender)];
    return pool.length ? pool : voices;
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
  /** Solo se narra si es true (ajuste «narración en voz alta»). */
  enabled?: boolean;
}

async function sayOne(seg: SpeechSegment, opts: NarrateOptions, assigned: Record<string, DeviceVoice | undefined>): Promise<void> {
  const role = opts.cast.find((c) => c.id === seg.voice) ?? opts.cast.find((c) => c.id === NARRATOR);
  const v = assigned[role?.id ?? NARRATOR];
  // Algunos motores no avisan al terminar (o se cortan en textos largos): margen de seguridad.
  const rate = Math.max(0.5, Math.min(2, (role?.rate ?? 1) * (opts.speed ?? 1)));
  const estimate = (seg.text.length / 13 / rate) * 1000 * 1.6 + 2500;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const safety = new Promise<void>((resolve) => (timer = setTimeout(resolve, estimate)));
  await Promise.race([speakNow(seg, role, v, rate), safety]).finally(() => clearTimeout(timer));
}

function speakNow(seg: SpeechSegment, role: VoiceProfile | undefined, v: DeviceVoice | undefined, rate: number): Promise<void> {
  return TextToSpeech.speak({
    text: seg.text,
    lang: v?.lang ?? 'es-ES',
    rate,
    pitch: role?.pitch ?? 1,
    volume: 1,
    voice: v?.index,
    queueStrategy: QueueStrategy.Flush,
  });
}

async function run(segments: SpeechSegment[], opts: NarrateOptions): Promise<boolean> {
  const my = ++token;
  const assigned = assignVoices(opts.cast, await spanishVoices());
  if (my !== token) return false;
  setSpeaking(true);
  try {
    for (const seg of segments) {
      if (my !== token) return false;
      await sayOne(seg, opts, assigned);
    }
    return my === token;
  } catch {
    // Interrumpida (stop) o error del motor: se sigue jugando en silencio.
    return false;
  } finally {
    if (my === token) setSpeaking(false);
  }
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
  if (voiceAvailable()) void TextToSpeech.stop().catch(() => undefined);
}

/** Prueba una voz concreta (pantalla de reparto). */
export async function previewVoice(role: VoiceProfile, voice: DeviceVoice | undefined, speed = 1): Promise<void> {
  hush();
  const my = ++token;
  current = Promise.resolve(true);
  setSpeaking(true);
  try {
    await TextToSpeech.speak({
      text: `Soy ${role.name}. ${role.description}`,
      lang: voice?.lang ?? 'es-ES',
      rate: role.rate * speed,
      pitch: role.pitch,
      voice: voice?.index,
      queueStrategy: QueueStrategy.Flush,
    });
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
