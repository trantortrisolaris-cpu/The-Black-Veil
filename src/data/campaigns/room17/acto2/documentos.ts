/** Documentos, notas privadas y personajes del Capítulo II. */
import type { CampaignDef } from '../../../../engine/narrative/content-schema';

export const DOCUMENTS_ACTO2: CampaignDef['documents'] = [
  {
    id: 'doc_certificados',
    title: 'Certificado de desaparición',
    kind: 'tarjeta',
    body: ['Nacimiento: 17 de noviembre.', 'Última vez con vida: 3:17 de la madrugada.', 'Causa: ausencia. Pertenencias: ninguna. Familia: no consta.'],
    footer: 'Dr. S. Crowe. (Siete ejemplares. Solo cambia el nombre.)',
  },
  {
    id: 'doc_thorne',
    title: 'Declaración de Mary Thorne, 1862',
    kind: 'nota',
    body: [
      'El agente ha escrito que mi hermana nació en noviembre. No es verdad. Nació el 3 de mayo y siempre pedía el mismo pastel, de grosellas.',
      'Era zurda, y por eso el guante que dejo es el izquierdo: es el que gastaba. Silbaba cuando cosía. Si alguien la oye, que me avise.',
    ],
    footer: '(Sin sello de entrada. Nadie la leyó.)',
  },
  {
    id: 'doc_notas_crowe',
    reader: 'crowe',
    title: 'Cuaderno de ensayos del Dr. Crowe',
    kind: 'agenda',
    body: [
      'Ensayo 12. Ash dice que la puerta es verde. Elm, que es burdeos. No aparece nada.',
      'Ensayo 19. Coinciden en todo, hasta en la grieta del techo. Aparece. Once segundos.',
      'Dos bastan para llamarla. Me pregunto qué pasaría si la recordáramos todos.',
    ],
  },
  {
    id: 'doc_acta_1854',
    title: 'Acta de la Sociedad, 17 de noviembre de 1854',
    kind: 'agenda',
    body: [
      'Reunidos en Ashcombe Hollow, posan ante la cámara catorce invitados y servicio. Notario: Mr. F. Wren.',
      'El fotógrafo se niega a meterse bajo el paño. Dice que, si mira, contará como uno más. Se retira sin cobrar.',
      'A las 3:17 la placa se impresiona sin nadie detrás. El paño ha desaparecido. Se acuerda no fijar la imagen hasta saber qué contiene.',
    ],
    footer: 'Al margen, a lápiz y con letra de mujer, tres líneas casi borradas.',
  },
  {
    id: 'doc_libro_bell',
    reader: 'bell',
    title: 'Cuaderno de servicio de J. Bell',
    kind: 'agenda',
    body: [
      '3:17. Entra un tren que no está en el horario. Le doy paso porque alguien tendrá que dárselo.',
      'Se apean los que se apean. Suben los mismos, menos uno, más otro. Pregunto y nadie nota la diferencia.',
      'Me dejan un paquete en consigna. Buena gente. Llevaban prisa y no traían cambio.',
    ],
  },
];

export const PRIVATE_MESSAGES_ACTO2: CampaignDef['privateMessages'] = [
  {
    id: 'msg_shaw_consulta',
    title: 'Tu firma',
    body: 'En la tercera página está tu firma: marzo de 1881. Pediste el expediente de Daniel. No recuerdas haber bajado nunca a este sótano. Al lado, el sargento anotó: «La señorita sale tarareando».',
  },
  {
    id: 'msg_shaw_hargreaves',
    title: 'Aquella noche',
    body: 'Noviembre de 1880. Es la noche en que Daniel no volvió. Una persona entró en alguna parte y otra salió. Delante de ti está sentado el hombre que ocupa el sitio de tu hermano, y no lo sabe.',
  },
  {
    id: 'msg_pembroke_certificado',
    title: 'La otra letra',
    body: 'La firma es tuya. El resto lo escribió otra mano, y ahora sabes cuál: los certificados de la lista tienen esas mismas mayúsculas. El hombre que te entregó el papel en 1879 era Silas Crowe.',
  },
  {
    id: 'msg_reed_cronicas',
    title: 'Tus crónicas',
    body: 'Dos de las cinco crónicas son tuyas. Pike te dijo que se habían perdido en la imprenta. Aquí están, con su sello y su letra: «Buen trabajo. Que no salga nunca».',
  },
  {
    id: 'msg_pembroke_crowe',
    title: 'Un apretón de manos',
    body: 'Al darte la mano, Crowe la retiene un segundo. «Doctor Pembroke. Nunca le agradecí lo de Marlowe», dice, tan bajo que nadie más lo oye. «Descuide: el hombre estaba en perfecta salud».',
  },
  {
    id: 'msg_infusion',
    title: 'Lo que recuerdas',
    body: 'Una puerta en un pasillo de papel burdeos. Detrás, la habitación. No la imaginas: la recuerdas, con su olor. Y recuerdas algo que Crowe no ha preguntado: cuando estuviste allí, no estabas a solas. Estaban los que te acompañan ahora.',
  },
  {
    id: 'msg_holloway_dibujo',
    title: 'La habitación de la voz',
    body: 'Es la habitación que describió la voz en aquella sesión, mueble por mueble. No fue un truco tuyo ni de nadie. Alguien estaba dentro, mirando a su alrededor, y te contaba lo que veía.',
  },
  {
    id: 'msg_ashcombe_cartas',
    title: 'Las cartas de Catherine',
    body: 'Quill te reconoce y espera a que los demás se alejen. «Me hablaba de usted. No le escribía dónde estaba porque su tía leía el correo antes que usted. La última carta no llegué a enviarla». Te la pone en la mano. Es corta. Te perdona.',
  },
  {
    id: 'msg_brindis',
    title: 'El sabor del vino',
    body: 'Con el último trago has sabido una cosa, como se sabe la propia edad: en la fotografía hay una silla libre y es cómoda. Nadie te obliga. Solo te la han enseñado.',
  },
  {
    id: 'msg_holloway_margaret',
    title: 'La dama del velo',
    body: 'Encaje negro con un ciervo bordado. Lo viste hace tres años: una mujer con ese velo se sentó en tu mesa la noche en que desapareció Lily. Cuando la voz dijo «Margaret», no te hablaba a ti. Le hablaba a ella. Y Lily salió detrás de la dama, a preguntarle.',
  },
  {
    id: 'msg_ashcombe_tia',
    title: 'Tía Margaret',
    body: 'Tu tía no mira a nadie más que a ti. «Catherine subió al segundo piso y bajó recordando otra boda, con otro marido. Hice lo que creí que te dolería menos». Es la primera vez en tu vida que la oyes dar una explicación.',
  },
  {
    id: 'msg_reed_pike',
    title: 'Quién paga a tu editor',
    body: 'G. Pike, editor, «silencio», desde hace nueve años. Pike no quería que investigaras a la Sociedad: quería saber cuánto habías averiguado para cobrarlo. Tu adelanto salió de este mismo libro.',
  },
  {
    id: 'msg_vale_ficha',
    title: 'El préstamo de 1871',
    body: 'La ficha del ejemplar destruido lleva tu nombre. Lo pediste tres veces. En la tercera, bajo «motivo de la consulta», escribiste con tu mejor letra: «Quemarlo antes de que me convenza».',
  },
  {
    id: 'msg_consigna',
    title: 'Tu resguardo',
    body: 'La firma del resguardo es la tuya. En el doblez interior del papel de estraza, donde solo mirarías tú, hay una línea más: «Cuando dudes, acuérdate de que ya saliste una vez».',
  },
];

