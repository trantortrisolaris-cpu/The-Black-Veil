/**
 * Estado de la aplicación: la pantalla y, en el móvil del máster, la partida activa y su autoguardado.
 * La lógica vive en el motor; aquí solo se conectan motor, persistencia y UI.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getCampaign, type Campaign } from '../engine/narrative/campaign';
import type { GameState } from '../engine/state/schema';
import { audio } from '../services/audio';
import { onSpeakingChange } from '../services/voice';
import { rememberSeat, type Seat } from '../services/device';
import { saveGame } from '../services/storage';

export type Screen = 'inicio' | 'nueva' | 'unirse' | 'partida' | 'mesa' | 'ayuda';

interface Store {
  screen: Screen;
  go: (s: Screen) => void;
  game: GameState | null;
  campaign: Campaign | null;
  /** Sustituye la partida (tras una operación del motor). Admite una función sobre el estado más reciente. */
  commit: (next: GameState | ((prev: GameState) => GameState)) => void;
  /** Ejecuta una operación del motor; si falla, muestra el error y devuelve undefined. */
  run: <T>(fn: () => T) => T | undefined;
  /** Aplica una operación del motor sobre el estado más reciente; si falla, avisa y devuelve false. */
  act: (fn: (g: GameState) => GameState) => boolean;
  /** Estado más reciente, fuera del pintado. */
  peek: () => GameState | null;
  openGame: (g: GameState) => void;
  closeGame: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
  lastSaved: string | null;
  /** Silla de este dispositivo como jugador o tablero. */
  seat: Seat | null;
  sit: (s: Seat | null) => void;
}

const Ctx = createContext<Store | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<Screen>('inicio');
  const [game, setGame] = useState<GameState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [seat, setSeat] = useState<Seat | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  // El estado vigente, siempre al día: las intenciones de los móviles llegan entre dos pintados.
  const latest = useRef<GameState | null>(null);
  const commit = useCallback((next: GameState | ((prev: GameState) => GameState)) => {
    const n = typeof next === 'function' ? latest.current && next(latest.current) : next;
    if (!n) return;
    latest.current = { ...n, updatedAt: new Date().toISOString() };
    setGame(latest.current);
  }, []);
  const peek = useCallback(() => latest.current, []);

  const run = useCallback(
    <T,>(fn: () => T): T | undefined => {
      try {
        return fn();
      } catch (e) {
        showToast(e instanceof Error ? e.message : String(e));
        return undefined;
      }
    },
    [showToast],
  );

  const act = useCallback((fn: (g: GameState) => GameState): boolean => run(() => (commit(fn), true)) ?? false, [commit, run]);

  // Autoguardado tras cada cambio de estado.
  useEffect(() => {
    if (!game) return;
    const t = setTimeout(() => {
      saveGame(game)
        .then(() => setLastSaved(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })))
        .catch((e: unknown) => showToast(`No se pudo guardar: ${e instanceof Error ? e.message : String(e)}`));
    }, 250);
    return () => clearTimeout(t);
  }, [game, showToast]);

  // La música baja mientras narra el máster.
  useEffect(() => onSpeakingChange((on) => audio.duck(on)), []);

  // Los navegadores exigen un gesto del usuario para activar el audio.
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const value = useMemo<Store>(
    () => ({
      screen,
      go: setScreen,
      game,
      campaign: game ? getCampaign(game.campaign.id) : null,
      commit,
      run,
      act,
      peek,
      openGame: (g) => {
        latest.current = g;
        setGame(g);
        setScreen('partida');
      },
      closeGame: () => {
        latest.current = null;
        setGame(null);
        setScreen('inicio');
      },
      toast,
      showToast,
      lastSaved,
      seat,
      sit: (next) => {
        setSeat(next);
        if (next) rememberSeat(next);
        setScreen(next ? 'mesa' : 'inicio');
      },
    }),
    [seat, screen, game, commit, act, peek, run, toast, showToast, lastSaved],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuera de GameProvider');
  return s;
}

/** Para pantallas que solo existen con una partida abierta. */
export function useGame(): Store & { game: GameState; campaign: Campaign } {
  const s = useStore();
  if (!s.game || !s.campaign) throw new Error('No hay partida abierta');
  return s as Store & { game: GameState; campaign: Campaign };
}
