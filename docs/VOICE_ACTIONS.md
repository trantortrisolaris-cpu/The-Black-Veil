# Hablarle al móvil

Un jugador mantiene pulsado un botón, dice lo que hace («me acerco a la chimenea y miro las cenizas») y el juego lo convierte en una acción que ya existe. Sin IA, sin claves y sin servidores propios. Quien no quiera o no pueda hablar lo escribe, y los botones de siempre siguen ahí.

| Pieza | Archivo |
|---|---|
| Escuchar | `src/services/listen.ts` |
| Barra del jugador | `src/features/player/SpeakBar.tsx`, `src/styles/speak.css` |
| Entender | `src/engine/understand/` |
| Vocabulario general | `src/engine/understand/synonyms.ts` |
| Palabras de cada escena | `keywords` en `src/data/` |
| Pruebas | `tests/understand.test.ts`, `tests/listen.test.ts` |

## Qué pasa con una frase

1. **Escuchar.** El teléfono o el navegador devuelve texto: la mejor transcripción y hasta cuatro más.
2. **Enviar.** `send({ t: 'decir', text, alternatives })`. La interpretación ocurre donde vive la partida, no en el móvil.
3. **Limpiar** (`text.ts`, `parse.ts`). Fuera tildes y muletillas; los giros hechos («echar un vistazo») pasan a su verbo; la frase se parte en cláusulas con sus verbos en infinitivo y las cosas que nombra.
4. **Comparar** (`match.ts`) con lo que ese jugador puede hacer ahora: acciones a la vista, zonas, votos, notas, pistas que conoce, dados pendientes y preguntas.
5. **Decidir** (`index.ts`):

| Resultado | Cuándo | Qué ve el jugador |
|---|---|---|
| `hacer` | Una opción clara (≥ 0,74 y con ventaja sobre la segunda) | La acción, hecha |
| `duda` | Dos o tres parecidas, o una sola sin seguridad | «¿A qué te refieres?» con botones |
| `imposible` | Se entiende, pero no se puede | El motivo, dentro de la ficción (`lockedHint`) |
| `libre` | No encaja con nada | Se improvisa (abajo); si tampoco, una frase breve que no revela nada |

El intérprete es puro y determinista: no cambia el estado, no usa azar ni reloj. La variedad de las respuestas sale de `seq`, el registro y la hora de la partida.

### Lo que no se ejecuta nunca

- Negaciones («no toques la taza»), condiciones («si abrimos el cajón…»), cosas ya pasadas, preguntas y lo que haría otro investigador.
- «Podríamos…», «habría que…», «alguien debería…»: como mucho, se pregunta.
- Si una transcripción lleva «no» y otra no, se pregunta.
- De dos acciones seguidas se hace la primera. «Voy a la chimenea y miro las cenizas» cuenta como una.

### Lo que no se delata

Nombrar algo oculto se contesta igual que nombrar algo que no existe, y no aparece en las opciones ni en las sugerencias. Una cosa de una zona sin pisar solo se entiende si ya se ha nombrado en la narración de la escena o si se llama como una zona abierta del plano. Lo comprueba el bloque «secretos» de `tests/understand.test.ts`.

## Escribir `keywords`

Van en acciones, elementos, zonas y salidas. La etiqueta (`label`) ya cuenta: las `keywords` son **las otras maneras de decirlo**.

```ts
{
  id: 'marco',
  label: 'El marco',
  keywords: ['marco de la fotografía', 'cartón', 'clavitos'],        // otros nombres de la cosa
  actions: [{
    id: 'examinar',
    label: 'Examinar el marco',
    keywords: ['mirar detrás del marco', 'desmontar el marco'],      // otras formas de pedirlo
  }],
}
```

