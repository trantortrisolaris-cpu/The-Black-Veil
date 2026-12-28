# Audio: narración grabada y música

## Narración

Suena en el tablero, cuando toca (o cuando el máster humano lo pide); las llamadas, solo en el móvil de quien descuelga. Todo lo que se narra en los cinco actos viene **grabado dentro de la app** (en la web se descarga y se guarda la primera vez que suena; en el APK va dentro): no cuesta nada al jugar y suena igual en todos los móviles.

- Cada fragmento se parte en unidades de una a tres frases (`src/engine/narrative/recording.ts`). Cada unidad es un archivo `public/voice/<clave>.mp3`. La clave sale del papel y del texto.
- `src/data/voice/manifest.json` lista las grabaciones y su duración.
- Si una frase no está grabada, la dice la **voz del móvil** con la entonación de `prosody.ts`. Pasa con contenido nuevo o al elegir «Voz del móvil» en Ajustes → Voces del reparto.
- **Nombres**: las frases con el nombre de un investigador están grabadas con los seis nombres del juego. Si la mesa cambia un nombre, suena una toma genérica («Uno de vosotros empuja…»). El nombre suelto lo dice la voz del móvil.
- Las notas privadas también están grabadas, pero solo suenan si el jugador lo pide dentro de su vista privada.

### Reparto

Acento de España (distinción de «casa» y «caza»). Hay tres voces de partida, dos de hombre y una de mujer; cada papel cambia el tamaño de la garganta (formantes), el tono, la viveza y el ritmo, y eso no toca el acento.

| Papel | Carácter | Voz de partida |
|---|---|---|
| Narrador | Grave (unos 90 Hz), pausado, misterioso, en una sala oscura | sharvard, hombre |
| Hargreaves, Wren, Marlowe, Bell, Tibbs, Pym | Del más grave (Bell) al más agudo (Pym) | davefx |
| Dobbs, Crowe, Oake, Pike, Noakes | Del más nervioso (Dobbs) al más plano (Noakes) | sharvard, hombre |
| Mrs. Finch, Lady Margaret, Quill | Dulce; gélida; seca y en voz baja | sharvard, mujer |
| Voz del teléfono | Lentísima, entre susurro y voz | sharvard, hombre, por la línea |

Voces, ritmo, tono y espacio se ajustan en `CAST`, `EMOTION` y `FX` de `scripts/voice/studio.py`.

### Volver a grabar

Hace falta tras cambiar cualquier texto narrado (`npm test` avisa de lo que falte).

1. Instala Python 3.11 o posterior, `ffmpeg`, y: `pip install piper-tts sherpa-onnx praat-parselmouth numpy scipy soundfile pyworld num2words "setuptools<81"`.
2. Descarga y descomprime en una carpeta los modelos `vits-piper-es_ES-davefx-medium` y `vits-piper-es_ES-sharvard-medium` (versión `tts-models`) y `sherpa-onnx-whisper-small` (versión `asr-models`) de las publicaciones de [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases).
3. `npm run voice:lines` exporta las frases.
4. `VOICE_MODELS=/ruta/a/la/carpeta python scripts/voice/render.py` graba **solo lo que falta**, borra lo que sobra y actualiza el manifiesto. Con `--redo <clave>` se repite una toma.

Cada toma se transcribe con un reconocedor de voz y se compara con el texto; si no se entiende bien, se repite hasta cuatro veces. Al final se listan las dudosas (`REVISAR`). Los nombres ingleses suelen salir en esa lista por la ortografía, no por la pronunciación. **Conviene escucharlas**: la comprobación automática mide si se entiende, no si emociona.

### Licencias

- **davefx** (voz de Piper): datos CC0.
- **sharvard** (voz de Piper): entrenada con el *Sharvard Corpus* de Aubanel, García Lecumberri y Cooke, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/): hay que citarlo (está en el README).
- **Piper** (GPL-3.0) y **Praat/Parselmouth** (GPL-3.0) son herramientas de grabación: no van dentro de la app. Se distribuye el audio, no los modelos.
- Descartadas: *miro* (licencia no comercial) y *carlfm* (casi no distingue «casa» de «caza»).
- **Whisper small** (MIT): solo se usa como control de calidad.

## Música

Cuatro piezas originales en bucle (`public/music/`), compuestas por `src/services/music.ts` y grabadas con `npm run music:render`. Suenan según el `mood` de la escena o del momento y bajan mientras habla el narrador.

En los ajustes de la mesa (tableta o móvil del máster) hay volumen general y, aparte, el de la música y el del ambiente (lluvia, reloj, fuego…); cada uno se puede apagar.
