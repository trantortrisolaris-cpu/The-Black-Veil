/**
 * Texto hablado: quién dice cada fragmento de un párrafo.
 *
 * En el contenido, un párrafo con diálogo empieza por `@id ` (el hablante,
 * definido en el reparto de la campaña), opcionalmente con una emoción:
 * `@hargreaves:cansado `. Con `@narrador:susurro ` todo el párrafo lo dice el
 * narrador con esa emoción. Dentro de un párrafo con hablante:
 *  - lo que va entre comillas angulares «…» lo dice el hablante;
 *  - si el párrafo empieza por raya (—), sigue la convención del español:
 *    —diálogo —inciso del narrador—. Más diálogo.
 * Todo lo demás lo dice el narrador. Los párrafos sin marca son del narrador.
 *
 * Es código puro: lo usan la interfaz (para mostrar el texto sin la marca) y el
 * servicio de voz (para elegir la voz de cada fragmento).
 */

export const NARRATOR = 'narrador';

export interface SpeechSegment {
  /** Id del reparto: 'narrador' o el id de un personaje. */
  voice: string;
  text: string;
  /** Emoción con que se dice (ver prosody.ts). */
  emotion?: string;
}

const SPEAKER_RE = /^@([a-z0-9_]+)(?::([a-z]+))?\s+/;

/** Emoción declarada junto al hablante, si la hay. */
export function emotionOf(text: string): string | undefined {
  return SPEAKER_RE.exec(text)?.[2];
}

/** Hablante declarado al principio del texto, si lo hay. */
export function speakerOf(text: string): string | undefined {
  return SPEAKER_RE.exec(text)?.[1];
}

/** El texto tal como se muestra: sin la marca de hablante. */
export function stripSpeaker(text: string): string {
  return text.replace(SPEAKER_RE, '');
}

/** Limpia un fragmento: espacios, y la puntuación que queda colgando tras un inciso. */
function tidy(s: string): string {
  return s
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:]+/, '')
    .trim();
}

/** Divide un texto en fragmentos con su voz. */
export function splitSpeech(text: string): SpeechSegment[] {
  const speaker = speakerOf(text);
  const emotion = emotionOf(text);
  const body = stripSpeaker(text);
  if (!speaker || speaker === NARRATOR) {
    const t = tidy(body);
    return t ? [{ voice: NARRATOR, text: t, ...(emotion ? { emotion } : {}) }] : [];
  }

  const out: SpeechSegment[] = [];
  let buf = '';
  let voice = NARRATOR;
  const flush = () => {
    const t = tidy(buf);
    // Un fragmento hecho solo de puntuación no se dice.
    if (t && /[\p{L}\p{N}]/u.test(t)) {
      const last = out[out.length - 1];
      if (last && last.voice === voice) last.text = `${last.text} ${t}`;
      else out.push({ voice, text: t, ...(emotion && voice === speaker ? { emotion } : {}) });
    }
    buf = '';
  };

  const dashDialogue = body.trimStart().startsWith('—');
  let inQuote = false;
  let inIncise = false;
  if (dashDialogue) voice = speaker;

  for (let i = 0; i < body.length; i++) {
    const ch = body[i]!;
    if (ch === '«') {
      flush();
      inQuote = true;
      voice = speaker;
      continue;
    }
    if (ch === '»' && inQuote) {
      flush();
      inQuote = false;
      voice = dashDialogue && !inIncise ? speaker : NARRATOR;
      continue;
    }
    if (ch === '—' && dashDialogue && !inQuote) {
      if (i === 0 || body.slice(0, i).trim() === '') continue; // raya inicial
      flush();
      inIncise = !inIncise;
      voice = inIncise ? NARRATOR : speaker;
      continue;
    }
    buf += ch;
  }
  flush();
  return out;
}
