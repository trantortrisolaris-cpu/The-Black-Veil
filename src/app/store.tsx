/**
 * Estado de la aplicación: la partida activa, la pantalla y el autoguardado.
 * La lógica vive en el motor; aquí solo se conectan motor, persistencia y UI.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getCampaign, type Campaign } from '../engine/narrative/campaign';
import type { GameState } from '../engine/state/schema';
import { audio } from '../services/audio';
import { hush, onSpeakingChange } from '../services/voice';
import { saveGame } from '../services/storage';

export type Screen = 'inicio' | 'nueva' | 'partida' | 'ayuda';

interface Store {
  screen: Screen;
  go: (s: Screen) => void;
  game: GameState | null;
  campaign: Campaign | null;
  /** Sustituye la partida (tras una operación del motor). Admite una función sobre el estado más reciente. */
  commit: (next: GameState | ((prev: GameState) => GameState)) => void;
  /** Ejecuta una operación del motor; si falla, muestra el error y devuelve undefined. */
  run: <T>(fn: () => T) => T | undefined;
  openGame: (g: GameState) => void;
  closeGame: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
  lastSaved: string | null;
}

const Ctx = createContext<Store | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<Screen>('inicio');
  const [game, setGame] = useState<GameState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const commit = useCallback(
    (next: GameState | ((prev: GameState) => GameState)) =>
      setGame((prev) => {
        const n = typeof next === 'function' ? (prev ? next(prev) : prev) : next;
        return n ? { ...n, updatedAt: new Date().toISOString() } : n;
      }),
    [],
  );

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

  // Ajustes de sonido.
  useEffect(() => {
    if (!game) return;
    audio.setVolume(game.settings.volume);
    audio.setEnabled(game.settings.sound);
    audio.setMusicEnabled(game.settings.music);
  }, [game?.settings.sound, game?.settings.volume, game?.settings.music]); // eslint-disable-line react-hooks/exhaustive-deps

  // La música baja mientras narra el máster.
  useEffect(() => onSpeakingChange((on) => audio.duck(on)), []);

  // Al cerrar la partida, el narrador se calla.
  useEffect(() => {
    if (!game) hush();
  }, [game]);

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
      openGame: (g) => {
        setGame(g);
        setScreen('partida');
      },
      closeGame: () => {
        setGame(null);
        setScreen('inicio');
      },
      toast,
      showToast,
      lastSaved,
    }),
    [screen, game, commit, run, toast, showToast, lastSaved],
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
