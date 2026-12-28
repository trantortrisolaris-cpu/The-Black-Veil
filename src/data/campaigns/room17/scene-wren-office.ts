/**
 * Capítulo I — La invitación. Escena: el despacho de Frederick Wren.
 *
 * Regla de oro aplicada en cada acción: las pistas esenciales se obtienen
 * también con un fallo; el fallo cuesta tiempo, ruido o detalle.
 */
import type { SceneDef } from '../../../engine/narrative/content-schema';

export const WREN_OFFICE: SceneDef = {
  id: 'despacho_wren',
  title: 'El despacho de Frederick Wren',
  location: 'Hatton Row, n.º 9 — Bloomsbury',
  ambience: ['lluvia'], // sin «reloj»: el reloj del despacho está parado; la música la pone el estado de ánimo
  mood: 'investigacion',
  panorama: { art: 'escenas/panorama_despacho', start: 36 },
  board: {
    art: 'escenas/plano_despacho',
    start: 'rellano',
    zones: [
      { id: 'rellano', label: 'El rellano', keywords: ['pasillo', 'escalera', 'puerta', 'fuera', 'salir del despacho', 'volver a la entrada'], x: 24, y: 52.6, rx: 15, ry: 38 },
      { id: 'escritorio', label: 'El escritorio', keywords: ['mesa', 'despacho', 'entrar en el despacho'], x: 47, y: 50, rx: 24, ry: 27, requires: { flag: 'puerta_abierta' }, lockedHint: 'La puerta está cerrada.' },
      { id: 'archivo', label: 'El archivo', keywords: ['estantería', 'expedientes'], x: 55, y: 24.5, rx: 25, ry: 20, requires: { flag: 'puerta_abierta' }, lockedHint: 'La puerta está cerrada.' },
      { id: 'chimenea', label: 'La chimenea', keywords: ['fuego', 'hogar'], x: 57, y: 74, rx: 25, ry: 19, requires: { flag: 'puerta_abierta' }, lockedHint: 'La puerta está cerrada.' },
      { id: 'ventana', label: 'La ventana', keywords: ['ventanal', 'cristales'], x: 77, y: 50, rx: 14, ry: 36, requires: { flag: 'puerta_abierta' }, lockedHint: 'La puerta está cerrada.' },
    ],
  },
  startBeat: 'llegada',
  beats: [
    // ------------------------------------------------------------------ LLEGADA
    {
      id: 'llegada',
      gm: [
        'Lee o pulsa «Narrar en el tablero» y pregunta: «¿Qué hacéis?». Deja que cada uno se presente mientras Dobbs abre.',
        'Mr. Dobbs: sesenta años, servil, muerto de frío. Dice la verdad, pero le da miedo perder el empleo. Habla bajito.',
        'Ningún intento de abrir fracasa del todo: un fallo cuesta tiempo, ruido o salud, nunca el paso.',
      ],
      mood: 'calma',
      title: 'Una puerta cerrada',
      narration: [
        'La escalera huele a cera y a lana mojada. Mr. Dobbs, el portero, os ha acompañado hasta el segundo piso con un quinqué en la mano, murmurando que el señor Wren «subió a las ocho en punto, como siempre».',
        'La puerta del despacho tiene un cristal esmerilado con el nombre pintado en letras doradas: F. WREN — NOTARIO. Detrás hay luz. Nadie contesta.',
        'El picaporte no cede. Por el ojo de la cerradura se ve el extremo de una llave: está puesta por dentro. Del otro lado llega un olor tenue, amargo, como de té demasiado reposado.',
      ],
      actions: [
        {
          id: 'llamar',
          label: 'Llamar y escuchar',
          keywords: ['llamar a la puerta', 'escuchar detrás de la puerta', 'golpear el cristal', 'golpear la puerta con los nudillos', 'preguntar si hay alguien', 'mirar por el ojo de la cerradura'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Golpeáis el cristal. Nada. Solo el tictac… no: no hay tictac. En un despacho de notario siempre hay un reloj, y este está en silencio. Al otro lado, la lluvia contra una ventana.',
            ops: [{ op: 'set_flag', key: 'escucharon', value: true }],
          },
        },
        {
          id: 'ganzua',
          label: 'Abrir la cerradura',
          keywords: ['ganzúa', 'horquilla', 'alambre', 'forzar la cerradura', 'abrir la puerta con una ganzúa', 'abrir el pestillo', 'girar la llave', 'empujar la llave de dentro', 'tirar la llave al suelo'],
          hint: 'Empujar la llave interior y forzar el pestillo con una ganzúa o una horquilla.',
          kind: 'check',
          skills: ['cerrajeria', 'agilidad'],
          time: 5,
          outcomes: {
            critico: {
              text: '{actor} empuja la llave interior con un alambre y gira el pestillo con un clic limpio. Al abrir nota algo más: la llave estaba girada dos veces, con cuidado, como quien se encierra para no ser molestado.',
              ops: [{ op: 'set_flag', key: 'puerta_abierta', value: 'ganzua' }, { op: 'goto_beat', beat: 'despacho' }],
            },
            exito: {
              text: 'Tras unos minutos de paciencia, la llave interior cae al suelo con un tintineo y el pestillo cede. La puerta se abre.',
              ops: [{ op: 'set_flag', key: 'puerta_abierta', value: 'ganzua' }, { op: 'goto_beat', beat: 'despacho' }],
            },
            fallo: {
              text: 'La horquilla se resbala una y otra vez. Pasa un cuarto de hora largo antes de que el pestillo, por fin, ceda. Mr. Dobbs carraspea a vuestra espalda.',
              ops: [{ op: 'advance_time', minutes: 10 }, { op: 'set_flag', key: 'puerta_abierta', value: 'ganzua' }, { op: 'goto_beat', beat: 'despacho' }],
            },
            pifia: {
              text: 'La horquilla se parte dentro de la cerradura. Mr. Dobbs, alarmado, baja a buscar a un agente mientras vosotros conseguís por fin abrir a base de paciencia y uñas.',
              ops: [
                { op: 'advance_time', minutes: 15 },
                { op: 'set_flag', key: 'policia_avisada', value: true },
                { op: 'set_flag', key: 'puerta_abierta', value: 'ganzua' },
                { op: 'goto_beat', beat: 'despacho' },
              ],
            },
          },
        },
        {
          id: 'derribar',
          label: 'Forzar la puerta',
          keywords: ['derribar la puerta', 'romper la puerta', 'empujar la puerta', 'abrir la puerta a golpes', 'golpear la puerta con el hombro', 'romper el cristal'],
          hint: 'Un buen empujón de hombro. Rápido, pero ruidoso.',
          kind: 'check',
          skills: ['atletismo', 'fisico'],
          time: 2,
          outcomes: {
            exito: {
              text: 'Al segundo empujón el marco cruje y la puerta se abre de golpe. El estruendo resuena por toda la escalera; abajo, alguien abre una puerta para mirar.',
              ops: [{ op: 'set_flag', key: 'ruido', value: true }, { op: 'set_flag', key: 'puerta_abierta', value: 'forzada' }, { op: 'goto_beat', beat: 'despacho' }],
            },
            fallo: {
              text: 'La puerta es más sólida de lo que parece. {actor} se resiente del hombro antes de que el marco, por fin, ceda. Todo el edificio se ha enterado.',
              ops: [
                { op: 'adjust', target: '$actor', stat: 'hp', delta: -1, reason: 'Golpe en el hombro' },
                { op: 'advance_time', minutes: 5 },
                { op: 'set_flag', key: 'ruido', value: true },
                { op: 'set_flag', key: 'puerta_abierta', value: 'forzada' },
                { op: 'goto_beat', beat: 'despacho' },
              ],
            },
          },
        },
        {
          id: 'portero',
          label: 'Convencer al portero',
          keywords: ['portero', 'señor Dobbs', 'convencer a Dobbs', 'hablar con el portero', 'pedir la llave al portero', 'pedir al portero que abra la puerta', 'abrir la puerta con la llave maestra', 'llave maestra', 'ofrecer unas monedas al portero', 'amenazar al portero'],
          hint: 'Mr. Dobbs tiene una llave maestra… y miedo a perder el empleo.',
          kind: 'check',
          skills: ['persuasion', 'trato_social', 'elocuencia', 'investigacion_policial'],
          time: 5,
          outcomes: {
            critico: {
              text: '@dobbs:miedo Mr. Dobbs se ablanda enseguida. Desliza un periódico bajo la puerta, empuja la llave interior con un alambre, la recoge y abre con la maestra. «El señor Wren subió a las ocho y nadie más ha subido, eso se lo juro», añade sin que nadie se lo pregunte.',
              ops: [
                { op: 'discover_clue', clue: 'testimonio_dobbs', detail: 'base' },
                { op: 'set_flag', key: 'puerta_abierta', value: 'portero' },
                { op: 'set_flag', key: 'dobbs_amable', value: true },
                { op: 'goto_beat', beat: 'despacho' },
              ],
            },
            exito: {
              text: 'Con un suspiro, Mr. Dobbs desliza un periódico bajo la puerta, empuja la llave interior con un alambre hasta que cae sobre el papel, la recoge y abre con su llave maestra. Un truco de portero viejo.',
              ops: [{ op: 'set_flag', key: 'puerta_abierta', value: 'portero' }, { op: 'set_flag', key: 'dobbs_amable', value: true }, { op: 'goto_beat', beat: 'despacho' }],
            },
            fallo: {
              text: '@dobbs:miedo «Sin la policía, no», dice Mr. Dobbs, y baja a buscar a un agente. Vuelve media hora después, solo, empapado y de peor humor, y abre de mala gana.',
              ops: [
                { op: 'advance_time', minutes: 25 },
                { op: 'set_flag', key: 'policia_avisada', value: true },
                { op: 'set_flag', key: 'puerta_abierta', value: 'portero' },
                { op: 'goto_beat', beat: 'despacho' },
              ],
            },
          },
        },
      ],
    },
    // ------------------------------------------------------------------ DESPACHO
    {
      id: 'despacho',
      gm: [
        'Enseña el plano. Cada jugador mueve su ficha a una zona y examina lo que tiene cerca.',
        'Si se atascan, señala la fotografía y la nota del escritorio: son el corazón de la escena.',
        'Lo que descubre alguien aparece solo en su móvil. Pregúntale en voz alta: «¿Lo cuentas?»',
      ],
      title: 'El despacho',
      exploration: true,
      narration: [
        'No hay nadie.',
        'El despacho es pequeño y ordenado hasta la obsesión. Una lámpara de gas arde sobre el escritorio. A su lado, una taza de té todavía humea, aunque la chimenea está apagada y hace un frío de sótano.',
        'El reloj de pared se ha detenido. Sobre el secante hay una fotografía enmarcada boca arriba y, junto a ella, una hoja doblada con una sola línea escrita.',
        'La ventana tiene el pestillo echado. La lluvia corre por el cristal. Fuera, la niebla se traga las farolas de Hatton Row.',
      ],
      onEnter: [{ op: 'log', kind: 'narracion', text: 'Entráis en el despacho de Frederick Wren. Está vacío.' }],
    },
    // ------------------------------------------------------------------ INSPECTOR
    {
      id: 'inspector',
      gm: [
        'Hargreaves: cincuenta años, voz seca, frases cortas. No es hostil: tiene miedo y le han ordenado mentir.',
        'Si alguien le enseña la fotografía, que tarde en apartar la mirada. No explica por qué.',
        'Llegar aquí corta el ritmo a propósito: que recojan, escondan o mientan.',
      ],
      mood: 'tension',
      title: 'Un inspector en la puerta',
      narration: [
        'Unos pasos pesados suben la escalera. Un hombre de unos cincuenta años, bigote encerado y gabardina empapada, se detiene en el umbral y os mira uno por uno.',
        '@hargreaves:frio —Inspector Miles Hargreaves, Scotland Yard. —No se quita el sombrero—. Me han avisado de que había gente forzando un despacho en Hatton Row.',
        'Recorre la habitación con la mirada sin detenerse en nada, como quien hace inventario de algo que no quiere ver.',
        '@hargreaves:frio —Les ahorraré tiempo: aquí no hay ningún notario. Frederick Wren no existe. No figura en el Colegio de Notarios ni en el censo. Este despacho está alquilado a nombre de una sociedad. Les ruego que recojan sus cosas.',
      ],
      onEnter: [{ op: 'log', kind: 'evento', text: 'El inspector Miles Hargreaves llega al despacho.' }],
      actions: [
        {
          id: 'hablar',
          label: 'Hablar con el inspector',
          keywords: ['inspector Hargreaves', 'hablar con Hargreaves', 'convencer al inspector', 'preguntar al inspector', 'enseñar la fotografía al inspector', 'pedir media hora al inspector', 'presentarnos al inspector'],
          hint: 'Convencerle de que os deje quedaros, o de que cuente lo que sabe.',
          kind: 'check',
          skills: ['persuasion', 'trato_social', 'elocuencia', 'investigacion_policial'],
          time: 10,
          outcomes: {
            critico: {
              text: '@hargreaves:cansado Hargreaves se sienta en el borde del escritorio y, por un momento, parece mucho más viejo. «Me ordenaron decir que Wren no existe. Desde muy arriba. No sé por qué». Os deja su tarjeta: «Si encuentran algo… no lo traigan a la comisaría. Tráiganmelo a mí». Y se marcha.',
              ops: [
                { op: 'discover_clue', clue: 'declaracion_hargreaves', detail: 'critico' },
                { op: 'add_item', target: '$actor', item: 'Tarjeta del inspector Hargreaves', note: 'Con su dirección particular escrita a mano.' },
                { op: 'goto_beat', beat: 'tras_inspector' },
              ],
            },
            exito: {
              text: '@hargreaves:cansado El inspector duda. «Media hora», concede. «Y no he estado aquí». Antes de irse, en voz baja: «En el Yard hay un cajón de expedientes que nadie quiere abrir. Lo llaman Casos Especiales. Este acabará ahí». Os deja su tarjeta.',
              ops: [
                { op: 'discover_clue', clue: 'declaracion_hargreaves', detail: 'detalle' },
                { op: 'add_item', target: '$actor', item: 'Tarjeta del inspector Hargreaves' },
                { op: 'goto_beat', beat: 'tras_inspector' },
              ],
            },
            fallo: {
              text: '@hargreaves «Un cuarto de hora. Ni un minuto más», dice Hargreaves, y baja a esperar en el portal. Desde la ventana podéis ver la brasa de su cigarro bajo la farola.',
              ops: [
                { op: 'discover_clue', clue: 'declaracion_hargreaves', detail: 'base' },
                { op: 'set_flag', key: 'prisa', value: true },
                { op: 'goto_beat', beat: 'tras_inspector' },
              ],
            },
          },
        },
        {
          id: 'leer',
          label: 'Observar al inspector',
          keywords: ['mirar al inspector', 'leer la cara del inspector', 'fijarse en Hargreaves', 'estudiar sus gestos', 'comprobar si el inspector miente', 'comprobar si está nervioso'],
          hint: '¿Hostil, asustado, mintiendo?',
          kind: 'check',
          skills: ['psicologia', 'empatia', 'investigacion_policial'],
          time: 2,
          outcomes: {
            exito: {
              text: 'No es hostilidad: es miedo. Cada vez que dice «Wren no existe» se pasa el pulgar por el bigote. Y evita mirar el escritorio, donde está la fotografía, como quien evita mirar un precipicio.',
              ops: [{ op: 'set_flag', key: 'hargreaves_miente', value: true }],
            },
            fallo: {
              text: 'El inspector es un muro de corrección. No sabéis si miente o si simplemente está cansado.',
            },
          },
        },
        {
          id: 'comparar',
          label: 'Comparar su rostro con la fotografía',
          keywords: ['comparar la cara del inspector con la fotografía', 'mirar el bigote del inspector', 'reconocer al inspector'],
          hint: 'El hombre del bigote de la última fila…',
          kind: 'free',
          time: 1,
          requires: { flag: 'vio_bigote' },
          result: {
            text: 'Ahora lo veis. El hombre de la última fila, el del bigote encerado que miraba fuera del encuadre, tiene la cara del inspector. No se parece: es él. La misma edad. En 1854.',
            ops: [
              { op: 'discover_clue', clue: 'rostro_inspector' },
              { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Reconocer al inspector en una fotografía de 1854' },
            ],
          },
        },
        {
          id: 'ocultar',
          label: 'Ocultar la fotografía',
          keywords: ['esconder la foto', 'guardar la fotografía', 'coger la fotografía', 'meter la foto bajo el abrigo', 'quitar la foto de la vista'],
          hint: 'Que el inspector no se la lleve.',
          kind: 'check',
          skills: ['sigilo', 'disfraz', 'agilidad'],
          time: 1,
          outcomes: {
            exito: {
              text: '{actor} desliza la fotografía bajo el abrigo sin que el inspector lo note.',
              ops: [{ op: 'set_flag', key: 'foto_oculta', value: true }],
            },
            fallo: {
              text: '@hargreaves:miedo El inspector ve el gesto. Toma la fotografía, la mira… y se pone pálido. La deja sobre la mesa como si quemara. «Quédensela. No la quiero en mi comisaría».',
              ops: [{ op: 'set_flag', key: 'hargreaves_vio_foto', value: true }],
            },
          },
        },
        {
          id: 'despedir',
          label: 'Dejar que el inspector se marche',
          keywords: ['despedir al inspector', 'dejar marchar a Hargreaves', 'decir adiós al inspector', 'dejar que se vaya', 'esperar a que se vaya'],
          kind: 'free',
          time: 1,
          result: {
            text: '@hargreaves Hargreaves se toca el ala del sombrero. «Buenas noches. Y olviden este sitio». Sus pasos se pierden escaleras abajo.',
            ops: [{ op: 'goto_beat', beat: 'tras_inspector' }],
          },
        },
      ],
    },
    {
      id: 'tras_inspector',
      gm: [
        'Respira un poco. Pregunta qué hacen con lo que ha dicho el inspector.',
        'Buen momento para mandar un secreto a quien lleve rato callado.',
      ],
      title: 'De nuevo a solas',
      exploration: true,
      narration: [
        'La puerta de la calle se cierra abajo. Vuelve el silencio, el olor amargo de la taza y el golpeteo de la lluvia.',
        'Si el inspector dice la verdad, estáis registrando el despacho de un hombre que no existe.',
      ],
      onEnter: [{ op: 'set_flag', key: 'inspector_se_fue', value: true }],
    },
    // ------------------------------------------------------------------ FOTOGRAFÍA
    {
      id: 'foto_cambia',
      gm: [
        'Cada móvil enseña una fotografía DISTINTA. Dales diez segundos de silencio antes de dejarles hablar.',
        'Nadie miente y nadie tiene razón: no confirmes cuál es la verdadera.',
        'Después, resuelve las pruebas de Estabilidad que han salido en sus móviles.',
      ],
      mood: 'horror',
      title: 'La fotografía',
      narration: [
        'Nadie la estaba mirando. Todos estáis seguros de eso después.',
        'Es {photoB} quien la levanta del escritorio para guardarla… y se queda quieto, con el marco entre las manos. Os acercáis.',
        'Cada uno mira la fotografía. Cada uno ve algo. Mirad vuestro móvil… y no digáis todavía lo que habéis visto.',
      ],
      onEnter: [
        { op: 'private_message', to: '$photoA', message: 'msg_foto_a' },
        { op: 'private_message', to: '$photoB', message: 'msg_foto_b' },
        { op: 'private_message', to: '$others', message: 'msg_foto_otros' },
        { op: 'stability_check', target: '$all', intensity: 'leve', reason: 'La fotografía no es la misma para todos' },
        { op: 'set_flag', key: 'foto_cambio', value: true },
        { op: 'log', kind: 'evento', text: 'La fotografía ya no es la misma… o no para todos.' },
      ],
      actions: [
        {
          id: 'seguir',
          label: 'Comparar lo que habéis visto y seguir',
          keywords: ['hablar de lo que hemos visto', 'contar lo que he visto', 'comparar las fotografías', 'callar lo que he visto', 'seguir', 'continuar'],
          hint: 'Hablad entre vosotros. Contad lo que queráis contar.',
          kind: 'free',
          time: 5,
          result: { text: 'Discutís en voz baja lo que habéis visto, o lo calláis. La fotografía, sobre la mesa, no da explicaciones.', ops: [{ op: 'goto_beat', beat: 'tras_fotografia' }] },
        },
      ],
    },
    {
      id: 'tras_fotografia',
      gm: [
        'Última vuelta por el despacho. Si no queda nada que les tiente, cierra la escena: las pistas esenciales que falten aparecerán solas.',
      ],
      mood: 'tension',
      title: 'Lo que queda por ver',
      exploration: true,
      narration: [
        'La lámpara de gas parpadea. Nadie quiere ser el primero en decir en voz alta lo que está pensando.',
        'Quedan cosas por examinar en el despacho. O podéis dar la noche por terminada.',
      ],
    },
    // ------------------------------------------------------------------ CIERRE
    {
      id: 'telefono_suena',
      gm: [
        'Pulsa «Narrar en el tablero» y deja sonar el timbre. No ayudes: que decidan quién contesta.',
        'A quien descuelgue le sonará el móvil de verdad y solo esa persona oirá la voz. Pídele que se lo acerque al oído.',
        'No desveles de quién es la voz: ya lo sabrá quien tiene que saberlo.',
      ],
      mood: 'horror',
      title: 'Bloomsbury 317',
      sting: 'telefono',
      narration: [
        'Estáis recogiendo cuando el teléfono de la pared empieza a sonar.',
        'El teléfono cuyo cable está cortado y cubierto de polvo. La campanilla vibra con fuerza, una y otra vez, y el sonido llena el despacho.',
        'Alguien tiene que decidir si contesta.',
      ],
      onEnter: [{ op: 'log', kind: 'evento', text: 'Suena el teléfono desconectado.' }],
      actions: [
        {
          id: 'contestar',
          label: 'Descolgar el auricular',
          keywords: ['contestar', 'coger el teléfono', 'responder al teléfono', 'descolgar el teléfono', 'atender la llamada'],
          hint: 'Quien descuelgue oirá lo que haya al otro lado.',
          kind: 'free',
          time: 1,
          result: {
            call: true,
            text: '@voz_telefono:susurro {actor} descuelga. Al otro lado, un siseo como de lluvia lejana. Luego, una voz pronuncia despacio un nombre: «{noteAuthor}». Una pausa. «Las tres y diecisiete. La habitación os espera». La línea queda muerta. El cable cuelga cortado, como siempre.',
            ops: [
              { op: 'stability_check', target: '$actor', intensity: 'moderada', reason: 'Escuchar una voz por un teléfono desconectado' },
              { op: 'private_message', to: '$noteAuthor', message: 'msg_voz' },
              { op: 'goto_beat', beat: 'fin' },
            ],
          },
        },
        {
          id: 'dejar_sonar',
          label: 'Dejar que suene',
          keywords: ['ignorar el teléfono', 'no contestar', 'no coger el teléfono', 'no descolgar', 'no tocar el teléfono', 'esperar a que se calle'],
          kind: 'free',
          time: 2,
          result: {
            text: '@voz_telefono:susurro Nadie se mueve. El teléfono suena diecisiete veces y se calla. En el silencio que deja, desde el auricular colgado, una voz diminuta dice un nombre: «{noteAuthor}».',
            ops: [
              { op: 'stability_check', target: '$all', intensity: 'leve', reason: 'El teléfono desconectado suena diecisiete veces' },
              { op: 'private_message', to: '$noteAuthor', message: 'msg_voz' },
              { op: 'goto_beat', beat: 'fin' },
            ],
          },
        },
      ],
    },
    {
      id: 'fin',
      gm: [
        'Lee el cierre y deja un silencio.',
        'Pregunta a cada uno: ¿qué no has contado a los demás?',
      ],
      mood: 'calma',
      title: 'Fin de la escena',
      ending: true,
      narration: [
        'Salís a Hatton Row. La niebla se ha espesado y las farolas son apenas manchas amarillas. Mr. Dobbs cierra el portal a vuestra espalda sin despedirse.',
        'Lleváis en los bolsillos una fotografía imposible, una nota con una letra conocida y más preguntas que respuestas. En algún lugar de Londres, alguien sabe quiénes son los diecisiete.',
        'Aquí termina la primera escena de «El expediente de la habitación 17». El Capítulo II, «Los ausentes», continuará la investigación.',
      ],
      onEnter: [{ op: 'log', kind: 'evento', text: 'Fin de la escena del despacho de Wren.' }],
    },
  ],

  // ======================================================================== ELEMENTOS
  elements: [
    {
      id: 'nota',
      zone: 'escritorio',
      pin: { x: 62.8, y: 52.3 },
      label: 'La nota',
      keywords: ['hoja', 'hoja doblada', 'papel', 'mensaje', 'carta'],
      icon: '✉',
      map: { x: 58, y: 40 },
      view: { x: 37.74, y: 75.15 },
      description: 'Una hoja doblada por la mitad, junto a la fotografía. Una sola línea escrita a pluma.',
      actions: [
        {
          id: 'leer',
          label: 'Leer la nota',
          keywords: ['mirar la nota', 'coger la nota', 'desdoblar la hoja', 'abrir la nota', 'leer el papel'],
          kind: 'free',
          time: 1,
          result: {
            text: '«No permitáis que la habitación vuelva a abrirse». No es la letra de Wren: la de la invitación es picuda y anticuada. Esta letra es la de {noteAuthor}.',
            ops: [
              { op: 'discover_clue', clue: 'nota' },
              { op: 'share_clue', clue: 'nota' },
              { op: 'private_message', to: '$noteAuthor', message: 'msg_letra' },
            ],
          },
        },
        {
          id: 'analizar',
          label: 'Analizar papel y tinta',
          keywords: ['examinar el papel', 'estudiar la tinta', 'mirar la nota a contraluz', 'analizar la nota', 'buscar la filigrana', 'comparar la letra'],
          kind: 'check',
          skills: ['arte_falsificacion', 'quimica', 'investigacion_documental', 'investigacion_policial'],
          time: 10,
          requires: { done: 'nota/leer' },
          lockedHint: 'Primero hay que leerla.',
          outcomes: {
            critico: { text: 'La filigrana, a contraluz, es inconfundible: Hollis & Sons, Holborn. Papel de este año. La tinta, en cambio, es parda y antigua.', ops: [{ op: 'discover_clue', clue: 'nota', detail: 'critico' }] },
            exito: { text: 'La tinta es ferrogálica y está oxidada: tiene décadas. El papel, sin embargo, es nuevo.', ops: [{ op: 'discover_clue', clue: 'nota', detail: 'detalle' }] },
            fallo: { text: 'Papel corriente, tinta corriente. O eso parece a la luz del gas.', ops: [{ op: 'advance_time', minutes: 5 }] },
          },
        },
      ],
    },
    {
      id: 'fotografia',
      zone: 'escritorio',
      pin: { x: 63.6, y: 47.3 },
      label: 'La fotografía',
      keywords: ['foto', 'retrato'],
      icon: '▣',
      map: { x: 42, y: 40 },
      view: { x: 34.29, y: 73.78 },
      description: 'Una fotografía en un marco dorado, gastado, de los que se cuelgan en los salones de campo.',
      actions: [
        {
          id: 'mirar',
          label: 'Mirar la fotografía',
          keywords: ['coger la foto', 'examinar la fotografía', 'observar a las personas de la foto', 'mirar el retrato'],
          kind: 'free',
          time: 2,
          result: {
            text: 'Diecisiete personas posan ante una casa de campo de ventanas altas. Damas con miriñaque, caballeros con patillas, una criada al fondo. Y en la segunda fila, con ropa de hace cuarenta años, {photoA}. Dos figuras más allá, {photoB}. No se parecen: son ellos.',
            ops: [
              { op: 'discover_clue', clue: 'fotografia' },
              { op: 'share_clue', clue: 'fotografia' },
              { op: 'stability_check', target: '$photoA', intensity: 'leve', reason: 'Verse en una fotografía de 1854' },
              { op: 'stability_check', target: '$photoB', intensity: 'leve', reason: 'Verse en una fotografía de 1854' },
            ],
          },
        },
        {
          id: 'reverso',
          label: 'Leer el reverso',
          keywords: ['dar la vuelta a la foto', 'dar la vuelta al marco', 'girar la fotografía', 'mirar por detrás de la foto', 'leer la lista de nombres', 'mirar el dorso'],
          kind: 'free',
          time: 3,
          requires: { done: 'fotografia/mirar' },
          lockedHint: 'Primero hay que mirarla.',
          result: {
            text: 'Al dar la vuelta al marco aparece una lista de nombres escrita a pluma. Contáis dos veces: dieciocho nombres para diecisiete figuras. El último está tachado con tanta saña que el papel se ha roto.',
            ops: [
              { op: 'discover_clue', clue: 'reverso' },
              { op: 'share_clue', clue: 'reverso' },
              { op: 'private_message', to: 'shaw', message: 'msg_shaw_nombre' },
            ],
          },
        },
        {
          id: 'analizar',
          label: 'Analizar la copia',
          keywords: ['comprobar si la foto es un montaje', 'analizar la fotografía', 'estudiar la fotografía a fondo', 'buscar un retoque'],
          hint: '¿Montaje, doble exposición, retoque?',
          kind: 'check',
          skills: ['fotografia', 'arte_falsificacion', 'buscar_examinar'],
          time: 10,
          requires: { done: 'fotografia/mirar' },
          lockedHint: 'Primero hay que mirarla.',
          outcomes: {
            critico: {
              text: 'Copia a la albúmina auténtica, sin trampa posible. Y algo más: en la última fila, un hombre de bigote encerado mira fuera del encuadre. Esa cara os resulta familiar, aunque todavía no sabéis de qué.',
              ops: [{ op: 'discover_clue', clue: 'fotografia', detail: 'critico' }, { op: 'set_flag', key: 'vio_bigote', value: true }],
            },
            exito: { text: 'Es una copia a la albúmina de los años cincuenta. Sin doble exposición, sin recortes, sin retoques. Los rostros estaban delante de la cámara.', ops: [{ op: 'discover_clue', clue: 'fotografia', detail: 'detalle' }] },
            fallo: { text: 'No sabríais decir si es un montaje. Cuanto más la miráis, menos seguros estáis de nada.', ops: [{ op: 'advance_time', minutes: 5 }] },
          },
        },
        {
          id: 'volver',
          label: 'Volver a mirar la fotografía',
          keywords: ['mirar la fotografía otra vez', 'comprobar si la foto ha cambiado'],
          kind: 'free',
          time: 1,
          requires: { all: [{ done: 'fotografia/mirar' }, { flag: 'inspector_se_fue' }, { notFlag: 'foto_cambio' }] },
          result: { text: 'Algo en la fotografía no está como lo recordabais.', ops: [{ op: 'goto_beat', beat: 'foto_cambia' }] },
        },
      ],
    },
    {
      id: 'marco',
      zone: 'escritorio',
      pin: { x: 61.4, y: 45.6 },
      label: 'El marco',
      keywords: ['marco de la fotografía', 'cartón', 'clavitos'],
      icon: '⌑',
      map: { x: 34, y: 48 },
      view: { x: 32.71, y: 77.2 },
      description: 'Madera dorada a la hoja, desconchada en las esquinas. Por detrás, un cartón sujeto con clavitos.',
      visibleIf: { done: 'fotografia/mirar' },
      actions: [
        {
          id: 'examinar',
          label: 'Examinar el marco',
          keywords: ['mirar detrás del marco', 'abrir el marco', 'desmontar el marco', 'quitar el cartón', 'buscar una inscripción'],
          kind: 'check',
          skills: ['buscar_examinar', 'arte_falsificacion', 'historia'],
          time: 5,
          outcomes: {
            critico: {
              text: 'En la trasera, grabado a punta seca: «Ashcombe, 1854». Al levantar el cartón del fondo cae un billete de tren doblado: «Hollow Halt — 3:17».',
              ops: [
                { op: 'discover_clue', clue: 'marco', detail: 'critico' },
                { op: 'add_item', target: '$actor', item: 'Billete de tren a Hollow Halt' },
                { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_marco' },
              ],
            },
            exito: {
              text: 'En la trasera, grabado a punta seca: «Ashcombe, 1854». Es obra de un taller rural y le falta el gancho gemelo: colgó durante años junto a otro marco igual.',
              ops: [{ op: 'discover_clue', clue: 'marco', detail: 'detalle' }, { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_marco' }],
            },
            fallo: {
              text: 'Os cuesta encontrarla bajo el polvo, pero ahí está, grabada en la madera: «Ashcombe, 1854».',
              ops: [{ op: 'advance_time', minutes: 5 }, { op: 'discover_clue', clue: 'marco' }, { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_marco' }],
            },
          },
        },
      ],
    },
    {
      id: 'taza',
      zone: 'escritorio',
      pin: { x: 62.4, y: 58.3 },
      label: 'La taza',
      keywords: ['té', 'infusión', 'porcelana'],
      icon: '☕',
      map: { x: 66, y: 47 },
      view: { x: 41.93, y: 72.64 },
      description: 'Porcelana blanca con un filete dorado. Todavía humea.',
      actions: [
        {
          id: 'tocar',
          label: 'Tocar la taza',
          keywords: ['coger la taza', 'comprobar si está caliente', 'comprobar la temperatura'],
          kind: 'free',
          time: 1,
          result: {
            text: 'Está caliente. No tibia: caliente, como recién servida. En una habitación en la que se ve el aliento.',
            ops: [{ op: 'discover_clue', clue: 'taza' }],
          },
        },
        {
          id: 'analizar',
          label: 'Analizar el contenido',
          keywords: ['oler el té', 'oler la taza', 'probar el té', 'analizar el té', 'analizar el líquido', 'examinar el contenido', 'usar el reactivo'],
          kind: 'check',
          skills: ['medicina', 'quimica', 'ciencias_naturales', 'fotografia'],
          time: 10,
          modifierHint: { modifier: 'ventaja', reason: 'Con el frasco de reactivo del Dr. Pembroke' },
          outcomes: {
            critico: {
              text: 'Adormidera y nitrato de plata, en una dosis medida con precisión: no para matar, sino para provocar un trance ligero y recuerdos de una nitidez anormal.',
              ops: [{ op: 'discover_clue', clue: 'taza', detail: 'critico' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_olor' }],
            },
            exito: {
              text: 'No es té. Es una infusión de adormidera con trazas de nitrato de plata, la sal con que se sensibilizan las placas fotográficas.',
              ops: [{ op: 'discover_clue', clue: 'taza', detail: 'detalle' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_olor' }],
            },
            fallo: { text: 'Amargo, metálico, desagradable. No sabéis qué es, solo que no es té.', ops: [{ op: 'discover_clue', clue: 'taza' }] },
            pifia: {
              text: '{actor} lo prueba con la punta de la lengua. Error. Durante unos segundos, el despacho se llena de gente que no está ahí.',
              ops: [{ op: 'discover_clue', clue: 'taza' }, { op: 'stability_check', target: '$actor', intensity: 'leve', reason: 'Probar la infusión de la taza' }],
            },
          },
        },
      ],
    },
    {
      id: 'reloj',
      zone: 'archivo',
      pin: { x: 71.3, y: 11.5 },
      label: 'El reloj',
      keywords: ['péndulo', 'reloj de pared', 'agujas'],
      icon: '◷',
      map: { x: 8, y: 30 },
      view: { x: 22.55, y: 34.44 },
      description: 'Un reloj de pared con caja de caoba y péndulo de latón. Las agujas marcan las tres y diecisiete. No hace tictac.',
      actions: [
        {
          id: 'examinar',
          label: 'Examinar el mecanismo',
          keywords: ['abrir la caja del reloj', 'mirar el reloj por dentro', 'examinar el péndulo', 'mirar las agujas', 'poner en marcha el reloj', 'averiguar por qué se ha parado'],
          kind: 'check',
          skills: ['buscar_examinar', 'ciencias_naturales', 'investigacion_policial'],
          time: 5,
          outcomes: {
            critico: {
              text: 'El mecanismo está intacto y con cuerda; alguien detuvo el péndulo con la mano. Las agujas tienen limaduras: las giraron hacia atrás hasta las 3:17. En el fondo de la caja, una llave pequeña de latón con un escudo grabado.',
              ops: [
                { op: 'discover_clue', clue: 'reloj', detail: 'critico' },
                { op: 'discover_clue', clue: 'llave_ashcombe' },
                { op: 'set_flag', key: 'llave_cajon', value: true },
                { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_llave' },
              ],
            },
            exito: {
              text: 'Nada está roto: alguien detuvo el péndulo con la mano a las 3:17. En el fondo de la caja hay una llave pequeña de latón con un escudo grabado.',
              ops: [
                { op: 'discover_clue', clue: 'reloj', detail: 'detalle' },
                { op: 'discover_clue', clue: 'llave_ashcombe' },
                { op: 'set_flag', key: 'llave_cajon', value: true },
                { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_llave' },
              ],
            },
            fallo: {
              text: 'Parado a las 3:17; no sabéis por qué. Al cerrar la caja, algo tintinea dentro: una llave pequeña cae al suelo y rueda bajo el escritorio. Tardáis en encontrarla.',
              ops: [
                { op: 'advance_time', minutes: 5 },
                { op: 'discover_clue', clue: 'reloj' },
                { op: 'discover_clue', clue: 'llave_ashcombe' },
                { op: 'set_flag', key: 'llave_cajon', value: true },
                { op: 'private_message', to: 'ashcombe', message: 'msg_ashcombe_llave' },
              ],
            },
          },
        },
      ],
    },
    {
      id: 'cajon',
      zone: 'escritorio',
      pin: { x: 58.2, y: 50.0 },
      label: 'El cajón cerrado',
      keywords: ['cajón del escritorio', 'cerradura del cajón'],
      icon: '▤',
      map: { x: 50, y: 53 },
      view: { x: 36.11, y: 89.58 },
      description: 'El cajón central del escritorio tiene cerradura. Está cerrado.',
      actions: [
        {
          id: 'abrir',
          label: 'Abrirlo con la llave del reloj',
          keywords: ['usar la llave en el cajón', 'abrir el cajón con la llave', 'meter la llave en la cerradura'],
          kind: 'free',
          time: 1,
          requires: { flag: 'llave_cajon' },
          lockedHint: 'Hace falta una llave pequeña.',
          result: { text: 'La llave del reloj gira con suavidad. El cajón se abre sin un ruido.', ops: [{ op: 'set_flag', key: 'cajon_abierto', value: true }] },
        },
        {
          id: 'forzar',
          label: 'Forzar el cajón',
          keywords: ['abrir el cajón con la ganzúa', 'reventar el cajón', 'forzar la cerradura del cajón', 'romper el cajón', 'ganzúa'],
          kind: 'check',
          skills: ['cerrajeria', 'atletismo', 'fisico'],
          time: 5,
          requires: { notFlag: 'cajon_abierto' },
          outcomes: {
            exito: { text: 'La cerradura cede con un chasquido seco. El cajón se abre.', ops: [{ op: 'set_flag', key: 'cajon_abierto', value: true }] },
            fallo: {
              text: 'La madera se astilla con un crujido que resuena en la escalera. El cajón se abre… y el ruido ha llegado lejos.',
              ops: [{ op: 'set_flag', key: 'cajon_abierto', value: true }, { op: 'set_flag', key: 'ruido', value: true }, { op: 'advance_time', minutes: 5 }],
            },
          },
        },
        {
          id: 'leer_agenda',
          label: 'Leer la agenda',
          keywords: ['coger la agenda', 'abrir la agenda', 'mirar la agenda', 'hojear la agenda', 'mirar dentro del cajón'],
          kind: 'free',
          time: 10,
          requires: { flag: 'cajon_abierto' },
          lockedHint: 'El cajón está cerrado.',
          result: {
            text: 'Dentro hay una agenda de tapas negras. En la primera página, con letra picuda: «La casa recuerda a sus huéspedes». Debajo, una lista de nombres y fechas.',
            ops: [
              { op: 'discover_clue', clue: 'agenda' },
              { op: 'share_clue', clue: 'agenda' },
              { op: 'private_message', to: 'holloway', message: 'msg_holloway_frase' },
              { op: 'private_message', to: 'vale', message: 'msg_vale_simbolo' },
            ],
          },
        },
        {
          id: 'estudiar_agenda',
          label: 'Estudiar la agenda a fondo',
          keywords: ['analizar la agenda', 'examinar la agenda a fondo', 'comparar las fechas', 'buscar en la agenda'],
          kind: 'check',
          skills: ['investigacion_documental', 'contabilidad', 'historia', 'investigacion_policial'],
          time: 15,
          requires: { done: 'cajon/leer_agenda' },
          lockedHint: 'Primero hay que leerla.',
          outcomes: {
            critico: {
              text: 'Fechas de nacimiento idénticas, la misma firma médica —«Dr. S. Crowe»—, una parada que no existe… y una anotación a lápiz casi borrada: «Pedirles que vengan. Ellos ya vinieron una vez».',
              ops: [{ op: 'discover_clue', clue: 'agenda', detail: 'critico' }],
            },
            exito: {
              text: 'Todos los expedientes copiados comparten la misma fecha de nacimiento, el 17 de noviembre, y la misma firma médica: «Dr. S. Crowe». Y Hollow Halt no figura en ninguna guía.',
              ops: [{ op: 'discover_clue', clue: 'agenda', detail: 'detalle' }],
            },
            fallo: { text: 'Demasiados nombres, demasiadas fechas. Necesitaréis más tiempo y mejor luz.', ops: [{ op: 'advance_time', minutes: 10 }] },
          },
        },
      ],
    },
    {
      id: 'escritorio',
      zone: 'escritorio',
      pin: { x: 66.4, y: 41.6 },
      label: 'El escritorio',
      keywords: ['mesa', 'secante', 'pluma', 'tintero'],
      icon: '✒',
      map: { x: 50, y: 26 },
      view: { x: 31.33, y: 58.86 },
      description: 'Caoba, secante verde, tintero de cristal, una pluma apoyada en el borde. Todo alineado con escuadra.',
      actions: [
        {
          id: 'registrar',
          label: 'Registrar el escritorio',
          keywords: ['buscar en el escritorio', 'buscar entre los papeles', 'mirar el secante', 'examinar la mesa', 'mirar la pluma', 'mirar el tintero', 'levantar el secante'],
          kind: 'check',
          skills: ['buscar_examinar', 'investigacion_policial', 'investigacion_documental'],
          time: 10,
          outcomes: {
            critico: {
              text: 'En el secante, invertida, una anotación: «3:17 — Hollow». Bajo él, un recibo de la Sociedad de San Bartolomé. Y la pluma está húmeda… con tinta negra y fresca, no parda como la de la nota.',
              ops: [
                { op: 'discover_clue', clue: 'secante', detail: 'critico' },
                { op: 'discover_clue', clue: 'recibo_sociedad' },
                { op: 'private_message', to: 'reed', message: 'msg_reed_recibo' },
              ],
            },
            exito: {
              text: 'En el secante, invertida, se lee una anotación reciente: «3:17 — Hollow». Bajo el secante, un recibo de cuota de la Sociedad de San Bartolomé.',
              ops: [
                { op: 'discover_clue', clue: 'secante' },
                { op: 'discover_clue', clue: 'recibo_sociedad' },
                { op: 'private_message', to: 'reed', message: 'msg_reed_recibo' },
              ],
            },
            fallo: {
              text: 'Papeles, sellos, lacre. Lo único que llama la atención es un recibo de la Sociedad de San Bartolomé, y tardáis en dar con él.',
              ops: [{ op: 'advance_time', minutes: 5 }, { op: 'discover_clue', clue: 'recibo_sociedad' }, { op: 'private_message', to: 'reed', message: 'msg_reed_recibo' }],
            },
          },
        },
      ],
    },
    {
      id: 'archivo',
      zone: 'archivo',
      pin: { x: 50.2, y: 12.9 },
      label: 'El archivo',
      keywords: ['expedientes', 'estantería', 'carpetas', 'cintas rojas'],
      icon: '▥',
      map: { x: 10, y: 66 },
      view: { x: 13.5, y: 45.05 },
      description: 'Una estantería de expedientes atados con cinta roja, ordenados por año. Ocupa toda la pared.',
      actions: [
        {
          id: 'revisar',
          label: 'Revisar los expedientes',
          keywords: ['buscar en el archivo', 'mirar los documentos', 'leer los expedientes', 'examinar la estantería', 'buscar en las carpetas'],
          kind: 'check',
          skills: ['investigacion_documental', 'contabilidad', 'buscar_examinar'],
          time: 15,
          outcomes: {
            critico: {
              text: 'Encima de todo, un expediente reciente: «Josiah Marlowe. Asunto: herencia de sí mismo». Y al fondo, el primero de todos, de 1854, firmado por Frederick Wren con una firma idéntica a la de la invitación de esta noche.',
              ops: [{ op: 'discover_clue', clue: 'expediente_marlowe', detail: 'critico' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_marlowe' }],
            },
            exito: {
              text: 'Treinta y siete años de expedientes con la misma letra y la misma firma, sin un temblor. Encima de todo, uno reciente: «Josiah Marlowe. Consulta: 10 de noviembre de 1891. Asunto: herencia de sí mismo».',
              ops: [{ op: 'discover_clue', clue: 'expediente_marlowe', detail: 'detalle' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_marlowe' }],
            },
            fallo: {
              text: 'Os perdéis entre cintas rojas y escrituras de compraventa. Solo os llama la atención el expediente de encima: «Josiah Marlowe».',
              ops: [{ op: 'advance_time', minutes: 10 }, { op: 'discover_clue', clue: 'expediente_marlowe' }, { op: 'private_message', to: 'pembroke', message: 'msg_pembroke_marlowe' }],
            },
          },
        },
      ],
    },
    {
      id: 'chimenea',
      zone: 'chimenea',
      pin: { x: 63.3, y: 82.8 },
      label: 'La chimenea',
      keywords: ['cenizas', 'fuego', 'hogar'],
      icon: '♨',
      map: { x: 92, y: 45 },
      view: { x: 51.3, y: 66.38 },
      description: 'Una chimenea pequeña de hierro colado. Apagada.',
      actions: [
        {
          id: 'examinar',
          label: 'Remover las cenizas',
          keywords: ['mirar las cenizas', 'buscar en la chimenea', 'examinar la chimenea', 'buscar restos quemados', 'buscar papeles quemados'],
          kind: 'check',
          skills: ['buscar_examinar', 'investigacion_policial', 'ciencias_naturales'],
          time: 5,
          outcomes: {
            critico: {
              text: 'Entre las cenizas frías, un trozo de página de un registro de hotel: «…tel Meridian — habitación 17 — huésped: …». La tinta es la misma tinta parda de la nota.',
              ops: [{ op: 'discover_clue', clue: 'registro_quemado', detail: 'critico' }],
            },
            exito: {
              text: 'Las cenizas llevan días frías. Entre ellas, medio quemado, un trozo de página de un registro de hotel: «…tel Meridian — habitación 17 — huésped: …».',
              ops: [{ op: 'discover_clue', clue: 'registro_quemado', detail: 'detalle' }],
            },
            fallo: { text: 'Ceniza fría y compacta, de hace días. Nadie ha encendido aquí un fuego esta noche… y sin embargo el té está caliente.', ops: [{ op: 'discover_clue', clue: 'registro_quemado' }] },
          },
        },
      ],
    },
    {
      id: 'ventana',
      zone: 'ventana',
      pin: { x: 85.8, y: 50.0 },
      label: 'La ventana',
      keywords: ['cristales', 'calle', 'alféizar'],
      icon: '⊞',
      map: { x: 50, y: 6 },
      view: { x: 36.11, y: 36.74 },
      description: 'Una ventana de guillotina con el pestillo echado. Da a Hatton Row.',
      actions: [
        {
          id: 'mirar',
          label: 'Asomarse a la calle',
          keywords: ['mirar por la ventana', 'mirar a la calle', 'examinar la ventana', 'comprobar el pestillo de la ventana', 'abrir la ventana', 'mirar fuera'],
          kind: 'free',
          time: 2,
          result: {
            text: 'El pestillo está echado y el polvo del alféizar, intacto: nadie ha salido por aquí. Abajo, bajo una farola, un hombre con bombín mira hacia la ventana. Cuando os ve, se da la vuelta y se aleja sin prisa.',
            ops: [{ op: 'set_flag', key: 'vigilante', value: true }],
          },
        },
      ],
    },
    {
      id: 'puerta',
      zone: 'rellano',
      pin: { x: 35.4, y: 54.1 },
      label: 'La puerta',
      keywords: ['cerradura', 'llave de la puerta', 'pestillo'],
      icon: '⌂',
      map: { x: 50, y: 84 },
      view: { x: 94.94, y: 48.54 },
      description: 'La puerta del despacho. La llave estaba puesta por dentro.',
      actions: [
        {
          id: 'examinar',
          label: 'Examinar cerradura y llave',
          keywords: ['mirar la puerta', 'mirar la cerradura', 'mirar la llave', 'buscar marcas en la llave', 'examinar el pestillo'],
          hint: '¿Pudo alguien cerrar desde fuera?',
          kind: 'check',
          skills: ['investigacion_policial', 'cerrajeria', 'buscar_examinar'],
          time: 5,
          outcomes: {
            critico: {
              text: 'El paletón de la llave tiene arañazos de tenazas finas, el truco clásico para girar una llave desde fuera… pero están cubiertos de polvo y óxido. Son de hace años. Esta noche nadie cerró desde el pasillo.',
              ops: [{ op: 'discover_clue', clue: 'habitacion_cerrada', detail: 'critico' }],
            },
            exito: {
              text: 'El paletón de la llave tiene arañazos: marcas de unas tenazas finas, como las que usan los ladrones para girar una llave desde fuera. Alguien pudo cerrar desde el pasillo.',
              ops: [{ op: 'discover_clue', clue: 'habitacion_cerrada', detail: 'detalle' }],
            },
            fallo: { text: 'Llave puesta por dentro, doble vuelta, pestillo de la ventana echado. Una habitación cerrada sin salida.', ops: [{ op: 'discover_clue', clue: 'habitacion_cerrada' }] },
          },
        },
      ],
    },
    {
      id: 'telefono',
      zone: 'chimenea',
      pin: { x: 46.6, y: 88.3 },
      label: 'El teléfono',
      keywords: ['auricular', 'aparato', 'cable del teléfono'],
      icon: '☏',
      map: { x: 88, y: 76 },
      view: { x: 60.83, y: 43.6 },
      description: 'Un teléfono de pared de madera con campanillas de latón y un auricular colgado de su gancho.',
      actions: [
        {
          id: 'examinar',
          label: 'Examinar el teléfono',
          keywords: ['mirar el teléfono', 'mirar el cable', 'descolgar el teléfono', 'comprobar si hay línea', 'coger el auricular'],
          kind: 'check',
          skills: ['ciencias_naturales', 'buscar_examinar'],
          time: 3,
          outcomes: {
            exito: {
              text: 'El cable está cortado, polvoriento, con los contactos verdes de cardenillo: lleva años sin línea. En la placa, el número del abonado: Bloomsbury 317.',
              ops: [{ op: 'discover_clue', clue: 'telefono', detail: 'detalle' }],
            },
            fallo: { text: 'El cable está cortado y cubierto de polvo. Este teléfono no ha funcionado en años.', ops: [{ op: 'discover_clue', clue: 'telefono' }] },
          },
        },
      ],
    },
    {
      id: 'dobbs',
      zone: 'rellano',
      pin: { x: 18.9, y: 37.2 },
      label: 'Mr. Dobbs',
      keywords: ['portero', 'conserje', 'Abel'],
      icon: '☺',
      map: { x: 26, y: 94 },
      view: { x: 85.23, y: 51.76 },
      description: 'El portero espera en el rellano, con el quinqué en la mano y cara de querer estar en cualquier otra parte.',
      actions: [
        {
          id: 'interrogar',
          label: 'Interrogar al portero',
          keywords: ['hablar con el portero', 'preguntar a Dobbs', 'preguntar por Wren', 'pedir ayuda al portero', 'sonsacar al portero', 'ofrecer unas monedas al portero'],
          kind: 'check',
          skills: ['psicologia', 'empatia', 'persuasion', 'trato_social', 'investigacion_policial'],
          modifierHint: { modifier: 'ventaja', reason: 'Si le ofrecéis unas monedas o le tratasteis bien al abrir' },
          time: 10,
          outcomes: {
            critico: {
              text: '@dobbs:susurro «El señor Wren me pagó para que llevara yo mismo las invitaciones. Y me dijo una cosa rara: “Si no bajo, dígales que no abran la habitación”. Yo pensé que hablaba del despacho…».',
              ops: [{ op: 'discover_clue', clue: 'testimonio_dobbs', detail: 'critico' }],
            },
            exito: {
              text: '@dobbs:susurro «A eso de las nueve le oí hablar con una señora mayor, muy educada. Pero nadie subió, se lo juro». Baja la voz: «El señor Wren tiene ese despacho desde que yo era un crío. Y siempre ha tenido la misma cara».',
              ops: [{ op: 'discover_clue', clue: 'testimonio_dobbs', detail: 'detalle' }],
            },
            fallo: {
              text: '@dobbs:miedo «Subió a las ocho y nadie más ha subido. Yo no he visto nada, ¿eh? Nada de nada». No hay manera de sacarle más.',
              ops: [{ op: 'discover_clue', clue: 'testimonio_dobbs' }],
            },
          },
        },
      ],
    },
  ],

  // ======================================================================== SUCESOS
  events: [
    {
      id: 'llega_inspector',
      trigger: {
        any: [
          { doneCountAtLeast: 7 },
          { minutesAtLeast: 70 },
          { all: [{ flag: 'ruido' }, { doneCountAtLeast: 4 }] },
          { all: [{ flag: 'policia_avisada' }, { doneCountAtLeast: 4 }] },
        ],
      },
      beat: 'inspector',
    },
    {
      id: 'cambia_fotografia',
      trigger: {
        all: [
          { flag: 'inspector_se_fue' },
          { notFlag: 'foto_cambio' },
          { clue: 'fotografia' },
          { any: [{ minutesAtLeast: 110 }, { doneCountAtLeast: 12 }] },
        ],
      },
      beat: 'foto_cambia',
    },
  ],

  leave: {
    label: 'Dar por terminada la inspección del despacho',
    requires: { flag: 'inspector_se_fue' },
    beat: 'telefono_suena',
    essentialRecoveryText: 'Mientras recogéis, {actor} repara en lo que se os había pasado por alto:',
  },  exits: [
    { id: 'wren_a_yard', label: 'Bajar al sótano del viejo Scotland Yard', hint: 'Los Casos Especiales: el cajón que nadie quiere abrir.', scene: 'casos_especiales', arrive: '10:00', keywords: ['vamos a la policía', 'Scotland Yard', 'Casos Especiales', 'los archivos'] },
    { id: 'wren_a_larkfield', label: 'Ir al sanatorio de Larkfield', hint: 'Hampstead. Allí trabaja el Dr. Crowe, que firma todos los certificados.', scene: 'sanatorio_larkfield', arrive: '11:00', keywords: ['vamos al sanatorio', 'ir a ver a Crowe', 'Hampstead', 'Larkfield'] },
    { id: 'wren_a_club', label: 'Ir a la Sociedad de San Bartolomé', hint: 'St James’s. Un club que no figura en ninguna guía. Wren, sí, entre sus socios.', scene: 'san_bartolome', arrive: '17:00', keywords: ['vamos al club', 'ir a la Sociedad', 'San Bartolomé'] },
  ],
};
