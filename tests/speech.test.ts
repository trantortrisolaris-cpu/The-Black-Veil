/** Texto hablado: reparto de fragmentos entre narrador y personajes. */
import { describe, expect, it } from 'vitest';
import { getCampaign } from '../src/engine/narrative/campaign';
import { NARRATOR, speakerOf, splitSpeech, stripSpeaker } from '../src/engine/narrative/speech-text';

describe('splitSpeech', () => {
  it('sin marca, todo lo dice el narrador', () => {
    expect(splitSpeech('Llueve sobre «Hatton Row».')).toEqual([{ voice: NARRATOR, text: 'Llueve sobre «Hatton Row».' }]);
  });

  it('las comillas angulares son del hablante', () => {
    expect(splitSpeech('@dobbs «Sin la policía, no», dice Mr. Dobbs, y baja.')).toEqual([
      { voice: 'dobbs', text: 'Sin la policía, no' },
      { voice: NARRATOR, text: 'dice Mr. Dobbs, y baja.' },
    ]);
  });

  it('diálogo con raya e inciso del narrador', () => {
    expect(splitSpeech('@hargreaves —Inspector Hargreaves, Scotland Yard. —No se quita el sombrero—. Me han avisado.')).toEqual([
      { voice: 'hargreaves', text: 'Inspector Hargreaves, Scotland Yard.' },
      { voice: NARRATOR, text: 'No se quita el sombrero' },
      { voice: 'hargreaves', text: 'Me han avisado.' },
    ]);
  });

  it('narración con varias réplicas', () => {
    const s = splitSpeech('@hargreaves El inspector duda. «Media hora», concede. «Y no he estado aquí».');
    expect(s.map((x) => x.voice)).toEqual([NARRATOR, 'hargreaves', NARRATOR, 'hargreaves']);
    expect(s[3]!.text).toBe('Y no he estado aquí');
  });

  it('la marca no se muestra', () => {
    expect(stripSpeaker('@dobbs «Hola»')).toBe('«Hola»');
    expect(speakerOf('@voz_telefono Algo')).toBe('voz_telefono');
    expect(speakerOf('Sin marca')).toBeUndefined();
  });
});

describe('reparto de la campaña', () => {
  const campaign = getCampaign('habitacion17');
  const cast = new Set(campaign.cast.map((c) => c.id));

  function strings(x: unknown): string[] {
    if (typeof x === 'string') return [x];
    if (Array.isArray(x)) return x.flatMap(strings);
    if (x && typeof x === 'object') return Object.values(x).flatMap(strings);
    return [];
  }

  it('incluye al narrador', () => {
    expect(cast.has(NARRATOR)).toBe(true);
  });

  it('toda marca de hablante corresponde a alguien del reparto', () => {
    const speakers = strings(campaign).map(speakerOf).filter(Boolean);
    expect(speakers.length).toBeGreaterThan(5);
    for (const s of speakers) expect(cast.has(s!), `hablante desconocido: ${s}`).toBe(true);
  });

  it('las marcas solo aparecen al principio del texto', () => {
    for (const t of strings(campaign)) expect(stripSpeaker(t)).not.toMatch(/(^|\s)@[a-z_]+\s/);
  });
});

describe('emociones del contenido', () => {
  it('toda emoción marcada existe', async () => {
    const { EMOTIONS } = await import('../src/engine/narrative/prosody');
    const { emotionOf } = await import('../src/engine/narrative/speech-text');
    const all: string[] = [];
    const walk = (x: unknown): void => {
      if (typeof x === 'string') all.push(x);
      else if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === 'object') Object.values(x).forEach(walk);
    };
    walk(getCampaign('habitacion17'));
    const used = all.map(emotionOf).filter(Boolean) as string[];
    expect(used.length).toBeGreaterThan(5);
    for (const e of used) expect(EMOTIONS[e], `emoción desconocida: ${e}`).toBeDefined();
  });
});
