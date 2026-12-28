# Investigar (Fase 2)

Todo está en `src/engine/investigation/`, que es puro, y solo usa lo que ya sabe **toda** la mesa. Los móviles lo enseñan en «Pistas» (Pistas · Teorías · Agenda).

## Teorías

- Cada uno propone las suyas, escribiéndolas o diciendo a su móvil «Mi teoría es que…». También valen «tengo una hipótesis…» y «apunta una teoría…». «Creo que…» no, porque se usa para todo.
- Los demás dicen si la creen o la dudan y le unen pistas. La retira quien la propuso, o cualquiera cuando ya nadie la cree.
- **El juego no dice nunca si una teoría es cierta**, ni con una frase ni con un gesto: solo la guarda.
- Solo se unen pistas que conozca toda la mesa. Las propias hay que enseñarlas antes; así el tablero no delata lo que alguien calla.
- «Verlas en el tablero» pone el corcho en la tableta un momento.
- Máximo 12 teorías y 8 pistas por teoría.

## Plano de Londres y agenda

- `campaign.places` (`src/data/campaigns/room17/londres.ts`) sitúa las escenas en el plano, que está dibujado en `src/components/LondonMap.tsx`. Al elegir destino se ve en el tablero y en cada móvil, y en el móvil se puede votar tocándolo.
- Solo salen sitios ya visitados o que se ofrecen ahora. Fuera de Londres no hay plano.
- Los horarios los marca `arrive` en cada salida (`minutesUntil`): si se llega antes de que abran, se espera. El plano y las opciones anuncian el día y la hora de llegada con la misma cuenta que usa `takeExit`.
- La agenda apunta cuándo se llegó a cada sitio (`campaign.visits` del estado).

## Prensa

`campaign.news` son periódicos con día y hora. Salen aunque nadie los pida: al llegar a un sitio de Londres, el tablero enseña y lee el último; los atrasados quedan en la agenda. Dan ambiente y marcan el paso del tiempo. **No pueden contener pistas**, porque quien viaje deprisa no los verá.

Para añadir uno: el documento (`kind: 'recorte'`), su entrada en `NEWS`, la ilustración (`scripts/art/prensa.py`) y la grabación.

## Cuaderno

«Lo que os han dicho» repite lo que cada personaje ha contestado en voz alta, por temas. Sale de `table.director.said`, la misma memoria por la que un personaje no repite una respuesta y sabe si se le ha ofendido.

## Previamente…

Al reabrir la mesa se resume el capítulo, la fecha, los sitios, las últimas pistas comunes y las teorías en las que alguien cree. «Contarlo antes en voz alta» lo narra.

## Notas de las pistas recuperadas

Si se sale de una escena sin una pista esencial, `leaveScene` la recupera y entrega además la nota privada que la acompañaba en el guion, sin repetirla si ya se tenía.
