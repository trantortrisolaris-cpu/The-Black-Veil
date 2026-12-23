# Arquitectura

## Decisión

**PWA con React + TypeScript (Vite), empaquetada para Android con Capacitor.** Sin servidor propio: los dispositivos se hablan a través de un servidor MQTT público (ver `TABLE_EDITION.md`).

| Opción | Ventajas | Inconvenientes |
|---|---|---|
| **PWA + Capacitor** (elegida) | Un único código para Android, navegador e iOS; APK sin reescribir nada; funciona sin conexión; el diseño la recomienda | WebView: la síntesis de voz depende del sistema |
| Nativo Kotlin | Integración total con Android | Dos códigos si algún día hay iOS/web; más lento de iterar |
| React Native | Componentes nativos | El SVG del mapa, el audio procedural y el estilo «papel» son más costosos |

El juego no necesita servidor hasta que entre la IA: todo el estado vive en el móvil del máster (IndexedDB) y el contenido va empaquetado.

## Módulos (diseño §11.2)

| Módulo del diseño | Implementación |
|---|---|
| Rules Engine | `src/engine/rules/` — `dice.ts`, `skills.ts`, `stability.ts` (funciones puras) |
| Campaign Manager + Game Master (guionizado) | `src/engine/state/engine.ts` + `src/engine/narrative/` |
| Investigator Manager | `src/data/investigators/`, funciones de asignación en el motor, `features/player/` |
| Clue Manager | `evidence` en el estado, `discover`/`shareClue` en el motor, `features/player/` |
| NPC Manager | PNJ definidos en el contenido (`npcs`); conversación libre en Fase 2 |
| Map Engine | Zonas y objetos en el contenido (`board`, `zone`, `pin`) + `features/board/MapBoard.tsx` |
| Mesa | `src/engine/table/` — peticiones, tiradas, secretos, vistas por dispositivo |
| Red | `src/net/` — `host.ts` (máster), `client.ts` (jugadores y tablero), `crypto.ts`, `mqtt.ts` |
| Document Engine | Documentos en el contenido + `components/DocumentView.tsx` |
| Persistence Layer | `src/services/storage.ts` (IndexedDB, validación Zod, exportar/importar) |
| UI Layer | `src/features/`, `src/components/`, `src/app/` |
| Atmósfera | `src/services/audio.ts` (ambiente procedural), `src/services/music-player.ts` (reproduce `public/music/*.mp3` en bucle con fundido), `src/services/music.ts` (compositor, solo para `npm run music:render`) |
| Voz del máster | `src/engine/narrative/speech-text.ts` (quién dice cada fragmento y con qué emoción), `src/engine/narrative/prosody.ts` (frases, pausas, entonación, lectura de abreviaturas y horas), `src/services/voice.ts` (TTS nativo o Web Speech, reparto de voces), `src/app/table-sound.ts` (lo que suena en el tablero) |
| Ilustraciones | `src/services/art.ts` (descubre `src/assets/art/**`), `src/components/Art.tsx`, huecos en `src/data/art/slots.ts` |

## Flujo de una acción

```text
Móvil del jugador ──(petición cifrada)──▶ móvil del máster: applyPlayerIntent → cola de peticiones
El máster la concede, pide tirada (callRoll → submitRoll) o la rechaza
  → table.resolveAction → engine.performAction(estado, campaña, ref, actor, {stat, rolls, modifier})
      ├─ comprueba disponibilidad (requisitos, una sola vez, pruebas pendientes)
      ├─ resolveCheck(valor de la ficha, dados) → grado          (rules/dice.ts)
      ├─ elige el resultado del contenido para ese grado
      ├─ validateOperations + applyOps (pistas, tiempo, flags, notas privadas, Estabilidad…)
      └─ comprueba sucesos (p. ej. llega el inspector) y se los propone al máster
  → nuevo GameState → autoguardado y, a cada dispositivo, su vista (boardView / playerView)
```

El estado es inmutable desde fuera: cada operación del motor trabaja sobre una copia y devuelve un estado nuevo. Eso hace el motor trivial de probar y deja la puerta abierta a «deshacer» en el futuro.

## Separación IA / motor (diseño §11.3 y §12)

En la Fase 1 el máster es **guionizado**: el contenido declara narraciones, acciones y resultados por grado. La Fase 2 añadirá un **máster con IA** sin cambiar el motor:

```text
Móvil ──(estado resumido + acción declarada)──▶ Backend propio ──▶ API de Claude
Móvil ◀──────── GmResponse (JSON validado con GmResponseSchema) ◀──
          └─ state_change_proposals → validateOperations → la mesa confirma → applyOps
```

- La clave de la API vive solo en el backend (nunca en el APK ni en la PWA).
- La respuesta se pide como salida estructurada conforme a `GmResponseSchema` (`src/engine/game-master/contract.ts`) y se vuelve a validar en el móvil.
- La IA nunca calcula tiradas ni cambia fichas: sugiere habilidad y circunstancias; el motor resuelve.
- El contexto que recibe la IA sale del estado persistente (no del historial de chat): escena, pistas conocidas, secretos y su estado, PNJ y sus objetivos.
- El modo guionizado sigue disponible sin conexión.

## Persistencia

- Una clave por partida en IndexedDB (`the-black-veil/partidas`).
- Guardado automático 250 ms después de cada cambio.
- Al cargar, `GameStateSchema` valida todo; un guardado dañado o de otra versión se rechaza con un mensaje claro y no impide abrir los demás.
- Exportar/importar en JSON para copias de seguridad o para pasar una partida a otro móvil.

## Privacidad

Cada móvil recibe solo la vista de su jugador, cifrada con una clave que comparte únicamente con el máster. El tablero no recibe ningún dato privado. Las pruebas (`tests/table.test.ts`) comprueban que las vistas no contienen secretos ajenos ni los campos del máster. Límites en `TABLE_EDITION.md`.

## Riesgos identificados

| Riesgo | Mitigación |
|---|---|
| La IA contradice el estado o inventa pistas | Contrato validado; operaciones verificadas contra el contenido; la mesa confirma cambios |
| Coste/latencia de la IA en mesa | Modo guionizado sin conexión como base; IA solo donde aporta (PNJ, acciones libres) |
| Síntesis de voz ausente en el WebView de Android | Plugin nativo `@capacitor-community/text-to-speech` (Google TTS); en el navegador, Web Speech API. Margen de seguridad por si el motor no avisa al terminar |
| Pérdida de partida al reinstalar | Exportación JSON; en el futuro, copia en la nube opcional |
| Contenido que rompe la regla de oro | Pruebas de integridad sobre el contenido + recuperación de esenciales al cerrar la escena |
