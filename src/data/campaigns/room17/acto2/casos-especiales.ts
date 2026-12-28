/**
 * Capítulo II — Los ausentes. Escena: el sótano del viejo Scotland Yard.
 * Certificados idénticos, y dos clases de idénticos: los antiguos y los falsos.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const CASOS_ESPECIALES: SceneDef = {
  id: 'casos_especiales',
  title: 'El sótano del Yard',
  location: 'Great Scotland Yard — sótano del edificio viejo',
  ambience: ['fuego', 'dron'],
  mood: 'investigacion',
  board: {
    art: 'tablero/casos_especiales',
    start: 'escalera_yard',
    zones: [
      { id: 'escalera_yard', label: 'La escalera', x: 12, y: 78, rx: 9, ry: 16, keywords: ['volver a la escalera', 'ir a la entrada', 'los escalones'] },
      { id: 'mostrador', label: 'El mostrador', x: 33, y: 66, rx: 11, ry: 15, requires: { flag: 'dentro_yard' }, lockedHint: 'Primero hay que bajar.', keywords: ['ir al mostrador', 'acercarme al sargento', 'donde está Tibbs'] },
      { id: 'estanterias', label: 'Las estanterías', x: 38, y: 24, rx: 26, ry: 18, requires: { flag: 'dentro_yard' }, lockedHint: 'Primero hay que bajar.', keywords: ['ir a las estanterías', 'los estantes', 'donde están los expedientes'] },
      { id: 'jaula', label: 'La jaula de pruebas', x: 82, y: 26, rx: 13, ry: 20, requires: { flag: 'dentro_yard' }, lockedHint: 'Primero hay que bajar.', keywords: ['entrar en la jaula', 'ir a las pruebas', 'el depósito de pruebas', 'la rejilla'] },
      { id: 'mesa_lectura', label: 'La mesa de lectura', x: 58, y: 74, rx: 13, ry: 15, requires: { flag: 'dentro_yard' }, lockedHint: 'Primero hay que bajar.', keywords: ['sentarme a la mesa', 'ir a la mesa', 'la lámpara verde'] },
      { id: 'caldera', label: 'La caldera', x: 86, y: 76, rx: 10, ry: 17, requires: { flag: 'dentro_yard' }, lockedHint: 'Primero hay que bajar.', keywords: ['ir a la caldera', 'acercarme al fuego', 'el horno'] },
    ],
  },
  startBeat: 'puerta_yard',
  beats: [
    {
      id: 'puerta_yard',
      title: 'El farol azul',
      mood: 'calma',
      gm: ['Tibbs es cómico y buena persona. Dale voz de abuelo con catarro.', 'Todas las formas de entrar funcionan; solo cambia cómo os reciben.'],
      narration: [
        'Scotland Yard se mudó el año pasado a un edificio nuevo junto al río. El viejo sigue aquí, con las ventanas ciegas y un farol azul que nadie se ha acordado de apagar.',
        'Un portillo trasero da a una escalera que baja. Del sótano sube olor a carbón, a papel húmedo y, contra todo pronóstico, a galletas de jengibre.',
        'Abajo, una voz pregunta quién va y advierte de que no piensa levantarse.',
      ],
      onEnter: [{ op: 'set_flag', key: 'visto_casos', value: true }],
      actions: [
        {
          id: 'dar_nombre',
          label: 'Dar el nombre de Hargreaves',
          hint: 'El inspector os habló de este cajón.',
          keywords: ['decir que venimos de parte de Hargreaves', 'enseñar la tarjeta del inspector', 'nos manda el inspector'],
          kind: 'free',
          time: 2,
          requires: { clue: 'declaracion_hargreaves' },
          result: {
            text: 'Al oír ese nombre, el sargento suspira. «Hargreaves me debe seis chelines y una explicación. Bajen, que se escapa el calor».',
            ops: [{ op: 'set_flag', key: 'tibbs_amigo', value: true }, { op: 'set_flag', key: 'dentro_yard', value: true }, { op: 'goto_beat', beat: 'archivo_yard' }],
          },
        },
        {
          id: 'simpatia',
          label: 'Ganarse al sargento',
          keywords: ['hablar con el sargento', 'ser amables', 'pedirle permiso para bajar', 'preguntar por las galletas'],
          kind: 'check',
          skills: ['trato_social', 'persuasion', 'elocuencia', 'empatia'],
          time: 5,
          outcomes: {
            exito: {
              text: '«Tibbs, Enoch. Me jubilo el viernes», dice el sargento, y os acerca la lata de galletas. «Pregunten lo que quieran. ¿Qué me van a hacer?».',
              ops: [{ op: 'set_flag', key: 'tibbs_amigo', value: true }, { op: 'set_flag', key: 'dentro_yard', value: true }, { op: 'goto_beat', beat: 'archivo_yard' }],
            },
            fallo: {
              text: '«Hay un impreso para eso», dice el sargento. Hay, en realidad, cuatro. Media hora después firma el último sin leerlo y os deja pasar.',
              ops: [{ op: 'advance_time', minutes: 25 }, { op: 'set_flag', key: 'dentro_yard', value: true }, { op: 'goto_beat', beat: 'archivo_yard' }],
            },
          },
        },
        {
          id: 'inspeccion',
          label: 'Fingir una inspección',
          hint: 'Una placa antigua, una voz firme y mucha prisa.',
          keywords: ['hacerse pasar por policías', 'enseñar la placa', 'decir que es una inspección', 'mentirle al sargento'],
          kind: 'check',
          skills: ['investigacion_policial', 'disfraz', 'presencia'],
          time: 3,
          outcomes: {
            exito: {
              text: 'El sargento se cuadra a medias, con la galleta en la mano. «Ya era hora de que mandaran a alguien», dice. No pregunta de dónde.',
              ops: [{ op: 'set_flag', key: 'dentro_yard', value: true }, { op: 'goto_beat', beat: 'archivo_yard' }],
            },
            fallo: {
              text: '«Claro que sí», dice el sargento, y apunta vuestras señas en una libreta. No se ha creído una palabra, pero está muy solo aquí abajo.',
              ops: [{ op: 'set_flag', key: 'nombres_apuntados', value: true }, { op: 'set_flag', key: 'dentro_yard', value: true }, { op: 'goto_beat', beat: 'archivo_yard' }],
            },
          },
        },
      ],
    },
    {
      id: 'archivo_yard',
      title: 'Casos Especiales',
      exploration: true,
      gm: ['El corazón de la escena son las siete carpetas. Lo que cambia el caso es ver que tres son falsas.', 'La taza está aquí. Sigue caliente. No lo expliques nunca.'],
      narration: [
        'El sótano es más largo que el edificio de arriba. Tres filas de estanterías se alejan de la luz, y en cada balda hay carpetas atadas con cordel, sin orden aparente.',
        '«Casos Especiales», presenta el sargento Tibbs. «Oficialmente es el cuarto de las escobas».',
        'Una jaula de rejilla guarda las pruebas. Al fondo ronronea la caldera.',
      ],
    },
    {
      id: 'orden_superior',
      title: 'Una orden de arriba',
      mood: 'tension',
      gm: ['La orden viene de Lady Margaret, por medio de un comisionado difunto. Quien la examine lo verá.', 'Pase lo que pase, Tibbs ha apartado las carpetas de la lista: nada esencial se pierde.'],
      narration: [
        'Dos agentes muy jóvenes bajan con una carretilla y un papel sellado. Hay que quemar los Casos Especiales. Hoy. Todos.',
        'Tibbs lee la orden dos veces, por si la segunda dice otra cosa.',
      ],
      onEnter: [{ op: 'set_flag', key: 'orden_vista', value: true }, { op: 'log', kind: 'evento', text: 'Llega una orden para quemar los Casos Especiales.' }],
      actions: [
        {
          id: 'esconder',
          label: 'Esconder las cajas',
          keywords: ['salvar los expedientes', 'ocultar las carpetas', 'cambiar las cajas de sitio', 'distraer a los agentes'],
          kind: 'check',
          skills: ['sigilo', 'agilidad', 'atletismo'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Tres cajas cambian de balda mientras Tibbs ofrece galletas a los agentes con una hospitalidad feroz. La carretilla sube medio vacía.',
              ops: [{ op: 'set_flag', key: 'cajas_salvadas', value: true }, { op: 'goto_beat', beat: 'tras_orden' }],
            },
            fallo: {
              text: 'Salváis lo que cabe bajo un abrigo. El resto sube en la carretilla, y el agente más joven se ha quedado con vuestra cara.',
              ops: [{ op: 'set_flag', key: 'nombres_apuntados', value: true }, { op: 'goto_beat', beat: 'tras_orden' }],
            },
          },
        },
        {
          id: 'discutir',
          label: 'Examinar la orden',
          keywords: ['leer la orden', 'discutir la orden', 'mirar la firma', 'preguntar quién lo manda'],
          kind: 'check',
          skills: ['investigacion_policial', 'investigacion_documental', 'elocuencia'],
          time: 5,
          outcomes: {
            exito: {
              text: 'La firma un comisionado que murió en agosto. Se lo hacéis notar a los agentes. Se miran, dejan la carretilla donde está y suben a preguntar.',
              ops: [{ op: 'set_flag', key: 'cajas_salvadas', value: true }, { op: 'discover_clue', clue: 'carta_quemada' }, { op: 'goto_beat', beat: 'tras_orden' }],
            },
            fallo: {
              text: 'El sello es bueno y los agentes tienen prisa. Treinta y siete años de papeles suben la escalera dando tumbos.',
              ops: [{ op: 'goto_beat', beat: 'tras_orden' }],
            },
          },
        },
        {
          id: 'consentir',
          label: 'Dejar que se las lleven',
          keywords: ['no hacer nada', 'dejarles hacer su trabajo', 'apartarnos'],
          kind: 'free',
          time: 10,
          result: {
            text: 'Os apartáis. Tibbs ayuda a cargar, porque los muchachos lo hacen mal. «Al menos ustedes las han leído», dice.',
            ops: [{ op: 'goto_beat', beat: 'tras_orden' }],
          },
        },
      ],
    },
    {
      id: 'tras_orden',
      title: 'Lo que ha apartado Tibbs',
      exploration: true,
      narration: [
        'Cuando la carretilla se aleja, Tibbs saca de debajo del mostrador un montón de carpetas. «Estas me las había apartado para leer», dice, muy digno.',
        'Son las de vuestra lista. Queda un rato antes de que alguien vuelva a contarlas.',
      ],
    },
    {
      id: 'hargreaves_espera',
      title: 'Un hombre a oscuras',
      mood: 'tension',
      gm: ['Hargreaves no pide perdón: informa. Deja silencios largos.', 'Si en el Acto I vieron su cara en la fotografía, o él la vio, ahora se atreve a mirarla sin tirada.', 'Se pueden hacer varias preguntas antes de dejarle marchar.'],
      narration: [
        'La lámpara verde de la mesa está apagada, y hay alguien sentado detrás. No ha hecho ruido. Quizá lleva ahí desde el principio.',
        '@hargreaves:cansado —No enciendan. Hablo mejor a oscuras. —El inspector Hargreaves tiene el sombrero en las rodillas—. Tengo cincuenta años, señores. Los tengo desde hace once.',
        '@hargreaves:cansado —Mi primer recuerdo es un andén, en noviembre de 1880. Había hierba a los dos lados. Un hombre me dio un abrigo, un apellido y un puesto en el Yard. No pregunté.',
      ],
      onEnter: [
        { op: 'discover_clue', clue: 'confesion_hargreaves' },
        { op: 'share_clue', clue: 'confesion_hargreaves' },
        { op: 'private_message', to: 'shaw', message: 'msg_shaw_hargreaves' },
      ],
      actions: [
        {
          id: 'quien',
          label: 'Preguntar quién le dio el puesto',
          keywords: ['quién era ese hombre', 'quién le dio el abrigo', 'para quién trabaja', 'preguntarle por Crowe'],
          kind: 'free',
          time: 5,
          result: {
            text: '@hargreaves:triste «Un médico. Crowe. Certificó que yo era yo, y desde entonces firmo lo que me pone delante». Se levanta despacio. «Esta semana he dejado de firmar».',
            ops: [{ op: 'discover_clue', clue: 'confesion_hargreaves', detail: 'detalle' }, { op: 'set_flag', key: 'hargreaves_aliado', value: true }],
          },
        },
        {
          id: 'mirarse',
          label: 'Enseñarle la fotografía',
          hint: 'Esta vez no podrá apartar la mirada.',
          keywords: ['que mire la fotografía', 'enseñarle su cara', 'el hombre del bigote es usted'],
          kind: 'free',
          time: 5,
          requires: { any: [{ clue: 'rostro_inspector' }, { flag: 'hargreaves_vio_foto' }] },
          result: {
            text: '@hargreaves:triste Se busca en la última fila. «Miraba el tren», dice al fin. «Quería cogerlo. Tenía un perro que se llamaba Sultán, y nací en marzo. Lo demás es de otro».',
            ops: [{ op: 'discover_clue', clue: 'verdad_hargreaves' }, { op: 'share_clue', clue: 'verdad_hargreaves' }, { op: 'set_flag', key: 'hargreaves_se_vio', value: true }, { op: 'set_flag', key: 'hargreaves_aliado', value: true }],
          },
        },
        {
          id: 'convencer_mirar',
          label: 'Convencerle de que mire la fotografía',
          keywords: ['que mire la fotografía', 'enseñarle la foto', 'preguntarle qué recuerda de antes'],
          kind: 'check',
          skills: ['empatia', 'psicologia', 'persuasion'],
          time: 10,
          requires: { all: [{ notFlag: 'hargreaves_vio_foto' }, { notFlag: 'hargreaves_se_vio' }] },
          outcomes: {
            exito: {
              text: '@hargreaves:triste La sostiene lejos, como si fuera a morderle. «Tenía un perro», dice de pronto. «Sultán. Y nací en marzo, no en noviembre. ¿Cómo puedo saber eso?».',
              ops: [{ op: 'discover_clue', clue: 'verdad_hargreaves' }, { op: 'share_clue', clue: 'verdad_hargreaves' }, { op: 'set_flag', key: 'hargreaves_se_vio', value: true }, { op: 'set_flag', key: 'hargreaves_aliado', value: true }],
            },
            fallo: {
              text: '@hargreaves:frio «Guárdenla», dice. No es una orden. Le tiemblan las manos y las esconde en el sombrero.',
              ops: [{ op: 'advance_time', minutes: 5 }],
            },
          },
        },
        {
          id: 'dejarle',
          label: 'Dejarle marchar',
          keywords: ['despedirse del inspector', 'salir a la calle', 'irnos ya'],
          kind: 'free',
          time: 2,
          result: {
            text: '@hargreaves «Si me necesitan, manden un telegrama. Si no me reconozco en él, insistan», dice Hargreaves, y sale por donde no hay puerta que recordéis.',
            ops: [{ op: 'discover_clue', clue: 'confesion_hargreaves' }, { op: 'goto_beat', beat: 'fuera_yard' }],
          },
        },
      ],
    },
    {
      id: 'fuera_yard',
      title: 'Lluvia fina',
      mood: 'calma',
      ending: true,
      gm: ['Pregunta a la mesa: ¿adónde vamos ahora, y por qué? Que discutan el orden.'],
      narration: [
        'Fuera llovizna. Tibbs os despide desde la escalera con la lata de galletas bajo el brazo y os pide que, si averiguan algo, se lo cuenten antes del viernes.',
        'Los desaparecidos ya son algo más que un número de expediente. Alguien, en algún despacho, preferiría que no lo fueran.',
      ],
    },
  ],

  elements: [
    {
      id: 'sargento_tibbs',
      zone: 'mostrador',
      pin: { x: 33, y: 62 },
      map: { x: 33, y: 62 },
      icon: '☺',
      label: 'El sargento Tibbs',
      keywords: ['Tibbs', 'el sargento', 'el archivero', 'Enoch'],
      description: 'Manguitos, patillas blancas y migas en la pechera. Lleva treinta años guardando lo que nadie quiere leer.',
      actions: [
        {
          id: 'preguntar',
          label: 'Preguntarle por los expedientes',
          keywords: ['hablar con Tibbs', 'interrogar al sargento', 'qué opina de los casos', 'preguntar por los desaparecidos'],
          kind: 'check',
          skills: ['empatia', 'trato_social', 'investigacion_policial'],
          time: 10,
          outcomes: {
            exito: {
              text: '«Los viejos me dan pena», dice Tibbs. «Los de este año me dan mala espina. Huelen a nuevo. ¿Desde cuándo una desgracia huele a imprenta?».',
              ops: [{ op: 'discover_clue', clue: 'opinion_tibbs' }],
            },
            fallo: {
              text: 'Tibbs os habla de Margate, de su jubilación y de un gato llamado Obispo. Al cabo de media hora añade: «Y los expedientes de este año huelen a nuevo».',
              ops: [{ op: 'advance_time', minutes: 20 }, { op: 'discover_clue', clue: 'opinion_tibbs' }],
            },
          },
        },
        {
          id: 'parte_hatton',
          label: 'Leer el parte de Hatton Row',
          hint: 'Aquella noche hicisteis ruido.',
          keywords: ['el parte de anoche', 'lo que dice de nosotros', 'la denuncia'],
          kind: 'free',
          time: 3,
          requires: { any: [{ flag: 'policia_avisada' }, { flag: 'ruido' }] },
          result: {
            text: '«Grupo sospechoso fuerza una puerta en Hatton Row». Tibbs moja el parte en el té, lo mira deshacerse y pregunta si alguien quiere otra galleta.',
            ops: [{ op: 'set_flag', key: 'tibbs_amigo', value: true }],
          },
        },
      ],
    },
    {
      id: 'libro_consultas',
      zone: 'mostrador',
      pin: { x: 38, y: 72 },
      map: { x: 38, y: 72 },
      icon: '✎',
      label: 'El libro de consultas',
      keywords: ['el registro de firmas', 'quién ha venido', 'el libro del mostrador'],
      description: 'Quién pidió qué, y cuándo. En treinta y siete años apenas se han llenado seis páginas.',
      actions: [
        {
          id: 'leer',
          label: 'Leer las firmas',
          keywords: ['mirar quién ha consultado', 'leer el libro', 'ver las firmas', 'repasar el registro'],
          kind: 'free',
          time: 5,
          result: {
            text: 'F. Wren baja cada 17 de noviembre desde 1855. Y en enero de este año, durante tres semanas seguidas, un Dr. S. Crowe pidió los expedientes antiguos «para copiarlos».',
            ops: [{ op: 'discover_clue', clue: 'consultas_crowe' }, { op: 'private_message', to: 'shaw', message: 'msg_shaw_consulta' }],
          },
        },
      ],
    },
    {
      id: 'expedientes_ausentes',
      zone: 'estanterias',
      pin: { x: 24, y: 20 },
      map: { x: 24, y: 20 },
      icon: '▥',
      label: 'Los siete expedientes',
      keywords: ['las carpetas grises', 'los expedientes de los desaparecidos', 'los certificados', 'las siete carpetas'],
      description: 'Siete carpetas grises atadas con el mismo cordel. Son los nombres de la agenda de Wren.',
      actions: [
        {
          id: 'leer',
          label: 'Leer los expedientes',
          keywords: ['abrir las carpetas', 'leer los certificados', 'ver qué dicen'],
          kind: 'free',
          time: 15,
          result: {
            text: 'De 1862 a octubre de este año. Todos nacidos un 17 de noviembre, todos perdidos a las 3:17, todos certificados por la misma firma. Es el mismo papel siete veces.',
            ops: [{ op: 'discover_clue', clue: 'certificados' }, { op: 'share_clue', clue: 'certificados' }],
          },
        },
        {
          id: 'comparar',
          label: 'Comparar papel y tinta',
          hint: 'Siete papeles idénticos. ¿Idénticos del todo?',
          keywords: ['buscar diferencias', 'comprobar si son falsos', 'analizar los certificados', 'olerlos'],
          kind: 'check',
          skills: ['arte_falsificacion', 'investigacion_policial', 'quimica', 'investigacion_documental'],
          time: 15,
          requires: { done: 'expedientes_ausentes/leer' },
          lockedHint: 'Primero hay que leerlos.',
          outcomes: {
            exito: {
              text: 'Cuatro son viejos de verdad. Los de Agnes Pell, Henrietta Vance y Samuel Oake están en papel de Hollis & Sons de este año. Alguien ha copiado el patrón.',
              ops: [{ op: 'discover_clue', clue: 'certificados', detail: 'detalle' }, { op: 'set_flag', key: 'falsos_vistos', value: true }],
            },
            fallo: {
              text: 'La misma firma, el mismo sello, la misma hora. Los cerráis sin nada en claro, y en los dedos os queda un olor a imprenta.',
              ops: [{ op: 'advance_time', minutes: 10 }],
            },
          },
        },
      ],
    },
    {
      id: 'expediente_thorne',
      zone: 'estanterias',
      pin: { x: 38, y: 28 },
      map: { x: 38, y: 28 },
      icon: '✋',
      label: 'La carpeta del guante',
      keywords: ['Eliza Thorne', 'el guante', 'el expediente de 1862', 'la carpeta más antigua'],
      description: 'Eliza Thorne, 1862. Alguien prendió dentro, con un alfiler, un guante gris de la mano izquierda.',
      actions: [
        {
          id: 'leer',
          label: 'Buscar algo más que el certificado',
          keywords: ['leer el expediente de Eliza', 'examinar el guante', 'mirar debajo del certificado'],
          kind: 'check',
          skills: ['investigacion_documental', 'empatia', 'buscar_examinar'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Bajo el certificado está lo que contó su hermana. Eliza nació un 3 de mayo, era zurda y silbaba al coser. Nadie lo leyó nunca.',
              ops: [{ op: 'discover_clue', clue: 'verdad_thorne' }],
            },
            fallo: {
              text: 'Hay una hoja azul pegada al certificado por la humedad. Si tiráis, se rompe. Haría falta vapor, y paciencia.',
              ops: [{ op: 'set_flag', key: 'thorne_pegada', value: true }],
            },
          },
        },
        {
          id: 'despegar',
          label: 'Despegar la hoja con vapor',
          keywords: ['usar la tetera', 'separar la hoja azul', 'pedirle la tetera a Tibbs'],
          kind: 'free',
          time: 35,
          requires: { all: [{ flag: 'thorne_pegada' }, { notFlag: 'thorne_leida' }] },
          result: {
            text: 'Tibbs presta la tetera y contiene la respiración con vosotros. La hoja cede: habla su hermana. Eliza era zurda, nació un 3 de mayo y silbaba al coser.',
            ops: [{ op: 'discover_clue', clue: 'verdad_thorne' }, { op: 'set_flag', key: 'thorne_leida', value: true }],
          },
        },
      ],
    },
    {
      id: 'certificado_marlowe',
      zone: 'estanterias',
      pin: { x: 53, y: 22 },
      map: { x: 53, y: 22 },
      icon: '⚕',
      label: 'El certificado de 1879',
      keywords: ['Marlowe', 'el certificado de defunción', 'Josiah Marlowe', 'la carpeta suelta'],
      description: 'Una carpeta fuera de sitio. Josiah Marlowe, defunción, 1879. No hay parte de entierro.',
      actions: [
        {
          id: 'examinar',
          label: 'Examinar el certificado',
          keywords: ['leer la causa de la muerte', 'mirar las fechas', 'comprobar el certificado de Marlowe'],
          kind: 'check',
          skills: ['medicina', 'investigacion_documental', 'arte_falsificacion'],
          time: 10,
          outcomes: {
            exito: {
              text: 'La causa de la muerte se redactó un día antes de la fecha del fallecimiento. Quien preparó este papel no necesitaba un cadáver: necesitaba una firma.',
              ops: [{ op: 'discover_clue', clue: 'certificado_1879', detail: 'detalle' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_certificado' }],
            },
            fallo: {
              text: 'Un certificado corriente. Solo extraña lo que falta: no hay entrada en el depósito, ni entierro, ni nadie que reclamara el cuerpo.',
              ops: [{ op: 'discover_clue', clue: 'certificado_1879' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_certificado' }],
            },
          },
        },
      ],
    },
    {
      id: 'taza_precintada',
      zone: 'jaula',
      pin: { x: 79, y: 20 },
      map: { x: 79, y: 20 },
      icon: '☕',
      label: 'La taza de Hatton Row',
      keywords: ['la taza', 'el té', 'la taza de Wren', 'la prueba precintada'],
      description: 'La taza del despacho de Wren, con lacre y número de inventario. Empaña la rejilla.',
      actions: [
        {
          id: 'tocar',
          label: 'Tocarla',
          keywords: ['ver si sigue caliente', 'tocar la taza', 'medir la temperatura'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Sigue caliente. «La mido cada hora con el termómetro de mi mujer», dice Tibbs. «Ni sube ni baja. Al principio me molestaba».',
            ops: [{ op: 'discover_clue', clue: 'taza_caliente' }],
          },
        },
        {
          id: 'vaciar',
          label: 'Vaciarla',
          keywords: ['tirar el té', 'volcar la taza', 'enfriarla'],
          kind: 'free',
          time: 3,
          requires: { done: 'taza_precintada/tocar' },
          result: {
            text: 'Vertéis el líquido en el cubo del carbón y la taza queda vacía y fría. Tibbs cierra la jaula. Al rato, la rejilla vuelve a empañarse.',
            ops: [{ op: 'set_flag', key: 'taza_vaciada', value: true }],
          },
        },
        {
          id: 'inventario_oculta',
          label: 'Leer el inventario del despacho',
          keywords: ['el inventario', 'qué se llevó la policía', 'la lista de pruebas'],
          kind: 'free',
          time: 3,
          requires: { flag: 'foto_oculta' },
          result: { text: 'En la lista figura una fotografía «no localizada». Al lado, con otra letra: «Mejor así».', ops: [{ op: 'set_flag', key: 'inventario_leido', value: true }] },
        },
        {
          id: 'inventario_vista',
          label: 'Leer el inventario del despacho',
          keywords: ['el inventario', 'qué se llevó la policía', 'la lista de pruebas'],
          kind: 'free',
          time: 3,
          requires: { flag: 'hargreaves_vio_foto' },
          result: { text: 'En la lista hay una fotografía «vista y no recogida». Firma M. Hargreaves. La pluma ha atravesado el papel.', ops: [{ op: 'set_flag', key: 'inventario_leido', value: true }] },
        },
      ],
    },
    {
      id: 'caja_meridian',
      zone: 'jaula',
      pin: { x: 86, y: 34 },
      map: { x: 86, y: 34 },
      icon: '⚿',
      label: 'La caja del Meridian',
      keywords: ['el hotel Meridian', 'los planos del hotel', 'el llavero', 'la caja de cartón'],
      description: 'Planos enrollados de un hotel Meridian y un llavero de latón al que le falta una llave.',
      actions: [
        {
          id: 'estudiar',
          label: 'Extender los planos',
          keywords: ['mirar los planos', 'comparar los planos', 'buscar la habitación 17', 'contar las llaves'],
          kind: 'check',
          skills: ['historia', 'investigacion_documental', 'buscar_examinar', 'arqueologia'],
          time: 15,
          outcomes: {
            exito: {
              text: 'Son tres hoteles, en tres calles y tres décadas. No coinciden en nada, salvo en una habitación añadida a lápiz que ningún arquitecto dibujó: la 17.',
              ops: [{ op: 'discover_clue', clue: 'planos_meridian', detail: 'detalle' }],
            },
            fallo: {
              text: 'Según el papel, el Meridian cerró, ardió o no llegó a construirse. En el llavero están todas las llaves menos la 17.',
              ops: [{ op: 'advance_time', minutes: 5 }, { op: 'discover_clue', clue: 'planos_meridian' }],
            },
          },
        },
      ],
    },
    {
      id: 'recortes_prensa',
      zone: 'mesa_lectura',
      pin: { x: 58, y: 72 },
      map: { x: 58, y: 72 },
      icon: '¶',
      label: 'El álbum de recortes',
      keywords: ['los recortes', 'los periódicos', 'las noticias', 'el álbum'],
      description: 'Pruebas de imprenta pegadas en un álbum. Varias llevan un sello rojo: «Retirado».',
      actions: [
        {
          id: 'leer',
          label: 'Leer las noticias retiradas',
          keywords: ['leer los recortes', 'ver quién las retiró', 'mirar los periódicos'],
          kind: 'free',
          time: 10,
          result: {
            text: 'Cinco crónicas sobre los desaparecidos, compuestas y nunca publicadas. Las retiró siempre la misma mano: G. Pike, editor.',
            ops: [{ op: 'discover_clue', clue: 'cronicas_retiradas' }, { op: 'private_message', to: 'reed', message: 'msg_reed_cronicas' }],
          },
        },
      ],
    },
    {
      id: 'boca_caldera',
      zone: 'caldera',
      pin: { x: 86, y: 72 },
      map: { x: 86, y: 72 },
      icon: '♨',
      label: 'La boca de la caldera',
      keywords: ['la caldera', 'las cenizas', 'el papel quemado', 'el horno'],
      description: 'Tibbs la alimenta con periódicos viejos. Entre las brasas asoma un papel bueno, con membrete.',
      actions: [
        {
          id: 'rescatar',
          label: 'Rescatar el papel',
          keywords: ['sacar el papel del fuego', 'meter la mano', 'coger la carta quemada'],
          kind: 'check',
          skills: ['agilidad', 'buscar_examinar', 'investigacion_policial'],
          time: 5,
          outcomes: {
            exito: {
              text: '«…que ardan antes del viernes. La familia sabrá agradecerlo». El membrete es un ciervo bajo un arco.',
              ops: [{ op: 'discover_clue', clue: 'carta_quemada', detail: 'detalle' }],
            },
            fallo: {
              text: 'Sale media frase y media manga chamuscada: «…la familia sabrá agradecerlo». Y un ciervo bajo un arco.',
              ops: [{ op: 'adjust', target: '$actor', stat: 'hp', delta: -1, reason: 'Quemadura' }, { op: 'discover_clue', clue: 'carta_quemada' }],
            },
          },
        },
      ],
    },
  ],

  events: [
    {
      id: 'ev_orden_superior',
      trigger: { any: [{ doneCountAtLeast: 6 }, { minutesAtLeast: 75 }, { all: [{ flag: 'nombres_apuntados' }, { doneCountAtLeast: 4 }] }] },
      beat: 'orden_superior',
    },
  ],

  leave: {
    label: 'Subir a la calle',
    requires: { flag: 'orden_vista' },
    beat: 'hargreaves_espera',
    essentialRecoveryText: 'Antes de que subáis, Tibbs os pone delante lo que habíais dejado sin leer:',
  },
  exits: [
    { id: 'yard_a_larkfield', label: 'Ir al sanatorio de Larkfield', hint: 'Hampstead. Allí firma el Dr. Crowe.', scene: 'sanatorio_larkfield', arrive: '11:00', requires: { notFlag: 'visto_sanatorio' }, keywords: ['vamos al sanatorio', 'ir a ver a Crowe', 'Hampstead', 'Larkfield'] },
    { id: 'yard_a_club', label: 'Ir a la Sociedad de San Bartolomé', hint: 'St James’s. Wren pagaba allí su cuota.', scene: 'san_bartolome', arrive: '17:00', requires: { notFlag: 'visto_club' }, keywords: ['vamos al club', 'ir a la Sociedad', 'San Bartolomé'] },
    { id: 'yard_a_bell', label: 'Buscar a Jonah Bell', hint: 'El ferroviario de la agenda. Vive junto a una vía muerta.', scene: 'caseta_bell', arrive: '20:00', requires: { all: [{ flag: 'visto_sanatorio' }, { flag: 'visto_club' }] }, keywords: ['ir a ver a Bell', 'buscar al ferroviario', 'Bermondsey', 'la caseta'] },
  ],
};
