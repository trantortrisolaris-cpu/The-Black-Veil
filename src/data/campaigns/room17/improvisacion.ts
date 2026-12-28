/**
 * Lo que cuenta el máster cuando alguien hace algo que no está en el guion:
 * primero lo propio de cada escena (qué se oye, a qué huele, qué hay en el
 * techo) y después lo que vale en cualquier sitio.
 *
 * Reglas: nada de aquí revela ni insinúa una pista concreta, ni nombra a los
 * investigadores (así basta una grabación por frase). `on` son familias o
 * sentidos de verbos de `understand/synonyms.ts`.
 */
import type { ImprovDef } from '../../../engine/narrative/content-schema';

const LOOK = ['percibir', 'tocar', 'arrastrar', 'abrir', 'quitar', 'esperar', 'encender', 'girar', 'llamar'];

/** Un sitio: lo que se oye, lo que se huele, lo que se ve sin buscar nada y sus cosas de decorado. */
function place(scene: string, o: { oir: string[]; oler: string[]; mirar: string[]; cosas: [id: string, keywords: string[], say: string | string[]][] }): ImprovDef[] {
  const scenes = [scene];
  return [
    { id: `${scene}/oir`, on: ['escuchar'], scenes, result: { say: o.oir, minutes: 1 } },
    { id: `${scene}/oler`, on: ['oler'], scenes, result: { say: o.oler, minutes: 1 } },
    { id: `${scene}/mirar`, on: ['percibir'], scenes, result: { say: o.mirar, minutes: 2 } },
    ...o.cosas.map(([id, keywords, say]): ImprovDef => ({ id: `${scene}/${id}`, on: LOOK, keywords, scenes, result: { say: [say].flat(), minutes: 1 } })),
  ];
}

