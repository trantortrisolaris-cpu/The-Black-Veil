# Ilustraciones

Todos los huecos del Capítulo I tienen ya su ilustración, incluida la panorámica de 360° del despacho. Esta lista sirve para saber dónde aparece cada una y para sustituirla si se quiere otra.

**Cómo están hechas**: son escenas 3D propias, modeladas por código e iluminadas con [Blender](https://www.blender.org/), con un acabado pictórico posterior (pinceladas, niebla, halo, grano). Los scripts están en `scripts/art/`. Las figuras humanas parten de la malla base de MakeHuman/MPFB, con licencia CC0; peinados, ropa, mobiliario y decorados son originales. Ningún personaje reproduce a una persona real.

La app muestra ilustraciones **incluidas en el propio paquete**: funcionan sin conexión y no cuestan nada al jugar. Cada imagen tiene un **hueco** con un nombre fijo. Si una imagen falta, la app funciona igual, sin ella.

> ⚠️ Este documento contiene spoilers del Capítulo I.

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

## Cómo se ve en la app

- **Escena**: arriba, de borde a borde, con movimiento de cámara lento, luz de gas y lluvia o polvo en el aire, y el título encima. Si el momento tiene imagen propia, se usa esa; si no, la de la escena.
- **Panorámica**: durante la exploración, en lugar del plano.
- **Elemento**: cabecera de la hoja que se abre al examinarlo.
- **Personaje**: pequeño retrato junto a cada párrafo en el que habla.
- **Investigador**: en lugar del camafeo dibujado.
- **Portada**: fondo de la pantalla de inicio.

`npm test` avisa si un archivo no corresponde a ningún hueco, por ejemplo por una errata en el nombre.
