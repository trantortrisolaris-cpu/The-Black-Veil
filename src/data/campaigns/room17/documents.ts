/** Documentos diegéticos, notas privadas y PNJ del Capítulo I. */
import type { CampaignDef } from '../../../engine/narrative/content-schema';

export const DOCUMENTS: CampaignDef['documents'] = [
  {
    id: 'doc_invitacion',
    reader: 'wren',
    title: 'Invitación de Frederick Wren',
    kind: 'carta',
    body: [
      'Hatton Row, n.º 9, Bloomsbury.\n17 de noviembre de 1891.',
      'Estimados señores y señoras:',
      'Les escribo sin el gusto de conocerlos y con la urgencia de quien no tiene a quién más acudir. He descubierto que varias personas desaparecidas durante los últimos meses comparten un dato imposible: todas aparecen en una fotografía tomada hace treinta y siete años.',
      'Hay algo más, y les ruego que no lo tomen por una broma de mal gusto: dos de ustedes también aparecen en ella.',
      'Les espero esta noche, a las diez menos veinte, en mi despacho. Vengan juntos. No lo comenten con la policía. El portero, Mr. Dobbs, les indicará la escalera.',
    ],
    footer: 'Frederick Wren, notario',
  },
  {
    id: 'doc_nota',
    title: 'La nota del escritorio',
    kind: 'nota',
    body: ['No permitáis que la habitación vuelva a abrirse.'],
    footer: '(Letra de {noteAuthor}. Tinta parda, antigua. Papel nuevo.)',
  },
  {
    id: 'doc_reverso',
    title: 'Reverso de la fotografía',
    kind: 'fotografia',
    body: ['Ashcombe Hollow. Los huéspedes, de izquierda a derecha y de atrás adelante:'],
    list: [
      'Frederick Wren',
      'M. Hargreaves',
      'Mrs. Ada Finch',
      'Lady Margaret Ashcombe',
      'Rev. Thomas Ashby',
      'Capt. Rupert Gale',
      'Eliza Thorne',
      '{photoA}',
      'Josiah Marlowe',
      'Agnes Pell',
      'Jonah Bell',
      'Daniel Shaw',
      '{photoB}',
      'Henrietta Vance',
      'Lily Holloway',
      'Samuel Oake',
      'Cornelius Pratt',
      '~~(nombre tachado hasta romper el papel)~~',
    ],
    footer: 'Diecisiete figuras. Dieciocho nombres. Al pie, a lápiz: «3:17».',
  },
  {
    id: 'doc_agenda',
    reader: 'wren',
    title: 'Agenda de Frederick Wren',
    kind: 'agenda',
    body: [
      'LA CASA RECUERDA A SUS HUÉSPEDES.',
      'Desaparecidos. Todos a las 3:17 de la madrugada. Todos nacidos, según sus papeles, un 17 de noviembre. Todos con el certificado firmado por el mismo médico: Dr. S. Crowe.',
      '— Eliza Thorne, 1862.\n— Capt. Rupert Gale, 1871.\n— Daniel Shaw, 1880.\n— Lily Holloway, 1888.\n— Agnes Pell, junio de este año.\n— Henrietta Vance, septiembre.\n— Samuel Oake, octubre.',
      'Tren nocturno: Charing Cross, 23:50. Bajar en Hollow Halt. (No figura en la guía de ferrocarriles. Preguntar a J. Bell, que trabajó en la línea.)',
      'El hotel Meridian ya no está en los planos. La habitación sí.',
    ],
    footer: 'En el margen, un símbolo dibujado con cuidado: un círculo abierto atravesado por diecisiete trazos.',
  },
];

