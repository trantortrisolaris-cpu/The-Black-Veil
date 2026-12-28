/**
 * Capítulo IV — La habitación 17. Escena: dentro.
 * El expediente completo, un nombre que se borra del mundo y el calco de Wren.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const HABITACION_17: SceneDef = {
  id: 'habitacion_17',
  title: 'La habitación 17',
  location: 'Donde dos la recuerdan igual',
  ambience: ['dron'],
  mood: 'tension',
  board: {
    art: 'tablero/habitacion_17',
    start: 'umbral',
    zones: [
      { id: 'umbral', label: 'La puerta', x: 11, y: 52, rx: 8, ry: 16, keywords: ['volver a la puerta', 'ir a la entrada', 'donde el teléfono'] },
      { id: 'zona_cama', label: 'La cama', x: 32, y: 21, rx: 14, ry: 15, keywords: ['ir a la cama', 'sentarse en la cama', 'mirar debajo de la cama'] },
      { id: 'zona_mesa', label: 'El escritorio', x: 62, y: 20, rx: 13, ry: 14, keywords: ['ir al escritorio', 'sentarse a la mesa', 'donde el tintero'] },
      { id: 'zona_archivador', label: 'El archivador', x: 88, y: 27, rx: 9, ry: 21, keywords: ['ir al archivador', 'donde las carpetas', 'ver los expedientes'] },
      { id: 'zona_camara', label: 'La cámara', x: 50, y: 56, rx: 13, ry: 13, keywords: ['ir a la cámara', 'acercarse al trípode', 'al centro de la habitación'] },
      { id: 'zona_ventana', label: 'La ventana', x: 84, y: 72, rx: 12, ry: 18, keywords: ['ir a la ventana', 'mirar fuera', 'asomarse'] },
      { id: 'zona_lavabo', label: 'El lavabo', x: 34, y: 85, rx: 16, ry: 11, keywords: ['ir al lavabo', 'donde el espejo', 'donde está Crowe'] },
    ],
  },
  startBeat: 'dentro_17',
  beats: [
    {
      id: 'dentro_17',
      title: 'Dentro',
      exploration: true,
      gm: ['La habitación es corriente. Lo inquietante es que todos saben dónde está cada cosa.', 'Crowe está sentado junto al lavabo. Ya casi no recuerda quién es.'],
      narration: [
        'Una cama de latón, un lavabo, un escritorio, una ventana. Una habitación de hotel de las que se olvidan al pagar la cuenta. Ninguno ha tropezado con nada al entrar, y está casi a oscuras.',
        'En el centro hay una cámara sobre un trípode, sin paño. Apunta a la puerta, es decir, a vosotros. En el suelo, junto al lavabo, un hombre sin zapatos se escribe algo en la mano.',
      ],
      onEnter: [{ op: 'log', kind: 'evento', text: 'Entráis en la habitación 17.' }],
    },
    {
      id: 'wren_se_vuelve',
      title: 'El notario',
      mood: 'tension',
      gm: ['Wren es cortés y sincero: cree de verdad que hace lo correcto. No grita ni amenaza.', 'Su error es la cuenta: con dieciocho nadie queda libre.'],
      narration: [
        'La silla del escritorio está ocupada. Hace un momento no lo estaba. Un caballero pulcro termina una línea, seca la pluma y se vuelve.',
        '@wren —Frederick Wren. Lamento no haberles recibido en mi despacho; comprenderán enseguida el motivo. —Os ofrece la única silla—. Ya se conocen todos, imagino.',
        '@wren:cansado —Hay diez personas en esa placa que no han podido sentarse desde 1854. Falta una que mire. En cuanto alguien ocupe el sitio dieciocho, la fotografía estará completa y los demás podrán irse.',
      ],
      onEnter: [
        { op: 'set_flag', key: 'wren_visto', value: true },
        { op: 'discover_clue', clue: 'plan_wren' },
        { op: 'share_clue', clue: 'plan_wren' },
        { op: 'log', kind: 'evento', text: 'Frederick Wren estaba en la habitación.' },
      ],
      actions: [
        {
          id: 'quien_dieciocho',
          label: 'Preguntarle a quién ha elegido',
          keywords: ['quién será el dieciocho', 'por qué nosotros', 'a quién quiere sentar ahí'],
          kind: 'free',
          time: 5,
          result: {
            text: '@wren «A quien escribió mi nota», contesta. «Sabía cómo acaba esto y se marchó sin decírmelo. Llevo treinta y siete años pidiendo firmas para dar con su letra. No le guardo rencor. Le guardo sitio».',
            ops: [{ op: 'discover_clue', clue: 'plan_wren', detail: 'detalle' }, { op: 'goto_beat', beat: 'tras_wren' }],
          },
        },
        {
          id: 'por_que_usted',
          label: 'Preguntarle por qué no se sienta él',
          keywords: ['siéntese usted', 'por qué no lo hace usted', 'que se quede él'],
          kind: 'free',
          time: 5,
          result: {
            text: '@wren:triste «Lo he intentado. Diecisiete veces», dice, y se mira las manos lisas. «Hay que tener una edad que dejar en el asiento. Yo dejé la mía aquella noche, para salir. Fue una firma precipitada».',
            ops: [{ op: 'set_flag', key: 'wren_edad', value: true }, { op: 'goto_beat', beat: 'tras_wren' }],
          },
        },
        {
          id: 'observar_wren',
          label: 'Dejarle hablar y observarle',
          keywords: ['escucharle', 'ver si miente', 'fijarse en Wren'],
          kind: 'check',
          skills: ['psicologia', 'empatia', 'percepcion'],
          time: 5,
          outcomes: {
            exito: {
              text: 'No miente en nada. Pero cada vez que dice «podrán irse» endereza el tintero, que ya estaba recto. Hay una cuenta que ha hecho demasiadas veces y que no quiere repasar.',
              ops: [{ op: 'set_flag', key: 'wren_inseguro', value: true }, { op: 'goto_beat', beat: 'tras_wren' }],
            },
            fallo: {
              text: '@wren:ironia «Me observan como a un reloj que atrasa», dice Wren, sin ofenderse. «Es justo».',
              ops: [{ op: 'goto_beat', beat: 'tras_wren' }],
            },
          },
        },
      ],
    },
    {
      id: 'tras_wren',
      title: 'Carpetas abiertas',
      exploration: true,
      narration: ['Wren se retira junto a la ventana y os deja la mesa. No parece tener prisa; dice que aquí nunca se hace tarde.', 'La habitación es un poco más grande que cuando entrasteis.'],
    },
    {
      id: 'nombre_borrado',
      title: 'Una firma que se va',
      mood: 'horror',
      sting: 'golpe',
      gm: [
        'Dos personas acaban de olvidar al Dr. Crowe y otra lo recuerda. Déjalos discutir: nadie está mintiendo.',
        'Crowe ha hecho daño a tres personas. Recordarle es una decisión, no una obligación, y tendrá eco en el epílogo.',
      ],
      narration: [
        'En los certificados que lleváis, la firma del médico empieza a palidecer. Primero la S. Luego el resto. Diecisiete papeles sin firmar.',
        '@crowe:miedo —Perdonen. —El hombre descalzo os enseña la palma, donde la tinta se borra—. Aquí ponía cómo me llamo. Era médico, creo. ¿Alguno de ustedes me conoce?',
      ],
      onEnter: [
        { op: 'set_flag', key: 'crowe_borrandose', value: true },
        { op: 'private_message', to: '$photoA', message: 'msg_sin_crowe' },
        { op: 'private_message', to: '$photoB', message: 'msg_sin_crowe' },
        { op: 'private_message', to: '$noteAuthor', message: 'msg_con_crowe' },
        { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_certifica' },
        { op: 'log', kind: 'evento', text: 'El nombre del médico se borra de todos los papeles.' },
      ],
      actions: [
        {
          id: 'decirle_nombre',
          label: 'Decirle cómo se llama',
          keywords: ['se llama Silas Crowe', 'recordarle su nombre', 'decir su nombre'],
          kind: 'free',
          time: 3,
          result: {
            text: '@crowe:triste «Silas Crowe», repite, y lo escribe. «Gracias». Luego os mira y se acuerda también de lo demás. Se tapa la cara. Recordarlo entero no era ningún favor.',
            ops: [{ op: 'set_flag', key: 'crowe_recordado', value: true }, { op: 'discover_clue', clue: 'crowe_borrado' }, { op: 'goto_beat', beat: 'tras_borrado' }],
          },
        },
        {
          id: 'confesion_por_nombre',
          label: 'Su nombre, a cambio de una confesión',
          hint: 'Por Agnes, por Henrietta y por Samuel.',
          keywords: ['que confiese primero', 'que firme lo que hizo', 'pedirle una confesión'],
          kind: 'free',
          time: 10,
          requires: { clue: 'pacientes_ocultos' },
          result: {
            text: '@crowe:frio Escribe al dictado, sin entender por qué le tiembla la mano. Tres nombres, tres fechas, un sanatorio. Solo cuando ha firmado abajo le decís de quién es la firma.',
            ops: [{ op: 'set_flag', key: 'crowe_confeso', value: true }, { op: 'set_flag', key: 'crowe_recordado', value: true }, { op: 'discover_clue', clue: 'crowe_borrado' }, { op: 'goto_beat', beat: 'tras_borrado' }],
          },
        },
        {
          id: 'callar_nombre',
          label: 'No decirle nada',
          keywords: ['callarse', 'que se olvide', 'decir que no le conocemos'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Nadie contesta. El hombre asiente, muy educado, y vuelve a su sitio junto al lavabo. Al rato tararea. Parece más tranquilo que cualquiera de vosotros.',
            ops: [{ op: 'set_flag', key: 'crowe_olvidado', value: true }, { op: 'discover_clue', clue: 'crowe_borrado' }, { op: 'stability_check', target: '$all', intensity: 'leve', reason: 'Ver cómo se borra una persona' }, { op: 'goto_beat', beat: 'tras_borrado' }],
          },
        },
      ],
    },
    {
      id: 'tras_borrado',
      title: 'Una mano en blanco',
      exploration: true,
      narration: ['En el pasillo ya no hay pasillo. La puerta da a un ruido de lluvia.', 'Wren ha sacado de la cartera una hoja de papel de calco y la alisa con el canto de la mano, una y otra vez.'],
    },
    {
      id: 'el_calco',
      title: 'El calco',
      mood: 'tension',
      gm: [
        'La gran revelación: Wren buscaba a quien escribió la nota. Deja que esa persona hable primero.',
        'Hay varias formas de convencer a Wren. Si ahora no lo consiguen, tendrán otra ocasión en el césped.',
        'Pueden usar varias acciones antes de cruzar la puerta.',
      ],
      narration: [
        '@wren —La noche de la fotografía alguien dejó una nota en mi silla y se marchó. Guardo el calco. He comparado once mil firmas. —Wren os tiende la pluma—. Escriban una línea, si son tan amables.',
        'Da igual quién la escriba. El papel transparente encaja encima, hasta en el pequeño gancho de la N.',
        'Es la letra de {noteAuthor}.',
        '@wren:calma —Encantado, por fin. No le pregunto por qué lo escribió. Le pregunto dónde está mi paño.',
      ],
      onEnter: [
        { op: 'discover_clue', clue: 'autor_nota' },
        { op: 'share_clue', clue: 'autor_nota' },
        { op: 'private_message', to: '$noteAuthor', message: 'msg_autor' },
      ],
      actions: [
        {
          id: 'demostrar_error',
          label: 'Demostrarle que la cuenta está mal',
          hint: 'Dos pruebas distintas dicen lo mismo: con dieciocho, la puerta no se cierra.',
          keywords: ['enseñarle las pruebas', 'con dieciocho no se cierra', 'repasar la cuenta con él'],
          kind: 'free',
          time: 10,
          requires: {
            all: [
              { notFlag: 'wren_convencido' },
              { atLeast: 2, of: [{ flag: 'oyo_teoria' }, { clue: 'silla_dieciocho' }, { flag: 'leyo_margen' }, { flag: 'leyo_circulo' }, { flag: 'wren_inseguro' }] },
            ],
          },
          result: {
            text: '@wren:triste Lee, coteja, vuelve a leer. Es notario: sabe reconocer un documento. «Entonces no los habría soltado», dice. «Los habría dejado ahí para siempre, y con mi firma».',
            ops: [{ op: 'set_flag', key: 'wren_convencido', value: true }, { op: 'discover_clue', clue: 'wren_convencido' }, { op: 'share_clue', clue: 'wren_convencido' }],
          },
        },
        {
          id: 'convencer_wren',
          label: 'Pedirle que no lo haga',
          keywords: ['convencer a Wren', 'hacerle dudar', 'pedirle que espere'],
          kind: 'check',
          skills: ['persuasion', 'elocuencia', 'empatia', 'psicologia'],
          time: 10,
          requires: { notFlag: 'wren_convencido' },
          outcomes: {
            exito: {
              text: '@wren:triste «¿Y si está usted en lo cierto?», pregunta al cabo de un rato, y no suena a cortesía. Dobla el calco en cuatro. «Entonces llevo treinta y siete años llamando a la puerta equivocada».',
              ops: [{ op: 'set_flag', key: 'wren_convencido', value: true }, { op: 'discover_clue', clue: 'wren_convencido' }, { op: 'share_clue', clue: 'wren_convencido' }],
            },
            fallo: {
              text: '@wren:frio «Todos los que se marchan me piden que espere», dice. Pero ha arrugado una esquina del calco, y Wren no arruga nada.',
              ops: [{ op: 'set_flag', key: 'wren_duda', value: true }],
            },
          },
        },
        {
          id: 'su_frasco',
          label: 'Decirle dónde está su edad',
          hint: 'En el sótano de la casa, en un frasco con su etiqueta.',
          keywords: ['hablarle del frasco', 'su edad está en el sótano', 'se puede devolver'],
          kind: 'free',
          time: 3,
          requires: { clue: 'pagos_sotano' },
          result: {
            text: '@wren «¿Entera?», pregunta. Se sienta en la cama con mucho cuidado, como si acabaran de anunciarle una herencia. «Treinta y siete años. Qué barbaridad. No sabría ni por dónde empezar».',
            ops: [{ op: 'set_flag', key: 'wren_edad', value: true }, { op: 'set_flag', key: 'frasco_wren', value: true }],
          },
        },
        {
          id: 'salir_17',
          label: 'Cruzar la puerta',
          keywords: ['salir de la habitación', 'irnos de aquí', 'abrir la puerta'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Os lleváis el tintero, una cuartilla en blanco y el paño. Al otro lado de la puerta ya no está el pasillo burdeos. Huele a gas, a cera de muebles y a infusión amarga.',
            ops: [{ op: 'goto_beat', beat: 'otra_puerta' }],
          },
        },
      ],
    },
    {
      id: 'otra_puerta',
      title: 'Hatton Row, número 9',
      mood: 'tension',
      ending: true,
      gm: ['Es la noche del Acto I, veinte minutos antes de que empezara. No lo digas: se darán cuenta.'],
      narration: [
        'La puerta se abre en una pared forrada de archivadores. Hay un reloj de péndulo, un escritorio con secante verde y una ventana que da a la lluvia.',
        'El reloj está en marcha. Son las nueve y veinte.',
      ],
    },
  ],

  elements: [
    {
      id: 'telefono_317',
      zone: 'umbral',
      pin: { x: 11, y: 60 },
      map: { x: 11, y: 60 },
      icon: '☏',
      label: 'El teléfono de la pared',
      keywords: ['el teléfono', 'Bloomsbury 317', 'el auricular'],
      description: 'Es el teléfono del despacho de Wren, con el cable entero. Se pierde pared adentro.',
      actions: [
        {
          id: 'llamar_contestan',
          label: 'Descolgar',
          keywords: ['llamar por teléfono', 'coger el auricular', 'usar el teléfono'],
          kind: 'free',
          time: 3,
          requires: { done: 'telefono_suena/contestar' },
          result: {
            text: 'Da tono y alguien contesta. Se oye llover sobre Hatton Row y a varias personas que contienen la respiración. Sois vosotros. Hay que decirles algo, y ya sabéis qué, porque lo oísteis.',
            ops: [{ op: 'discover_clue', clue: 'llamada_cruzada' }, { op: 'private_message', to: '$noteAuthor', message: 'msg_tu_llamada' }],
          },
        },
        {
          id: 'llamar_suena',
          label: 'Descolgar',
          keywords: ['llamar por teléfono', 'coger el auricular', 'usar el teléfono'],
          kind: 'free',
          time: 3,
          requires: { done: 'telefono_suena/dejar_sonar' },
          result: {
            text: 'Da tono. Lo contáis: diecisiete timbres y nadie contesta. Al otro lado hay un grupo de personas que ha decidido no descolgar. Os acordáis muy bien de lo que tardasteis en decidirlo.',
            ops: [{ op: 'discover_clue', clue: 'llamada_cruzada' }, { op: 'private_message', to: '$noteAuthor', message: 'msg_tu_llamada' }],
          },
        },
      ],
    },
    {
      id: 'cama_17',
      zone: 'zona_cama',
      pin: { x: 32, y: 19 },
      map: { x: 32, y: 19 },
      icon: '▭',
      label: 'La cama de latón',
      keywords: ['la cama', 'el colchón', 'la almohada'],
      description: 'Está hecha, pero la colcha conserva la huella de alguien tumbado de lado, mirando a la puerta.',
      actions: [
        {
          id: 'bajo_colchon',
          label: 'Mirar bajo el colchón',
          keywords: ['levantar el colchón', 'registrar la cama', 'buscar bajo la almohada'],
          kind: 'free',
          time: 5,
          result: {
            text: 'Hay una carta con membrete del hotel Meridian, empezada muchas veces. Está fechada la semana pasada. La firma Daniel Shaw, y va dirigida a su hermana.',
            ops: [{ op: 'discover_clue', clue: 'carta_daniel' }, { op: 'share_clue', clue: 'carta_daniel' }, { op: 'private_message', to: 'shaw', message: 'msg_shaw_carta' }],
          },
        },
      ],
    },
    {
      id: 'mesa_tinta',
      zone: 'zona_mesa',
      pin: { x: 57, y: 16 },
      map: { x: 57, y: 16 },
      icon: '✒',
      label: 'El tintero',
      keywords: ['la tinta', 'la pluma', 'las cuartillas'],
      description: 'Tinta parda, seca en los bordes, líquida en el centro. Al lado, un paquete de cuartillas recién abierto.',
      actions: [
        {
          id: 'probar_pluma',
          label: 'Escribir una línea',
          keywords: ['probar la tinta', 'escribir algo', 'coger la pluma'],
          kind: 'free',
          time: 3,
          result: {
            text: 'Tinta de hace décadas sobre papel de Hollis & Sons, de este invierno. Escribís una línea cualquiera y la letra que sale no es de quien sostiene la pluma.',
            ops: [{ op: 'discover_clue', clue: 'tinta_parda' }, { op: 'share_clue', clue: 'tinta_parda' }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Escribir con la mano de otra persona' }],
          },
        },
      ],
    },
    {
      id: 'nota_en_blanco',
      zone: 'zona_mesa',
      pin: { x: 67, y: 22 },
      map: { x: 67, y: 22 },
      icon: '□',
      label: 'La nota de Hatton Row',
      keywords: ['la nota', 'la hoja doblada', 'la nota en blanco'],
      description: 'La habéis traído vosotros, doblada en un bolsillo. Al dejarla en la mesa se abre sola.',
      actions: [
        {
          id: 'releer_nota',
          label: 'Volver a leerla',
          keywords: ['leer la nota', 'mirar la hoja', 'desdoblar la nota'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Está en blanco. El doblez es el mismo, con la misma mancha en la esquina. Falta la frase. Todavía no la ha escrito nadie.',
            ops: [{ op: 'discover_clue', clue: 'nota_blanca' }],
          },
        },
      ],
    },
    {
      id: 'expediente_completo',
      zone: 'zona_archivador',
      pin: { x: 88, y: 20 },
      map: { x: 88, y: 20 },
      icon: '▤',
      label: 'El expediente completo',
      keywords: ['las carpetas', 'los diecisiete expedientes', 'el cajón'],
      description: 'Un cajón entero. Diecisiete carpetas en fila y, detrás, un separador vacío.',
      actions: [
        {
          id: 'leer_expediente',
          label: 'Leer el expediente',
          keywords: ['abrir el cajón', 'leer las carpetas', 'estudiar los expedientes'],
          kind: 'free',
          time: 15,
          result: {
            text: 'Wren lo ha apuntado todo: quién entró, quién salió, qué dejó. En cada carpeta, los mismos datos falsos. En el separador, una frase: «Quien mire. (A ser posible, quien escribió la nota)».',
            ops: [{ op: 'discover_clue', clue: 'expediente_completo' }, { op: 'share_clue', clue: 'expediente_completo' }],
          },
        },
        {
          id: 'corregir_expediente',
          label: 'Corregir las carpetas',
          hint: 'Sabéis algo verdadero de algunos.',
          keywords: ['cambiar las fechas', 'escribir la verdad', 'tachar el diecisiete de noviembre'],
          kind: 'free',
          time: 10,
          requires: {
            all: [
              { done: 'expediente_completo/leer_expediente' },
              { atLeast: 2, of: [{ clue: 'verdad_thorne' }, { clue: 'verdad_hargreaves' }, { clue: 'verdad_gale' }, { clue: 'verdad_marlowe' }, { clue: 'verdad_daniel' }, { clue: 'verdad_lily' }, { clue: 'verdad_servicio' }] },
            ],
          },
          lockedHint: 'Haría falta saber algo verdadero de al menos dos de ellos.',
          result: {
            text: 'Tacháis la fecha y ponéis la buena. Por cada verdad que escribís, algo se mueve en la cámara del centro, muy leve, como cuando alguien suelta el aire que retenía.',
            ops: [{ op: 'set_flag', key: 'expediente_corregido', value: true }, { op: 'discover_clue', clue: 'expediente_completo', detail: 'detalle' }],
          },
        },
      ],
    },
    {
      id: 'camara_tripode',
      zone: 'zona_camara',
      pin: { x: 50, y: 55 },
      map: { x: 50, y: 55 },
      icon: '◉',
      label: 'La cámara',
      keywords: ['la cámara de fotos', 'el trípode', 'el objetivo'],
      description: 'Una cámara de fuelle, de madera y latón. Le falta el paño. Os sigue sin moverse.',
      actions: [
        {
          id: 'mirar_camara',
          label: 'Mirar por detrás',
          keywords: ['mirar por la cámara', 'ver qué enfoca', 'examinar la cámara'],
          kind: 'free',
          time: 3,
          result: {
            text: 'Con tanta luz apenas se distingue nada en el cristal. Hierba. Escarcha. Tres filas de personas, del revés, que esperan a que alguien las mire en condiciones.',
            ops: [{ op: 'discover_clue', clue: 'camara_espera' }, { op: 'private_message', to: 'reed', message: 'msg_reed_camara' }],
          },
        },
        {
          id: 'acercar_pano',
          label: 'Acercar el paño negro',
          keywords: ['poner el paño', 'cubrir la cámara', 'probar el velo'],
          kind: 'check',
          skills: ['voluntad', 'ocultismo', 'fotografia'],
          time: 3,
          requires: { clue: 'velo_negro' },
          outcomes: {
            exito: {
              text: 'El paño tira hacia la cámara como un perro hacia su casa. Lo retiráis a tiempo. Debajo, durante un segundo, había un sitio caliente con la forma exacta de una persona.',
              ops: [{ op: 'discover_clue', clue: 'camara_espera', detail: 'detalle' }],
            },
            fallo: {
              text: 'Roza la madera y la habitación entera se enfoca de golpe, con tanta nitidez que duele. Hacen falta dos personas para arrancarlo de ahí.',
              ops: [{ op: 'discover_clue', clue: 'camara_espera', detail: 'detalle' }, { op: 'stability_check', target: '$actor', intensity: 'moderada', reason: 'Un sitio que os estaba esperando' }],
            },
          },
        },
      ],
    },
    {
      id: 'ventana_imposible',
      zone: 'zona_ventana',
      pin: { x: 86, y: 70 },
      map: { x: 86, y: 70 },
      icon: '▥',
      label: 'La ventana',
      keywords: ['los cristales', 'el paisaje', 'las vistas'],
      description: 'Una ventana de seis cristales. En cada uno es una hora distinta.',
      actions: [
        {
          id: 'mirar_cristales',
          label: 'Mirar cristal por cristal',
          keywords: ['mirar por la ventana', 'qué se ve fuera', 'asomarse a cada cristal'],
          kind: 'free',
          time: 5,
          result: {
            text: 'Un césped helado. El páramo de Hampstead. Un andén. Una calle con farolas eléctricas. Hatton Row, y un bombín bajo la lluvia. El sexto está pintado de negro por fuera.',
            ops: [{ op: 'discover_clue', clue: 'ventana_epocas' }, { op: 'private_message', to: 'vale', message: 'msg_vale_ventana' }, { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_ventana' }],
          },
        },
      ],
    },
    {
      id: 'espejo_lavabo',
      zone: 'zona_lavabo',
      pin: { x: 27, y: 85 },
      map: { x: 27, y: 85 },
      icon: '○',
      label: 'El espejo',
      keywords: ['el lavabo', 'mirarse al espejo', 'el agua de la palangana'],
      description: 'Un espejo pequeño sobre una palangana. El agua está limpia y se mueve un poco.',
      actions: [
        {
          id: 'mirarse_espejo',
          label: 'Mirarse',
          keywords: ['mirar el espejo', 'ver mi reflejo', 'acercarse al espejo'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Refleja la cama, la mesa y la puerta. A vosotros, no. Hay vaho en el cristal, por dentro, y alguien ha escrito con el dedo: «¿Falta poco?».',
            ops: [{ op: 'discover_clue', clue: 'espejo_vacio' }, { op: 'private_message', to: 'holloway', message: 'msg_holloway_espejo' }],
          },
        },
        {
          id: 'contestar_espejo',
          label: 'Escribir una respuesta en el vaho',
          keywords: ['contestar en el espejo', 'escribir que falta poco', 'responderles'],
          kind: 'free',
          time: 2,
          requires: { done: 'espejo_lavabo/mirarse_espejo' },
          lockedHint: 'Primero hay que mirarlo.',
          result: {
            text: 'Escribís que sí. Al otro lado, varios dedos escriben a la vez, unos encima de otros, hasta que no se entiende nada. Parece alegría.',
            ops: [{ op: 'set_flag', key: 'aviso_huespedes', value: true }, { op: 'adjust', target: '$actor', stat: 'stability', delta: 1, reason: 'Alguien ha recibido una buena noticia' }],
          },
        },
      ],
    },
    {
      id: 'silas_crowe',
      zone: 'zona_lavabo',
      pin: { x: 41, y: 86 },
      map: { x: 41, y: 86 },
      icon: '☺',
      label: 'El hombre descalzo',
      keywords: ['Crowe', 'el doctor', 'Silas Crowe', 'el médico'],
      description: 'Es el Dr. Crowe, o lo que queda de él. Repasa con la pluma unas letras en la palma de la mano.',
      actions: [
        {
          id: 'hablar_crowe',
          label: 'Hablar con él',
          keywords: ['preguntar a Crowe', 'qué hace aquí', 'preguntarle cómo entró'],
          kind: 'free',
          time: 5,
          result: {
            text: '@crowe:cansado «Vine solo. Error de método», dice en voz baja. «Uno solo entra, pero no hay nadie que le recuerde igual desde fuera. Me voy borrando por orden alfabético. Voy por la O».',
            ops: [{ op: 'discover_clue', clue: 'crowe_perdido' }, { op: 'share_clue', clue: 'crowe_perdido' }],
          },
        },
      ],
    },
  ],

  events: [
    { id: 'ev_wren', trigger: { any: [{ doneCountAtLeast: 4 }, { minutesAtLeast: 30 }] }, beat: 'wren_se_vuelve' },
    { id: 'ev_borrado', trigger: { all: [{ flag: 'wren_visto' }, { any: [{ doneCountAtLeast: 9 }, { minutesAtLeast: 75 }] }] }, beat: 'nombre_borrado' },
  ],

  leave: {
    label: 'Escuchar lo que quiere Wren',
    requires: { flag: 'crowe_borrandose' },
    beat: 'el_calco',
    essentialRecoveryText: 'Wren os acerca, abierto por la página exacta, lo que aún no habíais leído:',
  },
  exits: [{ id: 'cuarto_a_vispera', label: 'Entrar en el despacho', hint: 'Hay alguien poniéndose el abrigo.', scene: 'despacho_vispera', arrive: '21:20', keywords: ['pasar al despacho', 'cruzar', 'entrar en Hatton Row', 'seguir'] }],
};