export const NPCS_ACTO2: CampaignDef['npcs'] = [
  {
    id: 'tibbs',
    name: 'Sargento Enoch Tibbs',
    age: 64,
    description: 'Archivero del sótano del Yard. Corpulento, patillas blancas, manguitos y migas en la pechera. Se jubila el viernes.',
    voice: 'Campechano y burlón, con pausas para masticar. Dice barbaridades en tono de parte meteorológico.',
    goal: 'Jubilarse sin que nadie queme su sótano.',
    fear: 'Aburrirse en Margate.',
    knows: ['Los expedientes de este año huelen a nuevo', 'Crowe copió los antiguos en enero', 'La taza no se enfría'],
    lies: ['Dice que nunca ha leído los expedientes. Los ha leído todos.'],
    ifIgnored: 'Quema lo que le mandan y guarda lo que le gusta.',
    canChangeMind: 'Una conversación. Lleva años sin tener una.',
  },
  {
    id: 'quill',
    name: 'Enfermera Winifred Quill',
    age: 52,
    description: 'Enfermera de Larkfield desde hace veinte años. Alta, mandíbula firme, cofia blanca, ojeras.',
    voice: 'Frases cortas, en voz baja, mirando a otro lado. Humor seco cuando se fía.',
    goal: 'Sacar de allí a las tres personas que no figuran en su libro.',
    fear: 'Haber tardado demasiado.',
    knows: ['Quiénes son Ash, Elm y Birch', 'Cómo murió Catherine Ashcombe', 'A qué hora se abre el pabellón'],
    lies: ['Dice que no tiene la llave del pabellón.'],
    ifIgnored: 'Acaba abriendo la puerta sola, una noche, con peor resultado.',
    canChangeMind: 'Que alguien diga en voz alta el nombre de Agnes Pell.',
  },
  {
    id: 'oake',
    name: 'Samuel Oake',
    age: 24,
    description: 'Delineante, «desaparecido» en octubre. Muy delgado, dedos negros de carboncillo, lúcido y agotado.',
    voice: 'Preciso, como quien acota un plano. Hace bromas pequeñas y se sorprende de que funcionen.',
    goal: 'Dejar de dibujar esa habitación.',
    fear: 'Que un día la puerta no se cierre.',
    knows: ['Cómo hace Crowe los ensayos', 'La distribución exacta de la habitación 17', 'Que no es él quien sale en la fotografía'],
    lies: [],
    ifIgnored: 'Sigue dibujando. La puerta dura más cada noche.',
    canChangeMind: 'No hace falta: está de vuestra parte.',
  },
  {
    id: 'pym',
    name: 'Mr. Lionel Pym',
    age: 70,
    description: 'Mayordomo de la Sociedad de San Bartolomé. Diminuto, gafas gruesas, librea impecable.',
    voice: 'Ceremonioso y despistado. Llama a los vivos por el nombre de socios muertos.',
    goal: 'Que la cena salga a su hora.',
    fear: 'Que algún ausente se presente a cenar.',
    knows: ['Wren viene cada 17 de noviembre con la misma cara', 'Quién fue cada retrato', 'Que Lady Margaret telefonea a Bloomsbury 317'],
    lies: ['Finge estar más sordo de lo que está.'],
    ifIgnored: 'Sirve la sopa.',
    canChangeMind: 'Buenos modales.',
  },
];
