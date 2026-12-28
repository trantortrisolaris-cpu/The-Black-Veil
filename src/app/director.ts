/** El director automático en marcha: le da la hora, quién está y qué ha terminado de sonar. */
import { useCallback, useEffect, useRef } from 'react';
import { resume, settle, type Context } from '../engine/director';
import { rng } from '../services/random';
import { useRoom } from './room';
import { useGame } from './store';

const BEAT_MS = 500;
/** Un hueco mayor significa que la tableta ha estado dormida. */
const ASLEEP_MS = 20_000;

/**
 * @param on la mesa está encendida (alguien ha tocado la tableta y puede sonar).
 * @returns `spoken`, para el reproductor, y `now`, el contexto actual para los controles.
 */
export function useDirector(on: boolean): { spoken: (cue: number) => void; context: () => Context } {
  const { game, campaign, commit, peek } = useGame();
  const room = useRoom();
  const heard = useRef(0);
  const last = useRef(0);
  const present = useRef<string[]>([]);
  present.current = game.investigators.filter((i) => room.present(i.playerId)).map((i) => i.id);

  const context = useCallback((): Context => ({ now: Date.now(), spoken: heard.current, present: present.current, rng }), []);

  const tick = useCallback(() => {
    const g = peek();
    if (!g) return;
    const ctx = context();
    try {
      const slept = ctx.now - last.current > ASLEEP_MS && !g.table.director.paused;
      const next = settle(slept ? resume(g, ctx.now) : g, campaign, ctx);
      last.current = ctx.now;
      if (next !== g) commit(next);
    } catch (e) {
      // Un fallo en una regla no debe parar el reloj de la mesa.
      last.current = ctx.now;
      console.error('[director]', e);
    }
  }, [campaign, commit, context, peek]);

  useEffect(() => {
    if (!on) return;
    commit((g) => resume(g, Date.now()));
    last.current = Date.now();
    tick();
    const t = setInterval(tick, BEAT_MS);
    return () => clearInterval(t);
  }, [on, tick, commit]);

  // Sin esperar al siguiente latido cuando alguien hace algo.
  useEffect(() => {
    if (on) tick();
  }, [on, game, room.devices, tick]);

  const spoken = useCallback(
    (cue: number) => {
      heard.current = Math.max(heard.current, cue);
      if (on) tick();
    },
    [on, tick],
  );
  return { spoken, context };
}
