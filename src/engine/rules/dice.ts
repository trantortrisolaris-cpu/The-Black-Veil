/**
 * Motor d100 de THE BLACK VEIL (RULES.md §3.1–3.3).
 *
 * Todas las funciones son puras: no tiran dados por sí mismas. La tirada llega
 * de un dado físico (introducida por el jugador) o del generador digital
 * opcional (services/random.ts). La IA nunca calcula resultados.
 */

export type Degree = 'critico' | 'exito' | 'fallo' | 'pifia';
export type Modifier = 'normal' | 'ventaja' | 'penalizacion';

export const DEGREE_LABEL: Record<Degree, string> = {
  critico: 'Éxito crítico',
  exito: 'Éxito',
  fallo: 'Fallo',
  pifia: 'Pifia',
};

/** Orden de calidad, de mejor a peor. Mayor número = mejor resultado. */
const DEGREE_RANK: Record<Degree, number> = { critico: 3, exito: 2, fallo: 1, pifia: 0 };

export function degreeRank(d: Degree): number {
  return DEGREE_RANK[d];
}

export function isSuccess(d: Degree): boolean {
  return d === 'critico' || d === 'exito';
}

/**
 * Convierte la entrada de un d100 físico en un valor 1–100.
 * Acepta "00", "0" y "100" como 100 (convención: 00 = 100).
 * Devuelve null si la entrada no es válida.
 */
export function parseD100(input: string | number): number | null {
  const raw = typeof input === 'number' ? String(input) : input.trim();
  if (!/^\d{1,3}$/.test(raw)) return null;
  const n = Number(raw);
  if (n === 0) return 100; // "0" o "00"
  if (n >= 1 && n <= 100) return n;
  return null;
}

/** Umbral de crítico: una quinta parte de la habilidad, redondeada hacia abajo. */
export function criticalThreshold(skill: number): number {
  return Math.floor(skill / 5);
}

/** Umbral a partir del cual una tirada es pifia para una habilidad dada. */
export function fumbleThreshold(skill: number): number {
  return skill < 50 ? 96 : 100;
}

/**
 * Determina el grado de una tirada contra un porcentaje de habilidad.
 * - Crítico: 01, o resultado ≤ ⌊habilidad/5⌋.
 * - Éxito: resultado ≤ habilidad.
 * - Pifia: 00 (100), o 96–00 si la habilidad es inferior a 50.
 * - Fallo: el resto.
 */
export function resolveDegree(skill: number, roll: number): Degree {
  if (!Number.isInteger(roll) || roll < 1 || roll > 100) {
    throw new RangeError(`Tirada fuera de rango: ${roll}`);
  }
  const s = Math.max(0, Math.floor(skill));
  if (roll === 100) return 'pifia';
  if (roll === 1) return 'critico';
  if (roll >= fumbleThreshold(s)) return 'pifia';
  if (roll <= criticalThreshold(s)) return 'critico';
  if (roll <= s) return 'exito';
  return 'fallo';
}

/**
 * Ventaja y penalización no se acumulan: como máximo una de cada tipo,
 * y si coinciden se cancelan.
 */
export function combineModifiers(advantage: boolean, penalty: boolean): Modifier {
  if (advantage && penalty) return 'normal';
  if (advantage) return 'ventaja';
  if (penalty) return 'penalizacion';
  return 'normal';
}

/** Cuántos d100 hay que lanzar para un modificador. */
export function diceNeeded(mod: Modifier): 1 | 2 {
  return mod === 'normal' ? 1 : 2;
}

/** Con ventaja se conserva el menor; con penalización, el mayor. */
export function pickRoll(mod: Modifier, rolls: number[]): number {
  if (rolls.length === 0) throw new Error('Se necesita al menos una tirada');
  if (mod === 'normal') return rolls[0]!;
  if (rolls.length < 2) throw new Error('Ventaja y penalización requieren dos tiradas');
  const [a, b] = rolls as [number, number];
  return mod === 'ventaja' ? Math.min(a, b) : Math.max(a, b);
}

export interface CheckResult {
  skill: number;
  modifier: Modifier;
  rolls: number[];
  kept: number;
  degree: Degree;
  /** Explicación legible del cálculo, para mostrar en la mesa. */
  explanation: string;
}

export function resolveCheck(skill: number, rolls: number[], modifier: Modifier = 'normal'): CheckResult {
  const kept = pickRoll(modifier, rolls);
  const degree = resolveDegree(skill, kept);
  return { skill, modifier, rolls: [...rolls], kept, degree, explanation: explainCheck(skill, rolls, modifier, kept, degree) };
}

export function formatD100(n: number): string {
  return n === 100 ? '00' : String(n).padStart(2, '0');
}

function explainCheck(skill: number, rolls: number[], modifier: Modifier, kept: number, degree: Degree): string {
  const parts: string[] = [];
  if (modifier !== 'normal') {
    const which = modifier === 'ventaja' ? 'ventaja: se conserva el menor' : 'penalización: se conserva el mayor';
    parts.push(`Dados ${rolls.map(formatD100).join(' y ')} (${which}) → ${formatD100(kept)}.`);
  } else {
    parts.push(`Resultado ${formatD100(kept)}.`);
  }
  const crit = criticalThreshold(skill);
  switch (degree) {
    case 'critico':
      parts.push(kept === 1 ? 'Un 01 siempre es crítico.' : `${formatD100(kept)} ≤ ${crit} (un quinto de ${skill}): crítico.`);
      break;
    case 'exito':
      parts.push(`${formatD100(kept)} ≤ ${skill}: éxito (crítico con ${crit} o menos).`);
      break;
    case 'fallo':
      parts.push(`${formatD100(kept)} > ${skill}: fallo.`);
      break;
    case 'pifia':
      parts.push(
        kept === 100
          ? 'Un 00 siempre es pifia.'
          : `${formatD100(kept)} con habilidad inferior a 50 (96–00): pifia.`,
      );
      break;
  }
  return parts.join(' ');
}

export interface OpposedSide {
  label: string;
  skill: number;
  degree: Degree;
}

export interface OpposedResult {
  winner: 'a' | 'b' | 'empate';
  explanation: string;
}

/**
 * Tirada enfrentada (RULES.md §3.2): gana el mejor grado; en empate de grado,
 * la mayor habilidad. Si también empatan en habilidad, se declara empate y la
 * mesa decide (la situación no cambia).
 */
export function resolveOpposed(a: OpposedSide, b: OpposedSide): OpposedResult {
  const ra = degreeRank(a.degree);
  const rb = degreeRank(b.degree);
  if (ra !== rb) {
    const w = ra > rb ? a : b;
    const l = ra > rb ? b : a;
    return {
      winner: ra > rb ? 'a' : 'b',
      explanation: `${w.label} obtiene ${DEGREE_LABEL[w.degree].toLowerCase()} frente a ${DEGREE_LABEL[l.degree].toLowerCase()} de ${l.label}: gana el mejor grado.`,
    };
  }
  if (a.skill !== b.skill) {
    const w = a.skill > b.skill ? a : b;
    return {
      winner: a.skill > b.skill ? 'a' : 'b',
      explanation: `Mismo grado (${DEGREE_LABEL[a.degree].toLowerCase()}); gana ${w.label} por tener mayor habilidad (${w.skill}).`,
    };
  }
  return {
    winner: 'empate',
    explanation: `Mismo grado y misma habilidad (${a.skill}): empate. La situación se mantiene.`,
  };
}
