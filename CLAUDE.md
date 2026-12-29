# CLAUDE.md — THE BLACK VEIL

Juego de rol de mesa para 3–6 jugadores, cada uno con su móvil, y una tableta que hace de tablero y dirige sola (o un máster humano, a elegir). Diseño vigente de la mesa: `docs/TABLE_EDITION.md`. Canon e historia: `docs/GAME_DESIGN.md`. Todo el texto de la interfaz, el contenido y la documentación está en **español**.

## Comandos

- `npm test` — pruebas (Vitest). Deben pasar siempre.
- `npm run typecheck` — TypeScript estricto.
- `npm run build` — PWA en `dist/`. `npm run build:apk` — lo mismo sin las voces, que el APK descarga (`docs/AUDIO.md`).
- `npm run e2e` — partida completa con cinco dispositivos (tras `npm run build`; necesita Playwright).
- `npm run e2e:tableta` — partida completa sin máster: la tableta dirige y juegan tres móviles.
- `npm run e2e:solo` — mesa en solitario: un móvil dirige y otro juega (un minuto). Estas pruebas, de una en una.
- `npm run android:sync` — build + copia al proyecto Android.

## Principios que el código debe respetar

1. **El motor es la única autoridad sobre el estado** (`src/engine/state/engine.ts`). La UI y la futura IA nunca modifican el estado directamente: proponen `Operation`s (`src/engine/state/operations.ts`) que el motor valida (`validateOperations`) y aplica.
2. **El motor calcula las tiradas.** La UI solo entrega los números del dado (físico o digital); `resolveCheck` decide el grado con el valor de la ficha.
3. **Regla de oro**: una pista esencial nunca depende de una tirada. `tests/content.test.ts` lo comprueba; `leaveScene` además recupera las esenciales que falten.
   El máster humano puede cambiar cualquier resultado o descartar consecuencias, pero siempre a través del motor (`src/engine/table/table.ts`).
   El director automático (`src/engine/director/`) es parte del motor: puro, sin temporizadores ni React, y todo lo que recuerda está en `table.director`.
4. **Los jugadores controlan a sus investigadores.** Las reacciones a pérdidas de Estabilidad son propuestas que el jugador elige o rechaza. Nada obliga a traicionar al grupo.
5. **Secretos privados**: el contenido de las notas privadas nunca va al registro común (solo un aviso marcado `private`). Cada dispositivo recibe solo su vista (`src/engine/table/views.ts`): nada privado, ni los campos del máster (`proves`, `gmNotes`…), puede salir en la vista del tablero ni en la de otro jugador. `tests/table.test.ts` lo comprueba.
6. **El contenido es dato declarativo** (`src/data/`), validado con Zod (`src/engine/narrative/content-schema.ts`). Nada de funciones en el contenido. Marcadores de texto: `{actor}`, `{noteAuthor}`, `{photoA}`, `{photoB}`, `{hora}`.
7. **Estado persistente versionado** (`SCHEMA_VERSION` en `schema.ts`). Si cambia la forma del estado, sube la versión y añade migración o rechazo explícito en `services/storage.ts`.
8. **Sin claves de API en el frontend.** La IA (Fase 2) irá en un backend; su salida debe cumplir `GmResponseSchema`.
9. **Obra original**: no copiar personajes, criaturas, textos ni reglas propietarias de otros juegos o novelas.

## Añadir contenido

- Zonas, objetos en el plano, notas de dirección (`gm`), imágenes privadas y llamadas: ver «Para añadir contenido» en `docs/TABLE_EDITION.md`.
- Pista nueva: `src/data/campaigns/room17/clues.ts` (marca `type`; los campos `proves`, `supports`, `doesNotProve` y `gmNotes` son solo para el máster).
- Acción nueva: en el elemento o momento correspondiente de la escena. Toda acción con tirada necesita resultado de `exito` y `fallo`.
- Diálogo: el párrafo empieza por `@id ` o `@id:emocion ` (id del reparto `cast.ts`; emociones en `prosody.ts`: susurro, miedo, cansado, frio, urgente, triste, ironia, calma, misterio, tension). Lo que va entre «» o tras raya lo dice ese personaje con su voz. Sin marca, lo dice el narrador (`@narrador:susurro ` para darle emoción). Las notas privadas nunca se narran en voz alta.
- Estado de ánimo: `mood` en la escena o en el momento (`calma`, `investigacion`, `tension`, `horror`, `silencio`). Elige la música (`public/music/<mood>.mp3`) y el tono del narrador. Si se cambia el compositor (`src/services/music.ts`), regenerar con `npm run music:render`.
- Lo que se contesta fuera del guion está en `conversaciones.ts` (personajes, por temas) e `improvisacion.ts` (entorno y verbos): nunca da pistas ni nombra investigadores (`docs/VOICE_ACTIONS.md` §Improvisar).
- **Texto narrado nuevo o cambiado**: hay que grabarlo (`npm run voice:lines` y `scripts/voice/render.py`, ver `docs/AUDIO.md`). `npm test` lista lo que falta. Las frases que construye el código para decirlas en voz alta viven en `src/engine/narrative/recording.ts`.
- Sitio nuevo en Londres o periódico nuevo: `src/data/campaigns/room17/londres.ts` (`docs/INVESTIGATION.md`). La prensa nunca lleva pistas y el juego nunca dice si una teoría es cierta.
- Elementos de una escena con `panorama`: necesitan `view: { x, y }` (en %) sobre la imagen; las calcula `scripts/art/pano.py`.
- Ilustraciones: archivos en `src/assets/art/<carpeta>/<id>.webp` según `docs/ART_LIST.md`; no requieren código.
- Tras cambiar contenido, ejecuta `npm test`: las pruebas de integridad detectan referencias rotas, flags que nada establece y pistas esenciales bloqueables.

## Flujo de trabajo

Desarrollo por fases (`docs/ROADMAP.md`). Mantener el proyecto ejecutable, con pruebas para reglas y persistencia, y esperar validación antes de pasar de fase.
