/**
 * De lo que un jugador ha dicho a lo que pasa. El intérprete propone; aquí se
 * aplica por el mismo camino que si lo hubiera tocado en su móvil, y se le
 * contesta solo a él.
 */
import type { Campaign } from '../narrative/campaign';
import { NARRATOR } from '../narrative/speech-text';
import type { StatId } from '../rules/skills';
import { draft, findAction, findInv, GameError, pushLog, resolveStabilityCheck, shareClue, statValue } from '../state/engine';
import { READY_VOTE, type GameState } from '../state/schema';
import { announceRoll, moveToken, passNote, requestAction, requestFree, requestHeard, submitRoll } from '../table/table';
import { playerView, type PlayerView } from '../table/views';
import { statLabel } from '../rules/skills';
import { understand } from '../understand';
import type { Candidate, Move, Understanding } from '../understand/types';
import { heardTheory, propose, showTheories } from '../investigation';
import { carryOut, plan } from '../improv';
import { stripSpeaker } from '../narrative/speech-text';
import { DIRECTOR_LINES } from '../narrative/director-lines';
import { clueLine, enqueue, say } from './speaker';
import { castVote } from './votes';

export type Interpreter = (state: GameState, campaign: Campaign, investigatorId: string, text: string, alternatives: string[]) => Understanding;

export interface Answer {
  heard?: string;
  text: string;
  /** No se dice en voz alta ni en su propio móvil: los demás están al lado. */
  silent?: boolean;
  options?: Candidate[];
}

/** Contesta a una sola persona. Modifica el borrador. */
export function reply(s: GameState, investigatorId: string, a: Answer): void {
  s.seq += 1; // `n` crece siempre, aunque al cambiar de escena se borren las respuestas
  s.table.replies[investigatorId] = {
    n: s.seq,
    heard: a.heard ?? '',
    text: a.text,
    speech: a.silent || !a.text ? [] : [{ voice: NARRATOR, text: a.text }],
    options: (a.options ?? []).map(({ id, label }) => ({ id, label })),
  };
  if (a.options?.length) s.table.director.choices[investigatorId] = a.options.map(({ id, label, move }) => ({ id, label, move }));
  else delete s.table.director.choices[investigatorId];
}

export function answer(state: GameState, investigatorId: string, a: Answer): GameState {
  const s = draft(state);
  reply(s, investigatorId, a);
  return s;
}

const why = (e: unknown): string => {
  if (e instanceof GameError || e instanceof RangeError) return e.message;
  throw e;
};

// ------------------------------------------------------------- lo que ha dicho

/** Un jugador ha hablado (o escrito) y dirige la aplicación. */
export function handleUtterance(state: GameState, campaign: Campaign, investigatorId: string, text: string, alternatives: string[] = [], interpret: Interpreter = understand): GameState {
  const heard = text.replace(/\s+/g, ' ').trim();
  if (!heard) throw new GameError('No se ha oído nada.');
  findInv(state, investigatorId);
  if (state.phase === 'introduccion') {
    if (/\b(list[oa]s?|empe[zc]\w*|empieza|comen[zc]\w*|adelante)\b/i.test(heard)) return answer(castVote(state, campaign, investigatorId, READY_VOTE), investigatorId, { heard, text: 'Bien. En cuanto estéis todos, empezamos.' });
    return answer(state, investigatorId, { heard, text: 'Preséntate a los demás de viva voz. Cuando terminéis, toca «Estamos listos».' });
  }
  if (state.campaign.ended) return answer(state, investigatorId, { heard, text: 'La historia ha terminado.' });
  if (state.campaign.interlude) return answer(state, investigatorId, { heard, text: 'Un momento. Escucha.' });

  const theory = heardTheory(heard);
  if (theory) {
    try {
      return answer(showTheories(propose(state, investigatorId, theory)), investigatorId, { heard, text: 'Apuntada en el tablero de teorías.', silent: true });
    } catch (e) {
      return answer(state, investigatorId, { heard, text: why(e) });
    }
  }
  const u = interpret(state, campaign, investigatorId, heard, alternatives);
  // Lo que no está en el guion también tiene respuesta, en voz alta y con consecuencias.
  const p = plan(state, campaign, investigatorId, heard, u);
  if (p) return answer(carryOut(state, campaign, investigatorId, heard, p), investigatorId, p.roll ? { heard, text: 'Puede salir bien o mal. Tendrás que tirar.' } : { heard, text: `${stripSpeaker(p.text)} ${p.hint ?? ''}`.trim(), silent: true });
  if (u.kind === 'duda') return answer(state, investigatorId, { heard, text: u.reply, options: u.options });
  if (u.kind !== 'hacer') return answer(state, investigatorId, { heard, text: u.reply });
  return doMove(state, campaign, investigatorId, u.candidate.move, heard, u.candidate.label);
}

