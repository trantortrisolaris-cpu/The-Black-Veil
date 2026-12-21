# El expediente de la habitación 17 — guía del máster

> ⚠ Spoilers. Para quien diseña o revisa el contenido, no para quien juega.

Premisa y estructura de los cinco capítulos: [GAME_DESIGN.md §6](GAME_DESIGN.md#6-primera-aventura-el-expediente-de-la-habitación-17). Implementado: **Capítulo I, escena del despacho de Wren** (`src/data/campaigns/room17/`).

## Variables de campaña

Al empezar, el motor elige entre los investigadores presentes:

- `noteAuthor`: la nota está escrita con su letra. Es el investigador del giro del Capítulo IV.
- `photoA`, `photoB`: los dos investigadores que aparecen en la fotografía de 1854.

Con tres o más investigadores son tres personas distintas.

## Flujo de la escena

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

## Sucesos y su sentido

| Suceso | Explicación racional posible | Lo que no encaja |
|---|---|---|
| Puerta cerrada por dentro | Tenazas desde fuera (señuelo) | Los arañazos son antiguos |
| Té caliente | Alguien acaba de salir | La chimenea lleva días fría; nadie bajó |
| Reloj a las 3:17 | Se paró solo | Lo pusieron en hora a mano, hacia atrás |
| Dos investigadores en la fotografía | Montaje | Es una albúmina auténtica de 1854 |
| La fotografía cambia | Sugestión por la infusión | Cada uno ve algo distinto (giro: cambia la memoria, no la foto) |
| El teléfono suena | Broma | El cable está cortado desde hace años |

## Giros sembrados para capítulos posteriores

- **Hargreaves en 1854**: «M. Hargreaves» en el reverso; el hombre del bigote (crítico al analizar la foto); pista peligrosa `rostro_inspector`.
- **Jonah Bell sigue vivo** y aparece en la fotografía: está en el reverso; la agenda dice «Preguntar a J. Bell».
- **Wren no envejece**: testimonio de Dobbs, archivo de 37 años sin temblor en la firma, socio de San Bartolomé desde 1854.
- **Wren busca al autor de la nota**: crítico de la agenda («Pedirles que vengan. Ellos ya vinieron una vez»); Dobbs (crítico): «Si no bajo, dígales que no abran la habitación».
- **La fotografía no cambia: cambia la memoria**: notas privadas divergentes en el suceso de la fotografía; la infusión de adormidera y plata.
- **El Dr. Silas Crowe** firma todos los certificados (agenda, detalle).

## PNJ

Definidos en `documents.ts` con voz, objetivo, miedo, lo que saben, lo que mienten, qué harían si nadie interviene y qué les haría cambiar de opinión. En la Fase 1 Dobbs y Hargreaves hablan mediante acciones guionizadas; la conversación libre llegará con la Fase 2.
