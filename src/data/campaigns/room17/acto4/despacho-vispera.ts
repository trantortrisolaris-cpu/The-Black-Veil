/**
 * Capítulo IV — La habitación 17. Escena: el despacho de Wren, veinte minutos antes del Acto I.
 * Quien preparó el misterio del primer día son los propios investigadores.
 * Zonas y pins calcados de `scene-wren-office.ts`.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const DESPACHO_VISPERA: SceneDef = {
  id: 'despacho_vispera',
  title: 'Hatton Row, veinte minutos antes',
  location: 'Bloomsbury, 17 de noviembre de 1891',
  ambience: ['lluvia', 'reloj'],
  mood: 'tension',
  board: {
    art: 'tablero/despacho_vispera',
    start: 'archivo',
    zones: [
      { id: 'archivo', label: 'El archivo', x: 55, y: 24.5, rx: 25, ry: 20, keywords: ['ir al archivo', 'donde el reloj', 'los archivadores'] },
      { id: 'escritorio', label: 'El escritorio', x: 47, y: 50, rx: 24, ry: 27, keywords: ['ir al escritorio', 'a la mesa de Wren', 'donde la taza'] },
      { id: 'chimenea', label: 'La chimenea', x: 57, y: 74, rx: 25, ry: 19, keywords: ['ir a la chimenea', 'donde las cenizas', 'donde el teléfono'] },
      { id: 'ventana', label: 'La ventana', x: 77, y: 50, rx: 14, ry: 36, keywords: ['ir a la ventana', 'mirar a la calle', 'asomarse fuera'] },
      { id: 'rellano', label: 'La puerta', x: 24, y: 52.6, rx: 15, ry: 38, keywords: ['ir a la puerta', 'donde la cerradura', 'la puerta del rellano'] },
    ],
  },
  startBeat: 'relevo',
  beats: [
    {
      id: 'relevo',
      title: 'El relevo',
      gm: ['Este Wren aún no os conoce. Va a entrar en la habitación donde acabáis de dejarle.', 'Lo que se le diga aquí no cambia el pasado, pero él lo recordará en el césped.'],
      narration: [
        'Frederick Wren se está poniendo el abrigo. El codo gastado, el sombrero en la mano. Os ve salir de la pared de su archivo y solo mira el reloj.',
        '@wren —Llegan pronto. O yo tarde. —Se aparta para dejaros pasar—. Tengo entendido que dentro de veinte minutos llamará a esa puerta un grupo de personas. Sean amables. Vendrán muy asustados.',
      ],
      actions: [
        {
          id: 'dejarle_pasar',
          label: 'Dejarle pasar',
          keywords: ['no decir nada', 'que entre en la habitación', 'apartarse'],
          kind: 'free',
          time: 1,
          result: {
            text: '@wren «La lámpara gotea», advierte, y cruza la puerta como quien sale a comer. La puerta se cierra. El despacho es vuestro.',
            ops: [{ op: 'goto_beat', beat: 'despacho_vacio' }],
          },
        },
        {
          id: 'avisarle',
          label: 'Advertirle de lo que va a pasar',
          keywords: ['decirle que se equivoca', 'pedirle que no entre', 'avisar a Wren'],
          kind: 'free',
          time: 2,
          result: {
            text: '@wren:triste Escucha con el sombrero contra el pecho. «Es muy probable que me lo hayan dicho ya», dice. «Pero gracias. Nadie me avisa nunca de nada». Y entra.',
            ops: [{ op: 'set_flag', key: 'wren_avisado', value: true }, { op: 'goto_beat', beat: 'despacho_vacio' }],
          },
        },
        {
          id: 'pedirle_llave',
          label: 'Pedirle la llave del despacho',
          keywords: ['la llave', 'que nos deje la llave', 'cómo cerramos'],
          kind: 'free',
          time: 1,
          result: {
            text: '@wren «Puesta por dentro. Dos vueltas, por favor: hay mucho curioso», dice. Se quita del llavero otra más pequeña, de latón, con un ciervo. «Y esta, donde ustedes la encontraran».',
            ops: [{ op: 'set_flag', key: 'llave_entregada', value: true }, { op: 'goto_beat', beat: 'despacho_vacio' }],
          },
        },
      ],
    },
    {
      id: 'despacho_vacio',
      title: 'Todo en su sitio',
      exploration: true,
      gm: [
        'El grupo prepara el despacho que encontró en el Acto I: reloj, nota, fotografía, llave.',
        'No hay una lista obligatoria. Lo que no hagan ellos aparecerá hecho cuando vuelvan a mirar.',
      ],
      narration: [
        'El despacho está casi como lo recordáis. Casi. El reloj funciona, el escritorio está vacío y la llave cuelga suelta en la cerradura.',
        'Os miráis. Alguien paró ese reloj. Alguien dejó una nota. Alguien cerró por dentro y no estaba cuando se abrió la puerta. Son las nueve y veinte, y no hay nadie más aquí.',
      ],
    },
    {
      id: 'dobbs_sube',
      title: 'Dobbs sube',
      mood: 'tension',
      sting: 'golpe',
      gm: ['Dobbs no puede veros: hay un cristal esmerilado entre medias.', 'Es una escena de comedia con el corazón en la boca.'],
      narration: [
        'Pasos en la escalera. Un quinqué se detiene detrás del cristal esmerilado, y con él una bufanda.',
        '@dobbs:miedo —¿Señor Wren? —Mr. Dobbs llama con un nudillo—. Es que oigo a mucha gente para ser usted solo.',
      ],
      onEnter: [{ op: 'set_flag', key: 'dobbs_subio', value: true }, { op: 'log', kind: 'evento', text: 'Mr. Dobbs llama a la puerta del despacho.' }],
      actions: [
        {
          id: 'encargo_dobbs',
          label: 'Darle el recado que él mismo os contó',
          hint: '«Si no bajo, dígales que no abran la habitación».',
          keywords: ['darle el recado', 'decirle lo de la habitación', 'repetir lo que nos dijo'],
          kind: 'free',
          time: 1,
          requires: { clue: 'testimonio_dobbs' },
          result: {
            text: '@dobbs La frase sale a través del cristal con la voz justa. «Que no abran la habitación. Sí, señor Wren», repite Dobbs, y baja diciéndoselo por lo bajo para no olvidarlo.',
            ops: [{ op: 'set_flag', key: 'dobbs_encargo', value: true }, { op: 'goto_beat', beat: 'tras_dobbs' }],
          },
        },
        {
          id: 'imitar_wren',
          label: 'Contestar con la voz de Wren',
          keywords: ['imitar a Wren', 'hacerse pasar por Wren', 'contestar a Dobbs'],
          kind: 'check',
          skills: ['disfraz', 'elocuencia', 'trato_social', 'presencia'],
          time: 1,
          outcomes: {
            exito: {
              text: '@dobbs «Estoy dictando, Dobbs», dice alguien, muy en notario. «Ah. Perdone», contesta el portero. «Y abríguese, que aquí arriba hace un frío de sótano».',
              ops: [{ op: 'goto_beat', beat: 'tras_dobbs' }],
            },
            fallo: {
              text: '@dobbs Sale una voz que no se parece ni a la de Wren ni a la de nadie. Silencio. «Está usted resfriado», decide Dobbs. «Luego le subo un té». Y se va.',
              ops: [{ op: 'set_flag', key: 'dobbs_te', value: true }, { op: 'goto_beat', beat: 'tras_dobbs' }],
            },
          },
        },
        {
          id: 'callar_dobbs',
          label: 'Quedarse quietos',
          keywords: ['no hacer ruido', 'esperar a que se vaya', 'guardar silencio'],
          kind: 'free',
          time: 2,
          result: {
            text: '@dobbs:miedo Dobbs espera, suspira y apoya un momento la frente en el cristal. «Yo no he oído nada», se dice. «Nada de nada». La luz baja con él.',
            ops: [{ op: 'goto_beat', beat: 'tras_dobbs' }],
          },
        },
      ],
    },
    {
      id: 'tras_dobbs',
      title: 'Diez minutos',
      exploration: true,
      narration: ['El quinqué baja la escalera. Abajo se oye la puerta de la calle, un paraguas que se sacude y vuestra propia voz preguntando por el señor Wren.', 'No queda mucho.'],
    },
    {
      id: 'pasos_escalera',
      title: 'Pasos en la escalera',
      mood: 'horror',
      gm: ['Son ellos mismos, en el Acto I. La acción que aparece depende de cómo abrieron aquella puerta.'],
      narration: [
        'Suben. Varias personas que aún no se conocen, hablando bajo. Se paran al otro lado del cristal. Se ven las sombras y se distingue cada sombrero.',
        'Alguien llama. Nadie contesta. Os acordáis de haber pensado, justo ahí, que en un despacho de notario siempre se oye un reloj.',
      ],
      actions: [
        {
          id: 'ver_ganzua',
          label: 'Mirar cómo abren',
          keywords: ['mirar la cerradura', 'ver la ganzúa', 'esperar un momento'],
          kind: 'free',
          time: 1,
          requires: { flag: 'puerta_abierta', equals: 'ganzua' },
          result: {
            text: 'Una horquilla asoma por la cerradura y tantea la llave. Dan ganas de ayudar. Retrocedéis hasta la otra puerta sin dejar de mirarla.',
            ops: [{ op: 'goto_beat', beat: 'huida_archivo' }],
          },
        },
        {
          id: 'ver_golpe',
          label: 'Mirar cómo abren',
          keywords: ['mirar la puerta', 'esperar el golpe', 'esperar un momento'],
          kind: 'free',
          time: 1,
          requires: { flag: 'puerta_abierta', equals: 'forzada' },
          result: {
            text: 'El primer empujón hace saltar polvo del marco. Recordáis que hicieron falta dos. Tenéis el tiempo exacto que hay entre uno y otro.',
            ops: [{ op: 'goto_beat', beat: 'huida_archivo' }],
          },
        },
        {
          id: 'ver_portero',
          label: 'Mirar cómo abren',
          keywords: ['mirar el periódico', 'ver a Dobbs', 'esperar un momento'],
          kind: 'free',
          time: 1,
          requires: { flag: 'puerta_abierta', equals: 'portero' },
          result: {
            text: 'Un periódico se desliza por debajo de la puerta. La llave cae encima con un ruidito que ya habíais oído, desde el otro lado. Empieza a retirarse. Vosotros también.',
            ops: [{ op: 'goto_beat', beat: 'huida_archivo' }],
          },
        },
      ],
    },
    {
      id: 'huida_archivo',
      title: 'La otra puerta',
      mood: 'tension',
      ending: true,
      gm: ['Buen sitio para acabar la sesión.'],
      narration: [
        'La puerta del archivo se cierra a vuestra espalda en el mismo instante en que se abre la del rellano. Alcanzáis a oír una voz conocida: «Aquí no hay nadie».',
        'Bajo los pies ya no hay alfombra. Hay hierba, y está helada.',
      ],
    },
  ],

  elements: [
    {
      id: 'reloj_antes',
      zone: 'archivo',
      pin: { x: 71.3, y: 11.5 },
      map: { x: 71.3, y: 11.5 },
      icon: '◷',
      label: 'El reloj',
      keywords: ['el reloj de pared', 'el péndulo', 'las agujas'],
      description: 'En marcha. Su tictac llena la habitación.',
      actions: [
        {
          id: 'parar_reloj',
          label: 'Pararlo a las 3:17',
          keywords: ['parar el reloj', 'mover las agujas', 'poner las tres y diecisiete'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Hay que girar las agujas hacia atrás, y raspan. El péndulo se deja coger. Al cesar el tictac se oye la lluvia, y alguien descubre que tiene limaduras en los dedos.',
            ops: [{ op: 'set_flag', key: 'reloj_parado', value: true }, { op: 'discover_clue', clue: 'preparativos' }, { op: 'share_clue', clue: 'preparativos' }],
          },
        },
        {
          id: 'guardar_llave',
          label: 'Esconder dentro la llave pequeña',
          hint: 'La del ciervo. Alguien la va a necesitar.',
          keywords: ['meter la llave en el reloj', 'esconder la llave', 'dejar la llave del cajón'],
          kind: 'free',
          time: 1,
          requires: { done: 'reloj_antes/parar_reloj' },
          lockedHint: 'Primero hay que abrir la caja del reloj.',
          result: { text: 'La llave está recién hecha. La dejáis en el fondo de la caja, donde la buscaría alguien curioso. Confiáis en ser gente curiosa.', ops: [{ op: 'set_flag', key: 'llave_dejada', value: true }] },
        },
      ],
    },
    {
      id: 'nota_antes',
      zone: 'escritorio',
      pin: { x: 62.8, y: 52.3 },
      map: { x: 62.8, y: 52.3 },
      icon: '✉',
      label: 'El sitio de la nota',
      keywords: ['la nota', 'la cuartilla', 'el papel en blanco'],
      description: 'En el secante hay un hueco del tamaño de una hoja doblada.',
      actions: [
        {
          id: 'escribir_nota',
          label: 'Escribir la nota',
          keywords: ['escribir la frase', 'dejar la nota', 'no permitáis que la habitación'],
          kind: 'free',
          time: 2,
          requires: { notFlag: 'nota_escrita' },
          result: {
            text: '«No permitáis que la habitación vuelva a abrirse». Escrita, la frase parece una orden. Mientras la escribíais era una súplica.',
            ops: [{ op: 'set_flag', key: 'nota_escrita', value: true }, { op: 'discover_clue', clue: 'preparativos', detail: 'detalle' }, { op: 'private_message', to: '$noteAuthor', message: 'msg_escribirla' }],
          },
        },
        {
          id: 'otra_frase',
          label: 'Intentar escribir otra cosa',
          keywords: ['avisarnos mejor', 'explicarlo todo', 'cambiar el mensaje'],
          kind: 'check',
          skills: ['voluntad', 'elocuencia', 'ocultismo'],
          time: 3,
          requires: { notFlag: 'nota_escrita' },
          outcomes: {
            exito: {
              text: 'Escribís tres páginas con todo lo que sabéis. La tinta se seca, palidece y desaparece, menos nueve palabras sueltas. Leídas seguidas, forman la frase de siempre.',
              ops: [{ op: 'set_flag', key: 'nota_escrita', value: true }, { op: 'discover_clue', clue: 'preparativos', detail: 'detalle' }, { op: 'private_message', to: '$noteAuthor', message: 'msg_escribirla' }],
            },
            fallo: { text: 'La pluma se atasca en la primera letra. No parece que se niegue. Parece que no entiende qué se le pide.', ops: [{ op: 'advance_time', minutes: 1 }] },
          },
        },
      ],
    },
    {
      id: 'fotografia_antes',
      zone: 'escritorio',
      pin: { x: 63.6, y: 47.3 },
      map: { x: 63.6, y: 47.3 },
      icon: '▣',
      label: 'La fotografía',
      keywords: ['la foto', 'el marco dorado', 'los dos huecos'],
      description: 'El marco dorado, boca abajo. En la segunda fila hay dos huecos.',
      actions: [
        {
          id: 'mirar_huecos',
          label: 'Mirar los huecos',
          keywords: ['darle la vuelta', 'mirar la fotografía', 'ver la segunda fila'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Dos huecos entre la gente. Dejáis de mirarla para poneros de acuerdo y, al volver a mirar, los huecos están ocupados. Las dos caras parecen recién llegadas y con frío.',
            ops: [{ op: 'discover_clue', clue: 'huecos_foto' }, { op: 'stability_check', target: '$photoA', intensity: 'leve', reason: 'Verse llegar a una fotografía' }, { op: 'stability_check', target: '$photoB', intensity: 'leve', reason: 'Verse llegar a una fotografía' }],
          },
        },
        {
          id: 'tachar_ultimo',
          label: 'Tachar el último nombre del reverso',
          hint: 'Está escrito con letra clara. Que nadie lo lea nunca.',
          keywords: ['tachar el nombre dieciocho', 'borrar el último nombre', 'rascar el reverso'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Quien sostiene el marco lee el último nombre, no lo dice, y lo tacha hasta romper el papel. Le pedís que lo diga. No quiere. Más tarde, quizá.',
            ops: [{ op: 'set_flag', key: 'nombre_tachado', value: true }, { op: 'private_message', to: '$actor', message: 'msg_tachado' }],
          },
        },
      ],
    },
    {
      id: 'taza_antes',
      zone: 'escritorio',
      pin: { x: 62.4, y: 58.3 },
      map: { x: 62.4, y: 58.3 },
      icon: '♨',
      label: 'La taza',
      keywords: ['la taza de té', 'la infusión', 'el té'],
      description: 'Humea.',
      actions: [
        {
          id: 'quien_la_sirvio',
          label: 'Preguntar quién la ha servido',
          keywords: ['quién ha puesto la taza', 'tocar la taza', 'de dónde sale el té'],
          kind: 'free',
          time: 1,
          result: { text: 'Nadie. Lo habláis en serio, uno por uno. Ninguno la ha traído, ninguno la ha calentado y Wren no la ha tocado. Decidís no pensar más en la taza.', ops: [{ op: 'set_flag', key: 'taza_comentada', value: true }] },
        },
      ],
    },
    {
      id: 'cajon_antes',
      zone: 'escritorio',
      pin: { x: 58.2, y: 50.0 },
      map: { x: 58.2, y: 50.0 },
      icon: '▭',
      label: 'El cajón',
      keywords: ['la agenda', 'el cajón del escritorio', 'el lápiz'],
      description: 'Abierto. Dentro, la agenda negra de Wren y un lápiz corto.',
      actions: [
        {
          id: 'anotar_agenda',
          label: 'Leer la última anotación y cerrarlo',
          keywords: ['mirar la agenda', 'cerrar el cajón', 'guardar la agenda'],
          kind: 'free',
          time: 2,
          result: {
            text: 'A lápiz, muy flojo: «Pedirles que vengan. Ellos ya vinieron una vez». Debajo, con otra letra y mucha prisa: «Dos». Echáis la llave al cajón.',
            ops: [{ op: 'set_flag', key: 'cajon_cerrado', value: true }],
          },
        },
      ],
    },
    {
      id: 'chimenea_antes',
      zone: 'chimenea',
      pin: { x: 63.3, y: 82.8 },
      map: { x: 63.3, y: 82.8 },
      icon: '♨',
      label: 'La chimenea',
      keywords: ['las cenizas', 'la página del registro', 'el hogar'],
      description: 'Fría desde hace días. En el suelo hay un trozo de página de un registro de hotel, ya quemado por los bordes.',
      actions: [
        {
          id: 'enterrar_pagina',
          label: 'Leer la página antes de esconderla',
          keywords: ['leer la página quemada', 'meter la página en la ceniza', 'esconder el papel'],
          kind: 'free',
          time: 2,
          result: {
            text: '«Hotel Meridian. Habitación 17. Huésped:», y detrás vuestros nombres, todos, con vuestras firmas. Ese trozo lo acabáis de quemar. El resto va bajo la ceniza fría.',
            ops: [{ op: 'set_flag', key: 'pagina_escondida', value: true }, { op: 'discover_clue', clue: 'pagina_meridian' }],
          },
        },
      ],
    },
    {
      id: 'telefono_antes',
      zone: 'chimenea',
      pin: { x: 46.6, y: 88.3 },
      map: { x: 46.6, y: 88.3 },
      icon: '☏',
      label: 'El teléfono',
      keywords: ['el auricular', 'el cable cortado', 'llamar'],
      description: 'El cable cuelga cortado, con su polvo de años.',
      actions: [
        {
          id: 'escuchar_linea',
          label: 'Acercarse el auricular',
          hint: 'Lo oirá solo quien descuelgue.',
          keywords: ['descolgar', 'escuchar el teléfono', 'ponerse al aparato'],
          kind: 'free',
          time: 1,
          result: {
            call: true,
            text: '@lady_margaret:cansado Ha colgado hace un rato, pero su voz sigue ahí, como el calor en una silla. «Abríguese, Frederick», dice Lady Margaret. «Y si vienen, no sea usted pesado con lo de la firma».',
            ops: [{ op: 'set_flag', key: 'oyo_margaret', value: true }],
          },
        },
      ],
    },
    {
      id: 'ventana_antes',
      zone: 'ventana',
      pin: { x: 85.8, y: 50.0 },
      map: { x: 85.8, y: 50.0 },
      icon: '▥',
      label: 'La ventana',
      keywords: ['la calle', 'la farola', 'el hombre del bombín'],
      description: 'El pestillo echado, polvo en el alféizar. Abajo, una farola.',
      actions: [
        {
          id: 'mirar_calle',
          label: 'Mirar a la calle',
          keywords: ['asomarse a la ventana', 'ver quién llega', 'mirar abajo'],
          kind: 'free',
          time: 1,
          result: {
            text: 'Bajo la farola, Gideon Pike se cala el bombín y os mira. Por la acera llega gente que no se conoce, cada cual con un sobre en la mano. Qué jóvenes parecen. Fue la semana pasada.',
            ops: [{ op: 'discover_clue', clue: 'desde_la_ventana' }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Verse llegar' }],
          },
        },
      ],
    },
    {
      id: 'puerta_antes',
      zone: 'rellano',
      pin: { x: 35.4, y: 54.1 },
      map: { x: 35.4, y: 54.1 },
      icon: '⚿',
      label: 'La puerta',
      keywords: ['la cerradura', 'la llave del despacho', 'el cerrojo'],
      description: 'Cristal esmerilado con el nombre de Wren del revés. La llave está puesta por dentro.',
      actions: [
        {
          id: 'dos_vueltas',
          label: 'Echar la llave, dos vueltas',
          keywords: ['cerrar con llave', 'cerrar la puerta', 'dar dos vueltas'],
          kind: 'free',
          time: 1,
          result: {
            text: 'Una vuelta. Dos. Con cuidado, como quien se encierra para no ser molestado. La llave tiene arañazos viejos que no significan nada, y sabéis de alguien que perderá un rato con ellos.',
            ops: [{ op: 'set_flag', key: 'puerta_cerrada', value: true }, { op: 'discover_clue', clue: 'preparativos' }],
          },
        },
      ],
    },
  ],

  events: [{ id: 'ev_dobbs', trigger: { any: [{ doneCountAtLeast: 5 }, { minutesAtLeast: 10 }] }, beat: 'dobbs_sube' }],

  leave: {
    label: 'Dejarlo todo así y esperar',
    requires: { flag: 'dobbs_subio' },
    beat: 'pasos_escalera',
    essentialRecoveryText: 'Una última ojeada. Lo que no habíais colocado ya está en su sitio:',
  },
  exits: [{ id: 'vispera_a_cesped', label: 'Caminar por la hierba', hint: 'Hay luces delante, y gente muy quieta.', scene: 'huesped_dieciocho', arrive: '03:00', keywords: ['seguir adelante', 'ir hacia las luces', 'andar por el césped', 'continuar'] }],
};
