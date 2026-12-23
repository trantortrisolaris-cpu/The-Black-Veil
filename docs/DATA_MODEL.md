# Modelo de datos

Todos los esquemas están definidos con Zod; los tipos de TypeScript se derivan de ellos.

## Estado de partida — `src/engine/state/schema.ts`

```text
GameState
├── schemaVersion, id, tableName, createdAt, updatedAt, seq
├── phase: seleccion → introduccion → juego
├── table: sala, sillas (dispositivo → jugador), zonas de las fichas, peticiones,
│     tiradas, sucesos propuestos, lo que enseña y dice el tablero (ver TABLE_EDITION.md)
├── settings: diceMode (fisico|digital), hidePrivateInLog, sound, volume, voice
├── players[]: { id, name }
├── investigators[]: InvestigatorState
│     id (plantilla), playerId, name, pronouns, appearance,
│     hp/maxHp, stability/startStability, money (peniques),
│     items[], conditions[] (reacciones temporales), journal,
│     secretStatus (oculto|insinuado|compartido|descubierto|resuelto), privateSheetSeen
├── campaign
│     id, chapter, sceneId, beatId, beatsEntered[],
│     flags{}, vars{ noteAuthor, photoA, photoB }, actionsDone[], eventsFired[]
├── clock: { start: "1891-11-17T21:40:00", minutes }
├── evidence{ clueId → { status, detail (base|detalle|critico), knownBy[], discoveredBy, minute } }
├── privateMessages[]: { id, source, to, title, body, delivered, minute }
├── pendingChecks[]: { id, investigatorId, intensity, reason }
└── log[]: { id, minute, kind, text, private }
```

`vars` adapta la historia a los investigadores elegidos: quién reconoce su letra en la nota y qué dos investigadores aparecen en la fotografía de 1854. Se fijan al empezar la introducción.

## Operaciones — `src/engine/state/operations.ts`

Única vía para cambiar el estado desde el contenido o la IA.

| Operación | Efecto |
|---|---|
| `advance_time {minutes}` | Avanza el reloj de juego |
| `discover_clue {clue, detail, by}` | Descubre o amplía una pista |
| `share_clue {clue}` | La pista pasa a conocerla todo el grupo |
| `private_message {to, message}` | Encola una nota privada (solo si el destinatario está presente) |
| `set_flag {key, value}` | Variable persistente de campaña |
| `adjust {target, stat: hp\|stability\|money, delta}` | Modifica un recurso (con límites) |
| `stability_check {target, intensity, reason}` | Encola una prueba de Estabilidad |
| `add_item {target, item, note}` | Añade un objeto al inventario |
| `log {text, kind}` | Entrada en el registro |
| `goto_beat {beat}` | Cambia de momento de la escena |
| `set_secret_status {target, status}` | Estado de un secreto |

Referencias de investigador: un id (`shaw`), `$actor`, `$noteAuthor`, `$photoA`, `$photoB`, `$all`, `$others` (presentes que no están en la fotografía).

## Contenido — `src/engine/narrative/content-schema.ts`

```text
Campaign
├── id, title, subtitle, startTime, introduction[], invitationDocument
├── scenes[]: Scene
│     id, title, location, ambience[], startBeat,
│     beats[]: { id, title, narration[], onEnter[], actions[], exploration, sting, ending }
│     elements[]: { id, label, description, map{x,y}, icon, visibleIf, actions[] }
│     events[]: { id, trigger: Condition, beat }
│     leave: { label, requires, beat, essentialRecoveryText }
├── clues[]: { id, name, location, levels{base, detalle, critico}, document,
│              type, proves, supports[], doesNotProve, gmNotes }   ← los 5 últimos solo para el máster
├── documents[]: { id, title, kind, body[], footer, list[] }
├── privateMessages[]: { id, title, body }
└── npcs[]: { id, name, age, description, voice, goal, fear, knows[], lies[], ifIgnored, canChangeMind }

Action
  id, label, hint, kind (check|free), skills[] (la primera es la sugerida),
  modifierHint, time, once, requires, lockedHint,
  outcomes { critico?, exito, fallo, pifia? }  |  result
  — cada resultado: { text, ops[] }

Condition
  { flag, equals? } | { notFlag } | { clue } | { done: "elemento/accion" } |
  { minutesAtLeast } | { doneCountAtLeast } | { present } | { all[] } | { any[] }
```

## Investigadores — `src/data/investigators/index.ts`

`InvestigatorTemplate`: identidad, `role` (investigacion | medicina | social_ocultismo), atributos (1–100), habilidades definidas (el resto toma el valor base del atributo), salud, Estabilidad, dinero, objetos, motivación, **secreto**, **recuerdo incompleto**, **pregunta personal**, vínculos y retrato.
