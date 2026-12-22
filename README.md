# THE BLACK VEIL

Juego de rol presencial de misterio y horror victoriano (Inglaterra, 1891) para 3–6 jugadores. **El móvil es el máster**: narra las escenas, presenta documentos, pide tiradas, entrega notas privadas, pone la atmósfera sonora y recuerda todo lo que ocurre. Los jugadores, alrededor de la mesa, deciden qué hacen sus investigadores.

> El móvil conoce el expediente. Los investigadores conocen sus secretos. Nadie conoce toda la verdad.

## Estado: Fase 1 — Prototipo de mesa ✔

Prueba de aceptación de la Fase 1 (diseño §14): *un grupo puede elegir personajes, recibir la introducción, examinar el despacho, realizar tiradas y guardar la sesión*. Cumplida y verificada en navegador de principio a fin.

Incluye:

- **Sala**: nombre de mesa y 3–6 jugadores.
- **Selección de investigadores**: los seis pregenerados del canon, personalizables (nombre, pronombres, aspecto), con recomendación de perfiles complementarios para 3 jugadores. Un investigador no puede repetirse.
- **Fichas privadas**: cada jugador lee a solas su motivación, secreto, recuerdo incompleto, pregunta personal y vínculos («Pasa el dispositivo a…» → «Cerrar y devolver»). Diario personal y estado del secreto (oculto, insinuado, compartido, descubierto, resuelto).
- **Motor d100**: éxito, crítico (01 o ≤ ⅕), pifia (00, o 96–00 con habilidad < 50), ventaja/penalización (dos d100, no acumulables), tiradas enfrentadas. **Dados físicos** por defecto; dados digitales opcionales.
- **Estabilidad y salud**: pruebas de Estabilidad por intensidad, reacciones temporales que *elige el jugador*, heridas.
- **Primera escena jugable**: *El despacho de Frederick Wren* (Capítulo I de «El expediente de la habitación 17»): llegada, puerta cerrada por dentro, panorámica explorable con 13 puntos de interés, visita del inspector Hargreaves, la fotografía que no es la misma para todos y la llamada desde un teléfono desconectado.
- **Evidencias**: 17 pistas (esenciales, adicionales, peligrosa y un señuelo justo) con niveles de detalle, quién las conoce y opción de compartirlas. Documentos diegéticos en papel de época.
- **Regla de oro**: ninguna pista esencial se pierde por fallar una tirada (comprobado por pruebas automáticas sobre el contenido).
- **Notas privadas** que se generan durante la partida según los investigadores presentes.
- **El móvil es el máster y habla**: la introducción, cada escena, los resultados y los documentos vienen **narrados y grabados dentro de la app**, con una voz neuronal distinta para cada personaje y un narrador grave y misterioso. Funciona sin conexión y no cuesta nada al jugar. Lo que no está grabado (por ejemplo, los nombres que inventéis) lo dice la voz del móvil; también se puede elegir solo esa voz en el **reparto de voces**. Avance automático y velocidad ajustable. Los secretos nunca se leen en voz alta, salvo que el jugador lo pida con auriculares. Detalles en [docs/AUDIO.md](docs/AUDIO.md).
- **Música original** de cámara (piano, cuerdas, violonchelo, pizzicato, caja de música) para cada estado de ánimo: calma, investigación, tensión u horror. Se compone por código y se graba en MP3 (`npm run music:render`); en la partida solo se reproduce, en bucle con fundido y sin cortes. Cambia con cada momento y baja sola cuando habla el narrador. Más lluvia, viento, fuego y timbre de teléfono, todo **sintetizado en el dispositivo** (sin archivos ni licencias).
- **Ilustraciones incluidas**: escenas, momentos, objetos, personajes, investigadores, documentos y portada, a pantalla completa y con vida (lluvia, niebla, luz de gas, cámara lenta). El despacho es una **panorámica de 360°** que se recorre con el dedo y en la que se tocan los objetos. Se pueden sustituir dejando otra imagen con el mismo nombre ([lista](docs/ART_LIST.md)).
- **Pantalla siempre encendida** durante la partida en Android.
- **Guardado automático** en el dispositivo (IndexedDB) tras cada acción, validado al cargar; exportar/importar partida en JSON.
- **PWA instalable y jugable sin conexión**, y proyecto **Android** (Capacitor) para generar el APK.