1. **En un elemento o una zona: nombres sueltos.** «hoja», «papel», «mensaje». Un nombre basta para todas sus acciones.
2. **En una acción: verbo en infinitivo y su objeto.** «probar el té», «pedir media hora al inspector». El motor conjuga: no hace falta «pruebo», «prueba» ni «probando».
3. **No repitas sinónimos generales.** Mirar, examinar y observar ya son lo mismo; coche y carruaje, también. Añade lo propio de tu escena.
4. **Pon lo que distingue a una acción de su vecina.** Si una mira la foto y otra su reverso, la segunda necesita «dar la vuelta a la foto», «leer el dorso».
5. **Nombres propios con mayúscula** («Hargreaves», «Dobbs»): así se comparan de oído y se entiende «jargrives».
6. **Una negación vale si la acción consiste en eso**: «no contestar», «dejarlo sonar».
7. **No pongas en algo visible el nombre de algo oculto.** Si el cajón esconde una agenda, «agenda» no va en las `keywords` del cajón.
8. **Preguntas y frases sueltas** («cuántas veces ha sonado», «soy Lord Ashcombe») solo funcionan dichas casi igual. Acompáñalas de una forma con verbo: «preguntar cuántas veces ha sonado».
9. Un verbo que el diccionario no conoce («desdoblar») se aprende si es la primera palabra de una `keyword` o de una etiqueta.

Para repasar toda la campaña:

```
PALABRAS=1 npx vitest run tests/understand.test.ts --disable-console-intercept
```

Dice cada etiqueta y cada `keyword` con todo a la vista y lista las que no llevan a su acción. Que salga limpio es lo mínimo: solo prueba tus palabras, no las de los jugadores. Añade a `tests/understand.corpus.ts` frases como las diría alguien en la mesa.

Si una palabra sirve para cualquier historia, va en `synonyms.ts`; si solo sirve en tu escena, en sus `keywords`.

## Cuánto acierta

Frases inventadas por quien programó el intérprete, imitando el habla y los errores del dictado. **No son grabaciones de jugadores**: con gente real será peor hasta que se añadan sus frases. Cada control se escribió sin mirar qué hacía el programa; «primera pasada» es lo que dio antes de arreglar nada.

| Corpus | Frases | Primera pasada | Acción equivocada | Ahora |
|---|---|---|---|---|
| Afinado (escrito antes de programar) | 184 | no es comparable: se usó para afinar | — | 98,9 % |
| Control 1 | 154 | 83,8 % | 1 | 100 % |
| Control 2 | 104 | 93,3 % | 0 | 99,0 % |
| Control 3 | 60 | 91,7 % | 1 | 98,3 % |

La cifra honesta es la de la primera pasada. La columna «ahora» solo dice que lo arreglado sigue arreglado.

## Improvisar

Lo que no es una acción del guion también tiene respuesta: la dice el tablero en voz alta y queda en la crónica. `src/engine/improv/` elige entre textos escritos y grabados; no los genera. A cambio funciona sin conexión y gratis, con la voz de cada personaje, y no puede contradecir la historia ni regalar una pista.

1. **Conversación** (`conversaciones.ts`). Si hay un personaje delante y se le habla (se le nombra, se le pregunta, se le saluda…), contesta según el tema. Sin nombrar a nadie, contesta quien sepa del tema, con quien se estaba hablando o el más cercano. La segunda vez puede añadir algo; después hace notar que ya lo ha dicho. Lo que no conoce lo esquiva a su manera.
2. **Trato.** Si se le insulta o se le amenaza, deja de contestar a toda la mesa hasta que alguien se disculpe (`trato_<id>` en los flags). Las acciones del guion con él siguen disponibles, para no cerrar la historia.
3. **Entorno** (`improvisacion.ts`). Qué se oye, a qué huele y qué cosas de decorado hay en cada escena; y para cualquier sitio, verbos: cantar, rezar, esperar, encender…
4. **Último recurso.** Si nadie previó esa frase, el tablero también contesta (`no_esta`, `sin_respuesta`, `cualquiera`) y el móvil recuerda qué hay a mano.
5. **Lo arriesgado pide tirada**: romper, trepar, esconderse, robar, quemar, curar. Puede costar Salud y siempre lleva su tiempo.