const PLACES: ImprovDef[] = [
  ...place('despacho_wren', {
    oir: ['La lluvia en los cristales, el siseo del gas y nada más. En un despacho de notario siempre se oye un reloj. Aquí no.', 'Alguien contiene la respiración. Sois vosotros.'],
    oler: ['Cera, tinta y lana mojada. Y por debajo, muy leve, algo amargo que viene del escritorio.'],
    mirar: ['Todo está en su sitio, y eso es lo que inquieta. Nadie ordena así una habitación a la que piensa volver.', 'La lámpara tiembla y las sombras de las estanterías se mueven un poco más tarde que la luz.'],
    cosas: [
      ['techo', ['techo', 'arriba', 'lámpara', 'gas'], 'El techo es bajo, ahumado por años de lámpara de gas. Hay una mancha de humedad con forma de nada en particular. Cuanto más se mira, menos parece una mancha.'],
      ['suelo', ['suelo', 'alfombra', 'tablas', 'debajo de la alfombra'], 'La alfombra está gastada siempre en el mismo sitio, del escritorio a la ventana y vuelta. Alguien ha paseado mucho aquí.'],
      ['paredes', ['pared', 'papel pintado', 'cuadros', 'títulos'], 'Papel verde, títulos enmarcados, todos del mismo señor Wren y ninguno torcido. Al golpear la pared, suena a pared.'],
      ['silla', ['silla', 'sillón', 'butaca'], 'La silla conserva el hueco de quien se sentaba en ella. El cuero está frío.'],
      ['papelera', ['papelera', 'basura', 'cesto'], 'La papelera está vacía. Ni una viruta de lápiz.'],
      ['pluma', ['pluma', 'tinta', 'tintero', 'secante'], 'La pluma está limpia y seca. El secante, en cambio, ha trabajado mucho.'],
      ['cortina', ['cortina', 'cortinas', 'visillo'], 'Detrás de la cortina no hay nadie. Aun así, cuesta soltarla.'],
    ],
  }),
  ...place('casos_especiales', {
    oir: ['La caldera ronronea como un animal bien alimentado. Más allá de la luz, algo de papel se desliza y cae.'],
    oler: ['Carbón, papel húmedo y jengibre. Es, con diferencia, el sótano más acogedor de Londres.'],
    mirar: ['Cordeles, etiquetas, carpetas. Treinta años de cosas que no pasaron, por orden de llegada.', 'Las estanterías se pierden al fondo. La última lámpara queda dos filas antes que la última estantería.'],
    cosas: [
      ['techo', ['techo', 'tuberías', 'arriba', 'lámpara'], 'Tuberías que sudan y una lámpara que oscila sin que haya corriente. Alguien ha escrito en una viga, con tiza: «Cuidado con la cabeza». Alguien muy bajo, a juzgar por la altura.'],
      ['suelo', ['suelo', 'baldosas', 'polvo'], 'Hay un sendero sin polvo entre las estanterías. Va, viene y se detiene en los sitios más oscuros.'],
      ['cajas', ['cajas', 'cordel', 'etiquetas'], 'Etiquetas en tinta parda: «Lluvia de ranas, Croydon». «Mujer que estuvo en dos bodas». «Escobas». En esta última hay escobas.'],
      ['silla', ['silla', 'mostrador', 'tampón', 'sellos'], 'Diecinueve sellos de caucho, cada uno en su hueco. El más gastado dice «No procede».'],
    ],
  }),
  ...place('sanatorio_larkfield', {
    oir: ['Pasos de fieltro, una cucharilla, una página que se vuelve. Detrás de la puerta de cuero, alguien canturrea y se calla de golpe.', 'Se oye el viento en el páramo. Dentro, nadie levanta la voz. No hace falta prohibirlo.'],
    oler: ['Flores de invernadero y cera. Las flores tapan otra cosa: algo metálico, como una moneda en la boca.'],
    mirar: ['Todo es blanco y todo está limpio. La mirada resbala y no encuentra dónde quedarse.', 'Los pacientes sonríen un segundo después de que se los mire. Como si hubieran tenido que acordarse.'],
    cosas: [
      ['reloj', ['reloj', 'agujas', 'hora'], 'El reloj de la sala no tiene agujas. El tictac, en cambio, es puntualísimo.'],
      ['flores', ['flores', 'jarrón', 'rosas', 'rosales'], 'Las flores son frescas, pero las han cortado todas a la misma altura exacta. Con una regla, se diría.'],
      ['suelo', ['suelo', 'grava', 'encerado'], 'El suelo está tan encerado que devuelve la figura de quien lo pisa. Un poco más pálida.'],
      ['ventana', ['ventana', 'ventanal', 'vistas', 'páramo'], 'Desde la ventana se ve el páramo y, más abajo, el humo de Londres. Las ventanas se abren exactamente un palmo.'],
      ['pacientes', ['pacientes', 'enfermos', 'señor', 'periódico'], 'El hombre del periódico lo lee del revés, y pasa la página cuando su amigo se ríe. Entre los dos llevan la cuenta de las veces.'],
      ['techo', ['techo', 'paredes', 'pared', 'lámpara'], 'Blanco. Alguien ha repintado un rectángulo de la pared, del tamaño de una puerta. Más de una vez.'],
    ],
  }),
  ...place('san_bartolome', {
    oir: ['Fuego en las chimeneas y una alfombra que se traga los pasos. En algún comedor, una docena de cubiertos se deja sobre el plato a la vez.'],
    oler: ['Tabaco, cuero y consomé. Es el olor del dinero cuando lleva mucho tiempo cerrado.'],
    mirar: ['Los retratos os miran con educación. Uno tiene las manos cruzadas; juraríais que antes las tenía sobre las rodillas.', 'Butacas hundidas por gente que ya no está. Nadie las ha mullido.'],
    cosas: [
      ['techo', ['techo', 'lámpara', 'araña', 'velas'], 'Una araña de cristal, limpia, encendida entera. Diecisiete velas y un brazo vacío.'],
      ['suelo', ['suelo', 'alfombra'], 'La alfombra es tan gruesa que dentro de ella se podría perder un gato. Quizá se haya perdido.'],
      ['silla', ['silla', 'butaca', 'sofá', 'sillón'], 'Está tibia. No había nadie sentado.'],
      ['bar', ['botella', 'licor', 'brandy', 'coñac', 'vaso'], 'El brandy es excelente y mucho más viejo que quien lo prueba. En la etiqueta, a lápiz, alguien ha escrito: «Para cuando vuelvan».'],
      ['chimenea', ['chimenea', 'fuego', 'leña', 'atizador'], 'El fuego arde igual en todas las chimeneas. Los mismos troncos, la misma llama inclinada. Da un poco de sueño.'],
      ['ventana', ['ventana', 'cortina', 'calle'], 'Tras el terciopelo, la calle. Los cocheros miran hacia aquí y ninguno se acerca.'],
    ],
  }),
  ...place('caseta_bell', {
    oir: ['El agua en la tetera, el viento en los cables y, muy lejos, algo que podría ser un tren. O el viento, otra vez.'],
    oler: ['Humo de leña, té fuerte y aceite de engrasar. Dan ganas de quedarse.'],
    mirar: ['Cada cosa cuelga de su clavo y cada clavo tiene su sombra pintada en la pared. Aquí no se ha perdido nada en la vida.'],
    cosas: [
      ['ventana', ['ventana', 'cristal', 'fuera', 'niebla', 'río'], 'Fuera, la vía muerta y la niebla del río. Los raíles brillan un poco. Para brillar, algo tiene que pasar por encima.'],
      ['techo', ['techo', 'farol', 'lámpara', 'gorra'], 'Del techo cuelga un farol encendido en pleno día. Está muy limpio y muy a mano.'],
      ['suelo', ['suelo', 'tablas'], 'Las tablas tiemblan, apenas. La taza que hay junto a la pared se ha movido un dedo desde que entrasteis.'],
      ['estufa', ['estufa', 'fuego', 'carbón'], 'La estufa está al rojo. Por mucho que uno se acerque, el frío se queda siempre en la espalda.'],
      ['reloj', ['reloj', 'hora'], 'El reloj de la caseta va bien. Bell lo pone en hora todos los días, y todos los días, a las tres y diecisiete, se le para un minuto.'],
    ],
  }),
  ...place('tren_nocturno', {
    oir: ['El traqueteo cambia de compás cada diecisiete golpes. Una vez que se ha notado, ya no se puede dejar de notar.', 'En el compartimento de al lado alguien se ríe por lo bajo. El compartimento de al lado está vacío.'],
    oler: ['Terciopelo viejo, carbón y colonia de caballero. Debajo, muy tenue, olor a flores de entierro.'],
    mirar: ['Las lámparas se balancean todas a la vez. Menos una. Conviene no mirar esa.', 'Madera oscura, redecillas para el equipaje y los asientos numerados. Los números no van seguidos.'],
    cosas: [
      ['ventanilla', ['fuera', 'paisaje', 'campo', 'árbol'], 'Un campo blanco y un árbol. Al rato, un campo blanco y un árbol.'],
      ['asientos', ['asiento', 'terciopelo', 'butaca'], 'El terciopelo está hundido y tibio. Al levantar la mano, tarda en volver a su sitio, como si alguien se resistiera a irse.'],
      ['techo', ['techo', 'lámpara', 'rejilla', 'redecilla'], 'En la redecilla hay un paraguas, un guante y una hogaza de pan. El pan está recién hecho.'],
      ['freno', ['tiro del freno', 'tirar del freno', 'tiro del cordón', 'freno', 'cordón', 'alarma', 'palanca'], 'Al tirar del cordón de alarma se oye una campanilla, lejos, muy delante. Nadie acude. El tren, si acaso, acelera un poco.'],
      ['suelo', ['suelo', 'moqueta', 'alfombra'], 'Hay barro reciente en la moqueta. Son huellas de botas. De vuestras botas, y van en la otra dirección.'],
    ],
  }),
  ...place('ashcombe_hollow', {
    oir: ['La casa cruje como crujen las casas cuando se acuestan. Arriba, alguien arrastra una silla, se lo piensa y la deja donde estaba.', 'Un piano, una sola nota. Nadie en el salón de música.'],
    oler: ['Jabón, leña y sopa. Huele a casa. No a esta: a la vuestra.'],
    mirar: ['Todo está preparado. Eso es lo que cuesta mirar: que estuviera preparado antes de que decidierais venir.', 'Las sábanas de los retratos se hinchan un poco, y se deshinchan. Todas a la vez.'],
    cosas: [
      ['abrigos', ['abrigo', 'abrigos', 'percha'], 'Son los vuestros. Tienen vuestros remiendos. En una manga hay un hilo suelto que, en la que lleváis puesta, todavía no se ha soltado.'],
      ['suelo', ['suelo', 'alfombra', 'baldosas'], 'El suelo está recién fregado y aún húmedo. Vuestras huellas ya estaban en él.'],
      ['techo', ['techo', 'lámpara', 'araña'], 'Demasiado alto para una casa vista desde fuera. La lámpara se apaga una fracción de segundo cada vez que alguien parpadea.'],
      ['ventana', ['ventana', 'cortina', 'jardín', 'fuera'], 'Fuera hay césped, un camino y la verja. Alguien, junto a la verja, mira hacia esta ventana. Lleva vuestro sombrero.'],
      ['espejo', ['espejo', 'reflejo'], 'El espejo devuelve la habitación, y a vosotros en ella. Está bien. Hay la gente que tiene que haber. Contadla otra vez.'],
      ['escalera', ['escalera', 'peldaños', 'barandilla'], 'Diecisiete peldaños al subir. Al bajar, algunos cuentan dieciocho.'],
      ['paredes', ['pared', 'papel pintado'], 'El papel de la pared está tibio. Al apoyar la oreja se oye algo parecido al mar, o a mucha gente dormida.'],
    ],
  }),
  ...place('habitacion_17', {
    oir: ['Nada. Ni la calle, ni la casa, ni el propio pulso. Es un silencio que está escuchando.'],
    oler: ['Colodión, sábanas limpias y tinta. El olor exacto de una fotografía antes de secarse.'],
    mirar: ['Una habitación de hotel como todas. Hay que apartar la vista para acordarse de cómo era.', 'Las esquinas no terminan de encajar. Solo se nota si uno intenta recordar la de hace un momento.'],
    cosas: [
      ['techo', ['techo', 'grietas', 'lámpara'], 'Las grietas del techo dibujan un plano. Es el de esta habitación, con unas figuras de pie en el centro. El número coincide.'],
      ['suelo', ['suelo', 'alfombra', 'tablas', 'debajo de la cama'], 'Debajo hay suelo, y debajo del suelo suena a hueco. A mucho hueco.'],
      ['paredes', ['pared', 'paredes', 'papel pintado'], 'La pared cede un poco bajo la mano, como el costado de alguien que respira dormido.'],
      ['silla', ['silla'], 'Es una silla corriente. Da la impresión de que lleva mucho tiempo esperando precisamente a alguien, y de que no le importaría conformarse.'],
      ['armario', ['armario', 'ropa', 'perchas'], 'No hay armario. Alguno de vosotros habría jurado que lo había.'],
    ],
  }),
  ...place('despacho_vispera', {
    oir: ['El reloj. Es la primera vez que lo oís andar, y es un sonido feísimo, metálico y puntual. Se le coge cariño enseguida.'],
    oler: ['Cera y tinta, como entonces. Todavía no huele a lana mojada. Eso lo traeréis vosotros dentro de un rato.'],
    mirar: ['Está todo casi como lo recordáis. La diferencia entre las dos cosas es exactamente lo que habéis venido a hacer.'],
    cosas: [
      ['techo', ['techo', 'lámpara', 'gas'], 'La mancha de humedad del techo no está. Todavía.'],
      ['suelo', ['suelo', 'alfombra'], 'La alfombra está gastada del escritorio a la ventana. Os sorprendéis caminando justo por ahí.'],
      ['silla', ['silla', 'sillón', 'butaca'], 'El asiento aún está tibio. El señor Wren acaba de levantarse de él, hace treinta y siete años o hace un minuto.'],
      ['paredes', ['pared', 'cuadros', 'títulos'], 'La pared por la que habéis salido vuelve a ser una pared. Suena a pared. Conviene no golpearla demasiado.'],
    ],
  }),
  ...place('huesped_dieciocho', {
    oir: ['Muchas personas respirando al mismo tiempo. Entran, esperan, salen. Es difícil no acompasarse con ellas.'],
    oler: ['Escarcha, colodión y humo de locomotora. Así huele una noche que lleva treinta y siete años sin terminar.'],
    mirar: ['La casa, las tres filas, la cámara. Todo está quieto como están quietas las cosas cuando alguien va a decir «ya».'],
    cosas: [
      ['cielo', ['cielo', 'luna', 'estrellas', 'arriba'], 'Hay estrellas, y todas están movidas, como en una fotografía en la que tembló la mano.'],
      ['cesped', ['hierba', 'césped', 'suelo', 'escarcha'], 'La hierba está helada y se quiebra al pisarla. Detrás de vosotros no quedan huellas.'],
      ['casa', ['casa', 'fachada', 'ventanas'], 'Hay luz en todas las ventanas menos en una. Es del segundo piso. A veces la ventana oscura es otra.'],
      ['reloj', ['reloj', 'hora'], 'Las tres y diecisiete. El segundero tiembla, como si empujara una puerta.'],
    ],
  }),
  ...place('tren_de_vuelta', {
    oir: ['Pájaros. Una vaca. El vapor de una locomotora que tiene ganas de irse. Son ruidos muy corrientes, y se agradecen.'],
    oler: ['Hierba mojada y pan. En algún sitio, cerca, alguien está haciendo el desayuno por razones completamente normales.'],
    mirar: ['Un prado, una vía, el sol que sube. Hay que mirarlo un rato para creerse que no esconde nada.'],
    cosas: [
      ['cielo', ['cielo', 'sol', 'nubes', 'amanecer'], 'El sol sale por donde debe y a la velocidad que debe. Alguien suspira.'],
      ['vacas', ['vaca', 'vacas', 'prado', 'hierba'], 'La vaca os mira, mastica y pierde el interés. Es, con mucho, el encuentro más tranquilo de la semana.'],
      ['reloj', ['reloj', 'hora'], 'El minutero se mueve. Os quedáis mirándolo más de lo que se considera educado.'],
    ],
  }),
];

