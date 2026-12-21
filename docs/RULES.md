# Reglas implementadas

Sistema de investigación percentil propio (diseño §3). Implementación: `src/engine/rules/`.

## Tiradas (1d100)

Se lanza 1d100; **00 = 100**. El resultado debe ser igual o inferior al porcentaje de la habilidad.

| Grado | Condición |
|---|---|
| Éxito crítico | 01, o resultado ≤ ⌊habilidad / 5⌋ |
| Éxito | resultado ≤ habilidad |
| Fallo | resultado > habilidad |
| Pifia | 00; o 96–00 si la habilidad es inferior a 50 |

Ejemplo: Medicina 65 → 42 es éxito, 13 o menos es crítico, 81 es fallo.

## Ventaja y penalización

Con ventaja se lanzan dos d100 y se conserva el menor; con penalización, el mayor. Como máximo una de cada; si coinciden, se cancelan. No hay dificultades numéricas: la circunstancia se expresa con ventaja o penalización. La app la sugiere; la mesa decide.

## Tiradas enfrentadas

Gana el mejor grado. Con el mismo grado, gana la mayor habilidad. Con el mismo grado y la misma habilidad, empate: la situación se mantiene.

## Atributos y habilidades

Seis atributos (Físico, Agilidad, Intelecto, Voluntad, Presencia, Percepción) de 1 a 100. Cada habilidad deriva de un atributo; si la ficha no la define, vale **⌊atributo / 4⌋** (mínimo 5).

Catálogo del diseño más **Investigación documental** (añadida para el «Investigación 70» de Thomas Reed: archivos, hemerotecas, registros; distinta de la Investigación policial).

El jugador puede argumentar otro enfoque («Otro enfoque…»): si la mesa lo acepta, se tira con esa habilidad o atributo y queda anotado en el registro.

## Pistas

- **Esencial**: siempre accesible con una investigación razonable; ninguna tirada la bloquea.
- **Adicional**: requiere éxito para obtener detalle.
- **Peligrosa**: se consigue, pero cuesta (Estabilidad, tiempo, exposición).
- **Señuelo**: parece demostrar algo que no demuestra; siempre hay una vía razonable para descubrirlo.

Niveles de detalle: base → detalle (éxito) → crítico. Un fallo cuesta tiempo, ruido o detalle.

## Estabilidad

Prueba: 1d100 contra la Estabilidad actual. Pérdida según intensidad y grado:

| Intensidad | Crítico | Éxito | Fallo | Pifia |
|---|---|---|---|---|
| Leve | 0 | 0 | 2 | 3 |
| Moderada | 0 | 1 | 4 | 6 |
| Grave | 1 | 2 | 8 | 10 |

Con una pérdida de **4 o más** de golpe se propone una reacción temporal (bloqueo, necesidad de alejarse, temblor, confusión, retirarse a callar). **El jugador elige** una, o la interpreta a su manera, y puede retirarla de su ficha cuando el personaje se recupere. Mientras haya pruebas de Estabilidad pendientes no se pueden realizar acciones.

## Salud

Ileso → herida leve → herida grave (la mitad o menos) → incapacitado (0 PS, necesita ayuda; no puede actuar). La muerte no se produce de forma arbitraria.

## Tiempo y dinero

- Cada acción consume minutos de juego; los fallos suelen costar más. Algunos sucesos ocurren por tiempo transcurrido o por número de acciones.
- Dinero en libras, chelines y peniques (1 £ = 20 s = 240 d).
