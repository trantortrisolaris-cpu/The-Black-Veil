import { describe, expect, it } from 'vitest';
import {
  combineModifiers,
  criticalThreshold,
  parseD100,
  pickRoll,
  resolveCheck,
  resolveDegree,
  resolveOpposed,
} from '../src/engine/rules/dice';

describe('parseD100', () => {
  it('acepta 1–100 y trata 00 / 0 como 100', () => {
    expect(parseD100('42')).toBe(42);
    expect(parseD100('01')).toBe(1);
    expect(parseD100('00')).toBe(100);
    expect(parseD100('0')).toBe(100);
    expect(parseD100('100')).toBe(100);
    expect(parseD100(7)).toBe(7);
  });
  it('rechaza entradas inválidas', () => {
    for (const bad of ['', '101', '-3', 'abc', '4.5', '1000']) expect(parseD100(bad)).toBeNull();
  });
});

describe('resolveDegree (ejemplos del reglamento)', () => {
  it('Medicina 65: 42 éxito, 81 fallo', () => {
    expect(resolveDegree(65, 42)).toBe('exito');
    expect(resolveDegree(65, 81)).toBe('fallo');
  });
  it('crítico con 01 o ≤ un quinto (redondeado hacia abajo)', () => {
    expect(criticalThreshold(65)).toBe(13);
    expect(resolveDegree(65, 13)).toBe('critico');
    expect(resolveDegree(65, 14)).toBe('exito');
    expect(resolveDegree(4, 1)).toBe('critico');
    expect(resolveDegree(9, 1)).toBe('critico');
  });
  it('el límite de éxito es inclusivo', () => {
    expect(resolveDegree(65, 65)).toBe('exito');
    expect(resolveDegree(65, 66)).toBe('fallo');
  });
  it('pifia: 00 siempre; 96–00 si la habilidad es inferior a 50', () => {
    expect(resolveDegree(80, 100)).toBe('pifia');
    expect(resolveDegree(80, 99)).toBe('fallo');
    expect(resolveDegree(49, 96)).toBe('pifia');
    expect(resolveDegree(49, 95)).toBe('fallo');
    expect(resolveDegree(50, 96)).toBe('fallo');
  });
  it('rechaza tiradas fuera de rango', () => {
    expect(() => resolveDegree(50, 0)).toThrow();
    expect(() => resolveDegree(50, 101)).toThrow();
  });
});

describe('ventaja y penalización', () => {
  it('no se acumulan y se cancelan entre sí', () => {
    expect(combineModifiers(true, false)).toBe('ventaja');
    expect(combineModifiers(false, true)).toBe('penalizacion');
    expect(combineModifiers(true, true)).toBe('normal');
    expect(combineModifiers(false, false)).toBe('normal');
  });
  it('ventaja conserva el menor y penalización el mayor', () => {
    expect(pickRoll('ventaja', [70, 23])).toBe(23);
    expect(pickRoll('penalizacion', [70, 23])).toBe(70);
    expect(pickRoll('normal', [70])).toBe(70);
    expect(() => pickRoll('ventaja', [70])).toThrow();
  });
  it('resolveCheck explica el cálculo', () => {
    const r = resolveCheck(50, [88, 12], 'ventaja');
    expect(r.kept).toBe(12);
    expect(r.degree).toBe('exito');
    expect(r.explanation).toMatch(/ventaja/);
  });
});

describe('tiradas enfrentadas', () => {
  it('gana el mejor grado', () => {
    expect(resolveOpposed({ label: 'A', skill: 30, degree: 'critico' }, { label: 'B', skill: 80, degree: 'exito' }).winner).toBe('a');
  });
  it('en empate de grado gana la mayor habilidad', () => {
    expect(resolveOpposed({ label: 'A', skill: 30, degree: 'exito' }, { label: 'B', skill: 80, degree: 'exito' }).winner).toBe('b');
  });
  it('empate total', () => {
    const r = resolveOpposed({ label: 'A', skill: 50, degree: 'fallo' }, { label: 'B', skill: 50, degree: 'fallo' });
    expect(r.winner).toBe('empate');
    expect(r.explanation).toMatch(/empate/);
  });
});