/** Contesta a «¿quieres decir…?». */
export function choose(state: GameState, campaign: Campaign, investigatorId: string, option: string): GameState {
  const c = state.table.director.choices[investigatorId]?.find((x) => x.id === option);
  if (!c) throw new GameError('Eso ya no se puede elegir.');
  return doMove(state, campaign, investigatorId, c.move, state.table.replies[investigatorId]?.heard ?? '', c.label);
}

/** Hace el movimiento y se lo confirma a quien lo pidió; si no se puede, le dice por qué. */
function doMove(state: GameState, campaign: Campaign, me: string, move: Move, heard: string, label: string): GameState {
  try {
    if (move.do === 'consulta') return answer(state, me, { heard, ...consult(state, campaign, me, move.about) });
    const { state: next, text, silent } = applyMove(state, campaign, me, move, label);
    return answer(next, me, { heard, text, silent });
  } catch (e) {
    return answer(state, me, { heard, text: why(e) });
  }
}

/** Aplica un movimiento con las mismas reglas que los botones del móvil. Lanza GameError si no se puede. */
export function applyMove(state: GameState, campaign: Campaign, me: string, move: Exclude<Move, { do: 'consulta' }>, label = ''): { state: GameState; text: string; silent?: boolean } {
  switch (move.do) {
    case 'accion': {
      const near = move.goTo && state.table.zones[me] !== move.goTo ? moveToken(state, campaign, me, move.goTo) : state;
      const a = findAction(near, campaign, move.ref);
      return { state: requestAction(near, campaign, me, move.ref), text: a.kind === 'check' ? `${label || a.label}. Tendrás que tirar.` : `${label || a.label}.` };
    }
    case 'mover':
      return { state: moveToken(state, campaign, me, move.zone), text: label ? `${label}.` : 'De acuerdo.' };
    case 'votar':
      return { state: castVote(state, campaign, me, move.choice), text: 'Tu voto cuenta. Faltan los demás.', silent: true };
    case 'nota':
      return { state: passNote(state, me, move.to, move.text), text: 'Nota entregada. Nadie más la ha visto.', silent: true };
    case 'mostrar':
      return { state: showClue(state, campaign, me, move.clue, move.to), text: move.to === null ? 'Lo pones a la vista de todos.' : 'Se lo enseñas con disimulo.', silent: true };
    case 'tirada':
      return { state: dictateRoll(state, me, move), text: '' };
  }
}

/** Enseñar una pista. A toda la mesa: además, el director la pone en el tablero. */
export function showClue(state: GameState, campaign: Campaign, me: string, clue: string, to: string | null): GameState {
  if (!state.evidence[clue]?.knownBy.includes(me)) throw new GameError('No conoces esa pista.');
  if (to !== null) return shareClue(state, clue, [findInv(state, to).id]);
  const s = shareClue(state, clue);
  if (s.settings.director === 'app' && !s.table.director.queue.some((l) => l.id === `pista:${clue}`)) enqueue(s, clueLine(s, campaign, clue, say(DIRECTOR_LINES.pista)));
  return s;
}

/** Dado físico dicho en voz alta: vale para una tirada pedida o para una prueba de Estabilidad. */
function dictateRoll(state: GameState, me: string, move: Extract<Move, { do: 'tirada' }>): GameState {
  const check = state.pendingChecks.find((c) => c.id === move.roll && c.investigatorId === me);
  if (check) return rollStability(state, check.id, move.rolls);
  const r = state.table.rolls.find((x) => x.id === move.roll && x.investigatorId === me && !x.secret);
  if (!r) throw new GameError('Ahora no tienes que tirar.');
  if (r.modifier !== 'normal' && move.rolls.length < 2) throw new GameError('Hacen falta dos tiradas. Di los dos números.');
  // Sin decir con qué habilidad, se entiende que con la mejor.
  const best = [...r.stats].sort((a, b) => statValue(state, me, b) - statValue(state, me, a))[0]!;
  return submitRoll(state, r.id, (move.stat as StatId | undefined) ?? best, move.rolls);
}

/** Prueba de Estabilidad con su resultado a la vista en el tablero. */
export function rollStability(state: GameState, checkId: string, rolls: number[]): GameState {
  const who = state.pendingChecks.find((c) => c.id === checkId)?.investigatorId ?? '';
  const r = resolveStabilityCheck(state, checkId, rolls);
  announceRoll(r.state, who, statLabel('estabilidad'), r.check.kept, r.check.degree);
  return r.state;
}

// ------------------------------------------------------------------ preguntas

function viewOf(state: GameState, campaign: Campaign, me: string): PlayerView {
  const playerId = findInv(state, me).playerId;
  const device = Object.entries(state.table.seats).find(([, p]) => p === playerId)?.[0];
  if (device) return playerView(state, campaign, device);
  return playerView({ ...state, table: { ...state.table, seats: { ...state.table.seats, $: playerId } } }, campaign, '$');
}

