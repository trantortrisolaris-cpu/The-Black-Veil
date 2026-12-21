/**
 * Estabilidad (cordura) y salud — RULES.md §3.7–3.8.
 *
 * Las pérdidas son fijas por intensidad para que la mesa no necesite más dados
 * que el d100. El jugador conserva siempre el control de su investigador: una
 * pérdida brusca solo *propone* reacciones; el jugador elige cómo interpretarla.
 */
import type { Degree } from './dice';

export type Intensity = 'leve' | 'moderada' | 'grave';

export const INTENSITY_LABEL: Record<Intensity, string> = {
  leve: 'Perturbación leve',
  moderada: 'Perturbación moderada',
  grave: 'Perturbación grave',
};

/** Pérdida de Estabilidad según intensidad y grado de la prueba. */
export const STABILITY_LOSS: Record<Intensity, Record<Degree, number>> = {
  leve: { critico: 0, exito: 0, fallo: 2, pifia: 3 },
  moderada: { critico: 0, exito: 1, fallo: 4, pifia: 6 },
  grave: { critico: 1, exito: 2, fallo: 8, pifia: 10 },
};

/** A partir de esta pérdida en un único golpe se ofrece una reacción temporal. */
export const SUDDEN_LOSS_THRESHOLD = 4;

export function stabilityLoss(intensity: Intensity, degree: Degree): number {
  return STABILITY_LOSS[intensity][degree];
}

/** Reacciones temporales propuestas. El jugador elige una (o la reinterpreta). */
export const TEMPORARY_REACTIONS: readonly { id: string; label: string; hint: string }[] = [
  { id: 'bloqueo', label: 'Bloqueo', hint: 'Te quedas inmóvil unos instantes; la próxima tirada física tiene penalización.' },
  { id: 'huida', label: 'Necesidad de alejarse', hint: 'Sales de la habitación o te apartas hasta recomponerte.' },
  { id: 'temblor', label: 'Temblor', hint: 'Las manos no te obedecen: penalización en tareas finas durante la escena.' },
  { id: 'confusion', label: 'Confusión', hint: 'Dudas de lo que acabas de ver; pides a alguien que te lo confirme.' },
  { id: 'retirada', label: 'Retirarse a callar', hint: 'Te sientas y guardas silencio; hablar con alguien de confianza te ayudará.' },
];

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export type HealthStatus = 'ileso' | 'herido_leve' | 'herido_grave' | 'incapacitado';

export function healthStatus(hp: number, maxHp: number): HealthStatus {
  if (hp <= 0) return 'incapacitado';
  if (hp <= Math.floor(maxHp / 2)) return 'herido_grave';
  if (hp < maxHp) return 'herido_leve';
  return 'ileso';
}

export const HEALTH_LABEL: Record<HealthStatus, string> = {
  ileso: 'Ileso',
  herido_leve: 'Herida leve',
  herido_grave: 'Herida grave',
  incapacitado: 'Incapacitado',
};

/** Formato de dinero en libras, chelines y peniques (1 £ = 20 s = 240 d). */
export function formatMoney(pence: number): string {
  const sign = pence < 0 ? '−' : '';
  let p = Math.abs(Math.round(pence));
  const pounds = Math.floor(p / 240);
  p -= pounds * 240;
  const shillings = Math.floor(p / 12);
  const d = p - shillings * 12;
  const parts: string[] = [];
  if (pounds) parts.push(`£${pounds}`);
  if (shillings) parts.push(`${shillings} s`);
  if (d || parts.length === 0) parts.push(`${d} d`);
  return sign + parts.join(' ');
}
