/** Acto IV — La habitación 17. */
import type { ActDef } from '../../../../engine/narrative/content-schema';
import { DESPACHO_VISPERA } from './despacho-vispera';
import { HABITACION_17 } from './habitacion-17';

export { DOCUMENTS_ACTO4, PRIVATE_MESSAGES_ACTO4 } from './documentos';
export { CLUES_ACTO4 } from './pistas';

export const SCENES_ACTO4 = [HABITACION_17, DESPACHO_VISPERA];

export const ACTO4: ActDef = {
  id: 'acto4',
  number: 4,
  title: 'La habitación 17',
  opening: [
    'Hay habitaciones de hotel que nadie recuerda. Se duerme en ellas, se paga y se olvida hasta el color de la colcha.',
    'Esta la recuerda demasiada gente. Alguien la ha dibujado veinte veces, alguien ha dado su nombre por salir de ella. La puerta se cierra detrás de vosotros sin que nadie la haya tocado.',
  ],
  recap: [
    'Un tren que ya no existe os llevó a una casa demolida. Mrs. Finch tenía las camas hechas y dieciocho cubiertos en la mesa. El registro lleva dos columnas: nadie sale de aquí sin dejar algo o a alguien.',
    'En la galería, la placa de 1854 sigue sin fijar, y las figuras se cansan de estar de pie. Al final de un pasillo que no figura en los planos, dos de vosotros recordasteis la misma puerta. Y se abrió.',
  ],
  scenes: SCENES_ACTO4.map((s) => s.id),
};
