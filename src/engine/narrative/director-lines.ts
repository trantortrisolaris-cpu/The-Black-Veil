/**
 * Frases fijas que el director automático dice en voz alta y no son del guion.
 *
 * Son pocas y sin nombres ni números, para poder grabarlas (`allUnits` las
 * incluye). No afirman nada de la historia: solo ordenan el juego.
 */
export const DIRECTOR_LINES = {
  /** Tras la introducción, mientras cada uno se presenta. */
  listos: 'Cuando os hayáis presentado, tocad vuestros móviles y empezamos.',
  /** Hay más de un camino. */
  decidir: 'Tenéis que decidir juntos qué camino tomar. Votad en vuestros móviles.',
  empate: 'Hay empate. Se hará lo que se propuso primero.',
  decidido: 'Está decidido.',
  /** Alguien enseña una pista a toda la mesa. */
  pista: 'Alguien pone algo sobre la mesa. Miradlo bien.',
  /** Se enseña el tablero de teorías. */
  teoria: 'Esto es lo que creéis hasta ahora. Que sea verdad es otra cosa.',
} as const;

/** Si nadie hace nada en un buen rato. Se dicen por turno y nunca más de tres veces seguidas. */
export const DIRECTOR_HINTS = [
  'El silencio se alarga. ¿Qué hacéis?',
  'Quizá quede algo por examinar. Mirad a vuestro alrededor.',
  'El tiempo pasa. Cuando queráis, decidle a vuestro móvil qué hacéis.',
] as const;

/** Con qué emoción se dicen. */
export const DIRECTOR_EMOTION = 'misterio';

export const directorLines = (): string[] => [...Object.values(DIRECTOR_LINES), ...DIRECTOR_HINTS];