export const PRIVATE_MESSAGES: CampaignDef['privateMessages'] = [
  {
    id: 'msg_letra',
    title: 'La letra de la nota',
    body:
      'Es tu letra. No una imitación: tu letra, con tu manera de cerrar las oes y el pequeño gancho que haces al empezar la «N». Reconocerías esa mano en cualquier parte. No recuerdas haberla escrito. No recuerdas haber estado nunca en este despacho. Decide si lo cuentas.',
  },
  {
    id: 'msg_ashcombe_llave',
    title: 'Una llave conocida',
    body:
      'El escudo de la llave es el de tu familia: el ciervo bajo el arco. Es idéntica a la que llevas en el bolsillo, la de Ashcombe Hollow… salvo que esta es nueva, sin un arañazo, como recién salida del cerrajero. Palpas tu bolsillo. La tuya sigue ahí.',
  },
  {
    id: 'msg_ashcombe_marco',
    title: 'El marco de la abuela',
    body:
      'Conoces este marco. Colgaba en el salón de tu abuela, en Ashcombe Hollow, junto a otro idéntico que contenía el retrato de una mujer joven. De niño te daba miedo mirarlo. El otro marco, el gemelo, nunca volviste a verlo después del funeral de la abuela.',
  },
  {
    id: 'msg_shaw_nombre',
    title: 'Un nombre en el reverso',
    body:
      'Entre los dieciocho nombres hay uno que te corta la respiración: Daniel Shaw. Tu hermano. Desaparecido hace once años. Escrito en 1854 con la misma tinta que el resto. Es la misma inclinación de letra que la de la carta que recibiste la semana pasada.',
  },
  {
    id: 'msg_holloway_frase',
    title: 'La frase',
    body:
      '«La casa recuerda a sus huéspedes». Ahora la recuerdas: es la frase que pronunció la voz en aquella sesión, hace tres años, la noche en que Lily desapareció. Y en la lista de desaparecidos de Wren aparece su nombre: Lily Holloway, 1888. No sabes si debes contarlo.',
  },
  {
    id: 'msg_vale_simbolo',
    title: 'El símbolo',
    body:
      'El círculo abierto y los diecisiete trazos. Lo has visto antes: en el manuscrito que quemaste hace veinte años en la chimenea de tu estudio. Sientes el olor del papel quemándose, tan nítido que miras a tu alrededor buscando humo. Sigues sin recordar por qué lo destruiste.',
  },
  {
    id: 'msg_reed_recibo',
    title: 'Lo que quiere tu editor',
    body:
      'Un recibo de la Sociedad de San Bartolomé. Exactamente lo que Gideon Pike te pidió que le llevaras. Nadie más lo está mirando ahora mismo. Podrías guardártelo en el bolsillo… o no. Decide qué haces y, si quieres, díselo a la mesa.',
  },
  {
    id: 'msg_pembroke_olor',
    title: 'Un olor conocido',
    body:
      'Adormidera y sales de plata. Es el olor del pasillo del depósito aquella noche de 1879, la noche en que firmaste el certificado de Josiah Marlowe sin ver el cuerpo. Hasta ahora no habías sabido identificarlo.',
  },
  {
    id: 'msg_pembroke_marlowe',
    title: 'Josiah Marlowe',
    body:
      'Josiah Marlowe. El hombre cuyo certificado de defunción firmaste en 1879 sin examinar el cadáver. Según este expediente, visitó a Wren el 10 de noviembre de este año. Si lo cuentas, tendrás que explicar por qué conoces ese nombre.',
  },
  {
    id: 'msg_foto_a',
    art: 'privadas/foto_a',
    title: 'Lo que ves en la fotografía',
    body:
      'Lo ves con total claridad: la figura con tu rostro ya no está en la segunda fila. Ahora está en primer término, mirando directamente a la cámara. Mirándote a ti.',
  },
  {
    id: 'msg_foto_b',
    art: 'privadas/foto_b',
    title: 'Lo que ves en la fotografía',
    body:
      'Tu figura sigue donde estaba. Pero la de {photoA} ya no está: en su lugar hay un hueco entre dos personas, como si alguien se hubiera apartado un instante antes del disparo.',
  },
  {
    id: 'msg_foto_otros',
    art: 'privadas/foto_otros',
    title: 'Lo que ves en la fotografía',
    body:
      'Para ti, la fotografía es exactamente la misma de antes. Diecisiete figuras, en el mismo orden. Nada ha cambiado. Y sin embargo, por la cara de los demás, ellos están viendo otra cosa.',
  },
  {
    id: 'msg_voz',
    title: 'La voz del teléfono',
    body:
      'La voz que ha dicho tu nombre era la tuya. Más vieja, más cansada, como si hubiera hablado mucho tiempo en una habitación sin ventanas. Nadie más en la mesa podría saberlo. Tú sí.',
  },
];

