/**
 * El altavoz del director: una cola de cosas que decir o enseñar en el tablero,
 * de una en una. El tiempo y «ya ha terminado de sonar» llegan de fuera.
 */
import type { Campaign } from '../narrative/campaign';
import { DIRECTOR_EMOTION } from '../narrative/director-lines';
import { NARRATOR, type SpeechSegment } from '../narrative/speech-text';
import { currentBeat, currentScene, draft } from '../state/engine';
import type { GameState, Line, Stage } from '../state/schema';
import { clueText, documentContent, playCue, setStage, stopCue } from '../table/table';

/** ¿Hay algo sonando, a la vista o por decir? */
export const busy = (s: GameState): boolean => s.table.director.current !== null || s.table.director.queue.length > 0;

export function line(id: string, o: Partial<Omit<Line, 'id'>> = {}): Line {
  return { id, speech: [], sting: 'ninguno', hold: 0, ...o };
}

/** Una frase fija del narrador (ver narrative/director-lines.ts). */
export const say = (text: string): SpeechSegment[] => [{ voice: NARRATOR, text, emotion: DIRECTOR_EMOTION }];

/** Pone en la cola del tablero. Modifica el borrador. */
export function enqueue(s: GameState, ...lines: Line[]): void {
  s.table.director.queue.push(...lines);
}

/** Ya contado: no se repite aunque se recargue. Modifica el borrador. */
export function markTold(s: GameState, id: string): void {
  if (!s.table.director.told.includes(id)) s.table.director.told.push(id);
}

/** Tiempo para leer un texto que está en pantalla. */
export const readingTime = (chars: number): number => Math.min(14_000, Math.max(5_000, 2_000 + chars * 28));

/** Deja una pista sobre la mesa, a la vista de todos. Solo para pistas que ya conoce todo el grupo. */
export function clueLine(state: GameState, campaign: Campaign, clue: string, speech: SpeechSegment[], id = `pista:${clue}`): Line {
  const def = campaign.clues.find((c) => c.id === clue);
  const doc = def?.document ? documentContent(state, campaign, def.document) : undefined;
  const chars = [...clueText(state, campaign, clue), ...(doc?.body ?? []), ...(doc?.list ?? [])].join(' ').length;
  return line(id, { speech, stage: { kind: 'pista', id: clue }, hold: readingTime(chars) });
}

/** Lo que enseña el tablero cuando nadie habla. */
export function restingStage(state: GameState, campaign: Campaign): Stage | null {
  if (state.phase !== 'juego' || state.campaign.interlude) return null;
  const beat = currentBeat(state, campaign);
  const board = currentScene(state, campaign).board;
  if (board && !beat.ending && !state.campaign.ended) return { kind: 'plano' };
  return { kind: 'arte', art: `momentos/${beat.id}`, title: beat.title };
}

/** Si el reproductor no avisa nunca (fallo del sonido), se da por dicho tras este tiempo. */
const giveUp = (l: Line): number => 30_000 + l.speech.reduce((n, x) => n + x.text.length, 0) * 160;

export interface Clock {
  /** Reloj real, en milisegundos. */
  now: number;
  /** Última orden de sonido (`cue.n`) que ha terminado de sonar entera. */
  spoken: number;
}

/** Avanza el altavoz. Devuelve null si no hay nada que cambiar. */
export function advance(state: GameState, { now, spoken }: Clock): GameState | null {
  const d = state.table.director;
  const c = d.current;
  if (c) {
    const audible = c.line.speech.length > 0 || c.line.sting !== 'ninguno';
    // Otra orden de sonido la ha sustituido: ya no se está diciendo.
    const replaced = audible && c.until === null && state.table.cue?.n !== c.cue;
    if (!replaced) {
      if (c.until === null) {
        if (audible && spoken < c.cue && now - c.since < giveUp(c.line)) return null;
        if (c.line.hold > 0) {
          const s = draft(state);
          s.table.director.current!.until = now + c.line.hold;
          return s;
        }
      } else if (now < c.until) return null;
    }
    const s = draft(state);
    s.table.director.current = null;
    s.table.director.activity = now;
    return s;
  }
  const next = d.queue[0];
  if (!next) return null;
  let s = next.speech.length || next.sting !== 'ninguno' ? playCue(state, { speech: next.speech, sting: next.sting }) : draft(state);
  if (next.stage) s = setStage(s, next.stage);
  const nd = s.table.director;
  nd.queue.shift();
  nd.last = nd.last[0]?.id === next.id && nd.last.length < 40 ? [...nd.last, next] : [next];
  nd.current = { line: next, cue: s.table.cue?.n ?? 0, since: now, until: null };
  return s;
}

// ------------------------------------------------------------ controles de la tableta

/** Salta lo que se está contando (entero, aunque vaya por párrafos). */
export function skipLine(state: GameState): GameState {
  const id = state.table.director.current?.line.id ?? state.table.director.queue[0]?.id;
  if (id === undefined) return state;
  const s = stopCue(state);
  const d = s.table.director;
  while (d.queue[0]?.id === id) d.queue.shift();
  d.current = null;
  return s;
}

/** Vuelve a contar lo último, sin perder lo que esperaba en la cola. */
export function repeatLast(state: GameState): GameState {
  const last = state.table.director.last;
  if (!last.length) return state;
  const s = stopCue(state);
  const d = s.table.director;
  const rest = d.queue.filter((l) => l.id !== last[0]!.id);
  const unsaid = d.queue.filter((l) => l.id === last[0]!.id);
  d.queue = [...last, ...unsaid, ...rest];
  d.current = null;
  d.last = [];
  return s;
}

export function pause(state: GameState): GameState {
  if (state.table.director.paused) return state;
  const s = stopCue(state);
  s.table.director.paused = true;
  return s;
}

/**
 * Retoma la partida: tras una pausa, al recargar o al despertar la tableta. Lo
 * que se quedó a medias se cuenta de nuevo y las esperas empiezan de cero, para
 * que a nadie se le pase el turno mientras su móvil vuelve a conectarse.
 */
export function resume(state: GameState, now: number): GameState {
  const s = draft(state);
  const d = s.table.director;
  d.paused = false;
  if (d.current?.until) d.current.until = now + d.current.line.hold;
  else if (d.current) {
    d.queue.unshift(d.current.line);
    d.last.pop(); // volverá a apuntarse al decirla
    d.current = null;
  }
  for (const k of Object.keys(d.waits)) d.waits[k] = now;
  for (const k of Object.keys(d.away)) d.away[k] = now;
  d.activity = now;
  d.hints = 0;
  return s;
}
