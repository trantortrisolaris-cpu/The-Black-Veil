/**
 * Puente entre la interfaz y la voz del máster.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SpeechSegment } from '../engine/narrative/speech-text';
import { hush, narrate, voiceAvailable } from '../services/voice';
import { useGame } from './store';

export function useNarrator() {
  const { game, campaign } = useGame();
  const { voice, voiceSpeed } = game.settings;
  const enabled = voice && voiceAvailable();
  const say = useCallback(
    (segments: SpeechSegment[], queued = false) => narrate(segments, { cast: campaign.cast, speed: voiceSpeed, enabled }, queued),
    [campaign.cast, voiceSpeed, enabled],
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
    void say(paragraphs[shown - 1] ?? []).then((done) => {
      if (done && !cancelled && game.settings.autoAdvance && shown < paragraphs.length) setState({ key, n: shown + 1 });
    });
    return () => {
      cancelled = true;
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
