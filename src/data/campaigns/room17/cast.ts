/**
 * Reparto de voces del Capítulo I. El móvil narra con la voz del sistema:
 * a cada papel se le asigna una de las voces instaladas (según el timbre) y
 * un tono y velocidad propios, para que se distingan entre sí.
 * En Ajustes → Voces se puede cambiar la voz de cada papel en el dispositivo.
 */
import type { VoiceProfile } from '../../../engine/narrative/content-schema';

export const CAST: VoiceProfile[] = [
  { id: 'narrador', name: 'Narrador', gender: 'm', pitch: 0.92, rate: 0.93, description: 'El máster. Grave, pausado, sin prisa.' },
  { id: 'hargreaves', name: 'Inspector Hargreaves', gender: 'm', pitch: 0.78, rate: 1.04, description: 'Seco y práctico. Frases cortas.' },
  { id: 'dobbs', name: 'Mr. Dobbs', gender: 'm', pitch: 1.12, rate: 1.1, description: 'Portero nervioso; habla deprisa.' },
  { id: 'voz_telefono', name: 'La voz del teléfono', gender: 'm', pitch: 0.6, rate: 0.72, description: 'Lejana, cansada, demasiado lenta.' },
  { id: 'wren', name: 'Frederick Wren', gender: 'm', pitch: 1.0, rate: 0.86, description: 'Formal, untuoso, nunca alza la voz.' },
  { id: 'crowe', name: 'Dr. Crowe', gender: 'm', pitch: 0.86, rate: 0.9, description: 'Suave y didáctico.' },
  { id: 'bell', name: 'Jonah Bell', gender: 'm', pitch: 0.7, rate: 0.84, description: 'Anciano ferroviario, voz rota.' },
  { id: 'finch', name: 'Mrs. Finch', gender: 'f', pitch: 1.12, rate: 0.98, description: 'Amable, precisa, demasiado familiar.' },
  { id: 'lady_margaret', name: 'Lady Margaret', gender: 'f', pitch: 0.9, rate: 0.9, description: 'Gélida e irónica.' },
];
