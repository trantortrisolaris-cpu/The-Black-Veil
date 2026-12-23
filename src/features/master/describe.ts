import type { Campaign } from '../../engine/narrative/campaign';
import { currentScene, resolveRefs } from '../../engine/state/engine';
import type { GameState } from '../../engine/state/schema';
import type { ParsedOperation } from '../../engine/state/operations';
import { INTENSITY_LABEL } from '../../engine/rules/stability';
import { investigatorName } from '../../engine/narrative/campaign';
import { shortName } from '../../components/Face';

/** Una consecuencia del guion, dicha para el máster. */
export function describeOp(op: ParsedOperation, game: GameState, campaign: Campaign, actorId: string): string {
  const who = (ref: string) => {
    const ids = resolveRefs(game, ref, actorId);
    if (ids.length === game.investigators.length) return 'todos';
    return ids.map((id) => shortName(investigatorName(game, id))).join(' y ') || 'nadie en esta mesa';
  };
  switch (op.op) {
    case 'advance_time':
      return `Pasan ${op.minutes} minutos más`;
    case 'discover_clue': {
      const detail = op.detail === 'critico' ? ', con todo detalle' : op.detail === 'detalle' ? ', con detalle' : '';
      return `Pista para ${who(op.by)}: ${campaign.clues.find((c) => c.id === op.clue)?.name}${detail}`;
    }
    case 'share_clue':
      return `Todos conocen: ${campaign.clues.find((c) => c.id === op.clue)?.name}`;
    case 'private_message':
      return `Secreto para ${who(op.to)}: ${campaign.privateMessages.find((m) => m.id === op.message)?.title}`;
    case 'set_flag':
      return `El guion toma nota: ${op.key.replaceAll('_', ' ')}`;
    case 'adjust':
      return `${who(op.target)}: ${op.stat === 'hp' ? 'Salud' : op.stat === 'stability' ? 'Estabilidad' : 'dinero'} ${op.delta > 0 ? '+' : ''}${op.delta}`;
    case 'stability_check':
      return `Prueba de Estabilidad (${INTENSITY_LABEL[op.intensity].toLowerCase()}) para ${who(op.target)}`;
    case 'add_item':
      return `${who(op.target)} consigue: ${op.item}`;
    case 'log':
      return 'Queda anotado en la crónica';
    case 'goto_beat':
      return `Pasa a «${currentScene(game, campaign).beats.find((b) => b.id === op.beat)?.title}»`;
    case 'set_secret_status':
      return `El secreto de ${who(op.target)} pasa a: ${op.status}`;
  }
}
