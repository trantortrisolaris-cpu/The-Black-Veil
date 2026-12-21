/** Entonación de la voz del móvil. */
import { describe, expect, it } from 'vitest';
import { normalizeForSpeech, numberWords, phrasesOf, sentences } from '../src/engine/narrative/prosody';
import { splitSpeech } from '../src/engine/narrative/speech-text';

describe('normalizeForSpeech', () => {
  it('lee abreviaturas, horas y mayúsculas', () => {
    expect(normalizeForSpeech('Mr. Dobbs y el Dr. Crowe, en el n.º 9.')).toBe('míster Dobbs y el doctor Crowe, en el número 9.');
    expect(normalizeForSpeech('«Hollow Halt — 3:17»')).toBe('Hollow Halt, tres y diecisiete');
    expect(normalizeForSpeech('F. WREN — NOTARIO')).toBe('F Wren, Notario');
    expect(normalizeForSpeech('Capítulo II')).toBe('Capítulo II');
    expect(normalizeForSpeech('a las 9:00')).toBe('a las nueve en punto');
  });
  it('números en palabras', () => {
    expect(numberWords(17)).toBe('diecisiete');
    expect(numberWords(21)).toBe('veintiuno');
    expect(numberWords(45)).toBe('cuarenta y cinco');
  });
});

describe('frases', () => {
  it('divide por frases y une las muy cortas', () => {
    expect(sentences('No. Nadie se mueve. ¿Quién llama? Silencio…')).toEqual(['No. Nadie se mueve.', '¿Quién llama?', 'Silencio…']);
  });

  it('las preguntas suben de tono y los puntos suspensivos se demoran', () => {
    const half = () => 0.5;
    const [q, dots] = phrasesOf('¿Quién anda ahí? Nadie contesta…', { rate: 1, pitch: 1 }, 'neutra', half);
    expect(q!.pitch).toBeGreaterThan(1);
    expect(q!.pauseAfter).toBeGreaterThan(0);
    expect(dots!.rate).toBeLessThan(q!.rate);
  });

  it('el susurro es más lento, más bajo y con más pausa que la urgencia', () => {
    const t = 'Primera frase larga aquí. Segunda frase larga aquí.';
    const [s] = phrasesOf(t, { rate: 1, pitch: 1 }, 'susurro', () => 0.5);
    const [u] = phrasesOf(t, { rate: 1, pitch: 1 }, 'urgente', () => 0.5);
    expect(s!.rate).toBeLessThan(u!.rate);
    expect(s!.volume).toBeLessThan(u!.volume);
    expect(s!.pauseAfter).toBeGreaterThan(u!.pauseAfter);
  });

  it('nunca fuerza tonos extremos', () => {
    for (const p of phrasesOf('¡Fuera! ¿Ahora? Ya.', { rate: 1.4, pitch: 1.3 }, 'miedo')) {
      expect(p.pitch).toBeLessThanOrEqual(1.25);
      expect(p.rate).toBeLessThanOrEqual(1.6);
    }
  });
});

describe('emoción en el marcado', () => {
  it('@id:emocion se aplica a lo que dice el personaje', () => {
    const s = splitSpeech('@hargreaves:cansado Se sienta. «Me ordenaron callar».');
    expect(s).toEqual([
      { voice: 'narrador', text: 'Se sienta.' },
      { voice: 'hargreaves', text: 'Me ordenaron callar', emotion: 'cansado' },
    ]);
  });
  it('@narrador:emocion marca todo el párrafo', () => {
    expect(splitSpeech('@narrador:susurro Algo se mueve «detrás».')).toEqual([{ voice: 'narrador', text: 'Algo se mueve «detrás».', emotion: 'susurro' }]);
  });
});
