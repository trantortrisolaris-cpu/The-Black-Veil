/**
 * Lo que un móvil puede pedir. Todo llega validado con Zod y se comprueba que
 * quien lo pide tenga derecho a hacerlo: un jugador solo actúa por su personaje.
 */
import { z } from 'zod';
import type { Campaign } from '../narrative/campaign';
import { StatIdSchema } from '../narrative/content-schema';
import { castVote } from '../director/votes';
import { choose, handleUtterance, relay, rollStability, showClue, whisper, type Interpreter } from '../director/utterance';
import { discard, judge, pinClue, propose, showTheories } from '../investigation';
import { assignInvestigator, chooseReaction, GameError, markPrivateDelivered, markSheetSeen, setJournal, setSecretStatus } from '../state/engine';
import { ActionRefSchema, SecretStatus, type GameState } from '../state/schema';
import { dropRequest, investigatorOf, moveToken, passNote, requestAction, requestFree, sitDown, submitRoll } from './table';

const Dice = z.array(z.number().int().min(1).max(100)).min(1).max(2);
const Text = z.string().max(600);

export const PlayerIntentSchema = z.discriminatedUnion('t', [
  z.object({ t: z.literal('sentarse'), name: z.string().max(40) }),
  z.object({ t: z.literal('elegir'), template: z.string(), name: z.string().max(40).optional(), pronouns: z.string().max(20).optional() }),
  z.object({ t: z.literal('ficha_vista') }),
  z.object({ t: z.literal('mover'), zone: z.string() }),
  z.object({ t: z.literal('pedir'), ref: ActionRefSchema }),
  z.object({ t: z.literal('libre'), text: Text }),
  z.object({ t: z.literal('susurro'), text: Text }),
  /** Lo que el jugador ha dicho a su móvil (o escrito). `alternatives`: otras transcripciones posibles. */
  z.object({ t: z.literal('decir'), text: Text, alternatives: z.array(Text).max(5).default([]) }),
  /** Contesta a una duda del director (`table.replies[yo].options`). */
  z.object({ t: z.literal('escoger'), option: z.string() }),
  /** Decisión del grupo: id de una salida, `LEAVE_VOTE`, `READY_VOTE`, o null para retirar el voto. */
  z.object({ t: z.literal('votar'), choice: z.string().nullable() }),
  z.object({ t: z.literal('retirar'), request: z.string() }),
  z.object({ t: z.literal('tirar'), roll: z.string(), stat: StatIdSchema, rolls: Dice }),
  z.object({ t: z.literal('estabilidad'), check: z.string(), rolls: Dice }),
  z.object({ t: z.literal('reaccion'), id: z.string().nullable() }),
  z.object({ t: z.literal('abrir'), message: z.string() }),
  z.object({ t: z.literal('mostrar'), clue: z.string(), to: z.string().nullable() }),
  z.object({ t: z.literal('nota'), to: z.string(), text: Text }),
  /** Tablero de teorías: proponer, unir una pista, creer o dudar, retirar y enseñarlo. */
  z.object({ t: z.literal('teoria'), text: z.string().max(240), clues: z.array(z.string()).max(8).default([]) }),
  z.object({ t: z.literal('hilo'), theory: z.string(), clue: z.string(), on: z.boolean() }),
  z.object({ t: z.literal('juicio'), theory: z.string(), vote: z.enum(['creo', 'dudo']).nullable() }),
  z.object({ t: z.literal('quitar_teoria'), theory: z.string() }),
  z.object({ t: z.literal('ver_teorias') }),
  z.object({ t: z.literal('diario'), text: z.string().max(5000) }),
  z.object({ t: z.literal('secreto'), status: SecretStatus }),
]);
export type PlayerIntent = z.input<typeof PlayerIntentSchema>;

/** Desde el tablero solo se mueven fichas: es la pantalla de todos. */
export const BoardIntentSchema = z.object({ t: z.literal('mover_ficha'), investigator: z.string(), zone: z.string() });
export type BoardIntent = z.infer<typeof BoardIntentSchema>;

export function applyBoardIntent(state: GameState, campaign: Campaign, raw: unknown): GameState {
  const i = BoardIntentSchema.parse(raw);
  return moveToken(state, campaign, i.investigator, i.zone);
}

export function applyPlayerIntent(state: GameState, campaign: Campaign, device: string, raw: unknown, interpret?: Interpreter): GameState {
  const i = PlayerIntentSchema.parse(raw);
  if (i.t === 'sentarse') return sitDown(state, device, i.name);
  const playerId = state.table.seats[device];
  if (!playerId) throw new GameError('Primero siéntate a la mesa.');
  if (i.t === 'elegir') return assignInvestigator(state, playerId, i.template, { name: i.name, pronouns: i.pronouns });
  const me = investigatorOf(state, playerId);
  if (!me) throw new GameError('Primero elige investigador.');

  const auto = state.settings.director === 'app';
  switch (i.t) {
    case 'ficha_vista':
      return markSheetSeen(state, me.id);
    case 'mover':
      return moveToken(state, campaign, me.id, i.zone);
    case 'pedir':
      return requestAction(state, campaign, me.id, i.ref);
    case 'libre':
      return auto ? handleUtterance(state, campaign, me.id, i.text, [], interpret) : requestFree(state, me.id, i.text);
    case 'susurro':
      return auto ? whisper(state, me.id, i.text) : requestFree(state, me.id, i.text, 'susurro');
    case 'decir':
      return (auto ? handleUtterance : relay)(state, campaign, me.id, i.text, i.alternatives, interpret);
    case 'escoger':
      return choose(state, campaign, me.id, i.option);
    case 'votar':
      return castVote(state, campaign, me.id, i.choice);
    case 'retirar':
      if (state.table.requests.find((r) => r.id === i.request)?.investigatorId !== me.id) throw new GameError('Esa petición no es tuya.');
      return dropRequest(state, i.request);
    case 'tirar': {
      const r = state.table.rolls.find((x) => x.id === i.roll);
      if (!r || r.investigatorId !== me.id || r.secret) throw new GameError('Esa tirada no es tuya.');
      return submitRoll(state, i.roll, i.stat, i.rolls);
    }
    case 'estabilidad':
      if (state.pendingChecks.find((c) => c.id === i.check)?.investigatorId !== me.id) throw new GameError('Esa prueba no es tuya.');
      return rollStability(state, i.check, i.rolls);
    case 'reaccion':
      if (!state.table.reactions.includes(me.id)) throw new GameError('No tienes que elegir ninguna reacción.');
      return chooseReaction(state, me.id, i.id);
    case 'abrir':
      if (state.privateMessages.find((m) => m.id === i.message)?.to !== me.id) throw new GameError('Ese mensaje no es para ti.');
      return markPrivateDelivered(state, i.message);
    case 'mostrar':
      return showClue(state, campaign, me.id, i.clue, i.to);
    case 'nota':
      return passNote(state, me.id, i.to, i.text);
    case 'teoria':
      return propose(state, me.id, i.text, i.clues);
    case 'hilo':
      return pinClue(state, i.theory, i.clue, i.on);
    case 'juicio':
      return judge(state, i.theory, me.id, i.vote);
    case 'quitar_teoria':
      return discard(state, i.theory, me.id);
    case 'ver_teorias':
      return showTheories(state);
    case 'diario':
      return setJournal(state, me.id, i.text);
    case 'secreto':
      return setSecretStatus(state, me.id, i.status);
  }
}