const lose = (n: number) => ({ op: 'adjust' as const, target: '$actor', stat: 'hp' as const, delta: -n });
const calm = { op: 'adjust' as const, target: '$actor', stat: 'stability' as const, delta: 1 };
const shaken = { op: 'adjust' as const, target: '$actor', stat: 'stability' as const, delta: -1 };

/** Lo que vale en cualquier escena. */
const ANYWHERE: ImprovDef[] = [
  { id: 'solo/hablar', on: ['hablar', 'mentir'], company: false, result: { minutes: 1, say: ['Nadie contesta. Aquí no hay nadie más que vosotros, que se sepa.', 'Las palabras se quedan en el aire un momento de más, como si alguien las estuviera apuntando.'] } },
  { id: 'llamar', on: ['llamar', 'golpear'], result: { minutes: 1, say: ['Tres golpes. El eco devuelve cuatro.', 'El ruido se extiende, se apaga, y deja detrás un silencio más atento que el de antes.'] } },
  { id: 'gritar', on: ['cantar'], keywords: ['gritar', 'grito', 'chillar', 'voz'], result: { minutes: 1, say: ['El grito sale más pequeño de lo previsto. Cuando se apaga, algo que hacía ruido ha dejado de hacerlo.'], ops: [shaken] } },
  { id: 'cantar', on: ['cantar'], result: { minutes: 2, say: ['Es una melodía cualquiera, de las que se pegan. A mitad de la segunda estrofa os dais cuenta de que nadie sabe dónde la aprendió.', 'Por un momento la noche parece una noche corriente. Se agradece.'], ops: [calm] } },
  { id: 'esperar', on: ['esperar'], result: { minutes: 10, say: ['Pasa el tiempo. Diez minutos, quizá. No ocurre nada, y ocurre despacio.', 'Esperáis. La espera también os observa a vosotros.', 'Un rato de quietud. Las manos dejan de temblar; los pensamientos, no del todo.'] } },
  { id: 'dormir', on: ['dormir'], result: { minutes: 20, say: ['Cerrar los ojos es fácil. Al abrirlos han pasado veinte minutos y alguien os ha tapado con un abrigo. Nadie del grupo ha sido.'] } },
  { id: 'rezar', on: ['rezar'], result: { minutes: 3, say: ['Las palabras de siempre, dichas en voz baja. No cambian nada de lo que hay alrededor. Cambian un poco a quien las dice.'], ops: [calm] } },
  { id: 'invocar', on: ['invocar'], result: { minutes: 3, say: ['Las palabras suenan bien. Demasiado bien. La llama más cercana se inclina hacia quien habla, y luego se endereza, como si se lo hubiera pensado mejor.'], ops: [shaken] } },
  { id: 'beber', on: ['beber', 'probar'], result: { minutes: 2, say: ['Un trago basta. Calienta un poco, y sabe a que hay cosas que es mejor no probar dos veces en una noche así.'] } },
  { id: 'fumar', on: ['peinar'], keywords: ['fumar', 'pipa', 'cigarro', 'cigarrillo', 'tabaco', 'puro'], result: { minutes: 5, say: ['El humo sube recto, se detiene a la altura de los ojos y se va hacia un lado, contra la corriente.'], ops: [calm] } },
  { id: 'escribir', on: ['escribir'], result: { minutes: 5, say: ['Queda escrito. Puesto en el papel parece menos extraño, y eso, bien pensado, es lo preocupante.', 'La punta corre sobre el papel. Conviene anotar las cosas esta noche. La memoria anda poco de fiar.'] } },
  { id: 'fotografiar', on: ['fotografiar'], result: { minutes: 6, say: ['Un fogonazo de magnesio, y la oscuridad vuelve con manchas verdes. Habrá que esperar a revelarla para saber cuántos salís.'] } },
  { id: 'encender', on: ['encender'], result: { minutes: 1, say: ['La llama prende a la segunda. Las sombras retroceden un paso y se quedan ahí, esperando.', 'Un poco más de luz. Todo sigue donde estaba. Casi se echa de menos no verlo.'] } },
  { id: 'apagar', on: ['apagar'], result: { minutes: 1, say: ['La luz se apaga. En la oscuridad se cuentan las respiraciones, y durante un instante la cuenta no sale. Alguien vuelve a encenderla.'], ops: [shaken] } },
  { id: 'quemar', on: ['quemar'], check: { label: 'Prender fuego sin que se note', stats: ['agilidad', 'sigilo'], exito: { minutes: 3, say: ['Arde deprisa, con una llama limpia, y queda un puñado de ceniza que cabe en la mano. Nadie más parece haberlo olido.'] }, fallo: { minutes: 6, ops: [lose(1)], say: ['La llama sube más de la cuenta. La apagáis a pisotones, entre toses, con una manga chamuscada y los dedos doloridos.'] } } },
  {
    id: 'romper', on: ['romper', 'forzar', 'derribar'],
    check: { label: 'Romperlo por la fuerza', stats: ['fisico', 'atletismo'],
      exito: { minutes: 3, say: ['Cede con un crujido seco. El ruido ha llegado lejos, y detrás solo había lo que suele haber detrás de las cosas: polvo.', 'Se parte a la primera. Queda un destrozo considerable y ninguna respuesta, pero alguien se ha quedado muy a gusto.'] },
      fallo: { minutes: 4, ops: [lose(1)], say: ['Aguanta. El hombro que lo ha intentado, bastante menos. El golpe se ha oído en toda la casa, o en lo que haga aquí las veces de casa.'] } },
  },
  {
    id: 'saltar', on: ['saltar'],
    check: { label: 'Trepar sin caerse', stats: ['atletismo', 'agilidad'],
      exito: { minutes: 3, say: ['Arriba, con más dignidad de la esperada. Desde aquí se ve lo mismo, pero más pequeño. Y se baja sin romperse nada.'] },
      fallo: { minutes: 4, ops: [lose(1)], say: ['Un pie no encuentra lo que buscaba. La caída es corta, ruidosa y poco heroica.'] } },
  },
  {
    id: 'esconderse', on: ['ocultar'],
    check: { label: 'Esconderse sin hacer ruido', stats: ['sigilo'],
      exito: { minutes: 3, say: ['Un rincón, una sombra, y de pronto hay uno menos a la vista. Nadie pregunta. Desde ahí se oye todo mucho mejor.'] },
      fallo: { minutes: 2, say: ['Asoma un zapato, y luego un codo. Es un escondite magnífico para alguien bastante más pequeño.'] } },
  },
  {
    id: 'robar', on: ['robar'],
    check: { label: 'Que nadie lo vea', stats: ['sigilo', 'agilidad'],
      exito: { minutes: 2, say: ['La mano va y vuelve como si no hubiera ido. En el bolsillo pesa más de lo que debería.'] },
      fallo: { minutes: 2, say: ['Tintinea. Por supuesto que tintinea. Todo vuelve a su sitio con mucha naturalidad y las orejas coloradas.'] } },
  },
  {
    id: 'huir', on: ['marchar'], keywords: ['huir', 'correr', 'escapar', 'largarse', 'pirarse'],
    result: { minutes: 3, say: ['Unos pasos deprisa, y luego la pregunta de siempre: ¿hacia dónde? Volvéis sin comentarlo. Marcharse de verdad tendréis que decidirlo entre todos.'] },
  },
  { id: 'atacar', on: ['atacar'], company: false, result: { minutes: 1, say: ['El golpe no encuentra a nadie. Lo que sea que hay aquí no está a la altura de los puños.'] } },
  { id: 'curar', on: ['curar'], check: { label: 'Atender la herida', stats: ['primeros_auxilios', 'medicina'], exito: { minutes: 10, ops: [{ op: 'adjust', target: '$actor', stat: 'hp', delta: 1 }], say: ['Agua, un pañuelo limpio y manos tranquilas. No es un hospital, pero el dolor baja la voz.'] }, fallo: { minutes: 10, say: ['El vendaje queda torcido y flojo. Al menos, la intención ha sido buena, y se dice en voz alta para que conste.'] } } },
  { id: 'pagar', on: ['pagar', 'dar'], company: false, result: { minutes: 1, say: ['No hay a quién dárselo. El dinero, esta noche, parece una costumbre de otro sitio.'] } },
  { id: 'recordar', on: ['recordar'], result: { minutes: 3, say: ['Hay algo ahí, en la punta de la memoria: una voz, un pasillo, una luz color sepia. Al intentar mirarlo de frente, se aparta.', 'Se recuerda mejor lo que ha pasado esta noche que lo que pasó el mes pasado. Eso debería ser normal. No lo parece.'] } },
  { id: 'medir', on: ['medir'], result: { minutes: 5, say: ['Pasos, palmos, una cuenta en el margen de un papel. La segunda medida no coincide con la primera por muy poco. Por demasiado poco para discutirlo.'] } },
  { id: 'limpiar', on: ['peinar'], result: { minutes: 5, say: ['Unos minutos dedicados a algo sencillo. El mundo no mejora, pero queda más presentable.'] } },
  { id: 'cavar', on: ['cavar'], result: { minutes: 10, say: ['Diez minutos de esfuerzo y las uñas negras. Lo que hay debajo es más de lo mismo, y está muy frío.'] } },
  { id: 'cerrar', on: ['cerrar'], result: { minutes: 1, say: ['Cerrado. Al cabo de un momento, el pestillo se acomoda solo con un chasquido, como quien se arropa.'] } },
  { id: 'girar', on: ['girar', 'activar'], result: { minutes: 1, say: ['Se resiste, cede un poco y vuelve a su sitio. Nada se abre. Nada se ilumina. Alguien parece un poco decepcionado.'] } },
  { id: 'arrastrar', on: ['arrastrar'], result: { minutes: 3, say: ['Se arrastra con un gemido largo de madera. Detrás hay una marca en el suelo, polvo, y la sensación de haber molestado.'] } },
  { id: 'tocar', on: ['tocar'], keywords: ['pared', 'paredes', 'suelo', 'puerta', 'mesa', 'cristal', 'silla'], result: { minutes: 1, say: ['Está frío. Más de lo que el tacto esperaba. La mano se retira sola, antes de que nadie se lo pida.'] } },
  { id: 'comer', keywords: ['me como', 'nos comemos', 'comer', 'comerme', 'merendar', 'cenar', 'desayunar'], result: { minutes: 3, say: ['Se mastica despacio. Sabe a lo que tiene que saber, y eso, a estas alturas, ya es una buena noticia.'] } },
  { id: 'bailar', on: ['cantar'], keywords: ['bailar', 'bailo', 'baile', 'vals'], result: { minutes: 2, say: ['Unos pasos de baile, sin música. Durante un compás entero, juraríais que la había.'], ops: [calm] } },
  { id: 'reir', on: ['cantar'], keywords: ['reír', 'río', 'reírme', 'risa', 'carcajada'], result: { minutes: 1, say: ['La risa sale sola, un poco demasiado alta. Se corta de golpe, y todos fingen que ha terminado sola.'] } },
  { id: 'llorar', on: ['cantar'], keywords: ['llorar', 'lloro', 'lágrimas'], result: { minutes: 2, say: ['Nadie dice nada. Alguien ofrece un pañuelo, y es lo más sensato que se ha hecho en toda la noche.'], ops: [calm] } },
  { id: 'gesto', keywords: ['guiño', 'guiñar', 'sonrío', 'sonreír', 'encojo', 'cruzo de brazos', 'ceño', 'asiento con la cabeza', 'niego con la cabeza', 'suspiro', 'reverencia', 'mueca'], result: { minutes: 1, say: ['El gesto queda en el aire. Alguien lo ha visto. No siempre es fácil saber quién.', 'Un gesto pequeño. En una noche así, los gestos pequeños se notan mucho.'] } },
  { id: 'estornudar', keywords: ['estornudo', 'estornudar', 'toso', 'toser', 'bostezo', 'bostezar', 'carraspeo'], result: { minutes: 1, say: ['El sonido rebota más de lo que debería. Desde algún sitio, muy bajito, alguien dice «salud».'] } },
  { id: 'probarse', keywords: ['me pruebo', 'me pongo el', 'me pongo la', 'me pongo los', 'me pongo las', 'probarme', 'ponerme'], result: { minutes: 2, say: ['Queda casi bien. Un poco estrecho de hombros, como si la última persona que lo llevó no se hubiera ido del todo.'] } },
  { id: 'lanzar', keywords: ['lanzo', 'lanzar', 'tiro el', 'tiro la', 'tiro un', 'tiro una', 'arrojo', 'arrojar'], result: { minutes: 1, say: ['Vuela, cae y hace mucho más ruido del que prometía. Al ir a buscarlo, está un palmo más allá de donde cayó.'] } },
  { id: 'musica', keywords: ['piano', 'violín', 'órgano', 'guitarra'], result: { minutes: 3, say: ['Unas notas sueltas. La última sigue sonando un poco después de que nadie la toque.'] } },
  // Último recurso, por id: ver `anything` en engine/improv.
  { id: 'no_esta', result: { minutes: 1, say: ['Se busca con la mirada y no aparece. Aquí no hay nada así. O todavía no.', 'No está. Quizá estuvo. Hay sitios que se vacían justo antes de que uno pregunte.', 'Nada parecido a la vista. Convendría fijarse en lo que sí está.'] } },
  { id: 'sin_respuesta', company: false, result: { minutes: 1, say: ['La pregunta se queda flotando. Nadie la recoge.', 'Buena pregunta. La noche toma nota y no contesta.'] } },
  { id: 'cualquiera', result: { minutes: 2, say: ['Se intenta, con toda la convicción posible. No cambia nada que se pueda señalar con el dedo.', 'Hecho. Durante un momento parece que va a servir de algo. Luego todo sigue exactamente igual, y eso también es una respuesta.', 'No sale como se esperaba. Tampoco sale mal. Simplemente, esta noche no estaba esperando eso.', 'Los demás miran, sin decir nada. Alguien asiente despacio, como si tuviera sentido.'] } },
];

export const IMPROV: ImprovDef[] = [...PLACES, ...ANYWHERE];
