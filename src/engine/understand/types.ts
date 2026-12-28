/**
 * Contrato del intérprete: de una frase suelta a algo que el juego sabe hacer.
 *
 * El intérprete es puro y no cambia el estado: propone. El director
 * (`src/engine/director/`) decide y aplica siempre a través del motor.
 */
import type { ActionRef } from '../state/engine';

/** Algo que se puede hacer ahora mismo. */
export type Move =
  /** Acción del guion. Si `goTo` está, antes hay que llevar la ficha a esa zona. */
  | { do: 'accion'; ref: ActionRef; goTo?: string }
  | { do: 'mover'; zone: string }
  /** Voto en una decisión de grupo: id de salida o LEAVE_VOTE. */
  | { do: 'votar'; choice: string }
  | { do: 'nota'; to: string; text: string }
  /** `to: null` = a todo el grupo. */
  | { do: 'mostrar'; clue: string; to: string | null }
  /** Dado físico dictado («he sacado un cuarenta y siete»). `roll`: id de la tirada pedida o de la prueba de Estabilidad pendiente. */
  | { do: 'tirada'; roll: string; rolls: number[]; stat?: string }
  /** Preguntas a las que se contesta sin que pase nada en la partida. */
  | { do: 'consulta'; about: 'opciones' | 'lugar' | 'pistas' | 'estado' | 'repetir' | 'hora' };

export interface Candidate {
  /** Estable mientras no cambie la situación: `accion:elemento/accion`, `mover:zona`… */
  id: string;
  /** Tal como se le enseña al jugador. */
  label: string;
  move: Move;
  /** 0–1. */
  score: number;
}

export type Understanding =
  /** Está claro: se hace. */
  | { kind: 'hacer'; candidate: Candidate }
  /** Hay que preguntar «¿quieres decir…?» (2 o 3 opciones; con una sola se pide confirmación). */
  | { kind: 'duda'; options: Candidate[]; reply: string }
  /** Se ha entendido, pero ahora no se puede: `reply` explica por qué, dentro de la ficción. */
  | { kind: 'imposible'; reply: string }
  /** No encaja en nada del guion: respuesta breve del narrador, sin inventar hechos ni pistas. `hint`: lo que sí puede hacer; solo si pidió algo de verdad. */
  | { kind: 'libre'; reply: string; hint?: string };
