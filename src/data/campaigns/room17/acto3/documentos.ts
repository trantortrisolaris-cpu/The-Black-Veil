/** Documentos, notas privadas y personajes del Capítulo III. */
import type { CampaignDef } from '../../../../engine/narrative/content-schema';

export const DOCUMENTS_ACTO3: CampaignDef['documents'] = [
  {
    id: 'doc_registro',
    title: 'Registro de huéspedes de Ashcombe Hollow',
    kind: 'agenda',
    body: [
      '1854. Sale F. Wren. Deja la edad.\n1854. Sale M. Ashcombe. Deja el nombre.\n1862. Entra E. Thorne. Sale una señorita sin equipaje.',
      '1871. Entra Capt. Gale. Sale un caballero que pregunta en qué año está.\n1879. Sale J. Marlowe. Deja un nombre que no es suyo.',
      '1880. Entra D. Shaw. Sale M. Hargreaves, sin nada.\n1888. Entra L. Holloway. Sale alguien por la ventana.',
      '1891. Entra S. Crowe. No ha preguntado el precio.',
    ],
    footer: 'La última línea está empezada: vuestros apellidos en «Entra», y «Sale» en blanco.',
  },
  {
    id: 'doc_procedimiento',
    title: 'Del círculo abierto',
    kind: 'nota',
    body: [
      'La habitación está donde dos la recuerdan igual. No la busquéis en ninguna calle.',
      'Retiene a quien fuera se recuerda mal. Quien sepa de un huésped algo verdadero, que lo llame por ello, y vendrá.',
      'De ella se sale dejando algo, o a alguien.',
      'Para cerrarla, que cada cual la cuente a su manera y que nadie corrija a nadie.',
    ],
    footer: 'Debajo, un círculo abierto cruzado por diecisiete trazos.',
  },
];

export const PRIVATE_MESSAGES_ACTO3: CampaignDef['privateMessages'] = [
  {
    id: 'msg_shaw_tunel',
    title: 'Las manos del muchacho',
    body: 'El muchacho que movía los dedos sobre las rodillas tocaba algo. Has reconocido el ritmo antes que la cara. Es la melodía que Daniel tarareaba la última noche. Al apagarse la cerilla ha dicho una palabra, solo con los labios: «Nellie».',
  },
  {
    id: 'msg_pembroke_vivo',
    title: 'Tu difunto',
    body: 'El hombre al que declaraste muerto te mira la pajarita y sonríe. «Usted es el de la firma», te dice al oído. «No se apure. Me vino de perlas: nadie busca a un muerto. Pero la próxima vez, doctor, asómese. Yo estaba detrás de la puerta».',
  },
  {
    id: 'msg_reed_oferta',
    title: 'Tu editor',
    body: 'Pike te saluda como si os hubierais citado aquí. «Buen trabajo, Reed. Coja el maletín del grupo, bájese conmigo y mañana firma en portada», te susurra. Nadie más lo ha oído. Lleva tu contrato en el bolsillo y le asoma una esquina.',
  },
  {
    id: 'msg_reed_diario',
    title: 'Página seis',
    body: 'En la página seis hay una crónica sin firma sobre un club de St James’s. Reconoces tus frases, y no la has escrito todavía. Le falta el último párrafo. En su lugar hay un hueco en blanco del tamaño exacto de una decisión.',
  },
  {
    id: 'msg_traje_a',
    title: 'La ropa del baúl',
    body: 'Es la ropa que llevas en la fotografía. En el bolsillo hay una entrada para las lámparas de la Exposición y un guijarro. Cierras la mano sobre el guijarro y tu mano ya sabía su forma.',
  },
  {
    id: 'msg_traje_b',
    title: 'La ropa del baúl',
    body: 'Es la ropa que llevas en la fotografía. Le falta un botón. Lo encuentras cosido por dentro, donde tú guardas siempre los botones para no perderlos. Lo cosió alguien con tu costumbre y con mucha prisa.',
  },
  {
    id: 'msg_cena',
    title: 'Lo que se quedó en el plato',
    body: 'Has dejado algo en la mesa. Intentas saber qué era y das con el hueco: no recuerdas la canción con la que te dormían de niño. Sabes que la había. Decide si lo dices, o si prefieres que nadie te mire con lástima.',
  },
  {
    id: 'msg_ashcombe_numero',
    title: 'El número de la puerta',
    body: 'Ahora recuerdas el número que tu abuela te prohibió mirar. Diecisiete. Lo recuerdas porque lo pintaste tú, de niño, con un pincel demasiado grande. Alguien te sujetaba el codo para que no temblara, y llevaba un paño negro doblado bajo el brazo.',
  },
  {
    id: 'msg_ashcombe_retrato',
    title: 'El retrato que te daba miedo',
    body: 'Es el retrato que te daba miedo de niño. Ahora entiendes por qué: la mujer del cuadro te arropaba por las noches, y tu abuela juraba que en la casa no servía nadie con ese nombre.',
  },
  {
    id: 'msg_shaw_buzon',
    title: 'La carta sin cerrar',
    body: '«Nellie: no vengas». Es la letra de Daniel. Es también, palabra por palabra, el principio de la carta que recibiste la semana pasada y no has enseñado a nadie. Esta aún no la han echado al correo. La tinta te mancha el dedo.',
  },
  {
    id: 'msg_firma',
    title: 'Tu renglón',
    body: 'Al firmar has sentido un alivio que no te gusta, como al soltar una maleta. En la columna «Sale» hay sitio para un nombre. La pluma te espera. Si quisieras, podrías escribir el de otra persona.',
  },
  {
    id: 'msg_shaw_melodia',
    title: 'La melodía',
    body: 'Es la melodía. Ahora recuerdas también lo que te dijo Daniel al despedirse: «Si tardo, tócala tú, y sáltate el doce, que si no no sabré que eres tú».',
  },
  {
    id: 'msg_vale_gemelo',
    title: 'Al margen',
    body: 'En el margen de la última página hay una frase con tu letra de estudiante: «Edmund, quémalo. No porque sea falso. Porque funciona, y tú vas a querer probarlo». Nunca habías tenido este ejemplar en las manos.',
  },
  {
    id: 'msg_habitacion_preparada',
    title: 'La cama deshecha',
    body: 'La cama deshecha es la tuya. La almohada conserva la forma de tu cabeza y hay un vaso de agua a medias, del lado en que lo pones tú. En la tarjeta, tu nombre lleva añadida una palabra: «Otra vez».',
  },
  {
    id: 'msg_holloway_lily',
    title: 'La pared de Lily',
    body: 'Lily cantaba mal a propósito para hacerte reír. Lo de los gansos no lo sabía nadie más que tú. Al final de la pared, pequeñito, hay una línea que no se ha repetido: «Si viene Bea, que no se siente. Que me llame».',
  },
  {
    id: 'msg_reed_escalera',
    title: 'La escalera de tu placa',
    body: 'Es la escalera que apareció en tu placa hace un año, la que destruiste. Ahora sabes por qué te asustó tanto: no la habían fotografiado desde abajo. Quien sostenía la cámara estaba bajando. Y la cámara era la tuya.',
  },
  {
    id: 'msg_puerta_verde',
    art: 'privadas/puerta_verde',
    title: 'La puerta, tal como la recuerdas',
    body: 'La puerta es verde botella. El 17 está pintado a mano, en blanco, y le falta un trozo al siete. El pomo es de latón y está frío. Lo recuerdas como tu propia casa. Cuéntalo con tus palabras, sin enseñar esto.',
  },
  {
    id: 'msg_puerta_burdeos',
    art: 'privadas/puerta_burdeos',
    title: 'La puerta, tal como la recuerdas',
    body: 'La puerta es burdeos. El 17 son dos cifras de latón atornilladas. El pomo es de porcelana, con una grieta fina como un pelo. Lo recuerdas como tu propia casa. Cuéntalo con tus palabras, sin enseñar esto.',
  },
  {
    id: 'msg_cede_a',
    title: 'El verde que se va',
    body: 'Hace un momento sabías de qué color era y ahora solo sabes que lo sabías. Con el verde se ha ido algo más: el olor de una casa en la que fuiste feliz. Sigues recordando la casa. Ya no huele a nada.',
  },
  {
    id: 'msg_cede_b',
    title: 'El burdeos que se va',
    body: 'Hace un momento sabías de qué color era y ahora solo sabes que lo sabías. Con el burdeos se ha ido algo más: la voz de alguien que te enseñó a leer. Sigues recordando los libros. Ya no los lee nadie.',
  },
];

