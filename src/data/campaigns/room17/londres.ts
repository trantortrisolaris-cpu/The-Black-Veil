/**
 * Londres, noviembre de 1891: dónde está cada sitio y qué dice la prensa cada
 * mañana. El 17 fue martes de verdad.
 *
 * Los periódicos dan ambiente y paso del tiempo: nunca revelan una pista ni son
 * necesarios. `x` e `y` van en % sobre el plano dibujado (components/LondonMap).
 */
import type { DocumentDef, NewsDef, PlaceDef } from '../../../engine/narrative/content-schema';

export const PLACES: PlaceDef[] = [
  { scene: 'despacho_wren', name: 'Hatton Row', area: 'Bloomsbury', x: 53, y: 31, side: 'der' },
  { scene: 'casos_especiales', name: 'El viejo Yard', area: 'Whitehall', x: 51, y: 61, side: 'izq', hours: 'Abre a las 10:00' },
  { scene: 'sanatorio_larkfield', name: 'Larkfield', area: 'Hampstead', x: 32, y: 11, side: 'der', hours: 'Visitas a las 11:00' },
  { scene: 'san_bartolome', name: 'San Bartolomé', area: 'St James’s', x: 40, y: 44, side: 'izq', hours: 'Reciben desde las 17:00' },
  { scene: 'caseta_bell', name: 'La caseta de Bell', area: 'Bermondsey', x: 77, y: 70, side: 'der', hours: 'Está de noche, desde las 20:00' },
  { scene: 'tren_nocturno', name: 'Charing Cross', area: 'Strand', x: 55, y: 47, side: 'der', hours: 'El tren sale a las 23:50' },
];

export const NEWS: NewsDef[] = [
  { id: 'prensa_miercoles', day: 1, at: '06:00', document: 'doc_prensa_miercoles' },
  { id: 'prensa_jueves', day: 2, at: '06:00', document: 'doc_prensa_jueves' },
  { id: 'prensa_viernes', day: 3, at: '06:00', document: 'doc_prensa_viernes' },
];

const PAPER = 'The Morning Lantern';
export const DOCUMENTS_PRENSA: DocumentDef[] = [
  {
    id: 'doc_prensa_miercoles',
    kind: 'recorte',
    title: `${PAPER}. Miércoles, 18 de noviembre`,
    body: [
      'La niebla de anoche obligó a los cocheros a caminar delante de sus propios caballos. Uno de ellos asegura haber dado tres vueltas a la misma plaza y haber salido por otra.',
      'Se ruega a quien haya encontrado un paraguas en Bloomsbury que no lo abra.',
    ],
  },
  {
    id: 'doc_prensa_jueves',
    kind: 'recorte',
    title: `${PAPER}. Jueves, 19 de noviembre`,
    body: [
      'Continúa la lluvia. El Observatorio la da por terminada desde el martes y pide paciencia a la población mientras se aclara el desacuerdo.',
      'Anuncios por palabras. «Vuelve a casa. Nadie se acuerda de por qué nos enfadamos». Sin firma, por tercer día consecutivo.',
    ],
  },
  {
    id: 'doc_prensa_viernes',
    kind: 'recorte',
    title: `${PAPER}. Viernes, 20 de noviembre`,
    body: [
      'Scotland Yard concluye hoy la mudanza a su nueva sede. Lo que quede en los sótanos del edificio viejo, según un portavoz, no lo echará nadie de menos.',
      'Fe de erratas: donde ayer dijimos «lluvia», debe decir «lluvia».',
    ],
  },
];
