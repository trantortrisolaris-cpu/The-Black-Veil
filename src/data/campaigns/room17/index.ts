/** El expediente de la habitación 17 — campaña en cinco actos (CAMPAIGN_ROOM_17.md). */
import { TALKS } from './conversaciones';
import { IMPROV } from './improvisacion';
import type { CampaignDef } from '../../../engine/narrative/content-schema';
import { ACTO2, CLUES_ACTO2, DOCUMENTS_ACTO2, NPCS_ACTO2, PRIVATE_MESSAGES_ACTO2, SCENES_ACTO2 } from './acto2';
import { ACTO3, CLUES_ACTO3, DOCUMENTS_ACTO3, NPCS_ACTO3, PRIVATE_MESSAGES_ACTO3, SCENES_ACTO3 } from './acto3';
import { ACTO4, CLUES_ACTO4, DOCUMENTS_ACTO4, PRIVATE_MESSAGES_ACTO4, SCENES_ACTO4 } from './acto4';
import { ACTO5, CLUES_ACTO5, PRIVATE_MESSAGES_ACTO5, SCENES_ACTO5 } from './acto5';
import { CAST } from './cast';
import { CLUES } from './clues';
import { DOCUMENTS, NPCS, PRIVATE_MESSAGES } from './documents';
import { DOCUMENTS_PRENSA, NEWS, PLACES } from './londres';
import { WREN_OFFICE } from './scene-wren-office';

export const ROOM_17: CampaignDef = {
  id: 'habitacion17',
  title: 'El expediente de la habitación 17',
  subtitle: 'Una campaña en cinco actos',
  startTime: '1891-11-17T21:40:00',
  introduction: [
    'Londres, noviembre de 1891.',
    'Lleva lloviendo desde el mediodía. Las farolas de gas de Bloomsbury tiemblan en la niebla y los coches de punto salpican barro hasta los portales.',
    'Esta tarde, un muchacho de recados os ha entregado a cada uno el mismo sobre lacrado. Dentro, una carta de un notario al que ninguno conoce.',
    'Habéis acudido. Quizá por curiosidad, quizá por miedo, quizá porque la carta decía algo que nadie más podría saber. Ahora estáis juntos frente al número 9 de Hatton Row, mirándoos de reojo.',
    'Antes de subir, presentaos. Cada jugador describe a su investigador en voz alta: nombre, aspecto, a qué se dedica y por qué ha venido. Lo que calléis es cosa vuestra.',
  ],
  invitationDocument: 'doc_invitacion',
  acts: [{ id: 'acto1', number: 1, title: 'La invitación', opening: [], scenes: [WREN_OFFICE.id] }, ACTO2, ACTO3, ACTO4, ACTO5],
  scenes: [WREN_OFFICE, ...SCENES_ACTO2, ...SCENES_ACTO3, ...SCENES_ACTO4, ...SCENES_ACTO5],
  clues: [...CLUES, ...CLUES_ACTO2, ...CLUES_ACTO3, ...CLUES_ACTO4, ...CLUES_ACTO5],
  documents: [...DOCUMENTS, ...DOCUMENTS_ACTO2, ...DOCUMENTS_ACTO3, ...DOCUMENTS_ACTO4, ...DOCUMENTS_PRENSA],
  privateMessages: [...PRIVATE_MESSAGES, ...PRIVATE_MESSAGES_ACTO2, ...PRIVATE_MESSAGES_ACTO3, ...PRIVATE_MESSAGES_ACTO4, ...PRIVATE_MESSAGES_ACTO5],
  cast: CAST,
  talks: TALKS,
  improv: IMPROV,
  places: PLACES,
  news: NEWS,
  npcs: [...NPCS, ...NPCS_ACTO2, ...NPCS_ACTO3],
};
