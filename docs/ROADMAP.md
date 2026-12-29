# Hoja de ruta

El proyecto avanza por fases. Al cerrar cada una se entrega código ejecutable, instrucciones, pruebas y esta lista actualizada, y se espera validación antes de empezar la siguiente.

## Fase 1 — Base jugable (entregada)

- [x] Estructura del proyecto: Vite + React + TypeScript, PWA, Capacitor (Android), CI.
- [x] Pantalla de inicio y creación de mesa (3–6 jugadores).
- [x] Selección de investigadores con personalización (nombre, pronombres, retrato).
- [x] Fichas y secretos privados con `PrivateGate` (pasar el móvil).
- [x] Motor d100: grados, ventaja/penalización, críticos, pifias, tiradas enfrentadas, dados físicos o digitales.
- [x] Estabilidad: pérdidas por intensidad, reacciones temporales propuestas (el jugador decide).
- [x] Capítulo I, escena 1: el despacho de Wren (mapa, elementos, inspector, fotografía que cambia, teléfono).
- [x] Pruebas básicas: descubrimiento, reparto, mensajes privados, regla de oro (recuperación de esenciales).
- [x] Guardado automático en IndexedDB, reanudar, exportar/importar JSON.
- [x] Ambiente sonoro procedural.

## Fase 1.5 — El móvil como máster audiovisual (entregada)

- [x] Narración en voz alta de todo el texto público, con avance automático.
- [x] Reparto de voces: narrador y personajes con voz, tono y ritmo propios; pantalla para elegir voces.
- [x] Marcado de hablante en el contenido (`@id`) y división automática de diálogos con raya y comillas.
- [x] Anuncios del máster: notas privadas y pruebas de Estabilidad.
- [x] Música generativa por estado de ánimo (calma, investigación, tensión, horror), con atenuación al hablar.
- [x] Huecos de ilustración (escena, momento, objeto, personaje, investigador, documento, portada) y lista de encargos.
- [x] Pantalla encendida durante la partida.
- [x] Contrato de respuesta del futuro máster con IA (`GmResponseSchema`), sin backend todavía.

## Ajustes tras la primera prueba en el móvil (entregados)

- [x] Música pregrabada: las piezas se graban en MP3 y el juego solo las reproduce (en bucle con fundido), sin cortes.
- [x] Voz más humana sin coste: voces de más calidad del dispositivo, frases con pausas y entonación, emoción por línea y por ambiente, lectura de abreviaturas y horas, tonos sin forzar.

## Versión inmersiva (entregada)

- [x] Narración neuronal grabada, gratis, con narrador grave (`docs/AUDIO.md`). Se dijo que las voces neuronales eran de pago; hay modelos abiertos que no lo son.
- [x] Voces en línea: el APK pesa unos 65 MB menos; cada grabación se descarga y se guarda la primera vez (`src/services/clips.ts`).
- [x] Ilustraciones de todos los huecos del Capítulo I (`docs/ART_LIST.md`).
- [x] Panorámica de 360° del despacho en lugar del plano.
- [x] Ilustraciones a sangre con lluvia, niebla y luz de gas; telón entre momentos; portada animada; vibración con el teléfono y los golpes. Todo se detiene si el sistema pide reducir el movimiento.
- [ ] Escuchar todas las tomas en un móvil real y repetir las que no convenzan (`render.py --redo`).

## Edición de mesa (entregada, pendiente de validar en una mesa real)

Rediseño completo: tablero en una tableta, un móvil por jugador y uno para el máster humano. Ver `docs/TABLE_EDITION.md`.

- [x] Salas con código y QR sobre MQTT, cifradas, con reconexión y cambio de móvil.
- [x] Vistas separadas: cada dispositivo recibe solo lo que puede saber.
- [x] Tablero con plano ilustrado, fichas, niebla, proyecciones, dados y sonido.
- [x] Móvil del jugador: ficha, acciones por zona, pistas, notas, secretos.
- [x] Móvil del máster: guion, peticiones, tiradas públicas y secretas, secretos a medida, sucesos propuestos.
- [x] Partida completa automática con cinco dispositivos en CI.
- [ ] Probarla con dispositivos reales: sonido de la tableta, vibración, bloqueo de pantalla y wifi doméstica.
- [ ] Ajustar el ritmo de la dirección con lo que cuente el máster.
- [ ] Un servidor de salas propio, si los públicos fallan a menudo.

## Máster automático (entregado, pendiente de validar en una mesa real)

