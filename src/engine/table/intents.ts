/**
 * Lo que un móvil puede pedir. Todo llega validado con Zod y se comprueba que
 * quien lo pide tenga derecho a hacerlo: un jugador solo actúa por su personaje.
 */
import { z } from 'zod';
import type { Campaign } from '../narrative/campaign';
import { StatIdSchema } from '../narrative/content-schema';
import { statLabel } from '../rules/skills';
import { assignInvestigator, chooseReaction, findInv, GameError, markPrivateDelivered, markSheetSeen, resolveStabilityCheck, setJournal, setSecretStatus, shareClue } from '../state/engine';
import { ActionRefSchema, SecretStatus, type GameState } from '../state/schema';
import { announceRoll, dropRequest, investigatorOf, moveToken, passNote, requestAction, requestFree, sitDown, submitRoll } from './table';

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
  /** Decisión del grupo: id de una salida, `LEAVE_VOTE`, o null para retirar el voto. */
  z.object({ t: z.literal('votar'), choice: z.string().nullable() }),
  z.object({ t: z.literal('retirar'), request: z.string() }),
  z.object({ t: z.literal('tirar'), roll: z.string(), stat: StatIdSchema, rolls: Dice }),
  z.object({ t: z.literal('estabilidad'), check: z.string(), rolls: Dice }),
  z.object({ t: z.literal('reaccion'), id: z.string().nullable() }),
  z.object({ t: z.literal('abrir'), message: z.string() }),
  z.object({ t: z.literal('mostrar'), clue: z.string(), to: z.string().nullable() }),
  z.object({ t: z.literal('nota'), to: z.string(), text: Text }),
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

export function applyPlayerIntent(state: GameState, campaign: Campaign, device: string, raw: unknown): GameState {
  const i = PlayerIntentSchema.parse(raw);
  if (i.t === 'sentarse') return sitDown(state, device, i.name);
  const playerId = state.table.seats[device];
  if (!playerId) throw new GameError('Primero siéntate a la mesa.');
  if (i.t === 'elegir') return assignInvestigator(state, playerId, i.template, { name: i.name, pronouns: i.pronouns });
  const me = investigatorOf(state, playerId);
  if (!me) throw new GameError('Primero elige investigador.');

  switch (i.t) {
    case 'ficha_vista':
      return markSheetSeen(state, me.id);
    case 'mover':
      return moveToken(state, campaign, me.id, i.zone);
    case 'pedir':
      return requestAction(state, campaign, me.id, i.ref);
    case 'libre':
    case 'susurro':
      return requestFree(state, me.id, i.text, i.t);
    case 'decir':
      return requestFree(state, me.id, i.text);
    case 'escoger':
    case 'votar':
      throw new GameError('Todavía no se puede.');
    case 'retirar':
      if (state.table.requests.find((r) => r.id === i.request)?.investigatorId !== me.id) throw new GameError('Esa petición no es tuya.');
      return dropRequest(state, i.request);
    case 'tirar': {
      const r = state.table.rolls.find((x) => x.id === i.roll);
      if (!r || r.investigatorId !== me.id || r.secret) throw new GameError('Esa tirada no es tuya.');
      return submitRoll(state, i.roll, i.stat, i.rolls);
    }
    case 'estabilidad': {
      if (state.pendingChecks.find((c) => c.id === i.check)?.investigatorId !== me.id) throw new GameError('Esa prueba no es tuya.');
      const r = resolveStabilityCheck(state, i.check, i.rolls);
      announceRoll(r.state, me.id, statLabel('estabilidad'), r.check.kept, r.check.degree);
      return r.state;
    }
    case 'reaccion':
      if (!state.table.reactions.includes(me.id)) throw new GameError('No tienes que elegir ninguna reacción.');
      return chooseReaction(state, me.id, i.id);
    case 'abrir':
      if (state.privateMessages.find((m) => m.id === i.message)?.to !== me.id) throw new GameError('Ese mensaje no es para ti.');
      return markPrivateDelivered(state, i.message);
    case 'mostrar':
      if (!state.evidence[i.clue]?.knownBy.includes(me.id)) throw new GameError('No conoces esa pista.');
      return shareClue(state, i.clue, i.to === null ? undefined : [findInv(state, i.to).id]);
    case 'nota':
      return passNote(state, me.id, i.to, i.text);
    case 'diario':
      return setJournal(state, me.id, i.text);
    case 'secreto':
      return setSecretStatus(state, me.id, i.status);
  }
}