const listed = (l: string[]): string => (l.length < 2 ? (l[0] ?? '') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);

/** Responde con lo que ya sabe ese jugador: todo sale de su propia vista. */
function consult(state: GameState, campaign: Campaign, me: string, about: Extract<Move, { do: 'consulta' }>['about']): { text: string; silent?: boolean } {
  const v = viewOf(state, campaign, me);
  const zone = v.zones.find((z) => z.id === state.table.zones[me]);
  switch (about) {
    case 'opciones': {
      const here = v.places.filter((p) => p.here).flatMap((p) => p.actions);
      const acts = [...v.beatActions, ...here].filter((a) => a.enabled && !a.done).map((a) => a.label);
      const paths = v.exits.filter((e) => e.enabled).map((e) => e.label);
      const elsewhere = v.exploration ? v.zones.filter((z) => z.open && z.id !== zone?.id).map((z) => z.label) : [];
      const parts = [
        acts.length ? `Puedes: ${acts.slice(0, 5).join(' · ')}.` : '',
        paths.length ? `Podéis: ${paths.join(' · ')}.` : '',
        elsewhere.length ? `También puedes ir a otro sitio: ${elsewhere.join(', ')}.` : '',
        v.leave ? 'O podéis dar esto por terminado, si votáis todos.' : '',
      ].filter(Boolean);
      return { text: parts.join(' ') || 'Ahora mismo, solo escuchar.' };
    }
    case 'lugar': {
      const near = v.places.filter((p) => p.here).map((p) => p.label);
      const who = v.party.filter((p) => p.id !== me && p.zone && p.zone === zone?.id).map((p) => p.name);
      return { text: [`${v.location}${zone ? `. Estás en: ${zone.label}` : ''}.`, near.length ? `Tienes cerca: ${near.join(', ')}.` : '', who.length ? `Contigo: ${listed(who)}.` : ''].filter(Boolean).join(' ') };
    }
    case 'pistas':
      return { text: v.clues.length ? `Conoces: ${v.clues.map((c) => c.name).join(' · ')}. Tienes los detalles en «Pistas».` : 'Todavía no has descubierto nada.', silent: true };
    case 'estado':
      return { text: `Salud ${v.me!.hp} de ${v.me!.maxHp}. Estabilidad ${v.me!.stability}.${v.me!.conditions.length ? ` ${v.me!.conditions.join(', ')}.` : ''}`, silent: true };
    case 'hora':
      return { text: `Son las ${v.time}.` };
    case 'repetir': {
      const said = state.table.director.last.flatMap((l) => l.speech.map((x) => x.text)).join(' ');
      return { text: said || 'No hay nada que repetir todavía.', silent: true };
    }
  }
}

// ---------------------------------------------------------- mensajes al director

/** Mensaje secreto con director automático: queda entre los dos y no cambia nada. */
export function whisper(state: GameState, investigatorId: string, text: string): GameState {
  const body = text.replace(/\s+/g, ' ').trim();
  if (!body) throw new GameError('Escribe la nota.');
  const s = draft(state);
  pushLog(s, 'privado', `${findInv(s, investigatorId).name}, en secreto: ${body}`, true);
  reply(s, investigatorId, { heard: body, text: 'Queda entre tú y yo. Nadie más lo sabrá por mí.', silent: true });
  return s;
}

/**
 * Con máster humano, lo dicho le llega como petición. Lo que el jugador puede
 * hacer solo con su móvil (moverse, votar, dar una nota, dictar un dado) se hace
 * sin molestarle; una acción clara del guion llega ya enlazada.
 */
export function relay(state: GameState, campaign: Campaign, investigatorId: string, text: string, alternatives: string[], interpret: Interpreter = understand): GameState {
  if (state.phase !== 'juego') return requestFree(state, investigatorId, text);
  const theory = heardTheory(text);
  if (theory) return propose(state, investigatorId, theory);
  const u = interpret(state, campaign, investigatorId, text, alternatives);
  const p = plan(state, campaign, investigatorId, text, u);
  if (p?.text) {
    const s = draft(requestFree(state, investigatorId, text));
    s.table.requests.at(-1)!.suggest = p.text;
    return s;
  }
  if (u.kind !== 'hacer' || u.candidate.move.do === 'consulta') return requestFree(state, investigatorId, text);
  const move = u.candidate.move;
  if (move.do === 'accion') return requestHeard(state, investigatorId, move.ref, text);
  try {
    return applyMove(state, campaign, investigatorId, move).state;
  } catch (e) {
    if (e instanceof GameError) return requestFree(state, investigatorId, text);
    throw e;
  }
}
