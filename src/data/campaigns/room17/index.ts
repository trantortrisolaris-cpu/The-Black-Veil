/** El expediente de la habitación 17 — campaña inicial (CAMPAIGN_ROOM_17.md). */
import type { CampaignDef } from '../../../engine/narrative/content-schema';
import { CAST } from './cast';
import { CLUES } from './clues';
import { DOCUMENTS, NPCS, PRIVATE_MESSAGES } from './documents';
import { WREN_OFFICE } from './scene-wren-office';

export const ROOM_17: CampaignDef = {
  id: 'habitacion17',
  title: 'El expediente de la habitación 17',
  subtitle: 'Capítulo I — La invitación',
  startTime: '1891-11-17T21:40:00',
  introduction: [
    'Londres, noviembre de 1891.',
    'Lleva lloviendo desde el mediodía. Las farolas de gas de Bloomsbury tiemblan en la niebla y los coches de punto salpican barro hasta los portales.',
    'Esta tarde, un muchacho de recados os ha entregado a cada uno el mismo sobre lacrado. Dentro, una carta de un notario al que ninguno conoce.',
    'Habéis acudido. Quizá por curiosidad, quizá por miedo, quizá porque la carta decía algo que nadie más podría saber. Ahora estáis juntos frente al número 9 de Hatton Row, mirándoos de reojo.',
    'Antes de subir, presentaos. Cada jugador describe a su investigador en voz alta: nombre, aspecto, a qué se dedica y por qué ha venido. Lo que calléis es cosa vuestra.',
  ],
  invitationDocument: 'doc_invitacion',
  acts: [{ id: 'acto1', number: 1, title: 'La invitación', opening: [], scenes: [WREN_OFFICE.id] }],
  scenes: [WREN_OFFICE],
  clues: CLUES,
  documents: DOCUMENTS,
  privateMessages: PRIVATE_MESSAGES,
  cast: CAST,
  npcs: NPCS,
};
