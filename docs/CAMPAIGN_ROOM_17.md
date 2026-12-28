# El expediente de la habitación 17 — guía del máster

> ⚠ Spoilers. Para quien diseña o revisa el contenido, no para quien juega.

Los cinco actos están escritos en `src/data/campaigns/room17/`: once escenas que la aplicación dirige sola, para tres a seis jugadores. Premisa original: [GAME_DESIGN.md §6](GAME_DESIGN.md#6-primera-aventura-el-expediente-de-la-habitación-17). Escenas, planos e imágenes: [CAMPAIGN_PLAN.md](CAMPAIGN_PLAN.md). Pistas: [CLUE_GRAPH.md](CLUE_GRAPH.md).

## La campaña de un vistazo

```mermaid
flowchart TD
  A[I · El despacho de Wren] --> C[II · El sótano del Yard]
  A --> S[II · Larkfield]
  A --> B[II · San Bartolomé]
  C <--> S
  S <--> B
  C <--> B
  C & S & B -->|vistas las tres| J[II · La caseta de Bell]
  J --> T[III · El tren de las 23:50] --> H[III · Ashcombe Hollow]
  H --> R[IV · La habitación 17] --> V[IV · Hatton Row, veinte minutos antes]
  V --> D[V · La última fotografía]
  D -->|votación| E[V · El tren de vuelta]
  E --> F1([La placa velada])
  E --> F2([Recordarla mal])
  E --> F3([Un recuerdo a cambio])
  E --> F4([Pasar lista])
  E --> F5([El notario firma])
  E --> F6([Bajo el velo negro])
```

| Acto | Qué se averigua | Giro |
|---|---|---|
| I. La invitación | Dos de vosotros salís en una fotografía de 1854 | La fotografía no es la misma para todos |
| II. Los ausentes | Tres desaparecidos no desaparecieron: los encerró un médico | Bell os guarda desde 1854 un paquete que le dejó uno de vosotros |
| III. La casa que no está | Cada salida se paga, y la puerta aparece donde dos la recuerdan igual | Vuestras camas ya estaban hechas |
| IV. La habitación 17 | Qué quiere Wren, y por qué se equivoca | Vosotros preparasteis el despacho del Acto I |
| V. El huésped número dieciocho | Quién se sienta en el sitio que falta, si alguien se sienta | Lo decidís vosotros |

En el Acto II las tres primeras escenas se juegan en el orden que elija la mesa. Ninguna escena se repite y ninguna se salta.

## La verdad

1. La habitación no tiene edificio: está donde dos personas la recuerdan igual.
2. Retiene a quien fuera se recuerda mal. Los papeles idénticos sujetan; un recuerdo verdadero suelta.
3. Cada salida se paga con un recuerdo, una edad, un nombre o con otra persona.
4. La fotografía de 1854 nunca se fijó, y nadie se puso bajo el paño. El dieciocho es quien mira. Con dieciocho, la puerta no vuelve a cerrarse.

**Lo que parecía sobrenatural y era un crimen**: las tres desapariciones de 1891. El Dr. Crowe encerró a Agnes Pell, Henrietta Vance y Samuel Oake y copió los certificados antiguos para que nadie investigara. Lady Margaret pagaba, sin preguntar.

**Lo que nadie explica**: la taza de té sigue caliente. No es una pista perdida. Si la mesa pregunta, no hay respuesta.

## Variables de campaña

Al empezar, el motor elige entre los investigadores presentes:

- `noteAuthor`: la nota está escrita con su letra. Es el investigador del giro del Capítulo IV.
- `photoA`, `photoB`: los dos investigadores que aparecen en la fotografía de 1854.

Con tres o más investigadores son tres personas distintas.

## Acto I — flujo de la escena

```mermaid
flowchart TD
  A[Llegada: puerta cerrada por dentro] -->|ganzúa / forzar / portero<br>todas abren la puerta| B[Despacho: exploración]
  B -->|7 acciones, o 70 min,<br>o 4 acciones con ruido o policía avisada| C[Llega el inspector Hargreaves]
  C -->|hablar / dejarle marchar| D[De nuevo a solas: exploración]
  D -->|volver a mirar la fotografía,<br>o 110 min, o 12 acciones| E[La fotografía no es la misma para todos]
  E --> F[Exploración final]
  D -->|dar por terminada la inspección| G[Suena el teléfono desconectado]
  F -->|dar por terminada la inspección| G
  G -->|descolgar / dejar sonar| H[Fin de la escena]
```

- Los fallos al abrir la puerta cuestan tiempo, ruido (`ruido`) o hacen que Dobbs avise a la policía (`policia_avisada`): el inspector llega antes.
- Mientras el inspector está presente no se examina el despacho; se puede hablar con él, observarle, ocultar la fotografía o compararle con el hombre del bigote (si alguien lo vio con un crítico).
- Al dar por terminada la inspección, las pistas esenciales no encontradas se descubren y se comparten («Mientras recogéis, X repara en…»).

## Acto I — sucesos y su sentido

| Suceso | Explicación racional posible | Lo que no encaja |
|---|---|---|
| Puerta cerrada por dentro | Tenazas desde fuera (señuelo) | Los arañazos son antiguos |
| Té caliente | Alguien acaba de salir | La chimenea lleva días fría; nadie bajó |
| Reloj a las 3:17 | Se paró solo | Lo pusieron en hora a mano, hacia atrás |
| Dos investigadores en la fotografía | Montaje | Es una albúmina auténtica de 1854 |
| La fotografía cambia | Sugestión por la infusión | Cada uno ve algo distinto (giro: cambia la memoria, no la foto) |
| El teléfono suena | Broma | El cable está cortado desde hace años |

## Giros sembrados en el Acto I y dónde se pagan

| Semilla | Dónde se paga |
|---|---|
| Hargreaves en la fotografía | Casos Especiales: salió de la habitación en 1880, sin memoria. Ese día entró Daniel Shaw |
| Jonah Bell, vivo y fotografiado | La caseta: se fue a dar paso al tren y por eso ha envejecido |
| Wren no envejece | La habitación 17: dejó su edad para salir. Está en un frasco, en el sótano |
| Wren busca al autor de la nota | El calco. La nota se deja en su silla en el Acto V |
| «Ellos ya vinieron una vez» | El registro, los baúles, las camas, los dos huecos de la escalinata |
| La fotografía no cambia: cambia la memoria | Larkfield y la escena de la puerta, verde para una persona y burdeos para otra |
| Puerta cerrada por dentro, reloj parado, llave del ciervo, nota, nombre tachado | La víspera: lo hacen los propios jugadores |
| La llamada del teléfono cortado | Habitación 17. Cambia según se descolgara o no en el Acto I |
| El hombre bajo la farola | Gideon Pike, en el tren |
| El Dr. Crowe | Larkfield, y descalzo en la habitación 17 |

## Lo que se arrastra de un acto a otro

| Lo que se hizo | Qué cambia después |
|---|---|
| Ruido o policía avisada (I) | Hay un parte sobre el grupo en el Yard. Tibbs lo hace desaparecer |
| Esconder o enseñar la fotografía a Hargreaves (I) | El inventario del Yard, y si hay que convencerle o ya se reconoce |
| Cómo se abrió la puerta (I) | Lo que se ve desde dentro en la víspera |
| Ver al hombre de la farola (I) | Se le puede desenmascarar en el tren |
| Ganarse a Hargreaves (II) | Acude a Larkfield con una orden; su epílogo |
| Descubrir la falsificación (II) | Quill abre la verja, y se puede acusar a Crowe a la cara |
| Sacar a los pacientes o dejarlos (II) | El telegrama final. En los dos casos se salvan: cambia quién abrió la puerta |
| Mover la palanca (II) | El tren guarda sitio |
| Leer la nota al margen, discutir con Crowe, interpretar el círculo (II y III) | Pruebas para desarmar a Wren sin tirar dados |
| El trato con Pike (III) | La portada del epílogo |
| Abrir el muro (III) | Devolver a Marlowe el nombre de su mujer, a Lady Margaret el suyo y decirle a Wren dónde está su edad |
| Crowe: recordarle, hacerle confesar o callar (IV) | Tres noticias distintas en el epílogo |
| Avisar a Wren o hacerle dudar (IV) | En el césped se le convence sin tirada |

## Los seis desenlaces

Se votan en el césped. Ninguno depende de una tirada final, y siempre hay al menos tres abiertos.

| Desenlace | Cómo se alcanza | Qué cuesta |
|---|---|---|
| **La placa velada** | Siempre. Se saca la placa a la luz | Los huéspedes descansan, pero no vuelven |
| **Recordarla mal** | Siempre. Cada uno cuenta la puerta a su manera | Nadie estará seguro de cómo fue |
| **Un recuerdo a cambio** | Siempre. Se acepta el trato de Mrs. Finch | Un recuerdo querido de cada investigador, que elige su jugador |
| **Pasar lista** | Cuatro o más verdades de los huéspedes, de siete posibles | Nada. Es el premio a haber mirado a las personas |
| **El notario firma** | Wren convencido de su error, en la habitación 17 o en el césped | Lo paga él, con los años que no gastó |
| **Bajo el velo negro** | Un jugador pide el paño y se queda. Son dos pasos, y antes del segundo puede echarse atrás | Ese investigador no vuelve. Nadie puede obligarle |

**Las siete verdades**: Eliza Thorne (Yard), Hargreaves (Yard), el capitán Gale (San Bartolomé), Marlowe (tren), Daniel Shaw, Lily Holloway y los tres criados (Ashcombe Hollow). Todas tienen un camino sin tirada, salvo la de Hargreaves si no vio la fotografía en el Acto I. Una mesa que falle todos los dados puede reunir seis.

## Escenas clave de los actos II–V

- **Larkfield**. Los pacientes ayudan, y cada uno tiene su dignidad. Lo inquietante es la casa y quien la dirige.
- **La puerta de Ashcombe Hollow**. Dos móviles reciben descripciones distintas. Para que la puerta se quede quieta, una de las dos personas tiene que ceder, y pierde algo con ello. Dejad que lo hablen.
- **El nombre de Crowe**. Desaparece de la memoria de `photoA` y `photoB` y sigue en la de `noteAuthor`. Cada uno lo sabe por su nota.
- **La víspera**. Los jugadores dejan el despacho como lo encontraron. No pueden estropearlo: lo que no coloquen aparece colocado.
- **La lista del césped**. Todos los móviles reciben a la vez el último nombre, y es el de cada cual. Nadie sabe lo que han leído los demás hasta que alguien lo dice.

## Cuánto dura

Pensado para una velada por acto, de hora y media a tres horas. Son estimaciones sin mesas reales. En partidas simuladas, una mesa que lo mira todo hace unas 200 acciones en la campaña; una con prisa, unas 90.

## PNJ

Definidos en `documents.ts` (Acto I) y en `acto2/index.ts` y `acto3/index.ts`, con voz, objetivo, miedo, lo que saben, lo que mienten, qué harían si nadie interviene y qué les haría cambiar de opinión. Hablan mediante acciones guionizadas. Resumen: [CHARACTERS.md](CHARACTERS.md#personajes-de-la-campaña).

## Comprobaciones

`tests/content.test.ts` revisa la coherencia de las once escenas. `tests/campaign-walk.test.ts` juega partidas completas con dados siempre malos, siempre buenos y al azar, con todos los tríos y con mesas de cuatro a seis. Comprueban que nadie se atasca. No dicen nada del ritmo ni de si da miedo: eso solo se sabe jugando.
