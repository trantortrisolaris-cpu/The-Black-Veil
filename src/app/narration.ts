/**
 * Puente entre la interfaz y la voz del máster.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SpeechSegment } from '../engine/narrative/speech-text';
import type { Mood } from '../engine/narrative/content-schema';
import { currentBeat, currentScene } from '../engine/state/engine';
import { hush, narrate, voiceAvailable } from '../services/voice';
import { useGame } from './store';

export function useNarrator() {
  const { game, campaign } = useGame();
  const { voice, voiceSpeed } = game.settings;
  const enabled = voice && voiceAvailable();
  // El ambiente del momento da el tono al narrador (calma, tensión, misterio…).
  let mood: Mood = 'calma';
  if (game.phase === 'juego') {
    const scene = currentScene(game, campaign);
    mood = currentBeat(game, campaign).mood ?? scene.mood;
  }
  const names = useMemo(() => game.investigators.map((i) => i.name), [game.investigators]);
  const say = useCallback(
    (segments: SpeechSegment[], queued = false) => narrate(segments, { cast: campaign.cast, speed: voiceSpeed, enabled, mood, names }, queued),
    [campaign.cast, voiceSpeed, enabled, mood, names],
  );
  return useMemo(() => ({ enabled, say, hush }), [enabled, say]);
}

/**
 * Presenta párrafos uno a uno. Si la voz está activa, narra cada párrafo al
 * aparecer y, con «avance automático», pasa solo al siguiente al terminar.
 *
 * @param key cambia cuando cambia el bloque de texto (p. ej., otro momento).
 * @param initial párrafos visibles al empezar (Infinity = todos, sin narrar).
 */
export function useParagraphReveal(key: string, paragraphs: SpeechSegment[][], initial: number) {
  const { game } = useGame();
  const { say, enabled } = useNarrator();
  const [state, setState] = useState({ key, n: initial });
  const n = state.key === key ? state.n : initial;
  const shown = Math.min(n, paragraphs.length);
  const all = shown >= paragraphs.length;

  useEffect(() => {
    if (state.key !== key) setState({ key, n: initial });
  }, [key, state.key, initial]);

  useEffect(() => {
    if (!enabled || !Number.isFinite(n) || shown < 1) return;
    let cancelled = false;
    let pause: ReturnType<typeof setTimeout> | undefined;
    void say(paragraphs[shown - 1] ?? []).then((done) => {
      // Un respiro entre párrafos, como haría un narrador.
      if (done && !cancelled && game.settings.autoAdvance && shown < paragraphs.length)
        pause = setTimeout(() => !cancelled && setState({ key, n: shown + 1 }), 650);
    });
    return () => {
      cancelled = true;
      clearTimeout(pause);
    };
    // Solo al cambiar de párrafo o de bloque.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, shown, enabled]);

  const next = useCallback(() => {
    hush();
    setState({ key, n: shown + 1 });
  }, [key, shown]);

  const repeat = useCallback(() => {
    void say(paragraphs.slice(0, shown).flat());
  }, [say, paragraphs, shown]);

  return { shown, all, next, repeat, enabled };
}
