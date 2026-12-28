/**
 * Decisiones del grupo: empezar, dar la escena por terminada y elegir camino.
 *
 * Votan los presentes. Para terminar la escena hace falta más de la mitad. Entre
 * varias salidas gana la más votada y, si hay empate, la que se propuso primero
 * (el orden de `table.votes` es el orden en que se votó).
 */
import type { Campaign } from '../narrative/campaign';
import { canLeaveScene, draft, findInv, GameError, sceneExits } from '../state/engine';
import { LEAVE_VOTE, READY_VOTE, type GameState } from '../state/schema';

/** Con la mitad de los votos, tiempo que se espera a los que faltan. */
export const VOTE_WAIT = 60_000;

export function castVote(state: GameState, campaign: Campaign, investigatorId: string, choice: string | null): GameState {
  findInv(state, investigatorId);
  if (choice === READY_VOTE) {
    if (state.phase !== 'introduccion' || state.settings.director !== 'app') throw new GameError('La partida ya está en marcha.');
  } else if (choice === LEAVE_VOTE) {
    if (state.pendingChecks.length) throw new GameError('Antes hay que resolver las pruebas de Estabilidad.');
    if (!canLeaveScene(state, campaign)) throw new GameError('Todavía no podéis dar esto por terminado.');
  } else if (choice !== null) {
    const exit = sceneExits(state, campaign).find((e) => e.id === choice);
    if (!exit) throw new GameError('Ahora no se puede ir por ahí.');
    if (!exit.enabled) throw new GameError(exit.reason ?? 'Ese camino está cerrado.');
  }
  const s = draft(state);
  if (s.table.votes[investigatorId] === choice) return s; // repetir el voto no le quita su sitio
  delete s.table.votes[investigatorId];
  if (choice !== null) s.table.votes[investigatorId] = choice;
  return s;
}

/** ¿Más de la mitad de los presentes propone terminar la escena? */
export function wantsToLeave(state: GameState, present: string[]): boolean {
  return present.length > 0 && present.filter((id) => state.table.votes[id] === LEAVE_VOTE).length * 2 > present.length;
}

export function allReady(state: GameState, present: string[]): boolean {
  return present.length > 0 && present.every((id) => state.table.votes[id] === READY_VOTE);
}

export interface Decision {
  exit: string;
  tie: boolean;
}

/** Recuento de las salidas. `force` lo cierra con los votos que haya. */
export function decideExit(state: GameState, campaign: Campaign, present: string[], waited: number, force = false): Decision | null {
  const open = new Set(sceneExits(state, campaign).filter((e) => e.enabled).map((e) => e.id));
  const votes = Object.entries(state.table.votes).filter(([id, v]) => open.has(v) && present.includes(id));
  if (!votes.length) return null;
  const count = new Map<string, number>();
  for (const [, v] of votes) count.set(v, (count.get(v) ?? 0) + 1);
  // `sort` es estable: entre iguales queda delante la que se propuso antes.
  const ranking = [...count].sort((a, b) => b[1] - a[1]);
  const [exit, best] = ranking[0]!;
  const closed = force || votes.length === present.length || best * 2 > present.length || (waited >= VOTE_WAIT && votes.length * 2 >= present.length);
  return closed ? { exit, tie: ranking[1]?.[1] === best } : null;
}
