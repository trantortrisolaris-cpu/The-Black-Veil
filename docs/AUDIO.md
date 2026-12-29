# Audio: narración grabada y música

## Narración

Suena en el tablero, cuando toca (o cuando el máster humano lo pide); las llamadas, solo en el móvil de quien descuelga. Todo lo que se narra en los cinco actos está **grabado** y suena igual en todos los móviles. Las grabaciones no van en el APK: están en la web del juego y cada una se descarga una sola vez.

- Cada fragmento se parte en unidades de una a tres frases (`src/engine/narrative/recording.ts`). Cada unidad es un archivo `public/voice/<clave>.mp3`. La clave sale del papel y del texto.
- `src/data/voice/manifest.json` lista las grabaciones con su duración y su huella.
- **Descarga** (`src/services/clips.ts`): al entrar en una escena, el dispositivo que hace de altavoz trae sus voces y las guarda. En los ajustes de la mesa se pueden descargar todas de una vez, por si se juega con datos o mala cobertura. Si una tarda más de seis segundos, esa frase la dice la voz del móvil. Al volver a grabar una frase cambia su huella y se descarga de nuevo.
- **Dónde están**: `npm run build:apk` quita `voice/` del paquete y apunta a la dirección de GitHub Pages escrita en `vite.config.ts` (`VOICE_URL=… npm run build:apk` para otra). Pages publica siempre la última versión: a un APK antiguo le faltarán las frases que hayan cambiado desde entonces y las dirá la voz del móvil.
- Si una frase no está grabada, la dice la **voz del móvil** con la entonación de `prosody.ts`. Pasa con contenido nuevo o al elegir «Voz del móvil» en Ajustes → Voces del reparto.
- **Nombres**: las frases con el nombre de un investigador están grabadas con los seis nombres del juego. Si la mesa cambia un nombre, suena una toma genérica («Uno de vosotros empuja…»). El nombre suelto lo dice la voz del móvil.
- Las notas privadas también están grabadas, pero solo suenan si el jugador lo pide dentro de su vista privada.

### Reparto

El motor es **Chatterbox Multilingual, español de España** (Resemble AI, abierto): imita la voz de una muestra y pone él la entonación. Las muestras salen de lecturas de LibriVox en dominio público, con otra garganta, otro tono y otra viveza, así que ningún personaje es la voz de una persona concreta. Al cambiar la muestra y no el resultado, la voz final no suena retocada.

| Papel | Carácter | Lector |
|---|---|---|
| Narrador | Grave (unos 90 Hz), pausado, misterioso, en una sala oscura | 1 |
| Bell, Marlowe | Anciano y hondo; jovial | 1 |
| Dobbs, Wren, Tibbs, Oake, Pym, Pike | Del más grave (Tibbs) al más agudo (Pym) | 8 |
| Hargreaves, Crowe, Noakes, voz del teléfono | Seco; suave; plano; lentísima, por la línea | 10 |
| Mrs. Finch, Quill | Dulce; seca y en voz baja | 0 |
| Lady Margaret | Gélida e irónica | 13 |

Cada muestra está en `scripts/voice/referencias.json`; la expresividad y el espacio, en `CAST`, `EMOTION`, `FX` y `ROOM` de `scripts/voice/studio.py`; cómo se pronuncian los nombres ingleses, en `SAY`.

**Acento**: se midió con pares como «casa» y «caza» generados con cada lector. Varios lectores del corpus apenas los distinguen y no se usan. Cuidado también con las gargantas pequeñas (`formant` por encima de 1,1): emborronan la «z».

### Volver a grabar

Hace falta tras cambiar cualquier texto narrado (`npm test` avisa de lo que falte).

1. Python 3.11, `ffmpeg` y `pip install chatterbox-tts "setuptools<81" sherpa-onnx praat-parselmouth pyloudnorm num2words soundfile scipy`.
2. En una carpeta de modelos:
   - `chatterbox/`: `t3_es_es.safetensors`, `s3gen_v3.safetensors` y `grapheme_mtl_merged_expanded_v1.json` de [Chatterbox-Multilingual-es-es](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es), y `ve.pt` y `Cangjie5_TC.json` de [chatterbox](https://huggingface.co/ResembleAI/chatterbox).
   - `sherpa-onnx-whisper-small/`, de las publicaciones de [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases) (versión `asr-models`).
3. `VOICE_MODELS=/ruta python scripts/voice/referencias.py` prepara las muestras.
4. `npm run voice:lines` exporta las frases.
5. `VOICE_MODELS=/ruta python scripts/voice/render.py` graba **solo lo que falta** (con `VOICE_RAW=/carpeta` guarda además cada toma sin tratar, para cambiar el acabado sin repetirla), borra lo que sobra y actualiza el manifiesto. Se puede cortar y seguir. Con `--redo <clave>` se repite una toma; con `--only <papel>`, se graba un papel.

Cambiar la voz de un papel no cambia las claves: hay que borrar sus grabaciones para que se repitan.

Sin tarjeta gráfica tarda más de lo que dura el audio (varias horas para todo). `motor.py` genera por lotes y, en procesadores con AMX, en bf16, que ahorra buena parte.

**Que no suene a lata**: nada de ecos sueltos (`aecho`), de estirar el ritmo por software ni de susurros sintetizados, y MP3 a 64 kbit/s. La primera versión tenía las cuatro cosas. La sala del narrador es una cola difusa y muy baja.

Cada toma se transcribe con un reconocedor de voz y se compara con el texto; si no se entiende bien, tiene silencios largos o un ritmo imposible, se repite hasta cuatro veces. Al final se listan las dudosas (`REVISAR`). Los nombres ingleses suelen salir en esa lista por la ortografía, no por la pronunciación. **Conviene escucharlas**: la comprobación automática mide si se entiende, no si emociona.

### Licencias

- **Chatterbox** (código y modelos): MIT. Sus grabaciones llevan una marca de agua inaudible que las identifica como sintéticas; se conserva.
- **Lecturas de LibriVox**: dominio público, a través del [corpus de Carlos Fonseca](https://huggingface.co/datasets/Blakus/Spanish_spain_dataset_100h) (PDDL).
- **Praat/Parselmouth** (GPL-3.0), **Whisper small** (MIT) son herramientas de grabación: no van dentro de la app. Se distribuye el audio, no los modelos.

## Música

Cuatro piezas originales en bucle (`public/music/`), compuestas por `src/services/music.ts` y grabadas con `npm run music:render`. Suenan según el `mood` de la escena o del momento y bajan mientras habla el narrador.

En los ajustes de la mesa (tableta o móvil del máster) hay volumen general y, aparte, el de la música y el del ambiente (lluvia, reloj, fuego…); cada uno se puede apagar.