export const NPCS_ACTO3: CampaignDef['npcs'] = [
  {
    id: 'marlowe',
    name: 'Josiah Marlowe',
    age: 60,
    description: '«Difunto» desde 1879. Mejillas rosadas, traje de paño bien cepillado, un crisantemo en el ojal.',
    voice: 'Jovial, de sobremesa. Bromea con su propia muerte y de vez en cuando se queda sin una palabra.',
    goal: 'Heredarse a sí mismo y, si puede ser, saber con quién estuvo casado.',
    fear: 'Que un día se le olvide también que fue feliz.',
    knows: ['Cómo se sale de la habitación', 'Que Wren no envejece', 'Que la sopa es buena'],
    lies: ['Dice que ya no le importa el nombre de su mujer.'],
    ifIgnored: 'Sigue viajando en el tren de las 23:50, de ida y vuelta.',
    canChangeMind: 'Que alguien le devuelva un recuerdo propio.',
  },
  {
    id: 'pike',
    name: 'Gideon Pike',
    age: 55,
    description: 'Editor de periódico. Ancho, bombín, un puro que nunca enciende, sonrisa de vendedor.',
    voice: 'Cordial, rápido, siempre haciendo cuentas. Contesta con preguntas.',
    goal: 'Cobrar por callar más de lo que cobraría por publicar.',
    fear: 'Enterarse de lo que ha estado tapando.',
    knows: ['Que Lady Margaret paga por el silencio', 'Que os vio dos veces en Hatton Row'],
    lies: ['Asegura que las crónicas de Thomas Reed se perdieron en la imprenta.'],
    ifIgnored: 'Vuelve a Londres en el mismo tren y no vuelve a dormir con la luz apagada.',
    canChangeMind: 'Una exclusiva mejor pagada que su silencio.',
  },
  {
    id: 'noakes',
    name: 'Mr. Noakes',
    age: 45,
    description: 'Revisor del tren de las 23:50. Flaco, gorra demasiado grande, silbato.',
    voice: 'Reglamentario y triste. Cita artículos. Se emociona con los transbordos.',
    goal: 'Llegar a la hora.',
    fear: 'Que alguien pida la hoja de reclamaciones.',
    knows: ['Cuándo sale el tren de vuelta', 'Que hay quien viaja en el lugar de otro'],
    lies: [],
    ifIgnored: 'Pica los billetes.',
    canChangeMind: 'No le corresponde.',
  },
];
