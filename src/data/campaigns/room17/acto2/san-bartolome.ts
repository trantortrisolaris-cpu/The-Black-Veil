/**
 * Capítulo II — Los ausentes. Escena: la Sociedad de San Bartolomé, en St James's.
 * El acta de 1854, las cuentas y Lady Margaret.
 */
import type { SceneDef } from '../../../../engine/narrative/content-schema';

export const SAN_BARTOLOME: SceneDef = {
  id: 'san_bartolome',
  title: 'La Sociedad de San Bartolomé',
  location: 'St James’s — una puerta sin placa',
  ambience: ['fuego'],
  mood: 'investigacion',
  board: {
    art: 'tablero/san_bartolome',
    start: 'vestibulo_club',
    zones: [
      { id: 'vestibulo_club', label: 'El vestíbulo', x: 47, y: 82, rx: 12, ry: 13, keywords: ['la entrada', 'recibidor', 'puerta'] },
      { id: 'salon_retratos', label: 'El salón de retratos', x: 17, y: 70, rx: 14, ry: 20, requires: { flag: 'dentro_club' }, lockedHint: 'La puerta sigue cerrada.', keywords: ['retratos', 'cuadros', 'comedor'] },
      { id: 'biblioteca_club', label: 'La biblioteca', x: 18, y: 24, rx: 15, ry: 18, requires: { flag: 'dentro_club' }, lockedHint: 'La puerta sigue cerrada.', keywords: ['libros', 'fichas', 'biblioteca'] },
      { id: 'sala_actas', label: 'La sala de actas', x: 48, y: 26, rx: 12, ry: 18, requires: { flag: 'dentro_club' }, lockedHint: 'La puerta sigue cerrada.', keywords: ['actas', 'archivo del club', 'sala'] },
      { id: 'vitrinas', label: 'El gabinete de vitrinas', x: 80, y: 24, rx: 15, ry: 18, requires: { flag: 'dentro_club' }, lockedHint: 'La puerta sigue cerrada.', keywords: ['colección', 'museo del club', 'vitrinas'] },
      { id: 'salon_verde', label: 'El salón verde', x: 79, y: 72, rx: 16, ry: 20, requires: { flag: 'dentro_club' }, lockedHint: 'La puerta sigue cerrada.', keywords: ['saloncito', 'salón', 'sofá verde'] },
    ],
  },
  startBeat: 'puerta_st_james',
  beats: [
    {
      id: 'puerta_st_james',
      title: 'Una puerta sin placa',
      mood: 'calma',
      gm: ['Pym es adorable y un poco sordo. Confunde a los vivos con socios muertos.'],
      narration: [
        'La Sociedad de San Bartolomé no tiene placa. Tiene una puerta negra, una aldaba en forma de mano y la costumbre de no abrir.',
        'Al tercer golpe se descorre una mirilla, muy abajo. Alguien diminuto os observa las rodillas y luego, con esfuerzo, la cara.',
      ],
      onEnter: [{ op: 'set_flag', key: 'visto_club', value: true }],
      actions: [
        {
          id: 'recibo',
          label: 'Presentar el recibo de Wren',
          keywords: ['enseñar el recibo', 'decir que venimos de parte de Wren', 'pagar la cuota de Wren'],
          kind: 'free',
          time: 2,
          requires: { clue: 'recibo_sociedad' },
          result: {
            text: '@pym El mayordomo examina el recibo a dos dedos de las gafas. «El señor Wren está al corriente hasta 1900», informa. «Pasen. Los acompañantes no firman».',
            ops: [{ op: 'set_flag', key: 'dentro_club', value: true }, { op: 'goto_beat', beat: 'club_bartolome' }],
          },
        },
        {
          id: 'apellido',
          label: 'Dar el apellido Ashcombe',
          keywords: ['soy Lord Ashcombe', 'decir que viene Lord Ashcombe', 'presentarse como Lord Ashcombe', 'anunciar a Lord Ashcombe', 'usar el apellido'],
          kind: 'free',
          time: 2,
          requires: { present: 'ashcombe' },
          result: {
            text: '@pym La puerta se abre de par en par. «Milord. Su tía cena a las ocho», dice el mayordomo. «Y su abuelo, que en paz descanse, ya ha llegado».',
            ops: [{ op: 'set_flag', key: 'dentro_club', value: true }, { op: 'goto_beat', beat: 'club_bartolome' }],
          },
        },
        {
          id: 'socio',
          label: 'Entrar como si fuerais socios',
          keywords: ['fingir que somos del club', 'hablar con el mayordomo', 'entrar con decisión', 'convencerle'],
          kind: 'check',
          skills: ['trato_social', 'disfraz', 'elocuencia', 'persuasion'],
          time: 5,
          outcomes: {
            exito: {
              text: '@pym Le entregáis el sombrero sin mirarle, que es como lo hacen los socios. «Buenas tardes, coronel», dice el mayordomo. Ninguno de vosotros es coronel.',
              ops: [{ op: 'set_flag', key: 'dentro_club', value: true }, { op: 'goto_beat', beat: 'club_bartolome' }],
            },
            fallo: {
              text: 'Os toma por los afinadores del piano y os hace esperar media hora en la carbonera. Luego os deja pasar, porque el piano, en efecto, suena fatal.',
              ops: [{ op: 'advance_time', minutes: 30 }, { op: 'set_flag', key: 'dentro_club', value: true }, { op: 'goto_beat', beat: 'club_bartolome' }],
            },
          },
        },
        {
          id: 'servicio',
          label: 'Colarse por la puerta de servicio',
          keywords: ['entrar por detrás', 'entrar por la cocina', 'forzar la puerta de atrás'],
          kind: 'check',
          skills: ['sigilo', 'cerrajeria', 'agilidad'],
          time: 10,
          outcomes: {
            exito: { text: 'La cocina está vacía y la sopa, al fuego. Subís con una bandeja cada uno. Con una bandeja en la mano, nadie existe.', ops: [{ op: 'set_flag', key: 'dentro_club', value: true }, { op: 'goto_beat', beat: 'club_bartolome' }] },
            fallo: {
              text: 'Os sorprende la cocinera con un rodillo. Os toma por el refuerzo de esta noche y os hace fregar tres ollas antes de dejaros subir.',
              ops: [{ op: 'advance_time', minutes: 25 }, { op: 'set_flag', key: 'dentro_club', value: true }, { op: 'goto_beat', beat: 'club_bartolome' }],
            },
          },
        },
      ],
    },
    {
      id: 'club_bartolome',
      title: 'Alfombras gruesas',
      exploration: true,
      gm: ['El libro verde es la pieza clave. El libro de cuentas une a Crowe, Pike y Lady Margaret.', 'Nadie les echa: aquí se da por hecho que, si has entrado, eres alguien.'],
      narration: [
        'La alfombra se traga los pasos. Hay fuego en todas las chimeneas y nadie sentado delante.',
        'A un lado, retratos y una mesa puesta. Al otro, un salón verde. Al fondo se adivinan una biblioteca, una sala de actas y vitrinas con luz propia.',
      ],
    },
    {
      id: 'brindis_ausentes',
      title: 'Por los ausentes',
      mood: 'tension',
      gm: ['Los socios no son malvados: son viejos y tienen miedo.', 'Quien beba recibe una nota privada. Quien brinde por los nombres de pila entiende, sin saberlo, cómo se suelta a un huésped.'],
      narration: [
        'Suena un gong. Una docena de socios, ninguno menor de setenta años, entra en fila y ocupa su sitio de pie. Nadie os pregunta quiénes sois.',
        '«Por los ausentes», dice uno. «Por los ausentes», contestan los demás, y beben mirando las sillas vacías.',
        'Queda la copa dieciocho, la que estaba boca abajo. El mayordomo la llena y detiene la bandeja delante de vosotros.',
      ],
      onEnter: [{ op: 'set_flag', key: 'brindis_visto', value: true }, { op: 'log', kind: 'evento', text: 'La Sociedad brinda por los ausentes.' }],
      actions: [
        {
          id: 'beber_copa',
          label: 'Beber la copa dieciocho',
          keywords: ['aceptar la copa', 'brindar con ellos', 'beber el vino'],
          kind: 'free',
          time: 2,
          result: {
            text: 'El vino es excelente. Doce ancianos sacan doce libretas y apuntan algo, todos a la vez, como en un examen.',
            ops: [
              { op: 'set_flag', key: 'bebio_copa', value: true },
              { op: 'private_message', to: '$actor', message: 'msg_brindis' },
              { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Beber de la copa del dieciocho' },
              { op: 'goto_beat', beat: 'tras_brindis' },
            ],
          },
        },
        {
          id: 'otro_brindis',
          label: 'Brindar por sus nombres de pila',
          hint: 'Por Eliza. Por Rupert. Por Daniel. Por Lily.',
          keywords: ['proponer otro brindis', 'decir los nombres', 'brindar por los desaparecidos'],
          kind: 'check',
          skills: ['elocuencia', 'empatia', 'presencia'],
          time: 3,
          outcomes: {
            exito: {
              text: 'Por Eliza. Por Rupert. Por Daniel. Por Lily. Al cuarto nombre, una vela se apaga sin corriente y uno de los viejos rompe a llorar, sin saber por qué.',
              ops: [{ op: 'discover_clue', clue: 'brindis_nombres' }, { op: 'share_clue', clue: 'brindis_nombres' }, { op: 'goto_beat', beat: 'tras_brindis' }],
            },
            fallo: {
              text: 'Silencio de club, que es el peor que existe. «Aquí no usamos nombres de pila», dice alguien. «Atraen».',
              ops: [{ op: 'discover_clue', clue: 'brindis_nombres' }, { op: 'goto_beat', beat: 'tras_brindis' }],
            },
          },
        },
        {
          id: 'rehusar_copa',
          label: 'Rechazar la copa',
          keywords: ['no beber', 'dejar la copa', 'decir que no'],
          kind: 'free',
          time: 1,
          result: { text: 'El mayordomo se inclina y deja la copa en la mesa, llena. Los doce socios sueltan el aire a la vez. Parece alivio.', ops: [{ op: 'goto_beat', beat: 'tras_brindis' }] },
        },
      ],
    },
    {
      id: 'tras_brindis',
      title: 'La copa llena',
      exploration: true,
      narration: ['Los socios se retiran como han venido, en fila y sin hablar. Las velas gotean sobre un mantel puesto para nadie.', 'Un reloj da los cuartos. Todavía podéis curiosear un poco más.'],
    },
    {
      id: 'margaret_recibe',
      title: 'Lady Margaret recibe',
      mood: 'tension',
      gm: ['No contesta nunca a la pregunta que le hacen, pero contesta a la siguiente.', 'Cada prueba que traigan abre una verdad más. Pueden usar varias antes de marcharse.', 'Su consejo es sincero: que no vayan de noche, que no firmen nada, que no cenen.'],
      narration: [
        'Pym os anuncia con los nombres equivocados. En el salón verde, una anciana vestida de seda negra no se levanta. A su lado hay un velo, doblado con mucho cuidado.',
        '@lady_margaret:frio —Siéntense. Van a mentirme, y prefiero que lo hagan cómodos. —Lady Margaret Ashcombe sonríe a medias—. La casa por la que preguntan se demolió en 1860.',
        '@lady_margaret:ironia —Y si no se hubiera demolido, les daría tres consejos: que no vayan de noche, que no firmen nada y que no cenen.',
      ],
      onEnter: [{ op: 'private_message', to: 'holloway', message: 'msg_holloway_margaret' }],
      actions: [
        {
          id: 'voz_nueve',
          label: 'Preguntarle por la llamada de las nueve',
          hint: 'El portero oyó a una señora mayor, muy educada.',
          keywords: ['preguntarle por la voz que oyó Dobbs', 'preguntarle si habló con Wren', 'preguntarle si llamó por teléfono'],
          kind: 'free',
          time: 5,
          requires: { clue: 'testimonio_dobbs' },
          result: {
            text: '@lady_margaret:cansado «Le telefoneo cada 17 de noviembre, a las nueve», admite. «Para saber si sigue ahí. Ese aparato lleva años sin línea; nunca me ha parecido oportuno decírselo».',
            ops: [{ op: 'discover_clue', clue: 'margaret_confiesa', detail: 'detalle' }],
          },
        },
        {
          id: 'cuentas',
          label: 'Poner Larkfield sobre la mesa',
          keywords: ['enseñarle las cuentas', 'acusarla de pagar a Crowe', 'hablarle de los tres encerrados'],
          kind: 'free',
          time: 5,
          requires: { any: [{ clue: 'libro_cuentas' }, { clue: 'pacientes_ocultos' }, { clue: 'muerte_catherine' }] },
          result: {
            text: '@lady_margaret:frio «Pagué a un médico para que mi familia no tuviera que recordar», dice. «No pregunté de dónde sacaba a los enfermos. Me lo reprocho, sobre todo de madrugada».',
            ops: [{ op: 'set_flag', key: 'margaret_confronta', value: true }, { op: 'discover_clue', clue: 'crimen_crowe' }, { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_tia' }],
          },
        },
        {
          id: 'segundo_piso',
          label: 'Preguntarle qué vio en la casa',
          keywords: ['preguntarle qué pasó en 1854', 'preguntar por el segundo piso', 'preguntarle por la fotografía'],
          kind: 'check',
          skills: ['psicologia', 'trato_social', 'persuasion', 'empatia'],
          time: 10,
          outcomes: {
            exito: {
              text: '@lady_margaret:triste «Subí una vez al segundo piso. Para que me dejaran bajar tuve que dar algo, y di mi nombre», dice. «Desde entonces, cuando me llaman, tardo un segundo en volverme».',
              ops: [{ op: 'discover_clue', clue: 'margaret_confiesa' }, { op: 'share_clue', clue: 'margaret_confiesa' }],
            },
            fallo: {
              text: '@lady_margaret:ironia «Pregunten a Jonah Bell», dice. «Es el único de esa fotografía que no sabe mentir, y el único al que nadie ha creído».',
              ops: [{ op: 'set_flag', key: 'margaret_senala_bell', value: true }],
            },
          },
        },
        {
          id: 'despedirse_lady',
          label: 'Despedirse',
          keywords: ['irse del club', 'dar las gracias y salir', 'marcharse'],
          kind: 'free',
          time: 2,
          result: {
            text: '@lady_margaret «Pym les dará los abrigos», dice, y se vuelve hacia el fuego. «Si ven a Mrs. Finch, no le digan que sigo viva».',
            ops: [{ op: 'goto_beat', beat: 'fuera_club' }],
          },
        },
      ],
    },
    {
      id: 'fuera_club',
      title: 'La puerta negra',
      mood: 'calma',
      ending: true,
      narration: [
        'La puerta negra se cierra sin ruido. En la acera, los coches de punto esperan a socios que no van a salir.',
        'Una fotografía sin acabar, una casa que oficialmente no existe y una familia que lleva treinta y siete años pagando para que nadie sume dos y dos.',
      ],
    },
  ],

  elements: [
    {
      id: 'mr_pym',
      zone: 'vestibulo_club',
      pin: { x: 47, y: 78 },
      map: { x: 47, y: 78 },
      icon: '☺',
      label: 'Mr. Pym',
      keywords: ['mayordomo', 'Pym', 'Lionel', 'criado'],
      description: 'Lionel Pym confunde a los vivos, pero se sabe de memoria a todos los socios muertos y lo que bebían.',
      actions: [
        {
          id: 'preguntar_wren',
          label: 'Preguntarle por Wren',
          keywords: ['hablar con el mayordomo', 'cuándo vio a Wren', 'preguntar cuándo vio a Wren', 'preguntar a Pym'],
          kind: 'check',
          skills: ['trato_social', 'empatia', 'persuasion'],
          time: 10,
          outcomes: {
            exito: {
              text: '@pym «El señor Wren pide el libro verde cada 17 de noviembre», dice Pym. «Siempre con el mismo abrigo. Le aviso de que tiene gastado el codo. Se lo aviso desde que yo era botones».',
              ops: [{ op: 'discover_clue', clue: 'wren_eterno', detail: 'detalle' }],
            },
            fallo: {
              text: '@pym Pym os cuenta la vida entera de un almirante. Al final, sin venir a cuento, añade: «El señor Wren, en cambio, no se nos muere nunca. Es un alivio para el libro de cuotas».',
              ops: [{ op: 'advance_time', minutes: 15 }, { op: 'discover_clue', clue: 'wren_eterno' }],
            },
          },
        },
      ],
    },
    {
      id: 'retratos_socios',
      zone: 'salon_retratos',
      pin: { x: 13, y: 64 },
      map: { x: 13, y: 64 },
      icon: '◧',
      label: 'Los retratos',
      keywords: ['cuadros', 'fundadores', 'capitán Gale', 'marinero de barba roja'],
      description: 'Los fundadores, en 1854. Todos miran un poco a la izquierda, hacia el mismo sitio vacío.',
      actions: [
        {
          id: 'gale',
          label: 'Examinar al capitán Gale',
          hint: 'Desaparecido en 1871. Barba roja, mandíbula de fanfarrón.',
          keywords: ['mirar detrás del retrato', 'leer la placa', 'buscar a Rupert Gale', 'mirar los retratos de los fundadores'],
          kind: 'check',
          skills: ['buscar_examinar', 'historia', 'trato_social'],
          time: 10,
          outcomes: {
            exito: {
              text: 'Detrás del lienzo hay una apuesta clavada: cinco guineas a que Rupert Gale no se atreve a nadar. Perdió. Capitán de barco, nacido en Año Nuevo, y le daba miedo el agua.',
              ops: [{ op: 'discover_clue', clue: 'verdad_gale' }],
            },
            fallo: {
              text: '«Nacido el 17 de noviembre», dice la placa. Está atornillada encima de otra. Haría falta un rato, y algo que haga de destornillador.',
              ops: [{ op: 'set_flag', key: 'gale_placa', value: true }],
            },
          },
        },
        {
          id: 'placa_gale',
          label: 'Desatornillar la placa',
          keywords: ['quitar la placa', 'ver la placa de debajo', 'usar una navaja'],
          kind: 'free',
          time: 30,
          requires: { all: [{ flag: 'gale_placa' }, { notFlag: 'gale_leida' }] },
          result: {
            text: 'Con una moneda y mucha paciencia sale la placa falsa. La de debajo dice que nació en Año Nuevo. Alguien añadió a lápiz: «Capitán de secano. Le da miedo el agua».',
            ops: [{ op: 'discover_clue', clue: 'verdad_gale' }, { op: 'set_flag', key: 'gale_leida', value: true }],
          },
        },
      ],
    },
    {
      id: 'mesa_copas',
      zone: 'salon_retratos',
      pin: { x: 21, y: 78 },
      map: { x: 21, y: 78 },
      icon: '♀',
      label: 'La mesa de las copas',
      keywords: ['copas', 'mesa puesta', 'copa boca abajo'],
      description: 'Dieciocho copas en una mesa puesta para nadie. La última está boca abajo.',
      actions: [
        {
          id: 'leer_copas',
          label: 'Leer los nombres grabados',
          keywords: ['contar las copas', 'mirar la copa dieciocho', 'levantar la copa'],
          kind: 'free',
          time: 5,
          result: {
            text: 'Son los nombres de la fotografía. La decimoctava solo tiene una palabra, en vez de un nombre: «Quien mire». Debajo, el mantel está húmedo.',
            ops: [{ op: 'discover_clue', clue: 'copa_dieciocho' }],
          },
        },
      ],
    },
    {
      id: 'fichero_manuscritos',
      zone: 'biblioteca_club',
      pin: { x: 18, y: 21 },
      map: { x: 18, y: 21 },
      icon: '▤',
      label: 'El fichero de manuscritos',
      keywords: ['fichas', 'catálogo', 'préstamos', 'cajones'],
      description: 'Una ficha por manuscrito y por préstamo. Un cajón se abre mejor que los demás, de tanto usarlo.',
      actions: [
        {
          id: 'buscar',
          label: 'Buscar el símbolo del círculo',
          keywords: ['buscar el círculo abierto', 'mirar las fichas', 'consultar el catálogo', 'examinar el fichero'],
          kind: 'check',
          skills: ['investigacion_documental', 'ocultismo', 'idiomas', 'historia'],
          time: 15,
          outcomes: {
            exito: {
              text: '«Del círculo abierto». Dos ejemplares. Uno lo destruyó en 1871 quien lo tenía en préstamo. El otro no ha salido nunca de la biblioteca de Ashcombe Hollow.',
              ops: [{ op: 'discover_clue', clue: 'ficha_circulo' }, { op: 'private_message', to: 'vale', message: 'msg_vale_ficha' }],
            },
            fallo: {
              text: 'Alguien ha desordenado las fichas a propósito. Una hora después aparece, en la letra que no toca: «Del círculo abierto. Segundo ejemplar: Ashcombe Hollow».',
              ops: [{ op: 'advance_time', minutes: 45 }, { op: 'discover_clue', clue: 'ficha_circulo' }, { op: 'private_message', to: 'vale', message: 'msg_vale_ficha' }],
            },
          },
        },
      ],
    },
    {
      id: 'libro_actas',
      zone: 'sala_actas',
      pin: { x: 45, y: 21 },
      map: { x: 45, y: 21 },
      icon: '❧',
      label: 'El libro verde',
      keywords: ['actas', 'libro de actas', 'página manoseada'],
      description: 'Las actas de la Sociedad, encuadernadas en verde. Se abre solo por una página muy manoseada.',
      actions: [
        {
          id: 'leer',
          label: 'Leer el acta de 1854',
          keywords: ['abrir el libro verde', 'leer la página manoseada', 'leer las actas', 'examinar el libro verde'],
          kind: 'free',
          time: 10,
          result: {
            text: 'Noche del 17 de noviembre de 1854. Diecisiete personas posan. El fotógrafo se niega a meterse bajo el paño. «La placa se impresionó igualmente, sin nadie detrás».',
            ops: [{ op: 'discover_clue', clue: 'acta_1854' }, { op: 'share_clue', clue: 'acta_1854' }],
          },
        },
        {
          id: 'margen',
          label: 'Descifrar la nota al margen',
          keywords: ['leer el margen', 'leer la letra pequeña', 'leer la anotación a lápiz'],
          kind: 'check',
          skills: ['historia', 'idiomas', 'fotografia', 'arte_falsificacion'],
          time: 10,
          requires: { done: 'libro_actas/leer' },
          lockedHint: 'Primero hay que leer el acta.',
          outcomes: {
            exito: {
              text: 'Letra de mujer: «La placa no está fijada. Mientras siga a oscuras, siguen ahí. Si alguien ocupa el sitio del dieciocho, la puerta no volverá a cerrarse».',
              ops: [{ op: 'discover_clue', clue: 'acta_1854', detail: 'detalle' }, { op: 'set_flag', key: 'leyo_margen', value: true }],
            },
            fallo: { text: 'Letra de mujer, a lápiz, casi borrada. Solo se salvan dos palabras: «sin fijar».', ops: [{ op: 'advance_time', minutes: 10 }] },
          },
        },
      ],
    },
    {
      id: 'libro_cuentas',
      zone: 'sala_actas',
      pin: { x: 53, y: 33 },
      map: { x: 53, y: 33 },
      icon: '£',
      label: 'El libro de cuentas',
      keywords: ['cuentas', 'pagos', 'contabilidad', 'dinero'],
      description: 'Columnas impecables, una por trimestre. Alguien ha puesto una regla encima para que no se cierre.',
      actions: [
        {
          id: 'revisar',
          label: 'Seguir el dinero',
          keywords: ['revisar los pagos', 'a quién pagan', 'averiguar a quién pagan', 'leer las cuentas', 'examinar el libro de cuentas'],
          kind: 'check',
          skills: ['contabilidad', 'investigacion_documental', 'investigacion_policial'],
          time: 15,
          outcomes: {
            exito: {
              text: 'Dos pagos por trimestre. A Larkfield, «huéspedes». A G. Pike, editor, «silencio». Los autoriza M. A., con un sello: un ciervo bajo un arco.',
              ops: [{ op: 'discover_clue', clue: 'libro_cuentas', detail: 'detalle' }, { op: 'private_message', to: 'reed', message: 'msg_reed_pike' }],
            },
            fallo: {
              text: 'Las sumas cuadran demasiado bien y tardáis en ver lo raro: un pago fijo a Larkfield, en concepto de «huéspedes». Lo autoriza M. A.',
              ops: [{ op: 'advance_time', minutes: 15 }, { op: 'discover_clue', clue: 'libro_cuentas' }, { op: 'private_message', to: 'reed', message: 'msg_reed_pike' }],
            },
          },
        },
      ],
    },
    {
      id: 'vitrina_fotografo',
      zone: 'vitrinas',
      pin: { x: 80, y: 21 },
      map: { x: 80, y: 21 },
      icon: '◉',
      label: 'La vitrina del fotógrafo',
      keywords: ['objetivo', 'equipo de fotografía', 'colodión', 'terciopelo'],
      description: 'El equipo de 1854: un objetivo de latón, un frasco de colodión y, en el terciopelo, la huella de una tela que ya no está.',
      actions: [
        {
          id: 'examinar',
          label: 'Examinar la vitrina',
          keywords: ['leer la etiqueta', 'mirar el objetivo', 'qué falta aquí', 'averiguar qué falta'],
          kind: 'check',
          skills: ['fotografia', 'buscar_examinar', 'historia'],
          time: 5,
          outcomes: {
            exito: {
              text: '«Paño negro. Retirado aquella misma noche por uno de los presentes», dice la etiqueta. «Sin él, la cámara mira, pero nadie mira por ella».',
              ops: [{ op: 'discover_clue', clue: 'pano_ausente', detail: 'detalle' }],
            },
            fallo: {
              text: 'La luz se ha comido media etiqueta: «Paño negro. Retirado aquella misma noche por…». Falta el resto, y falta el paño.',
              ops: [{ op: 'discover_clue', clue: 'pano_ausente' }],
            },
          },
        },
      ],
    },
    {
      id: 'telefono_club',
      zone: 'salon_verde',
      pin: { x: 87, y: 64 },
      map: { x: 87, y: 64 },
      icon: '☏',
      label: 'El teléfono del club',
      keywords: ['teléfono', 'tarjeta', 'aparato'],
      description: 'El único teléfono de la casa. Al lado, una tarjeta muy sobada con un solo número: Bloomsbury 317.',
      actions: [
        {
          id: 'llamar',
          label: 'Pedir ese número',
          hint: 'Lo oirá solo quien llame.',
          keywords: ['llamar a Bloomsbury 317', 'descolgar', 'telefonear a Wren', 'examinar el teléfono del club'],
          kind: 'free',
          time: 3,
          result: {
            call: true,
            text: '@voz_telefono:susurro La telefonista asegura que ese abonado no existe, y conecta. Se oye llover. Luego, muy cerca: «Todavía no. Estamos subiendo la escalera».',
            ops: [
              { op: 'set_flag', key: 'llamo_club', value: true },
              { op: 'discover_clue', clue: 'llamada_club' },
              { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Una voz en un número que no existe' },
            ],
          },
        },
      ],
    },
    {
      id: 'retrato_margaret',
      zone: 'salon_verde',
      pin: { x: 73, y: 78 },
      map: { x: 73, y: 78 },
      icon: '♕',
      label: 'El retrato de la joven',
      keywords: ['retrato de Margaret', 'mujer joven', 'cuadro del salón verde'],
      description: 'Una mujer joven, en 1854, con el velo recogido sobre el sombrero. Al pie: Margaret Ashcombe.',
      actions: [
        {
          id: 'mirar_retrato',
          label: 'Mirarlo de cerca',
          keywords: ['examinar el retrato', 'compararlo con la fotografía', 'fijarse en el velo'],
          kind: 'check',
          skills: ['arte_falsificacion', 'psicologia', 'historia'],
          time: 5,
          outcomes: {
            exito: {
              text: 'Lo pintaron en dos veces. En la primera sonreía. Después de aquella noche alguien, quizá ella, pidió que le corrigieran la boca.',
              ops: [{ op: 'discover_clue', clue: 'retrato_corregido' }],
            },
            fallo: { text: 'Un buen retrato, de los caros. La joven mira hacia la puerta, y el pintor le ha dejado una mano en el brazo del sillón, lista para levantarse.', ops: [] },
          },
        },
      ],
    },
  ],

  events: [{ id: 'ev_brindis', trigger: { any: [{ doneCountAtLeast: 6 }, { minutesAtLeast: 70 }] }, beat: 'brindis_ausentes' }],

  leave: {
    label: 'Pasar a ver a Lady Margaret',
    requires: { flag: 'brindis_visto' },
    beat: 'margaret_recibe',
    essentialRecoveryText: 'Camino del salón verde, Pym os pone en las manos, por error o no, lo que no habíais leído:',
  },
  exits: [
    { id: 'club_a_yard', label: 'Bajar al sótano del viejo Scotland Yard', hint: 'Los Casos Especiales, el cajón que nadie quiere abrir.', scene: 'casos_especiales', arrive: '10:00', requires: { notFlag: 'visto_casos' }, keywords: ['vamos a la policía', 'Scotland Yard', 'Casos Especiales', 'los archivos'] },
    { id: 'club_a_larkfield', label: 'Ir al sanatorio de Larkfield', hint: 'Hampstead. Allí firma el Dr. Crowe.', scene: 'sanatorio_larkfield', arrive: '11:00', requires: { notFlag: 'visto_sanatorio' }, keywords: ['vamos al sanatorio', 'ir a ver a Crowe', 'Hampstead', 'Larkfield'] },
    { id: 'club_a_bell', label: 'Buscar a Jonah Bell', hint: 'El ferroviario de la agenda. Vive junto a una vía muerta.', scene: 'caseta_bell', arrive: '20:00', requires: { all: [{ flag: 'visto_casos' }, { flag: 'visto_sanatorio' }] }, keywords: ['ir a ver a Bell', 'buscar al ferroviario', 'Bermondsey', 'la caseta'] },
  ],
};
