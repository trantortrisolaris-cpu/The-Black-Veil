# Edición de mesa

El juego se juega como un juego de mesa: una tableta es el tablero, cada persona tiene su móvil y una de ellas dirige. Este documento sustituye a lo que `GAME_DESIGN.md` decía sobre un único móvil que hacía de máster. La historia, las reglas y la red de pistas son las mismas.

## Quién ve qué

| Dispositivo | Muestra | Nunca muestra |
|---|---|---|
| **Tablero** (uno, en el centro) | Plano con una ficha por investigador, objetos a la vista, ilustraciones, panorámica, documentos y pistas que enseña el máster, tiradas públicas. Es el altavoz: música, ambiente y narración | Secretos, notas, tiradas secretas, Salud y Estabilidad |
| **Jugador** (3–6) | Su ficha, sus objetos, las pistas que conoce su personaje, sus secretos y lo que puede hacer donde está | Lo que saben, tienen o esconden los demás. Se le dice que una pista la conocen otros, pero no lo que ha pasado en privado |
| **Máster** (uno) | El guion completo: narración, notas de dirección, peticiones, consecuencias, verdad de cada pista, secretos de todos | — |

Cada dispositivo recibe **solo su parte** del estado (`src/engine/table/views.ts`): lo que un móvil no debe saber no llega a ese móvil.

## Cómo se juega

1. El máster abre la sala. Los demás escanean el QR o escriben el código de seis caracteres. La tableta entra como «El tablero» y se toca una vez para encender el sonido.
2. Cada persona elige investigador en su móvil. Con tres o más, el máster empieza.
3. El máster lee en voz alta o pulsa **Narrar en el tablero**.
4. Los jugadores mueven su ficha (en su móvil o arrastrándola en el tablero). Desde cada zona solo se alcanza lo que hay en ella.
5. Alguien **pide** hacer algo: una acción del guion o cualquier cosa escrita con sus palabras. Al máster le llega la petición.
6. El máster decide: que ocurra, que tire (a la vista o en secreto), o que no. Ve el resultado del guion antes de aplicarlo y puede cambiar el grado o descartar consecuencias.
7. Cuando se cumplen las condiciones de un suceso (llega el inspector, suena el teléfono…), el guion lo **propone**. Ocurre cuando el máster quiere.

El motor sigue garantizando la regla de oro: ninguna pista esencial depende de una tirada, y al cerrar la escena se recuperan las que falten.

## Lo especial de tener un móvil cada uno

- **Sobres cerrados.** Un secreto llega con vibración y solo se lee mientras se mantiene el dedo encima.
- **Señuelos.** Cuando alguien recibe un secreto, los demás reciben un sobre sin importancia, para que nadie sepa a quién le ha tocado. Se puede desactivar.
- **La fotografía.** Todos miran la misma fotografía y cada móvil enseña una distinta.
- **La llamada.** Suena un móvil, solo uno. Hay que descolgar y acercárselo al oído.
- **Notas en secreto** al máster o a otra persona de la mesa. El máster las ve todas.
- **Pistas que se enseñan** a una sola persona o a toda la mesa: compartir es una decisión.
- **Tiradas secretas** del máster: el jugador no sabe que se han hecho.

## Salas

- **Conexión**: MQTT sobre WebSocket seguro, con servidores públicos y gratuitos. La primera letra del código indica cuál (`src/net/mqtt.ts`): A EMQX, B HiveMQ, C Mosquitto. Al abrir la sala se usa el primero que conteste.
- **El móvil del máster manda**: guarda la partida entera y es el único que aplica cambios. Los demás envían peticiones y reciben su vista. No hay servidor propio ni cuentas.
- **Cifrado**: el código de la sala nunca se envía; de él salen el nombre del canal y una clave. Además, cada dispositivo acuerda su propia clave con el del máster (ECDH P-256, AES-GCM), así que otro jugador con el código tampoco puede leer secretos ajenos.
- **Cortes**: los mensajes se numeran, se confirman y se reenvían. Si un móvil se recarga o pierde la red, vuelve a su silla. Si se cierra el del máster, los demás esperan a que abra la partida.
- **Cambiar de móvil**: el nuevo pide la silla y el máster la concede.

### Límites

- Hace falta internet en todos los dispositivos.
- Los servidores públicos no dan garantía de disponibilidad. `Actions → Servidores de salas` comprueba con el código del juego cuáles responden. En la prueba del 23 de diciembre de 2026 respondieron EMQX y HiveMQ, y Mosquitto no.
- Quien conozca el código antes de que un jugador entre por primera vez podría hacerse pasar por el máster ante ese jugador. Después, cada móvil recuerda la clave del máster. Para una partida entre amigos es suficiente; no lo es para datos sensibles.
- Quien opera el servidor no puede leer el contenido, pero sí ver que hay dispositivos conectados y cuándo.

### Servidor propio

`npm run broker` arranca uno en el puerto 9001. Se abre el juego con `?servidor=ws://<ip>:9001` y el QR ya lleva la dirección. Desde una página `https` solo valen servidores `wss://`; para una red local sin internet hay que servir también el juego por `http`, y entonces el navegador no permite el cifrado salvo en `localhost`. En la práctica, un servidor propio necesita `wss` y `https`.

## Para añadir contenido

- **Zonas del plano**: `board` en la escena (imagen, zona inicial y zonas con centro y radios en %). `requires` cierra una zona hasta que se cumpla una condición.
- **Objetos**: `zone` dice desde dónde se alcanza y `pin` dónde se dibuja.
- **Notas de dirección**: `gm: [...]` en cada momento. Solo las ve el máster.
- **Imagen privada**: `art` en un mensaje privado (`src/assets/art/privadas/`).
- **Resultado que se oye por teléfono**: `call: true` en el resultado de una acción.

## Código

| Pieza | Dónde |
|---|---|
| Estado de mesa (sillas, zonas, peticiones, tiradas, lo que se proyecta) | `TableSchema` en `src/engine/state/schema.ts` |
| Reglas de la mesa | `src/engine/table/table.ts` |
| Qué puede pedir cada dispositivo | `src/engine/table/intents.ts` |
| Qué recibe cada dispositivo | `src/engine/table/views.ts` |
| Red, cifrado y reconexión | `src/net/` |
| Pantallas | `src/features/{board,player,master,home}/` |
| Partida completa automática | `tests/e2e/mesa.mjs` (`npm run e2e`) |

La versión anterior, con un solo móvil, se conserva en el historial, en el commit `518d4be`.
