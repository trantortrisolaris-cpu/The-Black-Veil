# Edición de mesa

El juego se juega como un juego de mesa: una tableta es el tablero, cada persona tiene su móvil y dirige la propia tableta (ver «Máster automático») o, si se prefiere, una persona. Este documento sustituye a lo que `GAME_DESIGN.md` decía sobre un único móvil que hacía de máster. La historia, las reglas y la red de pistas son las mismas.

## Quién ve qué

| Dispositivo | Muestra | Nunca muestra |
|---|---|---|
| **Tablero** (uno, en el centro) | Plano con una ficha por investigador, objetos a la vista, ilustraciones, panorámica, documentos y pistas que enseña el máster, tiradas públicas. Es el altavoz: música, ambiente y narración | Secretos, notas, tiradas secretas, Salud y Estabilidad |
| **Jugador** (3–6) | Su ficha, sus objetos, las pistas que conoce su personaje, sus secretos y lo que puede hacer donde está | Lo que saben, tienen o esconden los demás. Se le dice que una pista la conocen otros, pero no lo que ha pasado en privado |
| **Máster** (uno) | El guion completo: narración, notas de dirección, peticiones, consecuencias, verdad de cada pista, secretos de todos | — |

Cada dispositivo recibe **solo su parte** del estado (`src/engine/table/views.ts`): lo que un móvil no debe saber no llega a ese móvil.

## Máster automático

**En solitario**: para probar el juego se puede elegir «En solitario» al montar la mesa (`settings.solo`). Basta un jugador: un móvil dirige y hace de tablero, el otro juega. La historia está pensada para grupos: aquí todos los secretos, y los dos rostros de la fotografía, son del mismo investigador. `npm run e2e:solo` lo comprueba.

Al montar la mesa se elige quién dirige: **la aplicación** (lo que se propone) o **una persona**. Con la aplicación, la tableta es a la vez la que guarda la partida, el tablero, el altavoz y quien dirige. No hace falta nadie más, ni IA, ni ningún servicio de pago: el director solo usa lo que está escrito en el guion y las reglas del motor.

**Montar la mesa.** La tableta enseña el QR, el código y quién falta por elegir. Con 3–6 personas listas se toca «Empezar la partida»; ese toque enciende también el sonido.

**Qué hace solo:**

- Narra la introducción y espera a que cada cual toque «Ya me he presentado».
- Narra cada momento al llegar a él, con su ilustración, y vuelve al plano.
- Atiende las peticiones por orden. Si no necesitan tirada, ocurren; si la necesitan, el dado sale en el móvil de quien actúa, con la mejor habilidad ya elegida y el modificador del guion con su motivo. Varias personas pueden pedir y tirar a la vez: el resultado se cuenta de uno en uno y no se pierde ninguno.
- Lo privado va al móvil de su dueño y no se dice ni se enseña. Lo que se comparte con todos se pone en el tablero.
- Antes de un suceso (llega el inspector, suena el teléfono…) espera a que se resuelvan las pruebas de Estabilidad y se abran los sobres.
- Si nadie hace nada, da como mucho tres indicaciones suaves y enseña algunas ideas; no revela nada que no esté a la vista. Si no queda nada por hacer, avanza hasta el suceso siguiente.

**Decisiones del grupo.** Se votan en los móviles y los votos se ven. Cuentan los presentes.

| Decisión | Regla |
|---|---|
| Dar un lugar por terminado | Más de la mitad |
| Elegir camino, con varios abiertos | El más votado. En empate, el que se propuso primero (cambiar de voto pierde el turno), y se anuncia |
| Un solo camino | Se sigue sin votar |

Con la mitad de los votos se espera un minuto a los que faltan; en la tableta se puede cerrar antes.

