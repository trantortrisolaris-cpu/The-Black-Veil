/** Narración grabada: unidades, claves y cobertura del contenido. */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../src/data/voice/manifest.json';
import { INVESTIGATORS } from '../src/data/investigators';
import { getCampaign } from '../src/engine/narrative/campaign';
import { allUnits, findRecording, rollLine, spokenNumber, unitKey, unitsOf } from '../src/engine/narrative/recording';
import { DEGREE_LABEL } from '../src/engine/rules/dice';

const DIR = join(__dirname, '..', 'public', 'voice');
const clips = manifest as unknown as Record<string, [number, string]>;
const units = allUnits(getCampaign('habitacion17'), INVESTIGATORS.map((i) => i.name), Object.values(DEGREE_LABEL));

describe('unidades de narración', () => {
  it('agrupa frases cortas y no deja unidades larguísimas', () => {
    expect(unitsOf({ voice: 'narrador', text: 'Llueve. Nadie habla.' })).toEqual([{ voice: 'narrador', text: 'Llueve. Nadie habla.' }]);
    for (const u of units) expect(u.text.length, u.text).toBeLessThan(230);
  });

  it('la clave depende del papel y del texto, no de las mayúsculas', () => {
    expect(unitKey('wren', 'Hola')).toBe(unitKey('wren', 'hola'));
    expect(unitKey('wren', 'Hola')).not.toBe(unitKey('dobbs', 'Hola'));
    expect(new Set(units.map((u) => u.key)).size).toBe(units.length);
  });

  it('dice los números en palabras', () => {
    expect([1, 7, 21, 59, 60, 71, 88, 99].map(spokenNumber)).toEqual(['uno', 'siete', 'veintiuno', 'cincuenta y nueve', 'sesenta', 'setenta y uno', 'ochenta y ocho', 'noventa y nueve']);
    expect(rollLine(100)).toContain('cien');
  });

  it('con un nombre inventado usa la toma genérica; el nombre suelto lo dice el móvil', () => {
    const generic = unitKey('narrador', 'uno de vosotros empuja la puerta.');
    const has = (k: string) => k === generic;
    expect(findRecording({ voice: 'narrador', text: 'Clara Nash empuja la puerta.' }, has, ['Clara Nash'])).toBe(generic);
    expect(findRecording({ voice: 'narrador', text: 'Clara Nash' }, () => false, ['Clara Nash'])).toBeUndefined();
  });
});

describe('grabaciones incluidas', () => {
  it('todo lo que narra el máster está grabado (si falla: npm run voice:lines y scripts/voice/render.py)', () => {
    expect(units.filter((u) => !clips[u.key]).map((u) => `${u.voice}: ${u.text}`)).toEqual([]);
  });

  it('cada grabación del manifiesto existe y no sobra ninguna', () => {
    for (const k of Object.keys(clips)) expect(existsSync(join(DIR, `${k}.mp3`)), k).toBe(true);
    expect(readdirSync(DIR).filter((f) => f.endsWith('.mp3') && !(f.slice(0, -4) in clips))).toEqual([]);
  });
});