- [x] La tableta abre la sala, narra, atiende peticiones, pide tiradas, lanza sucesos y lleva las votaciones sin nadie que dirija.
- [x] Se conserva el máster humano, a elegir al montar la mesa y cambiable después.
- [x] Partida completa del Capítulo I probada sin máster, en el motor y con cuatro dispositivos.
- [x] Los jugadores hablan a su móvil y el juego convierte lo dicho en una acción posible, una pregunta o una respuesta (`docs/VOICE_ACTIONS.md`). Sin IA ni claves.
- [x] Campaña completa en cinco actos con seis desenlaces, ilustrada y narrada.
- [ ] Probar el micrófono en móviles de verdad (Android, iPhone) y ajustar el vocabulario con lo que diga la mesa.
- [ ] Ajustar los tiempos de espera (`WAIT`) tras jugar en una mesa de verdad.

## Fase 2 — Investigación (entregada, pendiente de validar)

Ver `docs/INVESTIGATION.md`.

- [x] **Tablero de teorías**: el grupo las propone, les une pistas y dice si las cree; el motor solo las guarda.
- [x] **PNJ con memoria**: lo que cada uno ha contado queda en un cuaderno común.
- [x] **Agenda**: días, horarios, hora de llegada a cada sitio y prensa de cada mañana.
- [x] **Plano de Londres** para elegir destino.
- [x] Al recuperar una pista esencial llegan también las notas privadas que la acompañan.
- [x] Pantalla «Previamente…» al reabrir la mesa.
- [x] Voces nuevas, hechas a partir de lecturas de personas reales, con acento de España (`docs/AUDIO.md`).
- [ ] Escuchar las grabaciones nuevas y repetir las que no convenzan.
- [ ] Probarlo en una mesa de verdad: si las teorías se usan y si el plano se lee desde el sofá.

## Tras la prueba en móvil (entregada, pendiente de validar)

- [x] Pantalla completa de verdad en Android y márgenes seguros en el tablero; la tableta puede girar.
- [x] Voces de España para todo el reparto, y voz propia para Tibbs, Quill, Oake, Pym, Pike y Noakes.
- [x] Volumen de música y de ambiente por separado.
- [x] Respuesta hablada a lo que no está en el guion: conversación por temas con los personajes, entorno y consecuencias (`docs/VOICE_ACTIONS.md`).
- [x] Mesa en solitario: un móvil dirige y otro juega.
- [ ] Ampliar temas con las preguntas que hagan jugadores de verdad.

## Fase 3 — Máster con IA

- [ ] Backend propio (sin claves en la app) que reciba un resumen del estado y devuelva `GmResponse`.
- [ ] Validación estricta: toda `state_change_proposal` pasa por `validateOperations`; lo inválido se descarta y se registra.
- [ ] Acciones libres interpretadas por la IA con propuesta de tirada; el motor sigue calculando el resultado.
- [ ] Modo sin conexión: siempre debe poder jugarse con el contenido escrito.
- [ ] Límites de coste y de privacidad (qué se envía; nunca los secretos sin necesidad).

## Fase 4 — Campaña completa

- [x] Capítulos II–V con su red de pistas, finales múltiples y consecuencias persistentes.
- [x] Ilustraciones y narración grabada de los capítulos II–V.
- [ ] APK firmado para distribución (keystore fuera del repositorio) y, si se desea, publicación en Google Play.

## Mejoras técnicas pendientes

- [x] Mantener la pantalla encendida durante la partida (plugin `@capacitor-community/keep-awake`).
- [x] TTS nativo en Android (plugin `@capacitor-community/text-to-speech`).
- [x] Migraciones de estado entre versiones de `SCHEMA_VERSION` (de la 1 a la 2).
- [ ] Copia de seguridad en la nube opcional.
- [x] Pruebas de interfaz automatizadas en CI (`npm run e2e`).

## Decisiones validadas

1. **Jugadores**: mínimo 3, máximo 6.
2. **Habilidad `investigacion_documental`** (archivos, registros, agendas): se mantiene.
3. **Tiradas enfrentadas**: gana el mayor grado; con empate de grado, el mayor valor de habilidad; si persiste, empate.
4. **Dados**: físicos o digitales, a elegir al crear la partida y cambiables en Ajustes durante el juego. Por defecto, físicos.
5. **Llegada del inspector**: tras 7 acciones o 70 minutos de juego, antes si hay ruido o se avisó a la policía.
6. **Nombres**: la esposa de Ashcombe se llama Catherine.

## Riesgos conocidos

- Lo que no está grabado depende del motor TTS del dispositivo; puede no haber voz en español instalada.
- El audio web necesita un primer toque del usuario para arrancar (restricción de los navegadores).
- IndexedDB puede borrarse si el sistema libera espacio; conviene exportar la partida de vez en cuando.
