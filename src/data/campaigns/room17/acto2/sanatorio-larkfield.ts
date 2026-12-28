/**
 * Capítulo II — Los ausentes. Escena: el sanatorio de Larkfield, en Hampstead.
 * Lo siniestro es la casa y su director; los pacientes son quienes ayudan.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const SANATORIO_LARKFIELD: SceneDef = {
  id: 'sanatorio_larkfield',
  title: 'El sanatorio de Larkfield',
  location: 'Larkfield — Hampstead',
  ambience: ['viento'],
  mood: 'investigacion',
  board: {
    art: 'tablero/sanatorio_larkfield',
    start: 'recepcion',
    zones: [
      { id: 'recepcion', label: 'La recepción', x: 42, y: 80, rx: 12, ry: 14, keywords: ['volver a la recepción', 'ir a la entrada', 'donde la enfermera'] },
      { id: 'jardin_larkfield', label: 'El jardín', x: 13, y: 60, rx: 10, ry: 28, requires: { flag: 'dentro_larkfield' }, lockedHint: 'Primero hay que cruzar la verja.', keywords: ['salir al jardín', 'ir a los rosales', 'tomar el aire'] },
      { id: 'sala_dia', label: 'La sala de día', x: 40, y: 38, rx: 14, ry: 20, requires: { flag: 'dentro_larkfield' }, lockedHint: 'Primero hay que cruzar la verja.', keywords: ['ir a la sala de día', 'donde están los pacientes', 'el ventanal'] },
      { id: 'consulta_crowe', label: 'La consulta del Dr. Crowe', x: 70, y: 46, rx: 12, ry: 14, requires: { flag: 'dentro_larkfield' }, lockedHint: 'Primero hay que cruzar la verja.', keywords: ['entrar en la consulta', 'el despacho del doctor', 'el gabinete de Crowe'] },
      { id: 'lavanderia', label: 'La lavandería', x: 76, y: 82, rx: 13, ry: 13, requires: { flag: 'dentro_larkfield' }, lockedHint: 'Primero hay que cruzar la verja.', keywords: ['bajar a la lavandería', 'ir donde la ropa', 'el lavadero'] },
      { id: 'pabellon', label: 'El pabellón cerrado', x: 78, y: 15, rx: 17, ry: 12, requires: { flag: 'pabellon_abierto' }, lockedHint: 'Una puerta de cuero sin picaporte.', keywords: ['entrar en el pabellón', 'pasar por la puerta de cuero', 'ir a ver a las mujeres'] },
    ],
  },
  startBeat: 'verja_larkfield',
  beats: [
    {
      id: 'verja_larkfield',
      title: 'Descanso de la memoria',
      mood: 'calma',
      gm: ['Trata a los pacientes como a cualquier persona: hablan con sentido y algunos son más listos que el médico.', 'Si han leído los expedientes a fondo, los nombres de los tres desaparecidos abren la puerta.'],
      narration: [
        'Larkfield está en lo alto de Hampstead, donde ya no llega el humo. Casa blanca, grava peinada, rosales en fila.',
        'En la verja hay una placa: «Dr. Silas Crowe. Descanso de la memoria». Una enfermera alta, con un manojo de llaves, os ha visto llegar y no ha sonreído.',
      ],
      onEnter: [{ op: 'set_flag', key: 'visto_sanatorio', value: true }],
      actions: [
        {
          id: 'nombres',
          label: 'Preguntar por Agnes Pell',
          hint: 'O por Henrietta Vance, o por Samuel Oake.',
          keywords: ['preguntar por los desaparecidos', 'decir los nombres de los tres', 'Henrietta Vance', 'Samuel Oake'],
          kind: 'free',
          time: 2,
          requires: { flag: 'falsos_vistos' },
          result: {
            text: 'A la enfermera se le caen las llaves. No dice que Agnes Pell no esté. Dice: «Pasen. Deprisa. Y límpiense los pies».',
            ops: [{ op: 'set_flag', key: 'quill_aliada', value: true }, { op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
          },
        },
        {
          id: 'colega',
          label: 'Presentarse como colegas del doctor',
          keywords: ['decir que somos médicos', 'visita profesional', 'fingir ser médicos'],
          kind: 'check',
          skills: ['medicina', 'psicologia', 'elocuencia'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Un colega de paso, interesado en la memoria. La enfermera os abre a la segunda frase y parece arrepentirse a la tercera, pero ya estáis dentro.',
              ops: [{ op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
            },
            fallo: {
              text: 'Os pide una tarjeta, la lee del derecho y del revés y la manda a la consulta. Entráis, pero el doctor lo sabrá antes de que colguéis el abrigo.',
              ops: [{ op: 'set_flag', key: 'crowe_avisado', value: true }, { op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
            },
          },
        },
        {
          id: 'familiar',
          label: 'Preguntar por un familiar',
          keywords: ['venimos a ver a una prima', 'visita de familia', 'preguntar por un pariente', 'inventarse un enfermo'],
          kind: 'check',
          skills: ['empatia', 'disfraz', 'trato_social', 'persuasion'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Hoy no hay visitas, dice ella, demasiado deprisa. Luego os mira los zapatos mojados. «Pueden secarse dentro. Eso no es una visita».',
              ops: [{ op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
            },
            fallo: {
              text: 'Hoy no hay visitas. Insistís. Os deja esperar en la recepción y sube a consultarlo con el doctor, peldaño a peldaño, sin prisa.',
              ops: [{ op: 'advance_time', minutes: 15 }, { op: 'set_flag', key: 'crowe_avisado', value: true }, { op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
            },
          },
        },
        {
          id: 'tapia',
          label: 'Saltar la tapia del jardín',
          keywords: ['colarse', 'trepar el muro', 'entrar por detrás', 'escalar la tapia'],
          kind: 'check',
          skills: ['atletismo', 'agilidad', 'sigilo'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Al otro lado hay tierra blanda y un anciano con tijeras de podar, que os saluda con el sombrero y no pregunta nada.',
              ops: [{ op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
            },
            fallo: {
              text: 'Los rosales están exactamente donde caéis. Un anciano con tijeras de podar os ayuda a quitaros las espinas, muy cortés.',
              ops: [{ op: 'adjust', target: '$actor', stat: 'hp', delta: -1, reason: 'Espinas' }, { op: 'set_flag', key: 'dentro_larkfield', value: true }, { op: 'goto_beat', beat: 'larkfield' }],
            },
          },
        },
      ],
    },
    {
      id: 'larkfield',
      title: 'Una casa muy limpia',
      exploration: true,
      gm: ['Samuel Oake es la clave: es uno de los tres desaparecidos de este año.', 'Hay cuatro maneras de abrir el pabellón; si no usan ninguna, lo abrirá la campana de las cinco.'],
      narration: [
        'Flores de invernadero, suelo encerado, un reloj sin agujas para que nadie se agobie. La gente habla bajo, como en casa de un enfermo.',
        'Un hombre lee el periódico al revés para hacer reír a otro. Un muchacho dibuja junto al ventanal. Al fondo de la sala hay una puerta forrada de cuero.',
      ],
    },
    {
      id: 'crowe_recibe',
      title: 'El doctor invita',
      mood: 'tension',
      gm: ['Crowe no amenaza nunca. Le interesa sinceramente lo que recuerdan.', 'La infusión es opcional. Quien la beba verá la habitación, y eso ayudará en la casa.', 'La escena termina cuando se levantan.'],
      narration: [
        '@crowe —No se marchen todavía. Aquí fuera hay corriente. —El Dr. Silas Crowe tiene voz de buena noticia y las uñas negras de nitrato—. Pasen a la consulta.',
        'Sirve él mismo la infusión, la deja delante de vosotros con una cucharilla y no insiste. Huele como la taza de Hatton Row.',
        '@crowe —Han visto una fotografía que no les gusta. Yo también. Dígame: ¿la recuerdan todos igual? Es lo único que me interesa de ustedes.',
      ],
      onEnter: [
        { op: 'set_flag', key: 'crowe_visto', value: true },
        { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_crowe' },
        { op: 'log', kind: 'evento', text: 'El Dr. Crowe os invita a su consulta.' },
      ],
      actions: [
        {
          id: 'beber',
          label: 'Beber la infusión',
          hint: 'Quien beba recordará algo. No se sabe de quién.',
          keywords: ['tomar la infusión', 'probar el té', 'aceptar la taza', 'bebérmelo'],
          kind: 'free',
          time: 10,
          result: {
            text: 'Sabe a metal y a flores. Durante un minuto largo, quien ha bebido describe en voz alta una habitación, y Crowe escribe tan deprisa como puede.',
            ops: [
              { op: 'set_flag', key: 'bebio_infusion', value: true },
              { op: 'private_message', to: '$actor', message: 'msg_infusion' },
              { op: 'discover_clue', clue: 'habitacion_dibujada' },
              { op: 'stability_check', target: '$actor', intensity: 'moderada', reason: 'Recordar una habitación en la que no has estado' },
            ],
          },
        },
        {
          id: 'rebatir',
          label: 'Discutir con él de memoria',
          keywords: ['preguntarle por su método', 'debatir con el doctor', 'preguntar por qué le interesa', 'seguirle la conversación'],
          kind: 'check',
          skills: ['psicologia', 'medicina', 'elocuencia', 'ocultismo'],
          time: 10,
          outcomes: {
            exito: {
              text: '@crowe «Con dos personas que recuerden lo mismo basta para que haya una puerta», explica, encantado de que le sigan. «Con dieciocho, no habría manera de volver a cerrarla».',
              ops: [{ op: 'discover_clue', clue: 'teoria_crowe', detail: 'detalle' }, { op: 'share_clue', clue: 'teoria_crowe' }, { op: 'set_flag', key: 'oyo_teoria', value: true }],
            },
            fallo: {
              text: '@crowe «Qué interesante que lo pregunte», dice, y lo apunta. Habla diez minutos sin contestar. Solo se le escapa una cifra, y le brillan los ojos: «Dieciocho».',
              ops: [{ op: 'advance_time', minutes: 5 }, { op: 'discover_clue', clue: 'teoria_crowe' }],
            },
          },
        },
        {
          id: 'acusar',
          label: 'Acusarle por los tres de este año',
          keywords: ['decirle que los ha secuestrado', 'enseñarle los certificados falsos', 'preguntar por Agnes y Henrietta'],
          kind: 'free',
          time: 5,
          requires: { any: [{ flag: 'falsos_vistos' }, { clue: 'pacientes_ocultos' }] },
          result: {
            text: '@crowe:frio Deja la cucharilla. «Eran tres personas a las que nadie buscaba», dice. «Yo les di un misterio. Es más de lo que les daba la policía».',
            ops: [{ op: 'set_flag', key: 'crowe_acusado', value: true }, { op: 'discover_clue', clue: 'crimen_crowe' }, { op: 'share_clue', clue: 'crimen_crowe' }],
          },
        },
        {
          id: 'levantarse',
          label: 'Dejar la taza y levantarse',
          keywords: ['irse de la consulta', 'despedirse del doctor', 'terminar la visita'],
          kind: 'free',
          time: 2,
          result: {
            text: '@crowe «Vuelvan cuando no coincidan», dice Crowe, y él mismo os sujeta la puerta. «Eso también me sirve».',
            ops: [{ op: 'goto_beat', beat: 'tras_crowe' }],
          },
        },
      ],
    },
    {
      id: 'tras_crowe',
      title: 'Pasillo blanco',
      exploration: true,
      narration: ['La casa sigue igual de limpia. Ahora cuesta más creérselo.', 'Falta poco para las cinco. Los pacientes miran la puerta de cuero, y luego miran a otro sitio.'],
    },
    {
      id: 'campana_dosis',
      title: 'Las cinco',
      mood: 'tension',
      gm: ['Hagan lo que hagan, la puerta queda abierta. La diferencia es si las tomas llegan o no.'],
      narration: [
        'Suena una campana pequeña. La enfermera Quill cruza la sala con una bandeja y dos vasitos, y se detiene ante la puerta de cuero.',
        'Lleva en la mano la única llave que no es suya. Os mira. Tarda más de lo necesario en encontrar la cerradura.',
      ],
      onEnter: [{ op: 'set_flag', key: 'pabellon_abierto', value: true }],
      actions: [
        {
          id: 'bandeja',
          label: 'Tropezar con la bandeja',
          keywords: ['tirar los vasitos', 'derramar las tomas', 'chocar con la enfermera', 'romper los vasos'],
          kind: 'check',
          skills: ['agilidad', 'disfraz', 'sigilo'],
          time: 2,
          outcomes: {
            exito: {
              text: 'Los dos vasitos se hacen añicos. «Qué torpeza», dice Quill, sin mirar a nadie en particular, y no va a buscar otros.',
              ops: [{ op: 'set_flag', key: 'dosis_evitada', value: true }, { op: 'goto_beat', beat: 'tras_campana' }],
            },
            fallo: {
              text: 'Los vasitos se salvan. Quill, con la bandeja en alto, empuja la puerta con el pie y se olvida de cerrarla.',
              ops: [{ op: 'goto_beat', beat: 'tras_campana' }],
            },
          },
        },
        {
          id: 'seguirla',
          label: 'Entrar detrás de ella',
          keywords: ['pasar con la enfermera', 'seguir a Quill', 'colarse por la puerta'],
          kind: 'free',
          time: 2,
          result: { text: '«Yo no he visto a nadie», dice Quill, y os sujeta la puerta con el hombro.', ops: [{ op: 'goto_beat', beat: 'tras_campana' }] },
        },
      ],
    },
    {
      id: 'tras_campana',
      title: 'La puerta de cuero',
      exploration: true,
      mood: 'tension',
      narration: ['La puerta ha quedado abierta un palmo. Dentro, la luz es azul y alguien canturrea para no dormirse.'],
    },
    {
      id: 'decision_larkfield',
      title: 'Tres personas descalzas',
      mood: 'tension',
      gm: ['Decisión importante: se notará en el epílogo y en el tren.', 'Las tres opciones son legítimas. Ninguna sale gratis.'],
      narration: [
        'Agnes Pell y Henrietta Vance están en el pasillo, en camisón, cada una con el abrigo de otra. Samuel Oake ha recogido sus cuadernos sin que nadie se lo pida.',
        'La verja queda a cien pasos. La consulta de Crowe, a veinte.',
        '«Esta noche volverá a hacernos beber», dice Samuel. «Y volverá a salir la puerta. Cada vez dura más».',
      ],
      actions: [
        {
          id: 'sacarlos',
          label: 'Sacarlos ahora',
          keywords: ['llevárnoslos', 'huir con ellos', 'rescatarlos', 'salir corriendo con los tres'],
          kind: 'check',
          skills: ['sigilo', 'conducir_equitacion', 'atletismo', 'persuasion'],
          time: 25,
          outcomes: {
            exito: {
              text: 'Quill presta tres capas y una mentira. El señor Fenn riega la grava, y a todo el que se asoma, hasta que el coche dobla la esquina.',
              ops: [{ op: 'set_flag', key: 'pacientes_libres', value: true }, { op: 'goto_beat', beat: 'fuera_larkfield' }],
            },
            fallo: {
              text: 'Salís, y os ven salir. Henrietta pierde un zapato y se ríe por primera vez en dos meses. Detrás, en su ventana, Crowe quema papeles.',
              ops: [{ op: 'advance_time', minutes: 20 }, { op: 'set_flag', key: 'pacientes_libres', value: true }, { op: 'set_flag', key: 'crowe_quemo_papeles', value: true }, { op: 'goto_beat', beat: 'fuera_larkfield' }],
            },
          },
        },
        {
          id: 'telegrama',
          label: 'Mandar un telegrama a Hargreaves',
          keywords: ['llamar a la policía', 'avisar al inspector', 'pedir ayuda a Hargreaves'],
          kind: 'free',
          time: 45,
          requires: { flag: 'hargreaves_aliado' },
          result: {
            text: 'Hargreaves llega en cuarenta minutos, con tres agentes y una orden firmada por él mismo. A Crowe no lo encuentran. Su abrigo, sí: sigue en la percha.',
            ops: [{ op: 'set_flag', key: 'pacientes_libres', value: true }, { op: 'set_flag', key: 'hargreaves_actua', value: true }, { op: 'goto_beat', beat: 'fuera_larkfield' }],
          },
        },
        {
          id: 'volver',
          label: 'Prometer que volveréis',
          hint: 'Quill puede cambiar las tomas por agua con azúcar.',
          keywords: ['dejarlos aquí por ahora', 'volver otro día', 'confiar en Quill'],
          kind: 'free',
          time: 5,
          result: {
            text: 'Quill jura que esta noche beberán agua con azúcar. Agnes os escribe su nombre en la palma de la mano, para que no se os olvide.',
            ops: [{ op: 'set_flag', key: 'pacientes_prometidos', value: true }, { op: 'goto_beat', beat: 'fuera_larkfield' }],
          },
        },
      ],
    },
    {
      id: 'fuera_larkfield',
      title: 'El páramo',
      mood: 'calma',
      ending: true,
      gm: ['Subraya la diferencia: esto era un crimen, no un misterio. Lo otro sigue siendo un misterio.'],
      narration: [
        'Desde el páramo se ve Londres, o lo que la niebla deja. Una cosa está clara: tres de los siete desaparecidos nunca desaparecieron.',
        'Crowe no inventó la habitación. Aprendió a imitar lo que ella hace, y la usó de tapadera. Los otros cuatro siguen sin explicación.',
      ],
    },
  ],

  elements: [
    {
      id: 'enfermera_quill',
      zone: 'recepcion',
      pin: { x: 42, y: 76 },
      map: { x: 42, y: 76 },
      icon: '☺',
      label: 'La enfermera Quill',
      keywords: ['Quill', 'la enfermera', 'Winifred', 'la mujer de las llaves'],
      description: 'Winifred Quill lleva veinte años aquí y tiene las llaves de todo. De todo menos de una puerta.',
      actions: [
        {
          id: 'hablar',
          label: 'Hablar con ella a solas',
          keywords: ['preguntar a la enfermera', 'ganarse a Quill', 'preguntar por el pabellón', 'qué pasa aquí'],
          kind: 'check',
          skills: ['empatia', 'trato_social', 'psicologia'],
          time: 10,
          outcomes: {
            exito: {
              text: '«Yo entré a cuidar gente, no a contar gotas», dice Quill en voz baja. «Hay tres que no figuran en mi libro. A las cinco se abre esa puerta. No digo más».',
              ops: [{ op: 'set_flag', key: 'quill_aliada', value: true }],
            },
            fallo: {
              text: '«Aquí todo está en orden», recita Quill. Pero mira dos veces hacia la puerta de cuero, y la segunda espera a que sigáis su mirada.',
              ops: [{ op: 'advance_time', minutes: 5 }],
            },
          },
        },
        {
          id: 'catherine',
          label: 'Preguntar por Catherine Ashcombe',
          keywords: ['la esposa de Lord Ashcombe', 'preguntar por Catherine', 'las cartas de Catherine'],
          kind: 'free',
          time: 10,
          requires: { any: [{ present: 'ashcombe' }, { clue: 'libro_cuentas' }] },
          result: {
            text: 'Quill se sienta. «Murió aquí, meses después de su propio funeral, de unas fiebres. Quiso la ventana abierta. Las cartas me las dictaba a mí, y yo las echaba al correo».',
            ops: [{ op: 'discover_clue', clue: 'muerte_catherine' }, { op: 'set_flag', key: 'quill_aliada', value: true }, { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_cartas' }],
          },
        },
      ],
    },
    {
      id: 'libro_ingresos',
      zone: 'recepcion',
      pin: { x: 48, y: 85 },
      map: { x: 48, y: 85 },
      icon: '✎',
      label: 'El libro de ingresos',
      keywords: ['el registro de pacientes', 'el libro de la recepción', 'la lista de enfermos'],
      description: 'Nombres, fechas de entrada, fechas de alta. La columna de altas tiene muy poca tinta.',
      actions: [
        {
          id: 'leer',
          label: 'Revisar los ingresos de este año',
          keywords: ['leer el libro', 'buscar a los desaparecidos', 'mirar las fechas de ingreso'],
          kind: 'check',
          skills: ['investigacion_documental', 'contabilidad', 'medicina'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Junio, septiembre, octubre: tres ingresos con apellidos de árbol, Ash, Elm y Birch. Sin familia, sin diagnóstico y pagados por adelantado.',
              ops: [{ op: 'discover_clue', clue: 'ingresos_falsos', detail: 'detalle' }],
            },
            fallo: {
              text: 'Hacen falta tres repasos, con Quill tosiendo cada vez que alguien pasa. Hay tres ingresos de este año sin familia y sin diagnóstico.',
              ops: [{ op: 'advance_time', minutes: 10 }, { op: 'discover_clue', clue: 'ingresos_falsos' }],
            },
          },
        },
      ],
    },
    {
      id: 'senor_fenn',
      zone: 'jardin_larkfield',
      pin: { x: 13, y: 50 },
      map: { x: 13, y: 50 },
      icon: '✿',
      label: 'El señor de los rosales',
      keywords: ['el señor Fenn', 'el jardinero', 'el anciano', 'el hombre de las tijeras'],
      description: 'Un anciano de abrigo impecable poda unos rosales que ya están podados.',
      actions: [
        {
          id: 'conversar',
          label: 'Conversar con él',
          keywords: ['hablar con el señor Fenn', 'preguntarle qué ha visto', 'preguntar por la ventana'],
          kind: 'free',
          time: 10,
          result: {
            text: '«Estoy aquí por tristeza, que no es ninguna tontería», explica el señor Fenn. «Pero la chica de la ventana de arriba no está triste. Está encerrada. Me hace señas con un espejo».',
            ops: [{ op: 'discover_clue', clue: 'ventana_fenn' }],
          },
        },
        {
          id: 'podar',
          label: 'Podar un rato con él',
          keywords: ['ayudarle con las rosas', 'quedarse en el jardín', 'descansar un momento'],
          kind: 'free',
          time: 20,
          result: {
            text: 'Os enseña a cortar en bisel, justo encima de la yema. Durante un rato nadie pregunta nada. Se respira mejor que en ningún sitio desde Hatton Row.',
            ops: [{ op: 'adjust', target: '$actor', stat: 'stability', delta: 2, reason: 'Un rato entre rosales' }],
          },
        },
      ],
    },
    {
      id: 'samuel_oake',
      zone: 'sala_dia',
      pin: { x: 36, y: 34 },
      map: { x: 36, y: 34 },
      icon: '✐',
      label: 'El muchacho que dibuja',
      keywords: ['Samuel Oake', 'el dibujante', 'el chico del ventanal', 'el paciente que dibuja'],
      description: 'Muy delgado, los dedos negros de carboncillo. Dibuja sin mirar el papel. En la manga lleva bordado «Birch».',
      actions: [
        {
          id: 'hablar',
          label: 'Hablar con él',
          keywords: ['preguntarle qué dibuja', 'sentarse con el muchacho', 'preguntarle su nombre'],
          kind: 'check',
          skills: ['empatia', 'psicologia', 'arte_falsificacion'],
          time: 10,
          outcomes: {
            exito: {
              text: '«Nunca he estado en esa habitación», dice. «Me la dan en un vasito, y a otra le dan la misma. Luego el doctor pregunta. Si coincidimos, se pone contento».',
              ops: [{ op: 'discover_clue', clue: 'habitacion_dibujada', detail: 'detalle' }, { op: 'set_flag', key: 'hablo_oake', value: true }],
            },
            fallo: {
              text: 'No levanta la vista. Una cama, un lavabo, una ventana, una cámara sin paño. En la esquina, diminutas, dos iniciales que no son las de su manga: S. O.',
              ops: [{ op: 'discover_clue', clue: 'habitacion_dibujada' }, { op: 'set_flag', key: 'hablo_oake', value: true }],
            },
          },
        },
        {
          id: 'foto',
          label: 'Enseñarle la fotografía',
          keywords: ['que mire la foto de los diecisiete', 'preguntarle si se reconoce', 'mostrarle el reverso'],
          kind: 'free',
          time: 5,
          requires: { flag: 'hablo_oake' },
          lockedHint: 'Todavía no se fía de vosotros.',
          result: {
            text: 'Encuentra su nombre en el reverso: Samuel Oake. Luego busca su cara. «Este no soy yo», dice. «Es un muchacho con botas de cuadra. Me han puesto en el sitio de otro».',
            ops: [{ op: 'discover_clue', clue: 'nombres_cambiados' }, { op: 'share_clue', clue: 'nombres_cambiados' }],
          },
        },
      ],
    },
    {
      id: 'dibujos_pared',
      zone: 'sala_dia',
      pin: { x: 45, y: 44 },
      map: { x: 45, y: 44 },
      icon: '▦',
      label: 'Los dibujos de la pared',
      keywords: ['los dibujos', 'la pared de los dibujos', 'las láminas'],
      description: 'Veinte dibujos de la misma habitación, clavados en fila. No los ha hecho una sola mano.',
      actions: [
        {
          id: 'comparar',
          label: 'Compararlos',
          keywords: ['buscar diferencias', 'examinar los dibujos', 'mirar los dibujos de cerca'],
          kind: 'check',
          skills: ['arte_falsificacion', 'buscar_examinar', 'fotografia'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Dos manos, la misma grieta en el techo. Solo una pareja discrepa: en uno la puerta es verde, en el otro burdeos. Debajo, Crowe escribió: «No aparece».',
              ops: [{ op: 'discover_clue', clue: 'dibujos_discrepan' }, { op: 'private_message', to: 'holloway', message: 'msg_holloway_dibujo' }],
            },
            fallo: {
              text: 'Al vigésimo dibujo ya sabéis dónde está la cama sin mirar. Os orientáis en un sitio en el que no habéis estado. No es agradable.',
              ops: [{ op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Orientarse en una habitación ajena' }, { op: 'discover_clue', clue: 'habitacion_dibujada' }, { op: 'private_message', to: 'holloway', message: 'msg_holloway_dibujo' }],
            },
          },
        },
      ],
    },
    {
      id: 'puerta_pabellon',
      zone: 'sala_dia',
      pin: { x: 50, y: 26 },
      map: { x: 50, y: 26 },
      icon: '⌂',
      label: 'La puerta de cuero',
      keywords: ['la puerta forrada', 'la mirilla', 'la puerta del pabellón', 'la puerta sin picaporte'],
      description: 'Cuero claveteado, una mirilla y ningún picaporte por este lado.',
      actions: [
        {
          id: 'mirar',
          label: 'Mirar por la mirilla',
          keywords: ['asomarse a la mirilla', 'ver qué hay dentro', 'espiar el pabellón'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Una cama de hierro, una luz azul y una mano que se levanta al notar vuestra sombra. No pide socorro. Saluda.',
            ops: [{ op: 'discover_clue', clue: 'ventana_fenn' }],
          },
        },
        {
          id: 'llave_quill',
          label: 'Pedirle a Quill que la abra',
          keywords: ['pedir la llave', 'que abra la enfermera', 'usar la llave de Quill'],
          kind: 'free',
          time: 3,
          requires: { all: [{ flag: 'quill_aliada' }, { notFlag: 'pabellon_abierto' }] },
          result: {
            text: 'Quill saca del zapato una copia de la llave que no tiene. «Llevo dos meses atreviéndome», dice.',
            ops: [{ op: 'set_flag', key: 'pabellon_abierto', value: true }],
          },
        },
        {
          id: 'forzar',
          label: 'Forzar la cerradura',
          keywords: ['abrir la puerta de cuero', 'usar una ganzúa', 'quitar las bisagras'],
          kind: 'check',
          skills: ['cerrajeria', 'agilidad', 'fisico'],
          time: 10,
          requires: { notFlag: 'pabellon_abierto' },
          outcomes: {
            exito: { text: 'La cerradura es buena. Las bisagras, no. La puerta se abre sin que nadie levante la cabeza.', ops: [{ op: 'set_flag', key: 'pabellon_abierto', value: true }] },
            fallo: {
              text: 'Cede al cabo de un cuarto de hora, con un quejido de cuero. En la consulta, una pluma deja de escribir.',
              ops: [{ op: 'advance_time', minutes: 10 }, { op: 'set_flag', key: 'pabellon_abierto', value: true }, { op: 'set_flag', key: 'crowe_avisado', value: true }],
            },
          },
        },
      ],
    },
    {
      id: 'gabinete_crowe',
      zone: 'consulta_crowe',
      pin: { x: 67, y: 42 },
      map: { x: 67, y: 42 },
      icon: '⚗',
      label: 'El gabinete de los frascos',
      keywords: ['los frascos', 'la vitrina de Crowe', 'el laboratorio', 'el cuaderno de ensayos'],
      description: 'Frascos ámbar, una balanza de precisión, placas de cristal secándose y un cuaderno abierto. No está cerrado con llave.',
      actions: [
        {
          id: 'cuaderno',
          label: 'Leer el cuaderno de ensayos',
          keywords: ['leer las notas de Crowe', 'mirar el cuaderno', 'leer los experimentos'],
          kind: 'free',
          time: 10,
          result: {
            text: 'Dos columnas, «Ash» y «Elm», y la misma pregunta repetida: qué había en la habitación. La última línea es de ayer: «Coinciden. La puerta duró once segundos».',
            ops: [{ op: 'discover_clue', clue: 'notas_crowe' }, { op: 'share_clue', clue: 'notas_crowe' }],
          },
        },
        {
          id: 'analizar',
          label: 'Analizar los frascos',
          keywords: ['oler los frascos', 'comparar con la taza de Wren', 'averiguar qué les da'],
          kind: 'check',
          skills: ['quimica', 'medicina', 'fotografia', 'ciencias_naturales'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Adormidera y nitrato de plata, como en la taza de Wren, y una sal más: fijador fotográfico. No quiere que recuerden. Quiere que el recuerdo no se mueva.',
              ops: [{ op: 'discover_clue', clue: 'mezcla_fijadora', detail: 'detalle' }],
            },
            fallo: {
              text: 'Frascos sin rótulo y dos vasitos iguales, preparados para las cinco. Huelen a la taza de Hatton Row.',
              ops: [{ op: 'discover_clue', clue: 'mezcla_fijadora' }],
            },
          },
        },
      ],
    },
    {
      id: 'archivador_crowe',
      zone: 'consulta_crowe',
      pin: { x: 75, y: 51 },
      map: { x: 75, y: 51 },
      icon: '▤',
      label: 'El archivador',
      keywords: ['los impresos', 'los certificados en blanco', 'los cajones de Crowe'],
      description: 'Impresos en blanco, tres sellos de caucho y una resma de papel bueno, recién empezada.',
      actions: [
        {
          id: 'registrar',
          label: 'Registrar los impresos',
          keywords: ['buscar certificados', 'mirar los cajones', 'registrar el archivador'],
          kind: 'check',
          skills: ['investigacion_documental', 'arte_falsificacion', 'buscar_examinar'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Certificados con las casillas ya rellenas: «17 de noviembre», «3:17», la firma. Solo falta el nombre. Ha fabricado tres misterios con una resma de Hollis & Sons.',
              ops: [
                { op: 'discover_clue', clue: 'certificados', detail: 'detalle' },
                { op: 'discover_clue', clue: 'crimen_crowe' },
                { op: 'set_flag', key: 'falsos_vistos', value: true },
              ],
            },
            fallo: {
              text: 'Un cajón se sale de la guía con un estrépito de sellos. Entre los impresos hay uno a medias: fecha, hora y firma puestas; el nombre, en blanco.',
              ops: [
                { op: 'discover_clue', clue: 'certificados' },
                { op: 'discover_clue', clue: 'crimen_crowe' },
                { op: 'set_flag', key: 'falsos_vistos', value: true },
                { op: 'set_flag', key: 'crowe_avisado', value: true },
              ],
            },
          },
        },
      ],
    },
    {
      id: 'cesto_ropa',
      zone: 'lavanderia',
      pin: { x: 72, y: 80 },
      map: { x: 72, y: 80 },
      icon: '▧',
      label: 'El cesto de la ropa',
      keywords: ['la ropa sucia', 'los camisones', 'las etiquetas', 'las sábanas'],
      description: 'Camisones con el apellido cosido en el cuello. Algunas etiquetas están puestas encima de otras.',
      actions: [
        {
          id: 'etiquetas',
          label: 'Descoser las etiquetas',
          keywords: ['mirar debajo de las etiquetas', 'examinar la ropa', 'buscar los nombres verdaderos'],
          kind: 'check',
          skills: ['buscar_examinar', 'investigacion_policial', 'agilidad'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Bajo «Ash» y «Elm» quedan dos nombres bordados en casa, con hilo azul: A. Pell y H. Vance. La policía las da por esfumadas.',
              ops: [{ op: 'discover_clue', clue: 'ingresos_falsos', detail: 'detalle' }, { op: 'set_flag', key: 'falsos_vistos', value: true }],
            },
            fallo: {
              text: 'Os pincháis dos veces. Bajo «Ash» solo queda una letra, una P azul bordada con mucho cariño.',
              ops: [{ op: 'discover_clue', clue: 'ingresos_falsos' }],
            },
          },
        },
      ],
    },
    {
      id: 'montaplatos',
      zone: 'lavanderia',
      pin: { x: 84, y: 85 },
      map: { x: 84, y: 85 },
      icon: '⇧',
      label: 'El montaplatos',
      keywords: ['el hueco de la pared', 'la cuerda', 'el ascensor de la comida'],
      description: 'Un hueco con una cuerda, para subir bandejas. Por el ruido, da al piso del pabellón.',
      visibleIf: { notFlag: 'pabellon_abierto' },
      actions: [
        {
          id: 'subir',
          label: 'Subir por el hueco',
          keywords: ['trepar por el montaplatos', 'meterse en el hueco', 'subir por la cuerda'],
          kind: 'check',
          skills: ['agilidad', 'atletismo', 'sigilo'],
          time: 10,
          outcomes: {
            exito: { text: 'Cabe una persona decidida. Arriba hay luz azul, dos camas ocupadas y una puerta que por dentro sí tiene picaporte.', ops: [{ op: 'set_flag', key: 'pabellon_abierto', value: true }] },
            fallo: {
              text: 'La cuerda quema las manos y el cajón golpea en cada piso. Arriba, dos mujeres despiertas os ayudan a salir y abren la puerta por dentro.',
              ops: [{ op: 'adjust', target: '$actor', stat: 'hp', delta: -1, reason: 'Quemadura de cuerda' }, { op: 'set_flag', key: 'pabellon_abierto', value: true }],
            },
          },
        },
      ],
    },
    {
      id: 'camas_pabellon',
      zone: 'pabellon',
      pin: { x: 78, y: 14 },
      map: { x: 78, y: 14 },
      icon: '▭',
      label: 'Las camas del pabellón',
      keywords: ['las dos mujeres', 'Agnes Pell', 'Henrietta Vance', 'las pacientes encerradas'],
      description: 'Cuatro camas de hierro. En dos hay mujeres despiertas, que os miran como a un cambio de turno.',
      actions: [
        {
          id: 'hablar',
          label: 'Hablar con ellas',
          keywords: ['preguntarles quiénes son', 'decirles que venimos a ayudar', 'preguntar cómo llegaron aquí'],
          kind: 'free',
          time: 10,
          result: {
            text: '«Agnes Pell, de Deptford. Nací en agosto», dice la primera, deprisa, como una lección que no quiere perder. No se las llevó nada a las 3:17. Se las llevó un coche, a las once.',
            ops: [{ op: 'discover_clue', clue: 'pacientes_ocultos' }, { op: 'share_clue', clue: 'pacientes_ocultos' }],
          },
        },
        {
          id: 'reconocer',
          label: 'Atenderlas',
          hint: 'Llevan meses tomando la mezcla.',
          keywords: ['examinar a las pacientes', 'ver si están heridas', 'cuidar de ellas'],
          kind: 'check',
          skills: ['primeros_auxilios', 'medicina', 'empatia'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Pulso lento, pupilas de alfiler, y las dos se acuerdan de todo. Henrietta pide un espejo, se mira y dice su nombre entero tres veces.',
              ops: [{ op: 'set_flag', key: 'dosis_evitada', value: true }, { op: 'adjust', target: '$actor', stat: 'stability', delta: 1, reason: 'Ayudar a alguien' }],
            },
            fallo: { text: 'Hacen falta descanso, comida y otro médico. Agnes os da las gracias como si fuerais vosotros quienes necesitáis ánimo.', ops: [] },
          },
        },
      ],
    },
  ],

  events: [
    { id: 'ev_crowe_recibe', trigger: { any: [{ doneCountAtLeast: 6 }, { minutesAtLeast: 70 }, { all: [{ flag: 'crowe_avisado' }, { doneCountAtLeast: 4 }] }] }, beat: 'crowe_recibe' },
    { id: 'ev_campana_dosis', trigger: { all: [{ flag: 'crowe_visto' }, { notFlag: 'pabellon_abierto' }, { any: [{ doneCountAtLeast: 9 }, { minutesAtLeast: 110 }] }] }, beat: 'campana_dosis' },
  ],

  leave: {
    label: 'Marcharse de Larkfield',
    requires: { flag: 'crowe_visto' },
    beat: 'decision_larkfield',
    essentialRecoveryText: 'Quill os corta el paso en el vestíbulo y habla por fin, muy deprisa:',
  },
  exits: [
    { id: 'larkfield_a_yard', label: 'Bajar al sótano del viejo Scotland Yard', hint: 'Los Casos Especiales, el cajón que nadie quiere abrir.', scene: 'casos_especiales', arrive: '10:00', requires: { notFlag: 'visto_casos' }, keywords: ['vamos a la policía', 'Scotland Yard', 'Casos Especiales', 'los archivos'] },
    { id: 'larkfield_a_club', label: 'Ir a la Sociedad de San Bartolomé', hint: 'St James’s. Alguien paga las facturas de Larkfield.', scene: 'san_bartolome', arrive: '17:00', requires: { notFlag: 'visto_club' }, keywords: ['vamos al club', 'ir a la Sociedad', 'San Bartolomé'] },
    { id: 'larkfield_a_bell', label: 'Buscar a Jonah Bell', hint: 'El ferroviario de la agenda. Vive junto a una vía muerta.', scene: 'caseta_bell', arrive: '20:00', requires: { all: [{ flag: 'visto_casos' }, { flag: 'visto_club' }] }, keywords: ['ir a ver a Bell', 'buscar al ferroviario', 'Bermondsey', 'la caseta'] },
  ],
};
