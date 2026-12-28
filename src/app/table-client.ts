/** Conexión de un móvil de jugador o del tablero con la mesa. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BoardIntent, PlayerIntent } from '../engine/table/intents';
import type { AnyView } from '../engine/table/views';
import { Client, type LinkState } from '../net/client';
import { brokerFor, connectMqtt } from '../net/mqtt';
import { myIdentity, onWake, pinnedMaster, type Seat } from '../services/device';

export function useTable(seat: Seat, onError: (msg: string) => void) {
  const [view, setView] = useState<AnyView | null>(null);
  const [link, setLink] = useState<{ state: LinkState; reason?: string }>({ state: 'conectando' });
  const client = useRef<Client | null>(null);
  const { code, role } = seat;

  useEffect(() => {
    let dead = false;
    void (async () => {
      try {
        const me = await myIdentity();
        if (dead) return;
        const c = await Client.join(code, me, role, connectMqtt(brokerFor(code)), { onView: (v) => !dead && setView(v), onState: (state, reason) => !dead && setLink({ state, reason }) }, pinnedMaster(code));
        if (dead) c.close();
        else client.current = c;
      } catch (e) {
        if (!dead) setLink({ state: 'fuera', reason: e instanceof Error ? e.message : String(e) });
      }
    })();
    const off = onWake(() => client.current?.wake());
    return () => {
      off();
      dead = true;
      client.current?.close();
      client.current = null;
    };
  }, [code, role]);

  /** Manda una intención. Devuelve true si la mesa la aceptó. */
  const send = useCallback(
    async (i: PlayerIntent | BoardIntent): Promise<boolean> => {
      const error = await (client.current?.send(i) ?? Promise.resolve('Todavía no hay conexión con la mesa.'));
      if (error) onError(error);
      return !error;
    },
    [onError],
  );
  const claim = useCallback((playerId: string) => client.current?.claimSeat(playerId), []);
  const leave = useCallback(() => client.current?.leave(), []);
  return { view, link, send, claim, leave };
}

export const LINK_TEXT: Record<LinkState, string> = {
  conectando: 'Conectando…',
  buscando: 'Buscando la mesa… Tiene que estar abierta en la tableta o en el móvil del máster.',
  en_mesa: '',
  sin_red: 'Sin conexión. Reintentando…',
  sin_master: 'La mesa no responde. En cuanto vuelva, seguís donde estabais.',
  fuera: 'Fuera de la mesa',
};
