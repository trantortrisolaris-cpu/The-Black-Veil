/**
 * Entonación para la voz del móvil.
 *
 * La síntesis de voz del sistema suena más natural si:
 *  - lee bien abreviaturas, horas y mayúsculas («Dr.», «n.º 9», «3:17», «F. WREN»);
 *  - dice frase a frase, con pausas propias (más largas tras «…» o una pregunta);
 *  - varía ligeramente el ritmo de una frase a otra, como hace una persona;
 *  - cambia velocidad, tono y volumen según la emoción (susurro, miedo, cansancio…)
 *    y el ambiente del momento (calma, tensión, horror).
 *  - no fuerza tonos extremos: el tono muy alto o muy bajo es lo que más suena a robot.
 *
 * Código puro: se prueba sin dispositivo.
 */
import type { Mood } from './content-schema';

export interface EmotionStyle {
  rate: number;
  pitch: number;
  volume: number;
  /** Multiplicador de las pausas. */
  pause: number;
}

export const EMOTIONS: Record<string, EmotionStyle> = {
  neutra: { rate: 1, pitch: 1, volume: 1, pause: 1 },
  calma: { rate: 0.96, pitch: 1, volume: 0.95, pause: 1.15 },
  misterio: { rate: 0.9, pitch: 0.98, volume: 0.9, pause: 1.45 },
  tension: { rate: 1.04, pitch: 1.01, volume: 1, pause: 0.85 },
  susurro: { rate: 0.86, pitch: 0.97, volume: 0.55, pause: 1.35 },
  miedo: { rate: 1.08, pitch: 1.05, volume: 0.9, pause: 0.8 },
  urgente: { rate: 1.12, pitch: 1.04, volume: 1, pause: 0.7 },
  cansado: { rate: 0.9, pitch: 0.97, volume: 0.9, pause: 1.25 },
  frio: { rate: 0.94, pitch: 0.97, volume: 1, pause: 1.15 },
  triste: { rate: 0.88, pitch: 0.96, volume: 0.85, pause: 1.35 },
  ironia: { rate: 0.95, pitch: 1.03, volume: 1, pause: 1.1 },
};

/** Emoción del narrador según el ambiente del momento. */
export const MOOD_EMOTION: Record<Mood, string> = {
  calma: 'calma',
  investigacion: 'neutra',
  tension: 'tension',
  horror: 'misterio',
  silencio: 'neutra',
};

export interface Phrase {
  text: string;
  rate: number;
  pitch: number;
  volume: number;
  /** Silencio tras la frase, en milisegundos. */
  pauseAfter: number;
}

// ------------------------------------------------------------- texto hablado

const UNITS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta'];

/** Número de 0 a 59 en palabras (para minutos y horas). */
export function numberWords(n: number): string {
  if (n < 30) return UNITS[n]!;
  const t = TENS[Math.floor(n / 10)]!;
  return n % 10 ? `${t} y ${n % 10 === 1 ? 'uno' : UNITS[n % 10]}` : t;
}

function timeWords(h: number, m: number): string {
  const hour = numberWords(h % 12 === 0 ? 12 : h % 12);
  if (m === 0) return `${hour} en punto`;
  if (m === 15) return `${hour} y cuarto`;
  if (m === 30) return `${hour} y media`;
  return `${hour} y ${m === 1 ? 'uno' : numberWords(m)}`;
}

const ABBREVIATIONS: [RegExp, string][] = [
  [/\bDr\.\s*/g, 'doctor '],
  [/\bDra\.\s*/g, 'doctora '],
  [/\bMrs\.\s*/g, 'mísis '],
  [/\bMr\.\s*/g, 'míster '],
  [/\bCapt\.\s*/g, 'capitán '],
  [/\bProf\.\s*/g, 'profesor '],
  [/\bSt\.\s*/g, 'san '],
  [/\bn\.º\s*/g, 'número '],
  [/\bnº\s*/g, 'número '],
  [/\bpág\.\s*/g, 'página '],
];

