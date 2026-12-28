/** Acto III — La casa que no está. */
import type { ActDef } from '../../../../engine/narrative/content-schema';
import { ASHCOMBE_HOLLOW } from './ashcombe-hollow';
import { TREN_NOCTURNO } from './tren-nocturno';

export { DOCUMENTS_ACTO3, NPCS_ACTO3, PRIVATE_MESSAGES_ACTO3 } from './documentos';
export { CLUES_ACTO3 } from './pistas';

export const SCENES_ACTO3 = [TREN_NOCTURNO, ASHCOMBE_HOLLOW];

export const ACTO3: ActDef = {
  id: 'acto3',
  number: 3,
  title: 'La casa que no está',
  opening: [
    'Charing Cross, poco antes de medianoche. Han apagado los puestos de periódicos y barrido los andenes. En el último, donde no suele haber nada, alguien ha encendido las lámparas.',
    'Lleváis un paño negro que os guardaron treinta y siete años y una fotografía que nadie llegó a terminar. La casa donde se hizo está al final de esta vía. Fue demolida en 1860.',
  ],
  recap: [
    'Buscasteis a los ausentes. Encontrasteis dos misterios donde parecía haber uno: tres personas encerradas por un médico, con nombres falsos, y otras que no están en ninguna parte.',
    'La Sociedad de San Bartolomé guarda el acta de 1854: el fotógrafo no quiso mirar y la placa quedó sin fijar. Jonah Bell, que posó aquella noche, os entregó un paquete que uno de vosotros le dejó entonces. Dentro había un paño negro.',
  ],
  scenes: SCENES_ACTO3.map((s) => s.id),
};
