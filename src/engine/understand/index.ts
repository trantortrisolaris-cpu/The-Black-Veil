import type { Campaign } from '../narrative/campaign';
import type { GameState } from '../state/schema';
import type { Candidate, Understanding } from './types';

export type * from './types';

/** Todo lo que este investigador puede hacer ahora de palabra. (Provisional: lo implementa el módulo del intérprete.) */
export function candidates(_state: GameState, _campaign: Campaign, _investigatorId: string): Candidate[] {
  return [];
}

/** Qué ha querido decir un jugador. `alternatives`: otras transcripciones del mismo audio. */
export function understand(_state: GameState, _campaign: Campaign, _investigatorId: string, _text: string, _alternatives: string[] = []): Understanding {
  return { kind: 'libre', reply: 'Nadie responde. Solo la lluvia.' };
}
