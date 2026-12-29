# Ilustraciones

Todos los huecos de los cinco actos tienen ya su ilustración: retratos, planos cenitales de las once escenas, momentos, objetos y documentos, además de la panorámica de 360° del despacho. Los de los actos II–V están listados más abajo; `npm test` dice cuáles faltan. Esta lista sirve para saber dónde aparece cada una y para sustituirla si se quiere otra.

**Cómo están hechas**: son escenas 3D propias, modeladas por código e iluminadas con [Blender](https://www.blender.org/), con un acabado pictórico posterior (pinceladas, niebla, halo, grano). Los scripts están en `scripts/art/`. Las figuras humanas parten de la malla base de MakeHuman/MPFB, con licencia CC0; peinados, ropa, mobiliario y decorados son originales. Ningún personaje reproduce a una persona real.

La app muestra ilustraciones **incluidas en el propio paquete**: funcionan sin conexión y no cuestan nada al jugar. Cada imagen tiene un **hueco** con un nombre fijo. Si una imagen falta, la app funciona igual, sin ella.

> ⚠️ Este documento contiene spoilers de toda la campaña.

## Cómo añadir una ilustración

1. Crea o encarga la imagen siguiendo la guía de estilo de abajo.
2. Expórtala en **WebP** (calidad 75–85) con el tamaño indicado. Máximo **600 KB**, idealmente menos de 350 KB.
3. Guárdala en `src/assets/art/<carpeta>/<id>.webp` con el nombre exacto de la tabla. Por ejemplo, `src/assets/art/momentos/inspector.webp`.
4. `npm test` comprueba que el nombre corresponde a un hueco y que no pesa demasiado. `npm run build` la incluye en la app y en el APK.

No hace falta tocar código. También valen `.png`, `.jpg` y `.avif`, pero WebP pesa menos.

## Guía de estilo

- **Época**: Londres, noviembre de 1891. Luz de gas, niebla, lluvia, interiores de caoba y papel pintado.
- **Técnica**: pintura al óleo oscura con aire de grabado victoriano. Claroscuro marcado, grano de papel, bordes en sombra (viñeta).
- **Paleta** (la misma de la app): carbón `#141311`, verde botella `#1f3b2d`, burdeos `#5a1a22`, sepia `#8a6a45`, marfil `#efe6d2` y latón `#c2a35a`. Sin colores saturados.
- **Tono**: inquietud contenida. El horror se sugiere, no se muestra: nada de monstruos ni sangre explícita.
- **Sin texto** dentro de la imagen. Los letreros, nombres y documentos los pone la app.
- **Obra original**: personajes inventados. Ningún parecido con actores, personas reales ni personajes de otras obras.
- **Encuadre**: lo importante debe quedar en el centro. La app recorta un poco los bordes y oscurece la parte inferior para fundir la imagen con el texto.

### Formatos

| Carpeta | Proporción | Tamaño recomendado |
|---|---|---|
| `portada/portada` | 3:4 vertical | 900 × 1200 |
| `portada/introduccion`, `escenas/`, `momentos/`, `elementos/`, `documentos/` | 4:3 horizontal | 1200 × 900 |
| `personajes/`, `investigadores/` | 3:4 vertical (retrato) | 600 × 800 |

Los retratos se muestran recortados en óvalo (camafeo): deja aire alrededor de la cabeza.

### Coletilla de estilo para generadores de imágenes

Si usas un generador de imágenes, añade esto al final de cada encargo (en inglés suelen funcionar mejor):

> *Victorian London 1891, dark oil painting with engraving texture, gaslight chiaroscuro, muted palette of charcoal, bottle green, burgundy, sepia and ivory, subtle film grain, vignette, unsettling quiet atmosphere, no text, no letters, original characters*

## Huecos del Capítulo I

### Portada e introducción

| Archivo | Qué se ve | Encargo (inglés) |
|---|---|---|
| `portada/portada.webp` | Portada de la app: un velo negro sobre una puerta con un 17, en la niebla. | *A black veil hanging over a door marked with the number 17, foggy Victorian corridor, single gas lamp* |
| `portada/introduccion.webp` | Hatton Row de noche bajo la lluvia; cinco o seis siluetas frente al portal del n.º 9. | *Rainy Bloomsbury street at night, gas lamps in fog, a small group of strangers in coats waiting at the door of number 9* |

### Escena: el despacho de Wren

| Archivo | Qué se ve | Encargo (inglés) |
|---|---|---|
| `escenas/despacho_wren.webp` | Vista general del despacho: escritorio de caoba con lámpara de gas, archivo, chimenea apagada y ventana con lluvia. Se usa si un momento no tiene imagen propia. | *Small meticulous notary office, mahogany desk with green blotter and gas lamp, wall of files tied with red ribbon, cold iron fireplace, rain on sash window, nobody present* |

| `escenas/panorama_despacho.webp` | Panorámica de 360° × 78° del despacho (3600 × 780). El jugador la recorre con el dedo y toca los objetos; sus posiciones (`view`, en %) están en la escena y las calcula `scripts/art/pano.py`. | — |

### Tablero y secretos

| Archivo | Contenido |
|---|---|
| `escenas/plano_despacho.webp` | Plano cenital del despacho y el rellano (1600 × 1200). Las zonas de la escena están en % sobre esta imagen (`scripts/art/plano.py`) |
| `privadas/foto_a.webp`, `foto_b.webp`, `foto_otros.webp` | Las tres versiones de la fotografía que ve cada móvil (`scripts/art/fotos.py`) |

### Momentos

| Archivo | Qué se ve | Encargo (inglés) |
|---|---|---|
| `momentos/llegada.webp` | Rellano estrecho. El portero sostiene un quinqué ante una puerta de cristal esmerilado iluminada por dentro. | *Narrow staircase landing, elderly porter holding an oil lamp before a frosted glass office door lit from inside, wet coats* |
| `momentos/despacho.webp` | El despacho vacío visto desde la puerta: taza humeante, fotografía enmarcada boca arriba y una hoja doblada. | *Empty notary office seen from the doorway, steaming teacup, framed photograph lying face up beside a folded note, stopped wall clock* |
| `momentos/inspector.webp` | Un inspector de unos 50 años, bigote encerado y gabardina empapada, en el umbral. | *Tired police inspector in his fifties with waxed moustache and soaked overcoat standing in a doorway, hat on, rain dripping* |
| `momentos/tras_inspector.webp` | Pasos que se alejan; la puerta entreabierta, el rellano en penumbra. | *Office door left ajar, dark landing beyond, wet footprints fading on the floorboards* |
| `momentos/foto_cambia.webp` | Manos enguantadas que sostienen un marco dorado; el reflejo del cristal no cuadra. | *Gloved hands holding a gilded photo frame, the glass reflecting faces that are not in the room* |
| `momentos/tras_fotografia.webp` | La lámpara parpadea; sombras largas de los presentes en la pared. | *Flickering gas lamp, long shadows of several people cast on wallpaper, nobody speaking* |
| `momentos/telefono_suena.webp` | Un teléfono de pared de madera con campanillas de latón, el auricular temblando en su gancho. | *Wooden wall telephone with brass bells ringing in a dark office, receiver trembling on its hook, cable cut* |
| `momentos/fin.webp` | La calle de madrugada, el grupo alejándose bajo la lluvia con un paquete envuelto en papel. | *Small group walking away down a foggy street before dawn, one carrying a parcel wrapped in brown paper* |

### Elementos del despacho

| Archivo | Qué se ve | Encargo (inglés) |
|---|---|---|
| `elementos/nota.webp` | Hoja doblada sobre el secante verde, junto a una pluma. | *Folded sheet of paper on a green desk blotter beside a dip pen, close-up* |
| `elementos/fotografia.webp` | Fotografía de grupo de 1854 en un marco dorado: 18 personas ante una casa de campo. Los rostros no se distinguen. | *Antique 1850s group photograph in a gilded frame, eighteen guests posing before a country house, faces blurred* |
| `elementos/marco.webp` | Reverso del marco: cartón sujeto con clavitos, madera desconchada. | *Back of a gilded picture frame, cardboard backing held by tiny nails, chipped gilt wood* |
| `elementos/taza.webp` | Taza de porcelana blanca con filete dorado, humeando. | *White porcelain teacup with gold rim, faint steam rising, dark tea* |
| `elementos/reloj.webp` | Reloj de pared de caoba parado a las tres y diecisiete. | *Mahogany wall clock with brass pendulum stopped at 3:17* |
| `elementos/cajon.webp` | Cajón central del escritorio con cerradura de latón. | *Locked central drawer of a mahogany desk with small brass lock* |
| `elementos/escritorio.webp` | Escritorio ordenado con escuadra: tintero, secante y plumas alineadas. | *Obsessively tidy mahogany desk, glass inkwell, blotter and pens aligned with a set square* |
| `elementos/archivo.webp` | Estantería de expedientes atados con cinta roja, por años. | *Floor-to-ceiling shelves of legal files tied with red ribbon, labelled by year* |
| `elementos/chimenea.webp` | Chimenea pequeña de hierro colado, apagada, con papel quemado entre las cenizas. | *Small cold cast-iron fireplace, grey ashes with a half-burned page* |
| `elementos/ventana.webp` | Ventana de guillotina con el pestillo echado; lluvia y farolas en la niebla. | *Latched sash window streaked with rain, gas lamps blurred in fog outside* |
| `elementos/puerta.webp` | Puerta con cristal esmerilado vista desde dentro; la llave puesta. | *Inside of an office door with frosted glass panel, key still in the lock* |
| `elementos/telefono.webp` | Teléfono de pared de madera con campanillas de latón. | *Wooden wall-mounted telephone with twin brass bells and hanging earpiece* |
| `elementos/dobbs.webp` | El portero en el rellano, quinqué en mano. | *Nervous elderly porter with wool scarf and unlit pipe holding an oil lamp on a landing* |

### Personajes (retratos 3:4)

Cuando un personaje habla en la narración, su retrato aparece junto al párrafo.

| Archivo | Personaje | Encargo (inglés) |
|---|---|---|
| `personajes/hargreaves.webp` | Inspector Miles Hargreaves, 50 años. | *Portrait of a weary Scotland Yard inspector, 50, waxed moustache, wet bowler hat, guarded eyes* |
| `personajes/dobbs.webp` | Mr. Abel Dobbs, portero, 58 años. | *Portrait of a nervous London doorman, 58, wool scarf, unlit pipe, oil lamp glow* |
| `personajes/wren.webp` | Frederick Wren, notario de edad indefinida. | *Portrait of an immaculate Victorian notary of indeterminate age, pale, polite smile, face partly in shadow* |
| `personajes/voz_telefono.webp` | La voz del teléfono: no tiene rostro. Un auricular en la oscuridad. | *Telephone earpiece hanging in total darkness, faint light* |
| `personajes/crowe.webp` | Dr. Silas Crowe, médico (Capítulo II). | *Portrait of a soft-spoken Victorian physician, spectacles, notebook, too attentive gaze* |
| `personajes/bell.webp` | Jonah Bell, ferroviario retirado, 74 años (Capítulo II). | *Portrait of an old retired railwayman, 74, weathered face, railway cap, pocket watch* |
| `personajes/finch.webp` | Mrs. Ada Finch, ama de llaves (Capítulo III). | *Portrait of a kind but uncanny Victorian housekeeper, keys at her waist, candle light* |
| `personajes/lady_margaret.webp` | Lady Margaret Ashcombe (Capítulos II–III). | *Portrait of an icy aristocratic Victorian matriarch, black silk, pearls, ironic half smile* |

### Investigadores (retratos 3:4)

Sustituyen al camafeo dibujado en la selección y en las fichas. Conviene que no los haga demasiado definidos: los jugadores pueden cambiarles el nombre y el aspecto.

| Archivo | Investigador | Encargo (inglés) |
|---|---|---|
| `investigadores/pembroke.webp` | Dr. Arthur Pembroke, médico forense, 42 años. | *Portrait of a tall Victorian forensic doctor, 42, trimmed beard with early grey, grey greatcoat, worn leather bag* |
| `investigadores/shaw.webp` | Eleanor Shaw, inspectora suspendida, 36 años. | *Portrait of a determined Victorian woman detective, 36, practical dark coat, hair hastily pinned, steady gaze* |
| `investigadores/holloway.webp` | Beatrice Holloway, médium, 31 años. | *Portrait of a Victorian spirit medium, 31, old-fashioned burgundy dress, lace gloves, silver locket* |
| `investigadores/reed.webp` | Thomas Reed, periodista, 29 años. | *Portrait of a young Victorian crime reporter, 29, tilted bowler hat, ink-stained fingers, quick smile* |
| `investigadores/vale.webp` | Professor Edmund Vale, historiador, 57 años. | *Portrait of an elderly Victorian antiquarian professor, 57, old-fashioned frock coat, pince-nez on black ribbon* |
| `investigadores/ashcombe.webp` | Lord Sebastian Ashcombe, aristócrata, 45 años. | *Portrait of an elegant Victorian aristocrat, 45, impeccable suit, silver-handled cane, signet ring* |

### Documentos

Aparecen encima del texto del documento (el texto lo pone la app).

| Archivo | Qué se ve | Encargo (inglés) |
|---|---|---|
| `documentos/doc_invitacion.webp` | Sobre lacrado con sello de cera negra. | *Victorian envelope sealed with black wax, on dark wood* |
| `documentos/doc_nota.webp` | Hoja con una línea escrita en tinta parda (ilegible). | *Old sheet of paper with a single line of faded brown ink handwriting, unreadable* |
| `documentos/doc_reverso.webp` | Reverso de una fotografía con una lista manuscrita; el último nombre tachado. | *Back of an antique photograph with a handwritten list of names, the last line crossed out, illegible* |
| `documentos/doc_agenda.webp` | Agenda de tapas negras abierta. | *Open black leather notebook with dense handwriting, pencil marks, unreadable* |

## Huecos de los actos II–V

Planos, zonas y coordenadas: [CAMPAIGN_PLAN.md](CAMPAIGN_PLAN.md). Los planos de `tablero/` son cenitales, 1600 × 1200.

### Portadas de acto

| Archivo | Qué se ve |
|---|---|
| `actos/acto2.webp` | escritorio de noche con tres sobres iguales y tres retratos sin rostro; Londres con niebla en la ventana. |
| `actos/acto3.webp` | andén de Charing Cross vacío, un solo tren antiguo con las luces encendidas, vapor. |
| `actos/acto4.webp` | una puerta con un 17 entreabierta en mitad de un pasillo; dentro, luz sepia. |
| `actos/acto5.webp` | césped nocturno con escarcha; una cámara de fuelle sobre trípode sin paño ante la fachada de una casa. |

### El sótano del Yard

| Archivo | Qué se ve |
|---|---|
| `escenas/casos_especiales.webp` | Vista general del lugar: sótano rectangular de ladrillo. Escalera de caracol de hierro abajo a la izquierda; mostrador de roble que corta el paso; tres filas de estanterías arriba; jaula de rejilla con pruebas arriba a la derecha; mesa larga de lectura con lámpara verde abajo; caldera de carbón en la esquina inferior derecha. |
| `tablero/casos_especiales.webp` | El mismo sitio, en plano cenital |
| `momentos/puerta_yard.webp` | Portillo trasero de ladrillo, escalera que baja, un farol azul de policía |
| `momentos/archivo_yard.webp` | Pasillo de estanterías que se pierde en lo oscuro, un quinqué |
| `momentos/orden_superior.webp` | Dos agentes con carretilla y una orden sellada |
| `momentos/tras_orden.webp` | Huecos en las estanterías, polvo en el aire, huellas de rueda |
| `momentos/hargreaves_espera.webp` | Hargreaves sentado a oscuras, sombrero en las rodillas, la lámpara verde apagada |
| `momentos/fuera_yard.webp` | Portillo cerrado, lluvia fina, el Támesis detrás |
| `elementos/sargento_tibbs.webp` | Sargento gordo y canoso con manguitos, taza de hojalata y galletas |
| `elementos/libro_consultas.webp` | Libro de registro abierto con columnas de firmas |
| `elementos/expedientes_ausentes.webp` | Siete carpetas grises con la misma etiqueta |
| `elementos/expediente_thorne.webp` | Carpeta de 1862 con un guante de mujer prendido |
| `elementos/certificado_marlowe.webp` | Certificado de defunción de 1879 |
| `elementos/taza_precintada.webp` | La taza blanca del Acto I, con precinto de lacre, humeando |
| `elementos/caja_meridian.webp` | Caja de cartón con planos y un llavero de hotel |
| `elementos/recortes_prensa.webp` | Recortes de periódico pegados en un álbum |
| `elementos/boca_caldera.webp` | Puerta de caldera abierta, papel a medio quemar |

### El sanatorio de Larkfield

| Archivo | Qué se ve |
|---|---|
| `escenas/sanatorio_larkfield.webp` | Vista general del lugar: casa en forma de L con jardín a la izquierda. Recepción abajo en el centro; sala de día encima, con ventanal; despacho de Crowe en el centro derecha; lavandería abajo a la derecha; pabellón cerrado arriba a la derecha, con cuatro camas. |
| `tablero/sanatorio_larkfield.webp` | El mismo sitio, en plano cenital |
| `momentos/verja_larkfield.webp` | Verja blanca, camino de grava, casa clara entre niebla |
| `momentos/larkfield.webp` | Recepción impecable, flores de invernadero, un reloj sin agujas |
| `momentos/crowe_recibe.webp` | Crowe sirviendo una taza en su consulta, manos con manchas negras |
| `momentos/tras_crowe.webp` | Pasillo blanco, una puerta que se cierra |
| `momentos/campana_dosis.webp` | Bandeja con vasitos, enfermera ante la puerta forrada |
| `momentos/tras_campana.webp` | Puerta forrada entreabierta, luz de gas azulada |
| `momentos/decision_larkfield.webp` | Dos mujeres en camisón y abrigo prestado, un joven con cuadernos |
| `momentos/fuera_larkfield.webp` | El páramo de Hampstead con Londres al fondo |
| `elementos/enfermera_quill.webp` | Enfermera alta, cincuentona, cofia y manojo de llaves |
| `elementos/libro_ingresos.webp` | Libro grueso de ingresos junto a un timbre |
| `elementos/senor_fenn.webp` | Anciano elegante con tijeras de podar ante rosales pelados |
| `elementos/samuel_oake.webp` | Joven delgado dibujando junto al ventanal |
| `elementos/dibujos_pared.webp` | Pared con veinte dibujos de la misma habitación |
| `elementos/puerta_pabellon.webp` | Puerta forrada de cuero, con mirilla |
| `elementos/gabinete_crowe.webp` | Vitrina con frascos ámbar y placas de cristal |
| `elementos/archivador_crowe.webp` | Archivador con impresos en blanco |
| `elementos/cesto_ropa.webp` | Cesto de ropa con etiquetas cosidas |
| `elementos/montaplatos.webp` | Hueco de montaplatos con cuerda |
| `elementos/camas_pabellon.webp` | Cuatro camas de hierro, dos ocupadas |

### La Sociedad de San Bartolomé

| Archivo | Qué se ve |
|---|---|
| `escenas/san_bartolome.webp` | Vista general del lugar: planta noble de casa señorial. Vestíbulo abajo en el centro con escalera; salón de retratos a la izquierda; biblioteca arriba a la izquierda; sala de actas arriba en el centro; gabinete de vitrinas arriba a la derecha; salón verde abajo a la derecha. |
| `tablero/san_bartolome.webp` | El mismo sitio, en plano cenital |
| `momentos/puerta_st_james.webp` | Puerta negra sin placa, aldaba en forma de mano |
| `momentos/club_bartolome.webp` | Vestíbulo de mármol, alfombra que se traga los pasos |
| `momentos/brindis_ausentes.webp` | Doce socios viejos de pie con copas ante sillas vacías |
| `momentos/tras_brindis.webp` | Salón vacío, velas goteando, la copa del dieciocho llena |
| `momentos/margaret_recibe.webp` | Lady Margaret en un sillón verde, seda negra, teléfono a su lado |
| `momentos/fuera_club.webp` | Coches de punto bajo farolas, la puerta negra cerrándose |
| `elementos/mr_pym.webp` | Mayordomo diminuto y miope con bandeja de plata |
| `elementos/retratos_socios.webp` | Hilera de retratos, uno con marinero de barba roja |
| `elementos/mesa_copas.webp` | Mesa con dieciocho copas, una boca abajo |
| `elementos/fichero_manuscritos.webp` | Mueble fichero de cajones pequeños |
| `elementos/libro_actas.webp` | Libro enorme encuadernado en verde, broche de latón |
| `elementos/libro_cuentas.webp` | Libro de cuentas con regla y lacre |
| `elementos/vitrina_fotografo.webp` | Vitrina con objetivo de latón y silueta vacía de una tela |
| `elementos/telefono_club.webp` | Teléfono de mesa, el primero del club |
| `elementos/retrato_margaret.webp` | Retrato de joven de 1854 con velo recogido |

### La caseta de Jonah Bell

| Archivo | Qué se ve |
|---|---|
| `escenas/caseta_bell.webp` | Vista general del lugar: caseta de señales de madera. Arriba, consigna (estantes con bultos) y rincón con catre; en medio, palancas a la izquierda y estufa a la derecha; abajo, la vía muerta de lado a lado. |
| `tablero/caseta_bell.webp` | El mismo sitio, en plano cenital |
| `momentos/llegada_bell.webp` | Caseta de madera con luz entre vías y niebla |
| `momentos/dentro_caseta.webp` | Interior cálido, palancas brillantes, siete tazas preparadas |
| `momentos/campana_linea.webp` | La caja de campanas sonando sola, Bell de pie |
| `momentos/tras_campana_linea.webp` | Raíles temblando, polvo que cae del techo |
| `momentos/bell_recuerda.webp` | Bell entregando un paquete atado con bramante |
| `momentos/camino_charing.webp` | Farol de Bell en alto, vías que se alejan |
| `elementos/jonah_bell.webp` | Bell junto a la estufa, manta en las piernas |
| `elementos/tetera_bell.webp` | Tetera abollada y siete tazas distintas |
| `elementos/palanca_17.webp` | Hilera de palancas de señal, una con cinta negra |
| `elementos/telegrafo_bell.webp` | Caja de campanas de bloqueo ferroviario |
| `elementos/estantes_consigna.webp` | Estantes con maletas, paraguas y una jaula |
| `elementos/libro_servicio.webp` | Cuaderno de servicio de 1854 |
| `elementos/plano_linea.webp` | Plano de línea con un ramal borrado |
| `elementos/via_oxidada.webp` | Raíles oxidados con un tramo que brilla |

### El tren de las 23:50

| Archivo | Qué se ve |
|---|---|
| `escenas/tren_nocturno.webp` | Vista general del lugar: vagón cortado visto desde arriba. Salón abierto arriba a la izquierda; compartimento arriba a la derecha; pasillo lateral a lo largo; furgón de equipajes abajo a la izquierda; plataforma trasera en el extremo derecho. |
| `tablero/tren_nocturno.webp` | El mismo sitio, en plano cenital |
| `momentos/anden_noche.webp` | Andén sin número en Charing Cross, tren negro y verde |
| `momentos/en_marcha.webp` | Interior del coche salón, lámparas que oscilan |
| `momentos/tunel.webp` | Oscuridad, siluetas sentadas de más |
| `momentos/tras_tunel.webp` | Luces de vuelta, asientos vacíos aún hundidos |
| `momentos/trato_pike.webp` | Pike con el sombrero en la mano y un sobre |
| `momentos/tras_pike.webp` | Pasillo del tren al amanecer que no llega, campo blanco |
| `momentos/hollow_halt.webp` | Apeadero de madera con un farol, letrero ilegible, niebla |
| `elementos/mapa_ferroviario.webp` | Mapa de la línea enmarcado, una estación tapada con pintura |
| `elementos/periodico_salon.webp` | Periódico doblado sobre una mesa |
| `elementos/josiah_marlowe.webp` | Caballero de 60 años con traje de 1879 y flor en el ojal |
| `elementos/maleta_marlowe.webp` | Maleta con etiquetas de hoteles, una del Meridian |
| `elementos/revisor.webp` | Revisor flaco, gorra enorme, silbato |
| `elementos/hombre_bombin.webp` | Hombre de espaldas, bombín, puro apagado |
| `elementos/ventanilla.webp` | Ventanilla negra con reflejos |
| `elementos/equipaje_furgon.webp` | Baúles con etiquetas de nombre |
| `elementos/cajas_larkfield.webp` | Cajas de madera con frascos entre paja |
| `elementos/farol_cola.webp` | Farol rojo de cola y vía que se pierde |

### Ashcombe Hollow

| Archivo | Qué se ve |
|---|---|
| `escenas/ashcombe_hollow.webp` | Vista general del lugar: casa simétrica. Verja y camino abajo; vestíbulo en el centro; salón de música a la izquierda y biblioteca a la derecha; en la franja media, dormitorios (izquierda), galería (centro) y bajada al sótano (derecha); arriba, de lado a lado, el pasillo que no figura en los planos (dibujarlo más tenue, como si el papel fuera otro). |
| `tablero/ashcombe_hollow.webp` | El mismo sitio, en plano cenital |
| `momentos/ante_la_verja.webp` | Verja con un ciervo bajo un arco, casa iluminada al fondo |
| `momentos/casa_despierta.webp` | Vestíbulo con chimenea encendida y retratos tapados |
| `momentos/mesa_dieciocho.webp` | Comedor con dieciocho cubiertos, sopa humeante |
| `momentos/tras_cena.webp` | Escalera con lámparas recién encendidas |
| `momentos/pasillo_nuevo.webp` | Pasillo larguísimo de papel burdeos donde había pared |
| `momentos/la_puerta.webp` | Dos sombras frente a una puerta borrosa, medio verde y medio burdeos |
| `momentos/umbral_abierto.webp` | La puerta abierta, un 17, luz sepia |
| `elementos/buzon_casa.webp` | Buzón de hierro lleno de cartas |
| `elementos/registro_huespedes.webp` | Libro de huéspedes sobre atril, pluma parda |
| `elementos/retratos_cubiertos.webp` | Retratos bajo sábanas, un marco dorado gemelo |
| `elementos/mrs_finch.webp` | Mrs. Finch con llavero y vela |
| `elementos/gramofono.webp` | Gramófono de bocina sobre velador |
| `elementos/piano_casa.webp` | Piano vertical con partitura manuscrita |
| `elementos/libro_procedimiento.webp` | Manuscrito con un círculo abierto de diecisiete trazos |
| `elementos/libro_salarios.webp` | Libro de salarios del servicio |
| `elementos/placa_cristal.webp` | Caja negra estanca con placa de cristal |
| `elementos/fotos_familia.webp` | Pared de fotografías familiares |
| `elementos/camas_preparadas.webp` | Fila de camas hechas con tarjetas de nombre |
| `elementos/muro_tapiado.webp` | Muro de ladrillo nuevo en sótano viejo |
| `elementos/puerta_ausente.webp` | Empapelado con el rectángulo de una puerta |

### La habitación 17

| Archivo | Qué se ve |
|---|---|
| `escenas/habitacion_17.webp` | Vista general del lugar: habitación de hotel algo más grande de lo que debería. Puerta en la pared izquierda; cama arriba a la izquierda; escritorio arriba en el centro; archivador en la pared derecha; cámara sobre trípode en el centro; ventana grande abajo a la derecha; lavabo y espejo abajo a la izquierda. |
| `tablero/habitacion_17.webp` | El mismo sitio, en plano cenital |
| `momentos/dentro_17.webp` | La habitación entera vista desde la puerta, cámara en el centro |
| `momentos/wren_se_vuelve.webp` | Wren sentado al escritorio, girándose con una sonrisa cortés |
| `momentos/tras_wren.webp` | Wren de pie junto a la ventana, carpetas abiertas |
| `momentos/nombre_borrado.webp` | Certificados con la firma desvaneciéndose |
| `momentos/tras_borrado.webp` | Mano con un nombre escrito a tinta, borroso |
| `momentos/el_calco.webp` | Papel de calco y nota superpuestos a contraluz |
| `momentos/otra_puerta.webp` | La puerta abierta sobre el despacho de Hatton Row |
| `elementos/telefono_317.webp` | El teléfono de pared de Hatton Row, con el cable entero |
| `elementos/cama_17.webp` | Cama de latón hecha, con la huella de alguien tumbado |
| `elementos/mesa_tinta.webp` | Escritorio con tintero de tinta parda y cuartillas |
| `elementos/nota_en_blanco.webp` | Hoja doblada, abierta, sin nada escrito |
| `elementos/expediente_completo.webp` | Cajón con diecisiete carpetas y un separador vacío |
| `elementos/camara_tripode.webp` | Cámara de fuelle en trípode, sin paño |
| `elementos/ventana_imposible.webp` | Ventana con un paisaje distinto en cada hoja |
| `elementos/espejo_lavabo.webp` | Lavabo de loza y espejo que refleja la habitación vacía |
| `elementos/silas_crowe.webp` | Crowe sentado en el suelo, sin zapatos, escribiéndose en la mano |

### Hatton Row, veinte minutos antes

| Archivo | Qué se ve |
|---|---|
| `escenas/despacho_vispera.webp` | Vista general del lugar: es el mismo despacho del Acto I. `tablero/despacho_vispera` puede ser `escenas/plano_despacho` con otra luz; **mismas zonas y mismos pins**. Única novedad: en la pared del archivo hay una puerta con un 17. |
| `tablero/despacho_vispera.webp` | El mismo sitio, en plano cenital |
| `momentos/relevo.webp` | Wren con el abrigo puesto cruzándose con el grupo en una puerta |
| `momentos/despacho_vacio.webp` | El despacho del Acto I con la lámpara recién encendida |
| `momentos/dobbs_sube.webp` | Sombra de Dobbs con quinqué tras el cristal esmerilado |
| `momentos/tras_dobbs.webp` | La sombra bajando la escalera |
| `momentos/pasos_escalera.webp` | Varias sombras tras el cristal; en primer plano, una puerta que se cierra |
| `momentos/huida_archivo.webp` | La puerta del 17 cerrándose sobre el despacho; en primer plano, hierba con escarcha |
| `elementos/reloj_antes.webp` | El reloj en marcha, las nueve y veinte |
| `elementos/nota_antes.webp` | El hueco del escritorio donde estaba la nota |
| `elementos/fotografia_antes.webp` | La fotografía con dos huecos en la segunda fila |
| `elementos/taza_antes.webp` | La taza, humeando |
| `elementos/cajon_antes.webp` | El cajón abierto con la agenda |
| `elementos/chimenea_antes.webp` | Chimenea fría, libro de registro del Meridian en el suelo |
| `elementos/telefono_antes.webp` | El teléfono con el cable cortado |
| `elementos/ventana_antes.webp` | La calle: farola, hombre del bombín, un grupo que llega |
| `elementos/puerta_antes.webp` | La puerta con la llave por dentro |

### La última fotografía

| Archivo | Qué se ve |
|---|---|
| `escenas/huesped_dieciocho.webp` | Vista general del lugar: exterior nocturno. Fachada y escalinata arriba; césped escarchado; cámara en el centro; carro-laboratorio del fotógrafo a la izquierda; una puerta en pie, sin pared, a la derecha; andén y vía abajo. |
| `tablero/huesped_dieciocho.webp` | El mismo sitio, en plano cenital |
| `momentos/cesped.webp` | Césped escarchado, grupo inmóvil ante la casa, cámara de espaldas |
| `momentos/fogonazo.webp` | Destello de magnesio, caras blancas |
| `momentos/tras_fogonazo.webp` | Humo de magnesio, una figura menos |
| `momentos/bajo_el_velo.webp` | Paño negro extendido, la nuca de alguien a punto de meterse debajo |
| `momentos/sitio_ocupado.webp` | La cámara vista de frente con el paño hasta el suelo y la forma de alguien debajo; Wren, descubierto, a un lado |
| `momentos/las_tres_diecisiete.webp` | Todos mirando a la cámara, el paño negro en una mano |
| `elementos/camara_final.webp` | Cámara de fuelle, tapa del objetivo puesta |
| `elementos/fila_huespedes.webp` | Los huéspedes en tres filas, vaho de una sola respiración |
| `elementos/dos_huecos.webp` | Dos huecos entre figuras quietas |
| `elementos/wren_cesped.webp` | Wren con la mano en el respaldo de una silla vacía |
| `elementos/placa_final.webp` | Cubetas de revelado y caja de la placa |
| `elementos/libreta_nombres.webp` | Lista de nombres con uno tachado |
| `elementos/puerta_cesped.webp` | Puerta con un 17, en pie sobre la hierba |
| `elementos/finch_cesped.webp` | Mrs. Finch con la bandeja de té |
| `elementos/bell_joven.webp` | Jonah Bell a los 37 años, farol en mano, junto al tren |

### El tren de vuelta

| Archivo | Qué se ve |
|---|---|
| `escenas/tren_de_vuelta.webp` | Vista general del lugar: exterior al alba. Prado arriba, con el rectángulo de hierba seca de una puerta; andén de madera a la izquierda; furgón de correos abierto a la derecha; coche salón abajo, a lo largo, visto sin techo. |
| `tablero/tren_de_vuelta.webp` | El mismo sitio, en plano cenital |
| `momentos/tres_dieciocho.webp` | Manos con frío alrededor de un reloj de bolsillo que marca las 3:18, la escalinata al fondo |
| `momentos/pasar_lista.webp` | Una figura de la fila que parpadea y da un paso (solo en el desenlace «Pasar lista») |
| `momentos/amanecer.webp` | Alba sobre un prado, sin casa |
| `momentos/cerrar_expediente.webp` | Una carpeta cerrada sobre la mesa del coche salón, Londres por la ventanilla |
| `momentos/final_velada.webp` | Placa de cristal negra sobre la hierba al sol |
| `momentos/final_olvido.webp` | Un prado con el rectángulo de hierba seca de una puerta |
| `momentos/final_trueque.webp` | Tren al alba, varios asientos con expresiones de haber olvidado algo |
| `momentos/final_lista.webp` | Andén lleno de gente de épocas distintas bajando de un tren |
| `momentos/final_notario.webp` | Wren, muy viejo, sentado junto a la cámara, sonriendo |
| `momentos/final_huesped.webp` | Fotografía de 1854 en una pared: el paño negro, y alguien debajo |
| `elementos/huella_puerta.webp` | Rectángulo de hierba seca del tamaño de una puerta, una vaca al fondo |
| `elementos/finch_alba.webp` | Bandeja con tazas y una tarjeta posada en la hierba |
| `elementos/bell_alba.webp` | Bell a los 37 años apagando un farol de un soplo |
| `elementos/hargreaves_alba.webp` | Hargreaves en el andén, manos en los bolsillos, pelos de perro en la manga |
| `elementos/saca_correo.webp` | Saca de lona abierta con cartas, un telegrama y una postal de Margate |
| `elementos/periodico_alba.webp` | Paquete de diarios atados con cordel |
| `elementos/marlowe_alba.webp` | Marlowe en su asiento, con el ojal vacío, junto a la ventanilla |
| `elementos/bolsillos.webp` | La fotografía de 1854 con los bordes vencidos, sobre una mesa del coche salón |

### Personajes

| Archivo | Aspecto |
|---|---|
| `personajes/marlowe.webp` | Josiah Marlowe, «difunto» desde 1879. 60 años, mejillas rosadas, traje de paño de 1879 bien cepillado, crisantemo en el ojal |
| `personajes/tibbs.webp` | Sargento Enoch Tibbs. 64 años, corpulento, patillas blancas, manguitos, migas en la pechera |
| `personajes/quill.webp` | Enfermera Winifred Quill. 52 años, alta, mandíbula firme, cofia blanca, manojo de llaves, ojeras |
| `personajes/oake.webp` | Samuel Oake, delineante. 24 años, muy delgado, pelo cortado a tijera, dedos negros de carbón |
| `personajes/pym.webp` | Mr. Lionel Pym, mayordomo. 70 años, diminuto, gafas gruesas, librea impecable |
| `personajes/pike.webp` | Gideon Pike, editor. 55 años, ancho, bombín, puro sin encender, sonrisa de vendedor |
| `personajes/noakes.webp` | Mr. Noakes, revisor. 45 años, flaco, gorra demasiado grande, silbato |

### Documentos y notas privadas

| Archivo | Qué se ve |
|---|---|
| `documentos/doc_certificados.webp` | Impreso con firma y sello, papel nuevo |
| `documentos/doc_thorne.webp` | Hoja de cuaderno policial azul |
| `documentos/doc_notas_crowe.webp` | Cuaderno con dos columnas |
| `documentos/doc_acta_1854.webp` | Página de libro verde con sello |
| `documentos/doc_libro_bell.webp` | Cuaderno ferroviario manchado de grasa |
| `documentos/doc_registro.webp` | Libro con dos columnas: entra, sale |
| `documentos/doc_procedimiento.webp` | Pergamino con círculo abierto y diecisiete trazos |
| `documentos/doc_expediente_17.webp` | Carpetas alineadas con etiqueta |
| `documentos/doc_carta_daniel.webp` | Papel con membrete de hotel Meridian |
| `documentos/doc_prensa_miercoles.webp` | Periódico doblado: «Niebla sobre Londres» |
| `documentos/doc_prensa_jueves.webp` | Periódico doblado, luz fría: «Continúa la lluvia» |
| `documentos/doc_prensa_viernes.webp` | Periódico doblado junto a una vela: «El Yard se muda» |
| `privadas/puerta_verde.webp` | Puerta verde botella, 17 en pintura blanca, pomo de latón |
| `privadas/puerta_burdeos.webp` | Puerta burdeos, 17 en cifras de latón, pomo de porcelana |
| `privadas/lista_tu_nombre.webp` | Lista de nombres con el último legible solo a medias |

## Cómo se ve en la app

- **Escena**: arriba, de borde a borde, con movimiento de cámara lento, luz de gas y lluvia o polvo en el aire, y el título encima. Si el momento tiene imagen propia, se usa esa; si no, la de la escena.
- **Panorámica**: durante la exploración, en lugar del plano.
- **Elemento**: cabecera de la hoja que se abre al examinarlo.
- **Personaje**: pequeño retrato junto a cada párrafo en el que habla.
- **Investigador**: en lugar del camafeo dibujado.
- **Portada**: fondo de la pantalla de inicio.

`npm test` avisa si un archivo no corresponde a ningún hueco, por ejemplo por una errata en el nombre.
