/**
 * Reparto de voces del Capítulo I. Las frases del contenido están grabadas
 * (docs/AUDIO.md). Estos perfiles son los de la voz del sistema, que dice lo
 * que no tenga grabación: a cada papel se le asigna una de las voces instaladas (según el timbre) y
 * un tono y velocidad propios, para que se distingan entre sí. Los tonos se
 * mantienen cerca de 1: forzarlos es lo que más hace sonar a robot.
 * La emoción de cada línea se marca en el contenido (`@id:emocion`).
 * En Ajustes → Voces se puede cambiar la voz de cada papel en el dispositivo.
 */
import type { VoiceProfile } from '../../../engine/narrative/content-schema';

export const CAST: VoiceProfile[] = [
  { id: 'narrador', name: 'Narrador', gender: 'm', pitch: 0.8, rate: 0.9, description: 'El máster. Grave, pausado, sin prisa.' },
  { id: 'hargreaves', name: 'Inspector Hargreaves', gender: 'm', pitch: 0.93, rate: 1.0, description: 'Seco y práctico. Frases cortas.' },
  { id: 'dobbs', name: 'Mr. Dobbs', gender: 'm', pitch: 1.06, rate: 1.06, description: 'Portero nervioso; habla deprisa.' },
  { id: 'voz_telefono', name: 'La voz del teléfono', gender: 'm', pitch: 0.88, rate: 0.82, description: 'Lejana, cansada, demasiado lenta.' },
  { id: 'wren', name: 'Frederick Wren', gender: 'm', pitch: 1.0, rate: 0.9, description: 'Formal, untuoso, nunca alza la voz.' },
  { id: 'crowe', name: 'Dr. Crowe', gender: 'm', pitch: 0.95, rate: 0.93, description: 'Suave y didáctico.' },
  { id: 'bell', name: 'Jonah Bell', gender: 'm', pitch: 0.9, rate: 0.88, description: 'Anciano ferroviario, voz rota.' },
  { id: 'finch', name: 'Mrs. Finch', gender: 'f', pitch: 1.05, rate: 0.98, description: 'Amable, precisa, demasiado familiar.' },
  { id: 'lady_margaret', name: 'Lady Margaret', gender: 'f', pitch: 0.97, rate: 0.92, description: 'Gélida e irónica.' },
  { id: 'marlowe', name: 'Josiah Marlowe', gender: 'm', pitch: 1.03, rate: 0.97, description: 'Caballero jovial de sesenta años. Buen humor, y de pronto un hueco.' },
  { id: 'tibbs', name: 'Sargento Tibbs', gender: 'm', pitch: 0.88, rate: 0.98, description: 'Archivero campechano y burlón, a punto de jubilarse.' },
  { id: 'quill', name: 'Enfermera Quill', gender: 'f', pitch: 0.95, rate: 1.02, description: 'Frases cortas, en voz baja, mirando a otro lado.' },
  { id: 'oake', name: 'Samuel Oake', gender: 'm', pitch: 1.1, rate: 0.97, description: 'Delineante agotado y preciso.' },
  { id: 'pym', name: 'Mr. Pym', gender: 'm', pitch: 1.18, rate: 0.88, description: 'Mayordomo diminuto, ceremonioso y despistado.' },
  { id: 'pike', name: 'Gideon Pike', gender: 'm', pitch: 1.02, rate: 1.1, description: 'Editor cordial y rápido, siempre haciendo cuentas.' },
  { id: 'noakes', name: 'Mr. Noakes', gender: 'm', pitch: 1.05, rate: 0.96, description: 'Revisor reglamentario y triste.' },
];
