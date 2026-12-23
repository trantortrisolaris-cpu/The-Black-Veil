/** La sala que abre el móvil del máster: quién está conectado y qué recibe cada uno. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { applyBoardIntent, applyPlayerIntent } from '../engine/table/intents';
import { boardView, playerView } from '../engine/table/views';
import { takeSeat } from '../engine/table/table';
import { brokerFor, connectMqtt, createCode } from '../net/mqtt';
import { Host, type Claim, type Device } from '../net/host';
import { myIdentity, onWake } from '../services/device';
import { useGame } from './store';

interface RoomCtx {
  code: string;
  online: boolean;
  error: string | null;
  retry: () => void;
  devices: Device[];
  claims: Claim[];
  accept: (c: Claim) => void;
  reject: (c: Claim) => void;
  kick: (device: string) => void;
  /** ¿Tiene ese jugador su móvil conectado? */
  present: (playerId: string) => boolean;
  boards: number;
}
const Ctx = createContext<RoomCtx | null>(null);

export function RoomProvider({ children }: { children: ReactNode }) {
  const { game, campaign, commit, act, peek } = useGame();
  const [online, setOnline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [attempt, setAttempt] = useState(0);
  const host = useRef<Host | null>(null);
  const code = game.table.room;

  // Partida nueva (o de la versión anterior): se le busca sala.
  useEffect(() => {
    if (code) return;
    let dead = false;
    setError(null);
    createCode()
      .then((c) => !dead && commit((g) => ({ ...g, table: { ...g.table, room: c } })))
      .catch((e: unknown) => !dead && setError(e instanceof Error ? e.message : String(e)));
    return () => void (dead = true);
  }, [code, attempt, commit]);

  useEffect(() => {
    if (!code) return;
    let dead = false;
    void (async () => {
      try {
        const me = await myIdentity();
        if (dead) return;
        const h = await Host.open(code, me, connectMqtt(brokerFor(code)), {
          view: (d, role) => (role === 'tablero' ? boardView(peek()!, campaign) : playerView(peek()!, campaign, d)),
          intent: (d, role, i) => commit((g) => (role === 'tablero' ? applyBoardIntent(g, campaign, i) : applyPlayerIntent(g, campaign, d, i))),
          onDevices: (d, c) => {
            if (dead) return;
            setDevices(d);
            setClaims(c);
          },
          onStatus: (on) => !dead && setOnline(on),
        });
        if (dead) h.close();
        else host.current = h;
      } catch (e) {
        if (!dead) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    const off = onWake(() => host.current?.wake());
    return () => {
      off();
      dead = true;
      host.current?.close();
      host.current = null;
    };
  }, [code, campaign, commit, peek]);

  useEffect(() => host.current?.refresh(), [game]);

  const reject = useCallback((c: Claim) => host.current?.resolveClaim(c.device), []);
  const value = useMemo<RoomCtx>(() => {
    const on = new Set(devices.filter((d) => d.online).map((d) => d.id));
    return {
      code,
      online,
      error,
      retry: () => setAttempt((n) => n + 1),
      devices,
      claims,
      accept: (c) => {
        act((g) => takeSeat(g, c.device, c.playerId));
        reject(c);
      },
      reject,
      kick: (d) => host.current?.kick(d),
      present: (playerId) => Object.entries(game.table.seats).some(([d, p]) => p === playerId && on.has(d)),
      boards: devices.filter((d) => d.online && d.role === 'tablero').length,
    };
  }, [code, online, error, devices, claims, act, reject, game.table.seats]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRoom(): RoomCtx {
  const r = useContext(Ctx);
  if (!r) throw new Error('useRoom fuera de RoomProvider');
  return r;
}
