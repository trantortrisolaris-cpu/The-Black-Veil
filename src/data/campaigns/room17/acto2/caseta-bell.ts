/**
 * Capítulo II — Los ausentes. Escena: la caseta de Jonah Bell, en Bermondsey.
 * La persona de la fotografía que sigue viva, y el paquete en consigna.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const CASETA_BELL: SceneDef = {
  id: 'caseta_bell',
  title: 'La caseta de Jonah Bell',
  location: 'Bermondsey — una vía muerta',
  ambience: ['viento', 'fuego'],
  mood: 'calma',
  board: {
    art: 'tablero/caseta_bell',
    start: 'via_muerta',
    zones: [
      { id: 'via_muerta', label: 'La vía muerta', x: 50, y: 86, rx: 40, ry: 9, keywords: ['salir a la vía', 'ir a los raíles', 'fuera'] },
      { id: 'palancas', label: 'Las palancas', x: 26, y: 50, rx: 18, ry: 17, requires: { flag: 'dentro_bell' }, lockedHint: 'Bell espera a que os presentéis.', keywords: ['ir a las palancas', 'las señales', 'los mandos'] },
      { id: 'estufa', label: 'La estufa', x: 63, y: 52, rx: 14, ry: 16, requires: { flag: 'dentro_bell' }, lockedHint: 'Bell espera a que os presentéis.', keywords: ['sentarse junto a la estufa', 'con Bell', 'al calor'] },
      { id: 'consigna', label: 'La consigna', x: 28, y: 16, rx: 20, ry: 13, requires: { flag: 'dentro_bell' }, lockedHint: 'Bell espera a que os presentéis.', keywords: ['ir a la consigna', 'donde los bultos', 'los estantes'] },
      { id: 'rincon_bell', label: 'El rincón de Bell', x: 76, y: 18, rx: 18, ry: 14, requires: { flag: 'dentro_bell' }, lockedHint: 'Bell espera a que os presentéis.', keywords: ['ir al catre', 'donde duerme Bell', 'el rincón'] },
    ],
  },
  startBeat: 'llegada_bell',
  beats: [
    {
      id: 'llegada_bell',
      title: 'Tazas de más',
      gm: ['Bell es un descanso: cálido, lento, con humor seco. No miente nunca.', 'Se enfada si le interrumpen, pero se le pasa con el té.'],
      narration: [
        'Entre Bermondsey y el río hay una vía que no lleva a ninguna parte, y al lado una caseta de señales con la chimenea encendida.',
        '@bell —Suban, suban, que se enfría. —Un viejo con gorra de ferroviario os sujeta la puerta—. He puesto tazas de más. Las pongo desde 1854, por si acaso.',
      ],
      onEnter: [{ op: 'set_flag', key: 'visto_bell', value: true }],
      actions: [
        {
          id: 'presentarse',
          label: 'Presentaros',
          keywords: ['decir nuestros nombres', 'saludar a Bell', 'darle la mano'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Decís vuestros nombres. Bell asiente a cada uno, medio segundo antes de que acabéis de pronunciarlo.',
            ops: [{ op: 'set_flag', key: 'dentro_bell', value: true }, { op: 'goto_beat', beat: 'dentro_caseta' }],
          },
        },
        {
          id: 'callar',
          label: 'No decirle quiénes sois',
          keywords: ['ser prudentes', 'no dar nombres', 'preguntarle quién cree que somos'],
          kind: 'free',
          time: 2,
          result: {
            text: '@bell:ironia «Como quieran», dice Bell. «La otra vez tampoco soltaron prenda hasta el segundo té».',
            ops: [{ op: 'set_flag', key: 'dentro_bell', value: true }, { op: 'goto_beat', beat: 'dentro_caseta' }],
          },
        },
      ],
    },
    {
      id: 'dentro_caseta',
      title: 'Orden de barco',
      exploration: true,
      gm: ['Deja respirar. Aquí la mesa puede ordenar lo que sabe antes del tren.'],
      narration: [
        'Dentro hay estufa, tetera y un orden de barco. Las palancas de señales brillan, aunque hace años que no mueven nada.',
        'En los estantes de la consigna esperan bultos que nadie ha venido a buscar.',
      ],
    },
    {
      id: 'campana_linea',
      title: 'Tres, una, siete',
      mood: 'tension',
      sting: 'campana',
      narration: [
        'La caja de campanas suena sola. Tres golpes. Uno. Siete. Bell se pone la gorra antes de levantarse.',
        '@bell —Ese es su tren, el de las 23:50. —Escucha, con la cabeza ladeada—. Avisa con tiempo, eso hay que reconocérselo.',
      ],
      onEnter: [{ op: 'set_flag', key: 'campana_oida', value: true }, { op: 'log', kind: 'evento', text: 'La caja de campanas de Bell anuncia un tren.' }],
      actions: [
        {
          id: 'contestar_campana',
          label: 'Contestar a la campana',
          keywords: ['pulsar el botón', 'responder con las campanas', 'dar paso al tren'],
          kind: 'check',
          skills: ['agilidad', 'intelecto', 'ciencias_naturales'],
          time: 2,
          outcomes: {
            exito: {
              text: 'Tres, uno, siete. Al otro lado repiten el código y añaden un golpe. Bell lo cuenta con los dedos. «Uno más que siempre», dice.',
              ops: [{ op: 'set_flag', key: 'tren_avisado', value: true }, { op: 'goto_beat', beat: 'tras_campana_linea' }],
            },
            fallo: {
              text: 'Os adelantáis en un golpe. Al otro lado se hace un silencio ofendido y vuelven a empezar, más despacio, como con un aprendiz.',
              ops: [{ op: 'goto_beat', beat: 'tras_campana_linea' }],
            },
          },
        },
        {
          id: 'no_contestar',
          label: 'Dejar que suene',
          keywords: ['no tocar nada', 'esperar', 'escuchar sin contestar'],
          kind: 'free',
          time: 2,
          result: { text: 'La campana insiste una vez más y calla. Bell anota la hora en un cuaderno, con un lápiz que apenas se ve ya.', ops: [{ op: 'goto_beat', beat: 'tras_campana_linea' }] },
        },
      ],
    },
    {
      id: 'tras_campana_linea',
      title: 'Los raíles',
      exploration: true,
      mood: 'tension',
      narration: ['Cae polvo del techo. Fuera, los raíles vibran como una cuerda recién soltada.', 'Falta un rato para el tren. Bell pone más agua a hervir.'],
    },
    {
      id: 'bell_recuerda',
      title: 'El paquete',
      mood: 'tension',
      gm: ['Gran revelación del acto: ya estuvieron allí. No aclares cómo.', 'El paño negro acompañará a la mesa hasta el final. Que alguien diga en voz alta quién lo lleva.'],
      narration: [
        '@bell:calma —Y ahora, lo suyo. —Bell baja de la consigna un paquete atado con bramante y sopla el polvo—. Treinta y siete años, a penique por semana. No se lo cobro. Que conste.',
        '@bell —Me lo dejó uno de ustedes la noche de la fotografía. Iban todos. Más cansados que ahora, y con las mismas botas.',
        'Del bramante cuelga un resguardo de 1854. La letra de la firma es la de la nota del despacho.',
        'La letra de {noteAuthor}.',
      ],
      actions: [
        {
          id: 'preguntar_bell',
          label: 'Preguntar qué dijisteis entonces',
          keywords: ['qué le dijimos', 'preguntar por aquella noche', 'qué instrucciones dejamos'],
          kind: 'free',
          time: 5,
          result: {
            text: '@bell «Que no lo acercara a la cámara», recuerda Bell. «Y que les diera un recado cuando volvieran: “Que cada uno la cuente a su manera”. Yo solo guardo lo que me dan».',
            ops: [{ op: 'discover_clue', clue: 'recado_bell' }, { op: 'share_clue', clue: 'recado_bell' }],
          },
        },
        {
          id: 'abrir_paquete',
          label: 'Abrir el paquete',
          keywords: ['desatar el bramante', 'ver qué hay dentro', 'coger el paquete'],
          kind: 'free',
          time: 3,
          result: {
            text: 'Dentro hay un paño negro, grande y pesado, de los que usa un fotógrafo para mirar sin que entre la luz. Huele a hierba mojada. No tiene ni una polilla.',
            ops: [
              { op: 'discover_clue', clue: 'velo_negro' },
              { op: 'share_clue', clue: 'velo_negro' },
              { op: 'add_item', target: '$noteAuthor', item: 'El paño negro', note: 'El paño del fotógrafo de 1854. Treinta y siete años en consigna, a tu nombre.' },
              { op: 'private_message', to: '$noteAuthor', message: 'msg_consigna' },
              { op: 'goto_beat', beat: 'camino_charing' },
            ],
          },
        },
      ],
    },
    {
      id: 'camino_charing',
      title: 'El farol de Bell',
      mood: 'calma',
      ending: true,
      gm: ['Buen sitio para acabar la sesión: el Acto III empieza en el andén.'],
      narration: [
        '@bell —El andén no tiene número. Sigan las lámparas que nadie limpia. —Bell levanta el farol para alumbraros—. Yo no voy. Si me subo, me bajo con treinta y siete años, y no sabría qué hacer con ellos.',
        'Os despide sin prisa, llamando a cada uno por su nombre.',
      ],
    },
  ],

  elements: [
    {
      id: 'jonah_bell',
      zone: 'estufa',
      pin: { x: 60, y: 48 },
      map: { x: 60, y: 48 },
      icon: '☺',
      label: 'Jonah Bell',
      keywords: ['Bell', 'el ferroviario', 'el viejo', 'Jonah'],
      description: 'Setenta y cuatro años y manos de herramienta. Cuenta las cosas en orden y no le gusta que le empujen.',
      actions: [
        {
          id: 'escuchar',
          label: 'Dejarle contar aquella noche',
          keywords: ['preguntarle por 1854', 'preguntar por la fotografía', 'escuchar a Bell'],
          kind: 'free',
          time: 15,
          result: {
            text: '@bell «Yo llevaba el farol. Me pidieron que me pusiera en la última fila, y me puse. Luego oí el tren y fui a darle paso. Creo que por eso he envejecido: me perdí el final».',
            ops: [{ op: 'discover_clue', clue: 'testimonio_bell' }, { op: 'share_clue', clue: 'testimonio_bell' }],
          },
        },
        {
          id: 'paciencia',
          label: 'Preguntarle por los que bajaron del tren',
          keywords: ['quién bajó del tren', 'preguntar por los pasajeros', 'qué vio después'],
          kind: 'check',
          skills: ['empatia', 'trato_social', 'psicologia'],
          modifierHint: { modifier: 'ventaja', reason: 'Si nadie le ha interrumpido hasta ahora' },
          time: 10,
          requires: { done: 'jonah_bell/escuchar' },
          lockedHint: 'Bell cuenta las cosas en orden. Primero, lo primero.',
          outcomes: {
            exito: {
              text: '@bell «Por cada uno que subía a mi tren, faltaba otro en el césped», dice Bell. «Lo apunté. A la compañía no le gustó que lo apuntara».',
              ops: [{ op: 'discover_clue', clue: 'testimonio_bell', detail: 'detalle' }],
            },
            fallo: {
              text: '@bell «Me he perdido. Empiezo otra vez», anuncia Bell. Y empieza otra vez, desde su bautizo.',
              ops: [{ op: 'advance_time', minutes: 20 }],
            },
          },
        },
        {
          id: 'ver_foto',
          label: 'Enseñarle la fotografía',
          keywords: ['que Bell mire la foto', 'preguntarle quiénes son', 'mostrarle la imagen'],
          kind: 'free',
          time: 5,
          result: {
            text: '@bell:triste Se señala a sí mismo con un dedo ancho. «Qué espalda tenía», murmura. Luego llega a la segunda fila, os mira y deja el dedo en el aire. «A ustedes no les pregunto».',
            ops: [{ op: 'set_flag', key: 'bell_vio_foto', value: true }],
          },
        },
      ],
    },
    {
      id: 'tetera_bell',
      zone: 'estufa',
      pin: { x: 68, y: 58 },
      map: { x: 68, y: 58 },
      icon: '♨',
      label: 'La tetera',
      keywords: ['el té de Bell', 'las tazas', 'tomar algo caliente'],
      description: 'Una tetera abollada y siete tazas, todas distintas. Bell las llena todas, beba quien beba.',
      actions: [
        {
          id: 'beber_te',
          label: 'Tomar el té',
          keywords: ['beber', 'aceptar el té', 'sentarnos a descansar'],
          kind: 'free',
          time: 10,
          result: {
            text: 'Es té. Té de verdad, demasiado cargado y con mucho azúcar. No sabíais cuánto lo necesitabais.',
            ops: [{ op: 'adjust', target: '$all', stat: 'stability', delta: 2, reason: 'El té de Bell' }],
          },
        },
      ],
    },
    {
      id: 'palanca_17',
      zone: 'palancas',
      pin: { x: 21, y: 46 },
      map: { x: 21, y: 46 },
      icon: '⎇',
      label: 'La palanca de la cinta negra',
      keywords: ['las palancas', 'la última palanca', 'la cinta negra'],
      description: 'Diecisiete palancas rojas. La última lleva atada una cinta negra.',
      actions: [
        {
          id: 'mover',
          label: 'Moverla',
          keywords: ['tirar de la palanca', 'accionar la señal', 'bajar la palanca'],
          kind: 'check',
          skills: ['fisico', 'atletismo', 'ciencias_naturales'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Cede con un golpe limpio. No está unida a nada: cortaron los cables en 1860. Muy lejos, hacia el sur, una señal cae con ruido de chapa.',
              ops: [{ op: 'set_flag', key: 'senal_bajada', value: true }],
            },
            fallo: { text: 'No se mueve ni con dos personas colgadas de ella. «Tiene que querer el tren», explica Bell desde la estufa.', ops: [{ op: 'advance_time', minutes: 5 }] },
          },
        },
      ],
    },
    {
      id: 'telegrafo_bell',
      zone: 'palancas',
      pin: { x: 34, y: 55 },
      map: { x: 34, y: 55 },
      icon: '♪',
      label: 'La caja de campanas',
      keywords: ['las campanas', 'el telégrafo', 'el aparato de señales'],
      description: 'Sirve para que una caseta avise a la siguiente de que va un tren. No hay siguiente.',
      actions: [
        {
          id: 'estudiar',
          label: 'Preguntar cuándo ha sonado',
          keywords: ['mirar las fechas', 'cuántas veces ha sonado', 'examinar la caja'],
          kind: 'check',
          skills: ['intelecto', 'investigacion_documental', 'ciencias_naturales'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Bell ha apuntado las fechas en la madera. 1862, 1871, 1880, 1888: las de la lista de Wren. De los tres desaparecidos de este año, ni una campanada.',
              ops: [{ op: 'discover_clue', clue: 'campanas_bell', detail: 'detalle' }],
            },
            fallo: {
              text: 'Hay fechas grabadas a navaja en la madera. La última es de 1888. «Desde entonces, nada», dice Bell. «Un aburrimiento bendito».',
              ops: [{ op: 'discover_clue', clue: 'campanas_bell' }],
            },
          },
        },
      ],
    },
    {
      id: 'estantes_consigna',
      zone: 'consigna',
      pin: { x: 28, y: 14 },
      map: { x: 28, y: 14 },
      icon: '▣',
      label: 'Los bultos de la consigna',
      keywords: ['las maletas', 'la consigna', 'los paquetes', 'la jaula'],
      description: 'Maletas, un paraguas, una jaula sin pájaro. Cada bulto lleva su resguardo. Bell no tira nada que tenga dueño.',
      actions: [
        {
          id: 'curiosear',
          label: 'Curiosear los resguardos',
          keywords: ['leer los resguardos', 'buscar entre los bultos', 'abrir una maleta'],
          kind: 'check',
          skills: ['buscar_examinar', 'sigilo', 'investigacion_policial'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Al fondo hay un paquete de papel de estraza con un resguardo de noviembre de 1854. Bell os lo quita de las manos con suavidad. «Eso, después del té».',
              ops: [{ op: 'set_flag', key: 'vio_paquete', value: true }],
            },
            fallo: { text: 'El paraguas se abre de golpe y tira media estantería. Bell os alcanza la escoba sin decir una palabra.', ops: [{ op: 'advance_time', minutes: 10 }] },
          },
        },
      ],
    },
    {
      id: 'libro_servicio',
      zone: 'rincon_bell',
      pin: { x: 70, y: 16 },
      map: { x: 70, y: 16 },
      icon: '✎',
      label: 'El cuaderno de servicio',
      keywords: ['el cuaderno de Bell', 'el libro de 1854', 'los apuntes'],
      description: 'Un cuaderno de la compañía, manchado de grasa. En el lomo, 1854.',
      actions: [
        {
          id: 'leer',
          label: 'Leer el turno de aquella noche',
          keywords: ['abrir el cuaderno', 'leer noviembre de 1854', 'leer los apuntes de Bell'],
          kind: 'free',
          time: 5,
          result: {
            text: 'A las 3:17 entró un tren que no estaba en el horario. «Se apean los que se apean», escribió Bell. «Suben los mismos, menos uno, más otro».',
            ops: [{ op: 'discover_clue', clue: 'libro_bell' }],
          },
        },
      ],
    },
    {
      id: 'plano_linea',
      zone: 'rincon_bell',
      pin: { x: 82, y: 21 },
      map: { x: 82, y: 21 },
      icon: '⌗',
      label: 'El plano de la línea',
      keywords: ['el mapa', 'el plano del ferrocarril', 'el ramal borrado'],
      description: 'Un plano de la línea clavado sobre el catre. Han raspado un ramal con una cuchilla.',
      actions: [
        {
          id: 'contraluz',
          label: 'Mirarlo a contraluz',
          keywords: ['buscar Hollow Halt', 'leer lo que han borrado', 'examinar el plano'],
          kind: 'check',
          skills: ['buscar_examinar', 'historia', 'supervivencia'],
          time: 5,
          outcomes: {
            exito: {
              text: 'El ramal sale de Charing Cross y termina en un punto con dos palabras: Hollow Halt. La distancia está en blanco. Alguien puso, en su lugar, «según».',
              ops: [{ op: 'discover_clue', clue: 'ramal_borrado', detail: 'detalle' }],
            },
            fallo: { text: 'Se adivinan dos palabras, Hollow Halt, y una línea que se sale del papel.', ops: [{ op: 'discover_clue', clue: 'ramal_borrado' }] },
          },
        },
      ],
    },
    {
      id: 'via_oxidada',
      zone: 'via_muerta',
      pin: { x: 64, y: 86 },
      map: { x: 64, y: 86 },
      icon: '═',
      label: 'Los raíles',
      keywords: ['la vía', 'el tramo que brilla', 'los raíles oxidados'],
      description: 'Óxido y hierbajos, salvo un tramo de diez pasos que brilla como recién usado.',
      actions: [
        {
          id: 'tocar_rail',
          label: 'Poner la mano en el raíl',
          keywords: ['tocar la vía', 'ver si viene un tren', 'escuchar el raíl'],
          kind: 'free',
          time: 2,
          result: { text: 'Está tibio. A los dos lados del tramo hay telarañas con escarcha.', ops: [{ op: 'set_flag', key: 'toco_rail', value: true }] },
        },
      ],
    },
  ],

  events: [{ id: 'ev_campana_linea', trigger: { any: [{ doneCountAtLeast: 5 }, { minutesAtLeast: 50 }] }, beat: 'campana_linea' }],

  leave: {
    label: 'Prepararse para el tren',
    requires: { flag: 'campana_oida' },
    beat: 'bell_recuerda',
    essentialRecoveryText: 'Mientras recogéis las tazas, Bell cuenta lo que faltaba:',
  },
  exits: [{ id: 'bell_a_tren', label: 'Ir a Charing Cross', hint: 'El tren de las 23:50.', scene: 'tren_nocturno', arrive: '23:50', keywords: ['coger el tren', 'vamos a la estación', 'ir al andén', 'Charing Cross'] }],
};
