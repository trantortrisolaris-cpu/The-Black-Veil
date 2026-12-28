/** Acto II — Los ausentes. */
import type { ActDef } from '../../../../engine/narrative/content-schema';
import { CASETA_BELL } from './caseta-bell';
import { CASOS_ESPECIALES } from './casos-especiales';
import { SAN_BARTOLOME } from './san-bartolome';
import { SANATORIO_LARKFIELD } from './sanatorio-larkfield';

export { CLUES_ACTO2 } from './pistas';
export { DOCUMENTS_ACTO2, NPCS_ACTO2, PRIVATE_MESSAGES_ACTO2 } from './documentos';

export const SCENES_ACTO2 = [CASOS_ESPECIALES, SANATORIO_LARKFIELD, SAN_BARTOLOME, CASETA_BELL];

export const ACTO2: ActDef = {
  id: 'acto2',
  number: 2,
  title: 'Los ausentes',
  opening: [
    'Londres amanece igual que siempre, y eso es lo primero que resulta extraño.',
    'Alguien ha dejado un sobre en casa de cada uno de vosotros. Dentro no hay carta, solo la fotografía, copiada, con vuestra cara marcada con un círculo o sin marcar. Ninguna copia es igual a otra.',
    'Hay siete nombres en la agenda de Wren, un médico que los firma a todos, una Sociedad que cobra cuotas y un ferroviario que quizá siga vivo. Es hora de preguntar por los ausentes.',
  ],
  recap: [
    'Un notario llamado Frederick Wren os citó en su despacho de Bloomsbury y no acudió. En su lugar encontrasteis una fotografía de 1854 en la que aparecen dos de vosotros, y una nota escrita con la letra de otro.',
    'Un reloj parado a las 3:17, un inspector que niega que Wren exista y un teléfono sin línea que pronunció un nombre. Ahora buscáis a los desaparecidos de su lista.',
  ],
  scenes: SCENES_ACTO2.map((s) => s.id),
};