export const NPCS: CampaignDef['npcs'] = [
  {
    id: 'wren',
    name: 'Frederick Wren',
    description: 'Notario de Bloomsbury. Pulcro, de edad indefinida. Desaparecido.',
    voice: 'Formal, frases largas y subordinadas, nunca alza la voz.',
    goal: 'Encontrar a la persona que escribió la nota del despacho hace décadas.',
    fear: 'Que la habitación vuelva a abrirse antes de encontrarla.',
    knows: ['La lista de desaparecidos', 'La existencia de Hollow Halt', 'Que la nota tiene la letra de un investigador'],
    lies: ['Dice investigar las desapariciones para detenerlas.'],
    ifIgnored: 'Sigue «ausente»; sus rastros aparecen en otros lugares y épocas.',
    canChangeMind: 'Pruebas de que el autor de la nota no quiere que la habitación se abra.',
  },
  {
    id: 'hargreaves',
    name: 'Inspector Miles Hargreaves',
    age: 50,
    description: 'Policía correcto y cansado, bigote encerado, gabardina empapada. Sometido a presiones de sus superiores.',
    voice: 'Seco, práctico, educado. Dice «señores» incluso cuando hay señoras. Se pasa el pulgar por el bigote al mentir.',
    goal: 'Cerrar el asunto sin escándalo y sin perder su puesto.',
    fear: 'Que le obliguen a recordar algo que ha decidido olvidar.',
    knows: ['Existe un cajón de expedientes llamado «Casos Especiales»', 'Le ordenaron negar la existencia de Wren'],
    lies: ['Frederick Wren no existe.'],
    ifIgnored: 'Precinta el despacho al día siguiente; la fotografía desaparece del inventario policial.',
    canChangeMind: 'Un trato respetuoso, credenciales policiales o ver su propio rostro en la fotografía.',
  },
  {
    id: 'dobbs',
    name: 'Mr. Abel Dobbs',
    age: 58,
    description: 'Portero del número 9 de Hatton Row. Bufanda de lana, pipa apagada, miedo a perder el empleo.',
    voice: 'Cockney, campechano, habla demasiado cuando está nervioso. «Yo no he visto nada, ¿eh? Nada de nada».',
    goal: 'Que nadie le culpe de lo que haya pasado arriba.',
    fear: 'La policía y el señor Wren, por este orden.',
    knows: ['Wren subió a las ocho', 'Oyó una voz femenina a las nueve', 'Wren no ha envejecido en décadas'],
    lies: ['Dice que no sabía nada de las invitaciones.'],
    ifIgnored: 'Avisa a un agente de ronda; el inspector llega antes.',
    canChangeMind: 'Unas monedas, amabilidad o la promesa de que no le meterán en líos.',
  },
  {
    id: 'finch',
    name: 'Mrs. Ada Finch',
    description: 'Ama de llaves de una propiedad rural. No aparece en ningún registro. (Capítulo III)',
    voice: 'Amable, precisa, demasiado familiar: llama a los investigadores por su nombre de pila.',
    goal: 'Que los huéspedes vuelvan a ocupar sus habitaciones.',
    fear: 'Que la casa se quede vacía.',
    knows: ['Todo sobre la casa', 'Que los investigadores «ya estuvieron allí»'],
    lies: ['Asegura que nunca ha salido de la casa.'],
    ifIgnored: 'Prepara las habitaciones de todos modos.',
    canChangeMind: 'Nada sencillo. Quizá un recuerdo compartido.',
  },
  {
    id: 'crowe',
    name: 'Dr. Silas Crowe',
    description: 'Médico interesado en la memoria y la sugestión. Firma todos los certificados del caso. (Capítulo II)',
    voice: 'Suave, didáctico, pregunta más de lo que responde.',
    goal: 'Comprender el Umbral Negro sin pagar su precio.',
    fear: 'Ser olvidado.',
    knows: ['La mezcla de adormidera y nitrato de plata', 'Los expedientes de los desaparecidos'],
    lies: ['Niega conocer a Wren.'],
    ifIgnored: 'Continúa sus experimentos en un sanatorio de Hampstead.',
    canChangeMind: 'Pruebas de que su método ha hecho desaparecer a alguien a quien aprecia.',
  },
  {
    id: 'lady_margaret',
    name: 'Lady Margaret Ashcombe',
    description: 'Matriarca de la familia Ashcombe. Protege un secreto. (Capítulos II–III)',
    voice: 'Gélida, irónica, impecable. Jamás contesta a una pregunta directa.',
    goal: 'Que el apellido Ashcombe quede fuera de cualquier expediente.',
    fear: 'La segunda planta de Ashcombe Hollow.',
    knows: ['Quién aparece en la fotografía de 1854', 'Por qué se cerró la casa'],
    lies: ['Dice que la casa fue demolida en 1860.'],
    ifIgnored: 'Usa su influencia para que la policía archive el caso.',
    canChangeMind: 'Una amenaza creíble a la familia o la verdad sobre Catherine.',
  },
  {
    id: 'bell',
    name: 'Jonah Bell',
    age: 74,
    description: 'Ferroviario retirado que recuerda una estación que oficialmente nunca existió. (Capítulo II)',
    voice: 'Lento, bondadoso, con humor seco. Cuenta las cosas en orden y se enfada si le interrumpen.',
    goal: 'Que alguien le crea antes de morirse.',
    fear: 'Volver a oír el tren de las 3:17.',
    knows: ['Cómo llegar a Hollow Halt', 'Que él aparece en la fotografía'],
    lies: ['Ninguna. Se equivoca en las fechas, pero no miente.'],
    ifIgnored: 'Escribe una carta al periódico de Thomas Reed que nadie publica.',
    canChangeMind: 'Paciencia y una pinta.',
  },
];
