/**
 * Lo que contesta el narrador cuando no hay nada que hacer. Son frases que
 * valen en cualquier escena: no describen nada, no afirman nada de la historia
 * y no delatan si lo que se ha nombrado existe y aún no se ha visto.
 */
import type { GameState } from '../state/schema';

export type Mood = 'nada' | 'busca' | 'negado' | 'otro' | 'pregunta' | 'fuera' | 'condicion' | 'vacio';

const LINES: Record<Mood, string[]> = {
  /** Se entiende la frase, pero no lleva a ninguna parte. */
  nada: [
    'Lo piensas un instante, y el momento pasa.',
    'La idea se queda en el aire.',
    'Quizá en otra ocasión. El momento pide otra cosa.',
    'Tus palabras se pierden sin que nada cambie.',
    'Lo dejas en intención.',
    'Nadie dice nada. Todos esperan tu siguiente paso.',
  ],
  /** Nombra algo que no tiene a la vista, exista o no. */
  busca: [
    'Desde donde estás no ves nada parecido.',
    'Lo buscas con la mirada y no das con ello.',
    'Miras a tu alrededor. Nada así, que tú veas.',
    'Si está en alguna parte, no es delante de ti.',
    'Tus ojos no encuentran lo que buscas.',
  ],
  negado: ['De acuerdo: lo dejas estar.', 'Te contienes. Todo sigue como estaba.', 'Bien. Eso no se toca.', 'Lo dejas como está.'],
  condicion: ['Lo sopesas, sin decidirte aún.', 'Le das vueltas. Cuando lo tengas claro, dilo.', 'De momento, solo es una idea.'],
  pregunta: ['Esa respuesta tendrás que encontrarla tú.', 'Buena pregunta. Nadie te la va a contestar así, sin más.', 'Si lo supieras, no estarías aquí.', 'Eso está por averiguar.'],
  otro: ['Eso le toca decidirlo a {otro}.', 'Mejor que lo diga {otro} con su propia voz.'],
  fuera: ['La historia todavía no necesita tus manos. Escucha.', 'Aún no. Deja que la historia respire.'],
  vacio: ['No se ha oído nada. Prueba otra vez, más cerca del móvil.'],
};

/** Número que cambia con la partida, no con lo que se ha dicho. */
export const turn = (state: GameState): number => state.seq + state.log.length + state.clock.minutes + Object.values(state.table.replies).reduce((n, r) => n + r.n, 0);

export function pick(state: GameState, lines: string[]): string {
  return lines[turn(state) % lines.length]!;
}

const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`);

/** `near`: cosas públicas al alcance; `now`: acciones públicas del momento. */
export function free(state: GameState, mood: Mood, o: { other?: string; near?: string[]; now?: string[] } = {}): string {
  const line = pick(state, LINES[mood]).replace('{otro}', o.other ?? 'otra persona');
  return `${line} ${hintFor(state, mood, o) ?? ''}`.trim();
}

/** Lo que puede hacer ahora. `undefined` si no ha pedido hacer nada. */
export function hintFor(state: GameState, mood: Mood, o: { near?: string[]; now?: string[] }): string | undefined {
  if (mood === 'otro' || mood === 'negado' || mood === 'vacio' || mood === 'fuera') return undefined;
  const n = turn(state);
  const some = (l: string[]) => (l.length <= 2 ? l : [l[n % l.length]!, l[(n + 1) % l.length]!]);
  if (o.now?.length) return `Ahora puedes: ${some(o.now).map((x) => x[0]!.toLowerCase() + x.slice(1)).join(', o ').replace(/, o (?=h?o)/, ', u ')}.`;
  if (o.near?.length) return `A tu alcance: ${list(some(o.near))}.`;
  return '';
}

export const DONE = ['Eso ya está hecho.', 'Eso ya lo habéis hecho.', 'Ya se hizo, y no hay más que sacar de ahí por ese camino.'];
export const HERE = ['Ya estás ahí.', 'No hace falta que te muevas: ya estás ahí.'];
export const ASK_ONE = ['¿Es esto lo que quieres hacer?', '¿Te refieres a esto?'];
export const ASK_MANY = ['¿Qué quieres hacer exactamente?', '¿Cuál de estas cosas?', '¿A qué te refieres?'];