**Si alguien no está.** Nadie bloquea la mesa. Los márgenes están en `WAIT` (`src/engine/director/step.ts`): a quien tiene el móvil conectado se le espera más; a quien no, unos segundos. Agotado el margen, una tirada pedida se retira (se puede volver a pedir) y una prueba de Estabilidad la tira el director. En la tableta se puede además tirar por alguien, dejar su acción o marcarlo como ausente.

**Controles de la tableta** (discretos, abajo a la derecha): pausa, repetir lo último, saltar la narración, ajustes y cerrar. Los ajustes los ve toda la mesa, así que no contienen nada del guion ni de nadie. Una silla pedida desde otro móvil se concede ahí mismo.

**Cerrar y volver.** «Continuar» reabre la mesa en el mismo modo. El primer toque enciende el sonido y la historia sigue en el párrafo que se quedó a medias. Al empezar otro día se puede oír antes un resumen, si el acto lo tiene escrito (`recap`).

**Cambiar de director a mitad de partida.** En los ajustes de la tableta («Que dirija una persona») y en los del máster («Que dirija la aplicación»). La partida no se mueve de dispositivo: si pasa a dirigir una persona, esa tableta enseñará el guion y los secretos, y hará falta otra pantalla como tablero. Para llevarla a otro dispositivo: guardar una copia e importarla allí.

**Otra pantalla como tablero** también se puede conectar con el código. Queda muda, para que no haya eco.

## Cómo se juega con un máster humano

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
- **Notas en secreto** a otra persona de la mesa o a quien dirige. Un máster humano las ve todas; la aplicación solo contesta a las suyas, en privado.
- **Pistas que se enseñan** a una sola persona o a toda la mesa: compartir es una decisión.
- **Tiradas secretas** del máster: el jugador no sabe que se han hecho.

## Salas

- **Conexión**: MQTT sobre WebSocket seguro, con servidores públicos y gratuitos. La primera letra del código indica cuál (`src/net/mqtt.ts`): A EMQX, B HiveMQ, C Mosquitto. Al abrir la sala se usa el primero que conteste.
- **Manda el dispositivo que abre la sala** (la tableta que dirige sola o el móvil del máster): guarda la partida entera y es el único que aplica cambios. Los demás envían peticiones y reciben su vista. No hay servidor propio ni cuentas.
- **Cifrado**: el código de la sala nunca se envía; de él salen el nombre del canal y una clave. Además, cada dispositivo acuerda su propia clave con el del máster (ECDH P-256, AES-GCM), así que otro jugador con el código tampoco puede leer secretos ajenos.
- **Cortes**: los mensajes se numeran, se confirman y se reenvían. Si un móvil se recarga o pierde la red, vuelve a su silla. Si se cierra el que manda, los demás esperan a que abra la partida.
- **Cambiar de móvil**: el nuevo pide la silla y se le concede en la tableta (o en el móvil del máster).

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
- **Frases fijas del director** («Está decidido.»): solo en `src/engine/narrative/director-lines.ts`. Hay que grabarlas, como todo lo que se narra.
- Los ids de los momentos no pueden repetirse en toda la campaña: el director recuerda por id lo que ya ha contado.

## Código

| Pieza | Dónde |
|---|---|
| Estado de mesa (sillas, zonas, peticiones, tiradas, lo que se proyecta) | `TableSchema` en `src/engine/state/schema.ts` |
| Reglas de la mesa | `src/engine/table/table.ts` |
| Qué puede pedir cada dispositivo | `src/engine/table/intents.ts` |
| Qué recibe cada dispositivo | `src/engine/table/views.ts` |
| Director automático | `src/engine/director/`; en marcha, `src/app/director.ts` |
| Red, cifrado y reconexión | `src/net/` |
| Pantallas | `src/features/{board,player,master,home}/` |
| Partida completa con máster humano | `tests/e2e/mesa.mjs` (`npm run e2e`) |
| Partida completa sin máster | `tests/e2e/tableta.mjs` (`npm run e2e:tableta`) y `tests/director.test.ts` |

La versión anterior, con un solo móvil, se conserva en el historial, en el commit `518d4be`.