/** Prepara un texto para que la voz del sistema lo lea con naturalidad. */
export function normalizeForSpeech(text: string): string {
  let t = text;
  for (const [re, rep] of ABBREVIATIONS) t = t.replace(re, rep);
  // Horas: 3:17 → «tres y diecisiete».
  t = t.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h: string, m: string) => timeWords(Number(h), Number(m)));
  // Iniciales sueltas («F. Wren», «S. Crowe»): se leen como letra, sin pausa de punto.
  t = t.replace(/\b([A-ZÁÉÍÓÚ])\.\s+(?=[A-ZÁÉÍÓÚ])/g, '$1 ');
  // Palabras en mayúsculas: se leen como palabras, no letra a letra.
  // (Los números romanos, como «II», se dejan tal cual.)
  t = t.replace(/\b([A-ZÁÉÍÓÚÑÜ]{2,})\b/g, (w) => (/^[IVXLC]+$/.test(w) ? w : w.charAt(0) + w.slice(1).toLowerCase()));
  // Comillas y paréntesis no se pronuncian; la raya es una pausa breve.
  t = t.replace(/[«»“”"]/g, '').replace(/[()]/g, ', ').replace(/\s*—\s*/g, ', ');
  // Un paréntesis junto a otro signo no deja comas sueltas: «mire. (A ser posible, ella).»
  t = t.replace(/([.:;])\s*,\s*|([?!…])\s+,\s*/g, '$1$2 ').replace(/,\s+([.;:])/g, '$1').replace(/([.:;?!…]?)\s*,\s*$/, (_, end: string) => end || '.');
  return t.replace(/\s*,\s*(,\s*)+/g, ', ').replace(/\s+/g, ' ').replace(/^[\s,]+/, '').trim();
}

// ------------------------------------------------------------------ frases

const BASE_PAUSE: Record<string, number> = { '.': 380, '?': 460, '!': 420, '…': 780, ':': 260, ';': 260 };

/** Divide en frases conservando la puntuación final. */
export function sentences(text: string): string[] {
  const out: string[] = [];
  const re = /[^.!?…;:]+(?:[.!?…;:]+|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const s = m[0].trim();
    if (!s) continue;
    // Frases muy cortas («No.», «Nada.») se unen a la siguiente para no trocear.
    const prev = out[out.length - 1];
    if (prev && prev.length < 12 && !/[…?!]$/.test(prev)) out[out.length - 1] = `${prev} ${s}`;
    else out.push(s);
  }
  return out;
}

/**
 * Convierte un fragmento en frases con su entonación.
 * @param base tono y velocidad del personaje (y velocidad general).
 * @param emotion emoción del fragmento (o la del ambiente, para el narrador).
 * @param jitter variación aleatoria de 0 a 1 (inyectable para las pruebas).
 */
export function phrasesOf(text: string, base: { rate: number; pitch: number }, emotion = 'neutra', jitter: () => number = Math.random): Phrase[] {
  const style = EMOTIONS[emotion] ?? EMOTIONS.neutra!;
  const list = sentences(normalizeForSpeech(text));
  return list.map((s, i) => {
    const end = /[.!?…;:]$/.exec(s)?.[0] ?? '.';
    let rate = base.rate * style.rate;
    let pitch = base.pitch * style.pitch;
    // Las preguntas y exclamaciones suben un poco; los puntos suspensivos se demoran.
    if (end === '?') pitch *= 1.04;
    if (end === '!') {
      rate *= 1.05;
      pitch *= 1.03;
    }
    if (end === '…') rate *= 0.93;
    // Una persona no lee dos frases al mismo ritmo.
    rate *= 0.97 + jitter() * 0.06;
    // La última frase de un párrafo largo se dice algo más despacio.
    if (i === list.length - 1 && list.length > 2) rate *= 0.97;
    const pause = (BASE_PAUSE[end] ?? 380) * style.pause;
    return {
      text: s,
      rate: clamp(rate, 0.6, 1.6),
      pitch: clamp(pitch, 0.8, 1.25),
      volume: clamp(style.volume, 0.3, 1),
      pauseAfter: Math.round(i === list.length - 1 ? 0 : pause),
    };
  });
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}
