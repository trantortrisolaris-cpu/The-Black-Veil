import { describe, expect, it } from 'vitest';
import { formatMoney, healthStatus, stabilityLoss, SUDDEN_LOSS_THRESHOLD } from '../src/engine/rules/stability';

describe('Estabilidad', () => {
  it('un éxito reduce o evita la pérdida', () => {
    for (const i of ['leve', 'moderada', 'grave'] as const) {
      expect(stabilityLoss(i, 'exito')).toBeLessThan(stabilityLoss(i, 'fallo'));
      expect(stabilityLoss(i, 'critico')).toBeLessThanOrEqual(stabilityLoss(i, 'exito'));
      expect(stabilityLoss(i, 'pifia')).toBeGreaterThanOrEqual(stabilityLoss(i, 'fallo'));
    }
  });
  it('una perturbación leve nunca provoca reacción temporal', () => {
    expect(stabilityLoss('leve', 'pifia')).toBeLessThan(SUDDEN_LOSS_THRESHOLD);
    expect(stabilityLoss('moderada', 'fallo')).toBeGreaterThanOrEqual(SUDDEN_LOSS_THRESHOLD);
  });
});

describe('Salud y dinero', () => {
  it('estado de salud', () => {
    expect(healthStatus(13, 13)).toBe('ileso');
    expect(healthStatus(12, 13)).toBe('herido_leve');
    expect(healthStatus(6, 13)).toBe('herido_grave');
    expect(healthStatus(0, 13)).toBe('incapacitado');
  });
  it('libras, chelines y peniques', () => {
    expect(formatMoney(1440)).toBe('£6');
    expect(formatMoney(600)).toBe('£2 10 s');
    expect(formatMoney(17)).toBe('1 s 5 d');
    expect(formatMoney(0)).toBe('0 d');
  });
});