## Cómo instalarlo en Android

Hay tres caminos; el primero no requiere instalar nada en el ordenador.

1. **APK desde GitHub Actions** (recomendado). Cada push a `main` ejecuta el flujo *APK de Android*. En la pestaña **Actions** → la última ejecución → **Artifacts** → `the-black-veil-apk`. Descomprime, copia `app-debug.apk` al móvil y ábrelo (Android pedirá permitir «instalar apps desconocidas»).
2. **Como app web instalable (PWA)**. Activa *Settings → Pages → Source: GitHub Actions* en el repositorio; el flujo *Publicar PWA* la publicará en `https://<usuario>.github.io/The-Black-Veil/`. Ábrela en Chrome del móvil → menú → **Instalar aplicación**. Funciona sin conexión tras la primera carga.
3. **Compilarlo tú**: `npm install`, `npm run android:sync` y `npm run android:open` (abre Android Studio, que compila e instala en un móvil conectado por USB).

## Desarrollo

Requisitos: Node 22 o superior.

```bash
npm install
npm run dev        # servidor local (accesible desde el móvil en la misma red)
npm test           # pruebas: reglas, motor, contenido, persistencia, contrato del máster
npm run typecheck
npm run build      # genera dist/ (PWA)
```

Para generar el APK localmente necesitas además Java 21 y el SDK de Android (Android Studio).

## Estructura

```text
src/
├── app/            # arranque, estado de la app y autoguardado
├── components/     # piezas comunes: hoja modal, pantalla privada, documentos, retratos
├── features/       # pantallas: campaña/escena, investigadores, pistas, notas privadas, mapas, registro
├── engine/
│   ├── rules/      # d100, habilidades, estabilidad, salud, dinero (funciones puras)
│   ├── state/      # esquema del estado, operaciones validadas y motor
│   ├── narrative/  # esquema del contenido de campaña y utilidades de narración
│   └── game-master/# contrato de respuesta del máster (para la IA de la Fase 2)
├── data/           # contenido: investigadores y campaña «habitación 17»
└── services/       # IndexedDB, voz del máster, música generativa, ilustraciones, dados
tests/              # Vitest
docs/               # diseño, reglas, datos, arquitectura, campaña y red de pistas
android/            # proyecto nativo (Capacitor)
```

Documentación: [diseño original](docs/GAME_DESIGN.md) · [arquitectura](docs/ARCHITECTURE.md) · [modelo de datos](docs/DATA_MODEL.md) · [reglas](docs/RULES.md) · [ambientación](docs/SETTING.md) · [personajes](docs/CHARACTERS.md) · [campaña](docs/CAMPAIGN_ROOM_17.md) (spoilers) · [red de pistas](docs/CLUE_GRAPH.md) (spoilers) · [ilustraciones](docs/ART_LIST.md) · [audio](docs/AUDIO.md) · [hoja de ruta](docs/ROADMAP.md).

## Créditos

- Narración generada con **Supertonic 2** (© 2026 Supertone Inc., modelo bajo licencia OpenRAIL-M) mediante sherpa-onnx (Apache 2.0). Las voces son sintéticas.
- Ilustraciones propias hechas con **Blender**; las figuras parten de la malla base de **MakeHuman/MPFB** (CC0).
- Música, efectos, textos y personajes originales.

## Siguiente fase

La Fase 2 (investigación: hipótesis del grupo, PNJ conversables con memoria, más localizaciones, tiempo de investigación) y la incorporación del máster con IA mediante un backend propio están descritas en [docs/ROADMAP.md](docs/ROADMAP.md), junto con las decisiones pendientes que conviene validar antes de empezar.
