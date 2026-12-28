/** Acto V — El huésped número dieciocho. */
import type { ActDef } from '../../../../engine/narrative/content-schema';
import { HUESPED_DIECIOCHO } from './huesped-dieciocho';
import { TREN_DE_VUELTA } from './tren-de-vuelta';

export { PRIVATE_MESSAGES_ACTO5 } from './notas';
export { CLUES_ACTO5 } from './pistas';

export const SCENES_ACTO5 = [HUESPED_DIECIOCHO, TREN_DE_VUELTA];

export const ACTO5: ActDef = {
  id: 'acto5',
  number: 5,
  title: 'El huésped número dieciocho',
  opening: [
    'Hay fotografías que tardan. Se pide a la gente que no respire, se quita la tapa y se cuenta. Hasta que alguien dice «ya», nadie sabe si puede moverse.',
    'En el césped de Ashcombe Hollow llevan treinta y siete años sin que nadie diga «ya».',
  ],
  recap: [
    'La habitación 17 guardaba el expediente completo, una cámara sin paño y a Frederick Wren, que lleva media vida buscando a quien escribió su nota. La letra era de uno de vosotros.',
    'Después salisteis al despacho de Hatton Row, veinte minutos antes de la primera noche, y lo dejasteis todo como lo ibais a encontrar: el reloj, la llave, la frase. Os oísteis llegar.',
  ],
  scenes: SCENES_ACTO5.map((s) => s.id),
};
