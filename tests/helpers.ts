import { getCampaign } from '../src/engine/narrative/campaign';
import {
  assignInvestigator,
  createGame,
  finishSelection,
  markSheetSeen,
  startIntroduction,
  startPlay,
} from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';

export const campaign = getCampaign('habitacion17');

/** Generador determinista para las pruebas. */
export function seqRng(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length]!;
}

export function newGame(ids = ['shaw', 'pembroke', 'ashcombe']): GameState {
  let s = createGame({ id: 'test', tableName: 'Mesa de prueba', playerNames: ids.map((_, i) => `Jugador ${i + 1}`), campaign, now: '2026-01-01T00:00:00Z' });
  ids.forEach((id, i) => (s = assignInvestigator(s, `J${i + 1}`, id)));
  return s;
}

/** Partida lista para jugar: rng que deja el orden sin barajar (noteAuthor = ids[0]). */
export function playingGame(ids = ['shaw', 'pembroke', 'ashcombe']): GameState {
  let s = finishSelection(newGame(ids));
  for (const id of ids) s = markSheetSeen(s, id);
  s = startIntroduction(s, seqRng([0.999]));
  return startPlay(s, campaign);
}
