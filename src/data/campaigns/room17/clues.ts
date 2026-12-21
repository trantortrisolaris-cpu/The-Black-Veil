/**
 * Pistas del Capítulo I (CLUE_GRAPH.md).
 * Los campos type / proves / supports / doesNotProve / gmNotes son solo para el máster.
 */
import type { CampaignDef } from '../../../engine/narrative/content-schema';

export const CLUES: CampaignDef['clues'] = [
  {
    id: 'nota',
    name: 'La nota del escritorio',
    location: 'Despacho de Wren — escritorio',
    levels: {
      base: '«No permitáis que la habitación vuelva a abrirse». La letra es, sin ninguna duda, la de {noteAuthor}.',
      detalle:
        'La tinta es ferrogálica y está oxidada, parda: tiene décadas. Pero el papel es nuevo, con la filigrana de un fabricante actual. Una tinta vieja sobre un papel de este año.',
      critico:
        'La filigrana es de Hollis & Sons, papelería de Holborn, que solo vende ese papel desde el invierno pasado. La nota se escribió hace poco… con una tinta que envejeció antes de llegar al papel.',
    },
    document: 'doc_nota',
    type: 'esencial',
    proves: 'Alguien escribió la nota con la letra de un investigador; el papel es reciente y la tinta parece antigua.',
    supports: ['El investigador autor de la nota está ligado al fenómeno', 'La habitación 17 es un lugar que «se abre»'],
    doesNotProve: 'Que el investigador la escribiera conscientemente, ni cuándo.',
    gmNotes: 'Pista esencial: se obtiene leyendo la nota, sin tirada. Prepara el giro del Capítulo IV.',
  },
  {
    id: 'reloj',
    name: 'El reloj detenido',
    location: 'Despacho de Wren — pared oeste',
    levels: {
      base: 'El reloj de pared está parado a las tres y diecisiete.',
      detalle: 'El mecanismo está intacto y con cuerda: alguien detuvo el péndulo con la mano. Dentro de la caja había una llave pequeña.',
      critico: 'Las agujas muestran limaduras: alguien las giró hacia atrás hasta las 3:17 antes de pararlo. No se detuvo: lo pusieron en hora.',
    },
    type: 'esencial',
    proves: 'Las 3:17 fueron elegidas deliberadamente.',
    supports: ['La hora 3:17 se repite en todos los documentos del caso'],
    doesNotProve: 'Quién lo detuvo ni cuándo.',
  },
  {
    id: 'llave_ashcombe',
    name: 'La llave del reloj',
    location: 'Despacho de Wren — dentro de la caja del reloj',
    levels: {
      base: 'Una llave pequeña de latón, nueva, con un escudo grabado: un ciervo bajo un arco. Abre el cajón cerrado del escritorio.',
    },
    type: 'adicional',
    proves: 'Wren guardaba una llave con el emblema de los Ashcombe.',
    supports: ['La familia Ashcombe está ligada a Wren'],
    doesNotProve: 'Que Lord Ashcombe la entregara.',
  },
  {
    id: 'fotografia',
    name: 'La fotografía de los diecisiete',
    location: 'Despacho de Wren — escritorio',
    levels: {
      base:
        'Diecisiete personas posan ante una casa de campo de ventanas altas. Dos de los rostros son, sin margen de error, los de {photoA} y {photoB}, con ropas de otra época.',
      detalle:
        'Es una copia a la albúmina de los años cincuenta, auténtica. No hay doble exposición, ni recorte, ni retoque: los rostros estaban delante de la cámara.',
      critico:
        'En la última fila, un hombre de bigote encerado mira hacia otro lado, como si algo le hubiera llamado fuera del encuadre. Su cara te resulta inquietantemente familiar.',
    },
    type: 'esencial',
    proves: 'Dos investigadores aparecen en una fotografía de 1854 que no es un montaje.',
    supports: ['La fotografía es un punto de resonancia del Umbral Negro'],
    doesNotProve: 'Que los investigadores estuvieran allí en 1854 en sentido físico.',
    gmNotes: 'El hombre del bigote es el inspector Hargreaves (giro 6.4). El crítico solo lo insinúa.',
  },
  {
    id: 'reverso',
    name: 'Los dieciocho nombres',
    location: 'Despacho de Wren — reverso de la fotografía',
    levels: {
      base: 'En el reverso hay dieciocho nombres escritos a pluma para diecisiete figuras. El último está tachado hasta romper el papel.',
    },
    document: 'doc_reverso',
    type: 'esencial',
    proves: 'Wren (o alguien) identificó a dieciocho personas para diecisiete figuras.',
    supports: ['Falta una figura: el «huésped número dieciocho»'],
    doesNotProve: 'Quién es el nombre tachado.',
  },
  {
    id: 'marco',
    name: 'La inscripción del marco',
    location: 'Despacho de Wren — marco de la fotografía',
    levels: {
      base: 'En la trasera del marco, grabado a punta seca: «Ashcombe, 1854».',
      detalle: 'El marco es obra de un taller rural, dorado a la hoja. Es pareja de otro: le falta el gancho gemelo. Estuvo colgado durante décadas junto a otro igual.',
      critico:
        'Tras el cartón del fondo hay un billete de tren doblado: «Hollow Halt — 3:17». Ninguna compañía ferroviaria ha impreso jamás billetes para esa parada.',
    },
    type: 'esencial',
    proves: 'La fotografía se tomó, o se guardó, en una propiedad de los Ashcombe en 1854.',
    supports: ['La casa de la fotografía es Ashcombe Hollow', 'Existe una estación que no figura en las guías'],
    doesNotProve: 'Que la familia Ashcombe sea culpable de nada.',
  },
  {
    id: 'agenda',
    name: 'La agenda de Wren',
    location: 'Despacho de Wren — cajón cerrado',
    levels: {
      base:
        'Una agenda de tapas negras. Una lista de desaparecidos de distintas décadas, todos «a las 3:17», y una anotación sobre un tren nocturno a una parada llamada Hollow Halt.',
      detalle:
        'Todos los expedientes copiados por Wren comparten la misma fecha de nacimiento, el 17 de noviembre, y la misma firma médica: «Dr. S. Crowe». La parada de Hollow Halt no figura en ninguna guía de ferrocarriles.',
      critico: 'Una anotación a lápiz, casi borrada: «Pedirles que vengan. Ellos ya vinieron una vez».',
    },
    document: 'doc_agenda',
    type: 'esencial',
    proves: 'Wren investigaba un patrón de desapariciones con datos idénticos imposibles.',
    supports: ['El Dr. Silas Crowe está implicado', 'Hay que tomar el tren nocturno a Hollow Halt'],
    doesNotProve: 'Que Wren quisiera detener las desapariciones.',
    gmNotes: 'Es una de las tres rutas hacia la casa rural (Capítulo III).',
  },
  {
    id: 'taza',
    name: 'La taza que no es té',
    location: 'Despacho de Wren — escritorio',
    levels: {
      base: 'La taza humea todavía, aunque la chimenea lleva días fría y en el despacho hace un frío de sótano.',
      detalle:
        'No es té: es una infusión de adormidera con trazas de nitrato de plata, la sal que se usa para sensibilizar placas fotográficas. Amarga, metálica.',
      critico: 'La dosis no está pensada para matar, sino para inducir un trance ligero y muy vívido. Quien la bebiera recordaría cosas con una nitidez anormal.',
    },
    type: 'adicional',
    proves: 'Wren (o alguien) tomaba una mezcla de opiáceo y sales de revelado.',
    supports: ['La fotografía y la memoria están ligadas', 'Alguien busca provocar recuerdos'],
    doesNotProve: 'Que Wren fuera envenenado.',
  },
  {
    id: 'habitacion_cerrada',
    name: 'La puerta cerrada por dentro',
    location: 'Despacho de Wren — puerta',
    levels: {
      base: 'La llave estaba puesta por dentro y girada dos veces. La ventana tiene el pestillo echado y polvo intacto en el alféizar.',
      detalle:
        'El paletón de la llave tiene arañazos: marcas de unas tenazas finas, como las que usan los ladrones para girar una llave desde fuera. Alguien pudo cerrar desde el pasillo.',
      critico: 'Los arañazos están cubiertos de una película de polvo y óxido. Son antiguos, de hace años. Esta noche nadie giró la llave desde fuera.',
    },
    type: 'senuelo',
    proves: 'La habitación estaba cerrada desde dentro.',
    supports: ['Explicación racional: alguien cerró desde fuera con tenazas (falsa)'],
    doesNotProve: 'Que alguien saliera por la puerta esta noche: los arañazos son antiguos.',
    gmNotes: 'Señuelo justo: el éxito sugiere una explicación racional; el crítico, o un segundo examen, la desmonta.',
  },
  {
    id: 'telefono',
    name: 'El teléfono desconectado',
    location: 'Despacho de Wren — pared junto a la puerta',
    levels: {
      base: 'Un teléfono de pared de la compañía de Bloomsbury. El cable está cortado y cubierto de polvo: lleva años sin línea.',
      detalle: 'Los contactos de latón están verdes de cardenillo. En la placa de la centralita se lee el número del abonado: Bloomsbury 317.',
    },
    type: 'adicional',
    proves: 'El teléfono no puede funcionar.',
    supports: ['La hora 3:17 aparece incluso en el número de abonado'],
    doesNotProve: 'Nada sobre quién podría llamar.',
  },
  {
    id: 'expediente_marlowe',
    name: 'El expediente de Josiah Marlowe',
    location: 'Despacho de Wren — archivo',
    levels: {
      base: 'Encima de todo el archivo hay un expediente reciente: «Josiah Marlowe. Consulta: 10 de noviembre de 1891. Asunto: herencia de sí mismo».',
      detalle: 'El archivo de Wren abarca treinta y siete años con la misma letra, la misma tinta y la misma firma, sin el menor temblor de la edad.',
      critico: 'El primer expediente, de 1854, está firmado por Frederick Wren con una firma idéntica a la de la invitación de esta noche.',
    },
    type: 'adicional',
    proves: 'Un hombre llamado Josiah Marlowe visitó a Wren hace una semana.',
    supports: ['Wren no ha envejecido en treinta y siete años', 'Marlowe no está muerto'],
    doesNotProve: 'Que el visitante fuera realmente Marlowe.',
  },
  {
    id: 'registro_quemado',
    name: 'El registro quemado',
    location: 'Despacho de Wren — chimenea',
    levels: {
      base: 'La chimenea lleva días apagada: las cenizas están frías y compactas.',
      detalle: 'Entre las cenizas, un trozo de página medio quemada de un libro de registro de hotel: «…tel Meridian — habitación 17 — huésped: …».',
      critico: 'La tinta del fragmento es la misma tinta parda y antigua de la nota del escritorio.',
    },
    type: 'adicional',
    proves: 'Wren quemó, o alguien quemó aquí, una página de un registro de hotel.',
    supports: ['La habitación 17 pertenece a un antiguo hotel Meridian'],
    doesNotProve: 'Que el hotel exista hoy.',
  },
  {
    id: 'testimonio_dobbs',
    name: 'El testimonio del portero',
    location: 'Hatton Row, n.º 9 — portería',
    levels: {
      base: 'Mr. Dobbs asegura que Wren subió a las ocho y que nadie más ha subido desde entonces.',
      detalle:
        'A eso de las nueve oyó a Wren hablar con «una señora mayor, muy educada». Y añade, bajando la voz, que Wren tiene ese despacho «desde que yo era un crío, y siempre ha tenido la misma cara».',
      critico: 'Wren le pagó para que entregara él mismo las invitaciones y le dijo: «Si no bajo, dígales que no abran la habitación».',
    },
    type: 'adicional',
    proves: 'Wren estaba en el despacho a las nueve hablando con alguien que nadie vio subir.',
    supports: ['Wren no envejece', 'Wren esperaba desaparecer'],
    doesNotProve: 'Que la voz femenina perteneciera a una persona presente.',
  },
  {
    id: 'secante',
    name: 'El secante del escritorio',
    location: 'Despacho de Wren — escritorio',
    levels: {
      base: 'En el secante, invertida, se lee una anotación reciente: «3:17 — Hollow».',
      critico: 'La plumilla del tintero está todavía húmeda… con tinta negra y fresca, no con la tinta parda de la nota.',
    },
    type: 'adicional',
    proves: 'Wren escribió «3:17 — Hollow» esta misma tarde.',
    supports: ['Hollow es un lugar'],
    doesNotProve: 'Que Wren escribiera la nota.',
  },
  {
    id: 'recibo_sociedad',
    name: 'El recibo de la Sociedad de San Bartolomé',
    location: 'Despacho de Wren — escritorio',
    levels: {
      base: 'Un recibo de cuota de la Sociedad de San Bartolomé a nombre de F. Wren, socio desde 1854.',
    },
    type: 'adicional',
    proves: 'Wren pertenece a la Sociedad de San Bartolomé desde 1854.',
    supports: ['La Sociedad sabe algo de Wren'],
    doesNotProve: 'Que la Sociedad esté detrás de la desaparición.',
  },
  {
    id: 'declaracion_hargreaves',
    name: 'Lo que admite el inspector',
    location: 'Despacho de Wren — visita del inspector',
    levels: {
      base: 'El inspector Hargreaves sostiene que Frederick Wren no existe: no figura en el Colegio de Notarios ni en el censo.',
      detalle: 'Admite que en Scotland Yard hay un cajón de expedientes que nadie quiere: lo llaman, en voz baja, «Casos Especiales».',
      critico: 'Le ordenaron decir que Wren no existe. La orden vino de muy arriba, y él no sabe por qué.',
    },
    type: 'adicional',
    proves: 'La policía quiere cerrar el caso antes de abrirlo.',
    supports: ['Existe el Departamento de Casos Especiales', 'Alguien poderoso protege el asunto'],
    doesNotProve: 'Que Hargreaves sea un enemigo.',
  },
  {
    id: 'rostro_inspector',
    name: 'El rostro del inspector',
    location: 'Despacho de Wren — visita del inspector',
    levels: {
      base: 'El inspector Hargreaves tiene la misma cara que el hombre del bigote de la última fila de la fotografía de 1854. No se parece: es él, con la misma edad.',
    },
    type: 'peligrosa',
    proves: 'Hargreaves, o alguien idéntico, posó en 1854.',
    supports: ['Hargreaves está ligado al fenómeno sin saberlo, o sabiéndolo'],
    doesNotProve: 'Que Hargreaves lo recuerde.',
    gmNotes: 'Pista peligrosa: confirmarla cuesta Estabilidad.',
  },
];
