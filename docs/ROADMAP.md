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
- [x] Ambiente sonoro procedural y narración por voz opcional.
- [x] Contrato de respuesta del futuro máster con IA (`GmResponseSchema`), sin backend todavía.

## Fase 2 — Investigación (propuesta)

- [ ] **Tablero de hipótesis**: el grupo vincula pruebas y formula teorías; el motor no las valida como verdaderas, solo registra.
- [ ] **PNJ conversables** con memoria de lo dicho (Hargreaves, Dobbs, Finch, Crowe, Lady Margaret, Bell): árbol de temas declarativo, con tiradas sociales opcionales.
- [ ] **Más localizaciones del Capítulo I**: Hotel Marlowe, comisaría de Bow Street, archivo de la Sociedad, casa de Ashcombe.
- [ ] **Tiempo de investigación**: agenda de días, cierres de establecimientos, eventos con hora.
- [ ] **Mapa de Londres** para elegir destino.
- [ ] Mostrar en la recuperación de pistas esenciales los mensajes privados asociados (hoy `leaveScene` recupera la pista, pero no reenvía las notas personales vinculadas).
- [ ] Pantalla de resumen entre sesiones ("Previamente…").

## Fase 3 — Máster con IA

- [ ] Backend propio (sin claves en la app) que reciba un resumen del estado y devuelva `GmResponse`.
- [ ] Validación estricta: toda `state_change_proposal` pasa por `validateOperations`; lo inválido se descarta y se registra.
- [ ] Acciones libres interpretadas por la IA con propuesta de tirada; el motor sigue calculando el resultado.
- [ ] Modo sin conexión: siempre debe poder jugarse con el contenido escrito.
- [ ] Límites de coste y de privacidad (qué se envía; nunca los secretos sin necesidad).

## Fase 4 — Campaña completa

- [ ] Capítulos II–V con su red de pistas, finales múltiples y consecuencias persistentes.
- [ ] Ilustraciones originales y música compuesta o licenciada.
- [ ] APK firmado para distribución (keystore fuera del repositorio) y, si se desea, publicación en Google Play.

## Mejoras técnicas pendientes

- [ ] Mantener la pantalla encendida durante la partida (plugin `@capacitor-community/keep-awake`).
- [ ] TTS nativo en Android (plugin) cuando la voz del WebView no esté disponible o suene mal.
- [ ] Migraciones de estado entre versiones de `SCHEMA_VERSION` (hoy una versión distinta se rechaza con un mensaje claro).
- [ ] Copia de seguridad en la nube opcional.
- [ ] Pruebas de interfaz automatizadas en CI (hoy se han verificado con Playwright de forma manual).

## Decisiones pendientes de validar

1. **Número mínimo de jugadores**: el diseño habla de 3–6; con 3 la app recomienda un trío equilibrado. ¿Se quiere un modo de 1–2 jugadores (con investigadores llevados por la app)?
2. **Habilidad añadida** `investigacion_documental` (archivos, registros, agendas). No figuraba literalmente en el diseño; ¿se mantiene o se funde con otra?
3. **Tiradas enfrentadas**: gana el mayor grado; con empate de grado, el mayor valor de habilidad; si persiste, empate. ¿Es la interpretación deseada?
4. **Dados**: por defecto se tiran dados físicos y se introducen los números; el modo digital es opcional. ¿Correcto como predeterminado?
5. **Llegada del inspector**: se dispara tras 7 acciones, 70 minutos de juego, o antes si el grupo hace ruido o avisó a la policía. ¿Ritmo adecuado en mesa?
6. **Nombres** de PNJ y la esposa de Ashcombe (Catherine, para no confundir con Lady Margaret).

## Riesgos conocidos

- La síntesis de voz depende del motor TTS del dispositivo; puede no haber voz en español instalada.
- El audio web necesita un primer toque del usuario para arrancar (restricción de los navegadores).
- IndexedDB puede borrarse si el sistema libera espacio; conviene exportar la partida de vez en cuando.