Con máster humano no se responde solo: la petición le llega con la respuesta propuesta ya escrita. Si la deja igual, la dice el personaje.

**Para añadir**: un tema es `T('id', ['palabras', 'otras palabras'], 'Lo que dice')`; una cosa de decorado, `['id', ['palabras'], 'Lo que se ve']`. No se nombra a los investigadores (basta una grabación por frase), no se revelan pistas y después hay que grabar. `tests/improv.test.ts` comprueba que a cada tema se llega preguntando.

## Escuchar

- El micrófono se abre al pulsar y se cierra al soltar. Con un toque corto queda abierto hasta el siguiente toque o hasta que acaba la frase.
- Se cierra también si se bloquea el móvil, si se cambia de aplicación, si se cancela la pulsación o a los 20 segundos.
- El sistema corta en cada pausa. Mientras el dedo siga en el botón, se vuelve a escuchar y se junta todo (un minuto como mucho).
- Subir el dedo antes de soltar deja el texto en el campo para corregirlo. Después de enviar, «Corregir» lo recupera, pero **no deshace** lo que ya se haya hecho.
- En el APK, la primera vez se pide permiso y hay que volver a pulsar.

## Compatibilidad

**Comprobado aquí**: la barra completa en Chromium a 360 × 640 y 412 × 892, con un reconocimiento de voz simulado; el campo de texto en un navegador sin reconocimiento; `listen.ts` con el navegador y el plugin simulados. El APK de depuración compila con el plugin, y su manifiesto final lleva el permiso y el `<queries>`.

**No comprobado**: ningún micrófono ni teléfono real, ni la calidad de la transcripción. Lo que sigue es lo que se sabe de cada plataforma.

| Dónde | Qué se espera |
|---|---|
| APK de Android | Plugin nativo. Necesita un servicio de reconocimiento instalado (el de Google en casi todos). Sin servicios de Google puede no haberlo. |
| Chrome en Android y escritorio | Funciona con conexión y por HTTPS. En Android suele pitar al empezar. |
| Edge | Parecido a Chrome, con el servicio de Microsoft. |
| Safari en iPhone y iPad | Tiene la API desde iOS 14.5; exige Siri o Dictado activados. Como aplicación instalada en la pantalla de inicio ha dado problemas: si falla, abrir en Safari. |
| Firefox | Sin reconocimiento: se escribe. |
| Brave y otros derivados de Chromium | La API existe, pero suele fallar porque el servicio está desactivado: sale el aviso y se escribe. |
| Sin HTTPS (salvo `localhost`) | El navegador niega el micrófono. |

Escribiendo, el micrófono del teclado del móvil también sirve.

### Plugin nativo

`@capgo/capacitor-speech-recognition` 8.x (MPL-2.0, para Capacitor 8). Se eligió frente a `@capacitor-community/speech-recognition` 8.0.0 (MIT) porque avisa de los errores mientras escucha y se puede cancelar; con el otro, «no hay red» y «no te he oído» se perdían.

`AndroidManifest.xml` declara `RECORD_AUDIO` y, en `<queries>`, `android.speech.RecognitionService`. Sin lo segundo, desde Android 11 el sistema contesta que no hay reconocimiento de voz.

## Privacidad

- El juego no graba ni guarda audio. Recibe texto.
- La transcripción la hace el teléfono o el navegador, que **puede enviar el audio a su proveedor** (Google, Apple, Microsoft). Se avisa antes de abrir el micrófono por primera vez, y se puede elegir escribir.
- El texto viaja por la sala como cualquier otra acción y la respuesta solo la ve quien habló. Lo dicho en una nota llega únicamente a su destinatario.
- En la mesa, los demás oyen lo que dices. Para un secreto, mejor escribirlo.
