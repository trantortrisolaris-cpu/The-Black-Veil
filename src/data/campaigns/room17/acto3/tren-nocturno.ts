/**
 * Capítulo III — La casa que no está. Escena: el tren de las 23:50.
 * Un muerto de buen humor, el hombre del bombín y un túnel con pasajeros de más.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const TREN_NOCTURNO: SceneDef = {
  id: 'tren_nocturno',
  title: 'El tren de las 23:50',
  location: 'Entre Charing Cross y ningún sitio',
  ambience: ['tren'],
  mood: 'investigacion',
  board: {
    art: 'tablero/tren_nocturno',
    start: 'salon_tren',
    zones: [
      { id: 'salon_tren', label: 'El coche salón', x: 28, y: 30, rx: 17, ry: 19, keywords: ['ir al salón', 'volver a los sillones', 'el coche salón'] },
      { id: 'compartimento', label: 'El compartimento', x: 64, y: 30, rx: 15, ry: 19, keywords: ['entrar en el compartimento', 'donde el caballero', 'ir con el del crisantemo'] },
      { id: 'pasillo_tren', label: 'El pasillo', x: 46, y: 62, rx: 30, ry: 8, keywords: ['salir al pasillo', 'ir al corredor', 'donde el revisor'] },
      { id: 'furgon', label: 'El furgón', x: 20, y: 86, rx: 17, ry: 10, keywords: ['ir al furgón', 'donde el equipaje', 'ver las maletas'] },
      { id: 'plataforma', label: 'La plataforma trasera', x: 90, y: 46, rx: 8, ry: 22, keywords: ['salir a la plataforma', 'ir a la cola del tren', 'tomar el aire'] },
    ],
  },
  startBeat: 'anden_noche',
  beats: [
    {
      id: 'anden_noche',
      title: 'Un andén sin número',
      gm: ['El vagón tiene pasillo lateral: en la Inglaterra de 1891 no se ha visto ninguno.', 'Si bajaron la palanca en la caseta de Bell, el tren ya les espera con la puerta abierta.'],
      narration: [
        'Charing Cross está vacía a esta hora, menos el andén del fondo. Las lámparas tienen polvo de años y bajo ellas espera un tren negro y verde.',
        'Un revisor flaco, con una gorra que le baila, camina junto a los vagones diciendo los nombres de unas estaciones que nadie conoce.',
      ],
      actions: [
        {
          id: 'senal_abierta',
          label: 'Subir por la puerta abierta',
          hint: 'La señal que bajasteis en Bermondsey os ha guardado el sitio.',
          keywords: ['subir al tren', 'entrar por la puerta abierta', 'montar'],
          kind: 'free',
          time: 2,
          requires: { flag: 'senal_bajada' },
          result: {
            text: 'Una puerta os espera abierta, con un cartón colgado del tirador: «Grupo de J. Bell. No ocupar». Dentro hay mantas y una tetera envuelta en lana.',
            ops: [{ op: 'adjust', target: '$all', stat: 'stability', delta: 1, reason: 'Las mantas de Bell' }, { op: 'goto_beat', beat: 'en_marcha' }],
          },
        },
        {
          id: 'billetes',
          label: 'Pedir billetes para Hollow Halt',
          keywords: ['comprar billetes', 'hablar con el revisor', 'pedir billete'],
          kind: 'free',
          time: 3,
          result: {
            text: 'El revisor cuenta cabezas y corta un billete por cada una. Son todos de ida. «La vuelta la despachan allí», dice. «Si la hay».',
            ops: [{ op: 'set_flag', key: 'billetes_ida', value: true }, { op: 'goto_beat', beat: 'en_marcha' }],
          },
        },
        {
          id: 'colarse',
          label: 'Subir sin billete',
          keywords: ['colarse en el tren', 'subir por el otro lado', 'esquivar al revisor'],
          kind: 'check',
          skills: ['sigilo', 'agilidad', 'atletismo'],
          time: 3,
          outcomes: {
            exito: { text: 'Subís por el lado de la vía cuando el tren ya se mueve. En el asiento más cercano hay un cartón con vuestro número exacto de viajeros.', ops: [{ op: 'goto_beat', beat: 'en_marcha' }] },
            fallo: {
              text: 'El tren arranca antes de tiempo y hay que correr. El último llega al estribo con una rodilla despellejada. El revisor os sujeta la puerta, muy correcto.',
              ops: [{ op: 'adjust', target: '$actor', stat: 'hp', delta: -1, reason: 'Un estribo mojado' }, { op: 'goto_beat', beat: 'en_marcha' }],
            },
          },
        },
      ],
    },
    {
      id: 'en_marcha',
      title: 'Las 23:50',
      exploration: true,
      gm: ['Marlowe es encantador. Que se rían con él antes de que empiece a dar miedo lo que cuenta.', 'Quien viera al hombre del bombín en Hatton Row puede reconocerlo por la espalda.'],
      narration: [
        'El vagón tiene un pasillo a un lado, algo que ninguno ha visto en un tren inglés. Las lámparas se balancean todas a la vez, menos una.',
        'En un compartimento, un caballero con un crisantemo en el ojal os saluda como a viejos conocidos. Más allá, un hombre con bombín os da la espalda.',
      ],
    },
    {
      id: 'tunel',
      title: 'El túnel',
      mood: 'horror',
      sting: 'golpe',
      gm: ['Baja la luz de la sala si puedes. Los pasajeros de más no hacen daño: están sentados, esperando.'],
      narration: [
        'El tren entra en un túnel y se apagan todas las luces. No hay ningún túnel en esta línea.',
        'A oscuras se oye respirar. Contáis sin querer. Vosotros, el caballero, el hombre del bombín, el revisor. Y luego seguís contando.',
      ],
      onEnter: [{ op: 'set_flag', key: 'tunel_visto', value: true }, { op: 'log', kind: 'evento', text: 'El tren atraviesa un túnel que no existe.' }],
      actions: [
        {
          id: 'cerilla',
          label: 'Encender una cerilla',
          keywords: ['encender una luz', 'usar las cerillas', 'mirar quién hay'],
          kind: 'free',
          time: 1,
          result: {
            text: 'Todos los asientos están ocupados. Una mujer cose sin aguja. Un marino se agarra al brazo del sillón. Un muchacho mueve los dedos sobre las rodillas, como si tocara el piano.',
            ops: [
              { op: 'discover_clue', clue: 'pasajeros_tunel' },
              { op: 'private_message', to: 'shaw', message: 'msg_shaw_tunel' },
              { op: 'stability_check', target: '$actor', intensity: 'moderada', reason: 'Ver a los demás pasajeros' },
              { op: 'goto_beat', beat: 'tras_tunel' },
            ],
          },
        },
        {
          id: 'preguntar_nombres',
          label: 'Preguntar quién anda ahí',
          keywords: ['hablarles', 'preguntar sus nombres', 'decir hola'],
          kind: 'check',
          skills: ['empatia', 'ocultismo', 'presencia'],
          time: 2,
          outcomes: {
            exito: {
              text: 'Una voz de mujer responde desde muy cerca: «Eliza». Y otra, de hombre: «Falta poco, ¿verdad?». Nadie añade nada. Solo quieren saber si falta poco.',
              ops: [{ op: 'discover_clue', clue: 'pasajeros_tunel', detail: 'detalle' }, { op: 'goto_beat', beat: 'tras_tunel' }],
            },
            fallo: {
              text: 'La respiración se corta de golpe. Toda. También la vuestra, un momento, hasta que os acordáis de que la vuestra depende de vosotros.',
              ops: [{ op: 'discover_clue', clue: 'pasajeros_tunel' }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Una respiración que se detiene' }, { op: 'goto_beat', beat: 'tras_tunel' }],
            },
          },
        },
        {
          id: 'esperar_luz',
          label: 'No moverse hasta que haya luz',
          keywords: ['quedarse quietos', 'esperar', 'darnos la mano'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Os dais la mano en fila. Son manos frías, y una de ellas lleva guante. Cuando vuelve la luz, ninguno de vosotros lleva guantes.',
            ops: [{ op: 'discover_clue', clue: 'pasajeros_tunel' }, { op: 'goto_beat', beat: 'tras_tunel' }],
          },
        },
      ],
    },
    {
      id: 'tras_tunel',
      title: 'Asientos hundidos',
      exploration: true,
      mood: 'tension',
      narration: ['Vuelve la luz. Los asientos están vacíos, pero el terciopelo sigue hundido y va subiendo despacio.', 'El caballero del crisantemo no ha dejado de leer. «Siempre se sientan», comenta. «Es gente educada».'],
    },
    {
      id: 'trato_pike',
      title: 'El hombre del bombín',
      mood: 'tension',
      gm: ['Pike es un vendedor: nunca se ofende. No sabe qué hay al final de la vía, y se le nota.', 'Aceptar su dinero no estropea la partida: se lleva una copia, no el original.', 'La nota de Reed es personal. No la comentes en voz alta.'],
      narration: [
        'El hombre del bombín se vuelve por fin y sonríe con toda la dentadura. Se presenta: Gideon Pike, editor. Lleva un puro sin encender y un sobre muy gordo.',
        'Os propone un negocio. La fotografía, a cambio del sobre. «Y nos volvemos todos a casa», dice, mirando de reojo la ventanilla. «Este tren para antes, ¿no? Tiene que parar antes».',
      ],
      onEnter: [
        { op: 'set_flag', key: 'pike_visto', value: true },
        { op: 'private_message', to: 'reed', message: 'msg_reed_oferta' },
        { op: 'log', kind: 'evento', text: 'El hombre del bombín ofrece un trato.' },
      ],
      actions: [
        {
          id: 'vender_copia',
          label: 'Venderle una copia',
          hint: 'Tenéis de sobra. Él no lo sabe.',
          keywords: ['aceptar el dinero', 'darle una copia', 'coger el sobre'],
          kind: 'free',
          time: 5,
          result: {
            text: 'Pike guarda la copia sin mirarla y paga. En el sobre hay billetes nuevos y, entre ellos, una nota: «Que no llegue nadie. M. A.».',
            ops: [
              { op: 'set_flag', key: 'pike_tiene_copia', value: true },
              { op: 'adjust', target: '$actor', stat: 'money', delta: 4800, reason: 'El sobre de Pike' },
              { op: 'discover_clue', clue: 'encargo_pike' },
              { op: 'goto_beat', beat: 'tras_pike' },
            ],
          },
        },
        {
          id: 'publicar',
          label: 'Ofrecerle una historia mejor',
          hint: 'Tenéis las pruebas de quién paga su silencio.',
          keywords: ['que lo publique', 'amenazar con las cuentas', 'proponerle la exclusiva'],
          kind: 'free',
          time: 5,
          requires: { any: [{ clue: 'libro_cuentas' }, { clue: 'cronicas_retiradas' }, { clue: 'crimen_crowe' }] },
          result: {
            text: 'Pike deja de sonreír y hace cuentas. Tres secuestros, un médico, una Lady. «Eso son seis ediciones», murmura. Se guarda el sobre y saca un lápiz.',
            ops: [{ op: 'set_flag', key: 'pike_publica', value: true }, { op: 'discover_clue', clue: 'encargo_pike' }, { op: 'goto_beat', beat: 'tras_pike' }],
          },
        },
        {
          id: 'sonsacar_pike',
          label: 'Hacerle hablar',
          keywords: ['preguntar quién le paga', 'sonsacarle', 'preguntarle por qué nos sigue'],
          kind: 'check',
          skills: ['psicologia', 'persuasion', 'trato_social', 'presencia'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Le basta con que alguien le escuche. Le paga Lady Margaret, para que nadie llegue a la casa. Os sigue desde Hatton Row. «Yo pensaba que era por la herencia», dice.',
              ops: [{ op: 'discover_clue', clue: 'encargo_pike' }, { op: 'share_clue', clue: 'encargo_pike' }, { op: 'goto_beat', beat: 'tras_pike' }],
            },
            fallo: {
              text: 'Pike contesta a todo con otra pregunta, como buen periodista. Cuando os queréis dar cuenta, sabe él más de vosotros que vosotros de él.',
              ops: [{ op: 'advance_time', minutes: 10 }, { op: 'set_flag', key: 'pike_sabe', value: true }, { op: 'goto_beat', beat: 'tras_pike' }],
            },
          },
        },
        {
          id: 'rechazar_pike',
          label: 'Decirle que no',
          keywords: ['rechazar el trato', 'mandarle a paseo', 'no vender nada'],
          kind: 'free',
          time: 2,
          result: { text: '«Ustedes mismos», dice Pike, y se deja caer en un asiento. Está pálido. Ha visto algo en la ventanilla y no quiere volver a mirarlo.', ops: [{ op: 'goto_beat', beat: 'tras_pike' }] },
        },
      ],
    },
    {
      id: 'tras_pike',
      title: 'Campo blanco',
      exploration: true,
      narration: ['Fuera ya no hay casas ni luces. Un campo blanco pasa despacio, siempre el mismo árbol.', 'El revisor recorre el pasillo apagando lámparas. «Próxima, Hollow Halt», avisa. «Quien vaya a arrepentirse, que lo haga sentado».'],
    },
    {
      id: 'hollow_halt',
      title: 'Hollow Halt',
      mood: 'calma',
      ending: true,
      gm: ['Marlowe y Pike no bajan aquí. Marlowe ya pagó una vez; Pike no se atreve.'],
      narration: [
        'El tren se detiene con un suspiro. Un apeadero de madera, un farol, un letrero que la lluvia ha dejado en blanco.',
        '@marlowe:calma —Aquí me despido. Yo ya estuve. —Marlowe se quita el crisantemo y lo deja en el estribo—. Si les ofrecen la sopa, tiene buena fama.',
        'Son las 3:17 en el reloj del apeadero. En los vuestros, cada uno tiene una hora distinta.',
      ],
    },
  ],

  elements: [
    {
      id: 'mapa_ferroviario',
      zone: 'salon_tren',
      pin: { x: 20, y: 20 },
      map: { x: 20, y: 20 },
      icon: '⌗',
      label: 'El mapa de la línea',
      keywords: ['el mapa', 'el plano enmarcado', 'la estación tapada'],
      description: 'Un mapa enmarcado, muy bonito. Al final de la línea alguien ha tapado una estación con pintura verde.',
      actions: [
        {
          id: 'rascar',
          label: 'Rascar la pintura',
          keywords: ['quitar la pintura', 'ver qué hay debajo', 'examinar el mapa'],
          kind: 'check',
          skills: ['arte_falsificacion', 'buscar_examinar', 'historia'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Hay capas y capas. Hollow Halt, tapada y vuelta a pintar. En cada capa la estación está en otro condado. La casa va siempre con ella.',
              ops: [{ op: 'discover_clue', clue: 'estacion_errante' }],
            },
            fallo: { text: 'La pintura se despega en una sola tira y con ella el mapa entero. Detrás solo hay un clavo y el fantasma de otro mapa.', ops: [{ op: 'advance_time', minutes: 5 }] },
          },
        },
      ],
    },
    {
      id: 'periodico_salon',
      zone: 'salon_tren',
      pin: { x: 33, y: 36 },
      map: { x: 33, y: 36 },
      icon: '▥',
      label: 'El periódico',
      keywords: ['el diario', 'leer las noticias', 'la prensa'],
      description: 'Un diario doblado por los pasatiempos. Está muy leído y huele a tinta fresca.',
      actions: [
        {
          id: 'leer_diario',
          label: 'Leer la portada',
          keywords: ['abrir el periódico', 'mirar la fecha', 'leer las noticias'],
          kind: 'free',
          time: 3,
          result: {
            text: 'Es de dentro de cuatro días. Habla de la niebla, del precio del carbón y de una caja de música perdida en Holborn. De vosotros, ni una línea. No sabéis si alegraros.',
            ops: [{ op: 'discover_clue', clue: 'diario_futuro' }, { op: 'private_message', to: 'reed', message: 'msg_reed_diario' }],
          },
        },
      ],
    },
    {
      id: 'josiah_marlowe',
      zone: 'compartimento',
      pin: { x: 60, y: 27 },
      map: { x: 60, y: 27 },
      icon: '☺',
      label: 'El caballero del crisantemo',
      keywords: ['Marlowe', 'Josiah Marlowe', 'el muerto', 'el caballero'],
      description: 'Sesenta años, mejillas rosadas y un traje de 1879 muy bien cepillado. Tiene un sitio libre a cada lado.',
      actions: [
        {
          id: 'saludar',
          label: 'Sentarse con él',
          keywords: ['hablar con Marlowe', 'saludarle', 'preguntarle quién es'],
          kind: 'free',
          time: 10,
          result: {
            text: '@marlowe:ironia «Josiah Marlowe, difunto», se presenta. «Doce años ya. Se lleva bien: estar muerto es sobre todo papeleo. Fui a ver a Wren para heredarme a mí mismo y no hubo manera».',
            ops: [
              { op: 'discover_clue', clue: 'testimonio_marlowe' },
              { op: 'share_clue', clue: 'testimonio_marlowe' },
              { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_vivo' },
            ],
          },
        },
        {
          id: 'como_salio',
          label: 'Preguntarle cómo salió',
          keywords: ['cómo escapó', 'qué tuvo que pagar', 'preguntar por la habitación'],
          kind: 'free',
          time: 10,
          requires: { done: 'josiah_marlowe/saludar' },
          lockedHint: 'Convendría sentarse con él antes.',
          result: {
            text: '@marlowe:triste «Se sale pagando. Mi mujer y yo fuimos muy felices, me consta», dice Marlowe, y mira un momento el anillo. «Lo que no recuerdo es cómo se llamaba».',
            ops: [{ op: 'discover_clue', clue: 'testimonio_marlowe', detail: 'detalle' }],
          },
        },
        {
          id: 'recordar',
          label: 'Ayudarle a recordar algo suyo',
          keywords: ['qué recuerda de su vida', 'preguntarle por su infancia', 'preguntarle por el crisantemo'],
          kind: 'check',
          skills: ['empatia', 'psicologia', 'trato_social', 'medicina'],
          time: 10,
          requires: { done: 'josiah_marlowe/saludar' },
          lockedHint: 'Convendría sentarse con él antes.',
          outcomes: {
            exito: {
              text: '@marlowe «El certificado dice noviembre. Qué bobada. Nací en agosto, en una feria, y las flores me hacen estornudar», cae de pronto. Mira el crisantemo. «Entonces, ¿quién me lo pone?».',
              ops: [{ op: 'discover_clue', clue: 'verdad_marlowe' }, { op: 'share_clue', clue: 'verdad_marlowe' }],
            },
            fallo: {
              text: '@marlowe «Lo tengo en la punta de la lengua», asegura Marlowe. Y luego, con cortesía, cambia de tema. En su maleta quizá haya más memoria que en su cabeza.',
              ops: [{ op: 'set_flag', key: 'pista_maleta', value: true }],
            },
          },
        },
      ],
    },
    {
      id: 'maleta_marlowe',
      zone: 'compartimento',
      pin: { x: 70, y: 37 },
      map: { x: 70, y: 37 },
      icon: '▣',
      label: 'La maleta de Marlowe',
      keywords: ['la maleta', 'las etiquetas de hotel', 'el equipaje de Marlowe'],
      description: 'Una maleta forrada de etiquetas de hotel. Hay tres del Meridian y ninguna es igual.',
      actions: [
        {
          id: 'pedir_maleta',
          label: 'Pedirle permiso para abrirla',
          keywords: ['abrir la maleta', 'registrar la maleta', 'mirar dentro'],
          kind: 'free',
          time: 10,
          requires: { all: [{ done: 'josiah_marlowe/saludar' }] },
          lockedHint: 'Es de alguien. Lo educado sería presentarse.',
          result: {
            text: 'Camisas, un frasco de sales y un recordatorio de bautizo con un barquito: «Josiah, nacido en agosto, en la feria de Saint Giles. Que Dios le quite el asma de las flores».',
            ops: [{ op: 'discover_clue', clue: 'verdad_marlowe' }],
          },
        },
      ],
    },
    {
      id: 'revisor',
      zone: 'pasillo_tren',
      pin: { x: 30, y: 62 },
      map: { x: 30, y: 62 },
      icon: '⚑',
      label: 'El revisor',
      keywords: ['Noakes', 'el hombre de la gorra', 'el empleado del tren'],
      description: 'En la placa pone Noakes. Pica los billetes con un cuidado inmenso, como si les doliera.',
      actions: [
        {
          id: 'horario',
          label: 'Preguntar por la vuelta',
          keywords: ['a qué hora vuelve', 'pedir el horario', 'preguntar por el tren de regreso'],
          kind: 'check',
          skills: ['trato_social', 'empatia', 'elocuencia'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Noakes baja la voz. El tren vuelve a las 3:17 y espera lo que tarda en consumirse un farol. «No cuente los que suben», aconseja. «Cuente los que quieren subir».',
              ops: [{ op: 'discover_clue', clue: 'consejo_noakes' }],
            },
            fallo: {
              text: 'Noakes os recita el reglamento entero. El artículo diecisiete prohíbe asomarse, escupir y viajar en el lugar de otro.',
              ops: [{ op: 'advance_time', minutes: 10 }, { op: 'discover_clue', clue: 'consejo_noakes' }],
            },
          },
        },
      ],
    },
    {
      id: 'hombre_bombin',
      zone: 'pasillo_tren',
      pin: { x: 62, y: 62 },
      map: { x: 62, y: 62 },
      icon: '♟',
      label: 'El hombre del bombín',
      keywords: ['el del puro', 'el que nos sigue', 'el hombre de espaldas'],
      description: 'Ancho de espaldas, bombín, un puro sin encender. Finge leer un horario que está del revés.',
      visibleIf: { notFlag: 'pike_visto' },
      actions: [
        {
          id: 'reconocer',
          label: 'Decirle que lo visteis en Hatton Row',
          keywords: ['le vimos bajo la farola', 'reconocerle', 'encararse con él'],
          kind: 'free',
          time: 2,
          requires: { flag: 'vigilante' },
          result: {
            text: '«Bajo la farola, sí», admite sin volverse. «Me empapé. Les vi a ustedes en la ventana dos veces aquella noche: al llegar y al irse. Bueno. Primero al irse».',
            ops: [{ op: 'discover_clue', clue: 'dos_veces' }, { op: 'goto_beat', beat: 'trato_pike' }],
          },
        },
        {
          id: 'abordar',
          label: 'Preguntarle qué quiere',
          keywords: ['hablar con él', 'tocarle el hombro', 'preguntarle quién es'],
          kind: 'free',
          time: 2,
          result: { text: 'Cierra el horario con calma y se guarda el puro. «Pensé que no lo preguntarían nunca», dice.', ops: [{ op: 'goto_beat', beat: 'trato_pike' }] },
        },
      ],
    },
    {
      id: 'ventanilla',
      zone: 'pasillo_tren',
      pin: { x: 46, y: 65 },
      map: { x: 46, y: 65 },
      icon: '▢',
      label: 'La ventanilla',
      keywords: ['mirar por la ventana', 'el reflejo', 'el cristal'],
      description: 'Un cristal negro que devuelve el pasillo iluminado y vuestras caras.',
      actions: [
        {
          id: 'reflejo',
          label: 'Mirar el reflejo',
          keywords: ['mirarse en el cristal', 'contar los reflejos', 'acercarse a la ventanilla'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Os veis reflejados con otra ropa y otra luz. En el cristal también vais en tren, pero en dirección contraria, y parecéis mucho más cansados. Uno levanta la mano.',
            ops: [{ op: 'discover_clue', clue: 'reflejo_regreso' }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Un reflejo que saluda primero' }],
          },
        },
      ],
    },
    {
      id: 'equipaje_furgon',
      zone: 'furgon',
      pin: { x: 15, y: 85 },
      map: { x: 15, y: 85 },
      icon: '⊟',
      label: 'Los baúles',
      keywords: ['el equipaje', 'las maletas del furgón', 'las etiquetas'],
      description: 'Baúles antiguos, bien sujetos con correas. Cada uno lleva una etiqueta con un nombre.',
      actions: [
        {
          id: 'etiquetas',
          label: 'Leer las etiquetas',
          keywords: ['buscar nuestros nombres', 'mirar los baúles', 'abrir un baúl'],
          kind: 'free',
          time: 5,
          result: {
            text: 'Hay uno para cada uno de vosotros, con el nombre bien escrito. Dentro, ropa planchada de otra época. Es de vuestra talla y tiene los bolsillos gastados.',
            ops: [{ op: 'discover_clue', clue: 'equipaje_propio' }, { op: 'private_message', to: '$photoA', message: 'msg_traje_a' }, { op: 'private_message', to: '$photoB', message: 'msg_traje_b' }],
          },
        },
      ],
    },
    {
      id: 'cajas_larkfield',
      zone: 'furgon',
      pin: { x: 26, y: 88 },
      map: { x: 26, y: 88 },
      icon: '⚗',
      label: 'Las cajas de Larkfield',
      keywords: ['las cajas', 'los frascos', 'el envío de Crowe'],
      description: 'Dos cajas con frascos entre paja. En la tapa pone «Larkfield, Hampstead. Frágil. A nombre del Dr. S. C.».',
      actions: [
        {
          id: 'abrir_cajas',
          label: 'Abrir una caja',
          keywords: ['mirar los frascos', 'forzar la caja', 'registrar las cajas'],
          kind: 'check',
          skills: ['quimica', 'medicina', 'fisico', 'buscar_examinar'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Mezcla suficiente para una casa entera, y el talón de un billete: Crowe viajó anoche, solo y sin vuelta. Entre la paja se ha dejado los zapatos.',
              ops: [{ op: 'discover_clue', clue: 'viaje_crowe', detail: 'detalle' }],
            },
            fallo: {
              text: 'La tapa cede y dos frascos se rompen. El olor os persigue todo el pasillo: adormidera y plata. En la paja hay un par de zapatos de caballero.',
              ops: [{ op: 'discover_clue', clue: 'viaje_crowe' }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Respirar la mezcla de Crowe' }],
            },
          },
        },
      ],
    },
    {
      id: 'farol_cola',
      zone: 'plataforma',
      pin: { x: 90, y: 44 },
      map: { x: 90, y: 44 },
      icon: '✦',
      label: 'El farol de cola',
      keywords: ['el farol rojo', 'la cola del tren', 'mirar la vía'],
      description: 'Un farol rojo ilumina los raíles que el tren va dejando atrás.',
      actions: [
        {
          id: 'mirar_via',
          label: 'Mirar la vía',
          keywords: ['ver de dónde venimos', 'asomarse atrás', 'seguir los raíles'],
          kind: 'free',
          time: 2,
          result: {
            text: 'La vía existe hasta donde alcanza la luz roja. Después, hierba. Ni siquiera hierba pisada.',
            ops: [{ op: 'set_flag', key: 'vio_via', value: true }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Una vía que se borra' }],
          },
        },
      ],
    },
  ],

  events: [
    { id: 'ev_tunel', trigger: { any: [{ doneCountAtLeast: 5 }, { minutesAtLeast: 45 }] }, beat: 'tunel' },
    { id: 'ev_pike', trigger: { all: [{ flag: 'tunel_visto' }, { notFlag: 'pike_visto' }, { any: [{ doneCountAtLeast: 9 }, { minutesAtLeast: 90 }] }] }, beat: 'trato_pike' },
  ],

  leave: {
    label: 'Esperar a la última parada',
    requires: { all: [{ flag: 'tunel_visto' }, { flag: 'pike_visto' }] },
    beat: 'hollow_halt',
    essentialRecoveryText: 'El caballero del crisantemo se sienta a vuestro lado sin que le invitéis, y resulta que tenía cosas que contar:',
  },
  exits: [{ id: 'tren_a_casa', label: 'Caminar hacia la casa', hint: 'Hay luz al final del sendero.', scene: 'ashcombe_hollow', minutes: 0, arrive: '03:17', keywords: ['ir hacia la luz', 'bajar del tren', 'seguir el sendero', 'ir a la casa'] }],
};
