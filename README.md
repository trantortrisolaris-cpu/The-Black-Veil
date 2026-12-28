# THE BLACK VEIL

Juego de rol de mesa de misterio y horror victoriano (Inglaterra, 1891) para **3 a 6 jugadores**. Una tableta en el centro es el tablero, narra en voz alta y dirige la partida sola; cada jugador lleva en su móvil la ficha, los objetos y los secretos de su personaje. Si lo preferís, puede dirigir una persona con el guion en su móvil.

> El tablero enseña la habitación. Los móviles guardan los secretos. Nadie en la mesa ve lo mismo.

## Cómo se juega

1. En la tableta: **Montar una mesa** y **Abrir la sala**. Aparecen un QR y un código.
2. Cada jugador escanea el QR y elige investigador.
3. Se toca **Empezar la partida** y se sube el volumen. La tableta narra, atiende lo que pide cada móvil, reclama tiradas y reparte secretos.

Con un máster humano, se elige **Una persona** al montar la mesa: ese móvil tendrá el guion, y la tableta entra después con **Unirse a una mesa → El tablero**.

Todos los dispositivos necesitan internet. No hay cuentas ni coste. Detalles y límites en [docs/TABLE_EDITION.md](docs/TABLE_EDITION.md).

## Qué incluye

- **Tablero**: plano ilustrado con fichas que se arrastran, zonas en penumbra hasta que alguien entra, ilustraciones, panorámica de 360°, documentos y dados a la vista de todos. También es el altavoz: música, ambiente y narración grabada con una voz por personaje.
- **Móvil del jugador**: ficha, objetos, pistas que conoce su personaje, diario, acciones según dónde esté su ficha, dados y notas en secreto.
- **Máster automático**: la tableta lleva la partida sola con lo escrito en el guion, sin IA ni servicios de pago. Hay pausa, repetir y saltar, y nadie bloquea la mesa si se desconecta.
- **Móvil del máster** (si dirige una persona): narración para leer o proyectar, notas de dirección, peticiones con las consecuencias a la vista antes de aplicarlas, tiradas secretas, estado de cada investigador, la verdad de cada pista y los personajes. Puede cambiar cualquier resultado.
- **Secretos de verdad**: sobres que solo se leen con el dedo encima, señuelos para los demás, una fotografía que cada móvil enseña distinta y un teléfono que suena solo para una persona.
- **Habla con tu móvil**: mantén pulsado el micrófono y di qué hace tu personaje («miro detrás del marco», «vamos al club»). El juego lo convierte en una acción posible, pregunta si duda o contesta si no se puede. También se puede escribir o usar los botones. Ver [docs/VOICE_ACTIONS.md](docs/VOICE_ACTIONS.md).
- **Investigar en grupo**: tablero de teorías, plano de Londres con horarios, agenda, prensa de cada mañana y lo que ha dicho cada personaje. Ver [docs/INVESTIGATION.md](docs/INVESTIGATION.md).
- **Campaña completa**: *El expediente de la habitación 17*, cinco actos, once escenas, más de cien pistas y seis desenlaces, ilustrada y narrada de principio a fin.
- **Regla de oro**: ninguna pista esencial se pierde por fallar una tirada.
- **Dados** de verdad o digitales, a elegir al crear la partida y en cualquier momento.
- **Guardado automático** en el dispositivo que dirige. Si un dispositivo se cae, vuelve a su sitio.
- **PWA instalable** y proyecto **Android** (Capacitor).

## Cómo instalarlo en Android

Hay tres caminos; el primero no requiere instalar nada en el ordenador.

1. **APK desde GitHub Actions** (recomendado). Cada push a `main` ejecuta el flujo *APK de Android*. En la pestaña **Actions** → la última ejecución → **Artifacts** → `the-black-veil-apk`. Descomprime, copia `app-debug.apk` al móvil y ábrelo (Android pedirá permitir «instalar apps desconocidas»).
2. **Como app web instalable (PWA)**. Activa *Settings → Pages → Source: GitHub Actions* en el repositorio; el flujo *Publicar PWA* la publicará en `https://<usuario>.github.io/The-Black-Veil/`. Ábrela en Chrome → menú → **Instalar aplicación**. Los jugadores no necesitan instalar nada: el QR abre esta web.
3. **Compilarlo tú**: `npm install`, `npm run android:sync` y `npm run android:open` (abre Android Studio, que compila e instala en un móvil conectado por USB).

## Desarrollo

Requisitos: Node 22 o superior.

```bash
npm install
npm run dev        # servidor local (accesible desde el móvil en la misma red)
npm test           # pruebas: reglas, motor, contenido, persistencia, contrato del máster
npm run typecheck
npm run build      # genera dist/ (PWA)
npm run e2e        # partida completa con cinco dispositivos (requiere Playwright)
npm run e2e:tableta # partida completa sin máster, dirigida por la tableta
npm run e2e:solo   # mesa en solitario: un móvil dirige y otro juega
npm run broker     # servidor de salas local, para desarrollar sin internet
```

Para generar el APK localmente necesitas además Java 21 y el SDK de Android (Android Studio).

## Estructura

```text
src/
├── app/            # arranque, estado de la app y autoguardado
├── components/     # piezas comunes: hoja modal, pantalla privada, documentos, retratos
├── features/       # pantallas: inicio, tablero, jugador y máster
├── engine/
│   ├── rules/      # d100, habilidades, estabilidad, salud, dinero (funciones puras)
│   ├── state/      # esquema del estado, operaciones validadas y motor
│   ├── table/      # la mesa: peticiones, tiradas, secretos y lo que ve cada dispositivo
│   ├── narrative/  # esquema del contenido de campaña y utilidades de narración
│   └── game-master/# contrato de respuesta del máster (para la IA de la Fase 2)
├── net/            # salas: MQTT, cifrado, máster y clientes
├── data/           # contenido: investigadores y campaña «habitación 17»
└── services/       # IndexedDB, voz del máster, música generativa, ilustraciones, dados
tests/              # Vitest
docs/               # diseño, reglas, datos, arquitectura, campaña y red de pistas
android/            # proyecto nativo (Capacitor)
```

Documentación: [edición de mesa](docs/TABLE_EDITION.md) · [diseño original](docs/GAME_DESIGN.md) · [arquitectura](docs/ARCHITECTURE.md) · [modelo de datos](docs/DATA_MODEL.md) · [reglas](docs/RULES.md) · [ambientación](docs/SETTING.md) · [personajes](docs/CHARACTERS.md) · [campaña](docs/CAMPAIGN_ROOM_17.md) (spoilers) · [red de pistas](docs/CLUE_GRAPH.md) (spoilers) · [hablar con el móvil](docs/VOICE_ACTIONS.md) · [ilustraciones](docs/ART_LIST.md) · [audio](docs/AUDIO.md) · [hoja de ruta](docs/ROADMAP.md).

## Créditos

- Narración generada con [Piper](https://github.com/OHF-Voice/piper1-gpl) y dos modelos de voz de España: **davefx** (CC0) y **sharvard**, entrenado con el *Sharvard Corpus* de V. Aubanel, M. L. García Lecumberri y M. Cooke ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). El tono y el timbre están modificados para cada personaje. Las voces son sintéticas.
- Ilustraciones propias hechas con **Blender**; las figuras parten de la malla base de **MakeHuman/MPFB** (CC0).
- Música, efectos, textos y personajes originales.

## Siguiente fase

Ver [docs/ROADMAP.md](docs/ROADMAP.md): primero, probar la campaña en una mesa real; después, un máster con IA que improvise cuando el guion no llega.
