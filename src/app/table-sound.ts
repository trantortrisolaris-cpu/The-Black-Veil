/** El sonido de la mesa: música, ambiente, golpes de efecto y narración. Lo lleva el tablero. */
import { useEffect, useRef, useState } from 'react';
import { getBeat, getCampaign, getScene } from '../engine/narrative/campaign';
import { rollLine, sceneKeys } from '../engine/narrative/recording';
import { NARRATOR, type SpeechSegment } from '../engine/narrative/speech-text';
import { DEGREE_LABEL } from '../engine/rules/dice';
import type { BoardView } from '../engine/table/views';
import { audio, type AmbienceLayer } from '../services/audio';
import { downloadClips, keepClips, pruneClips } from '../services/clips';
import { hush, isSpeaking, narrate, prepareVoices, recordedVoice, voiceAvailable } from '../services/voice';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * @param active este dispositivo es el altavoz de la mesa.
 * @param onSpoken una orden de sonido ha terminado de sonar entera (o de leerse, si no hay voz).
 * @returns lo que se está diciendo ahora (para mostrarlo escrito).
 */
export function useTableSound(view: BoardView | null, active: boolean, onSpoken?: (cue: number) => void): SpeechSegment | null {
  const [line, setLine] = useState<SpeechSegment | null>(null);
  const s = view?.sound;
  const on = Boolean(active && view);
  const finished = useRef(onSpoken);
  finished.current = onSpoken;
  /** El narrador está cantando una tirada: lo siguiente espera a que acabe. */
  const calling = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (!on || !s) return;
    audio.setVolume(s.volume);
    audio.setEnabled(s.sound);
    audio.setMusicEnabled(s.music);
    audio.setMusicVolume(s.musicVolume);
    audio.setAmbienceVolume(s.ambience ? s.ambienceVolume : 0);
  }, [on, s?.volume, s?.sound, s?.music, s?.musicVolume, s?.ambience, s?.ambienceVolume]); // eslint-disable-line react-hooks/exhaustive-deps

  const ambience = view?.ambience.join(',');
  useEffect(() => {
    if (!on || !view) return;
    audio.setAmbience(view.ambience as AmbienceLayer[]);
    audio.setMood(view.mood);
  }, [on, ambience, view?.mood]); // eslint-disable-line react-hooks/exhaustive-deps

  // Las voces se descargan escena a escena, antes de que hagan falta.
  const scene = view?.phase === 'juego' || view?.phase === 'introduccion' ? view.sceneId : null;
  const names = view?.names.join('|');
  useEffect(() => {
    if (!on || !view || !scene || !s?.voice || !recordedVoice()) return;
    const stop = new AbortController();
    void (async () => {
      await keepClips();
      await downloadClips(sceneKeys(getCampaign(view.campaign), scene, view.names), { signal: stop.signal });
      await pruneClips();
    })().catch(() => undefined);
    return () => stop.abort();
  }, [on, scene, names, s?.voice]); // eslint-disable-line react-hooks/exhaustive-deps

  // Al salir, silencio.
  useEffect(() => {
    if (!on) return;
    return () => {
      hush();
      audio.setAmbience([]);
    };
  }, [on]);

  // Cada momento puede entrar con un golpe de sonido.
  const beat = useRef<string | null>(null);
  useEffect(() => {
    if (!view) return;
    const prev = beat.current;
    beat.current = view.phase === 'juego' ? view.beatId : view.phase;
    // El director automático lo incluye en su orden de sonido, junto a la narración.
    if (!on || prev === null || prev === beat.current || view.phase !== 'juego' || view.director === 'app') return;
    const { sting } = getBeat(getScene(getCampaign(view.campaign), view.sceneId), view.beatId);
    if (sting && sting !== 'ninguno') audio.sting(sting);
  }, [on, view?.beatId, view?.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Órdenes del máster: cada una suena una sola vez, y nunca las anteriores a encenderse.
  const cue = view?.cue;
  const heard = useRef<number | null>(null);
  useEffect(() => {
    if (!view) return;
    const n = cue?.n ?? 0;
    const prev = heard.current;
    heard.current = n;
    if (prev === null || n <= prev || !cue || !on) return;
    let cancelled = false;
    setLine(null);
    void (async () => {
      if (view.director === 'app' && cue.speech.length) await Promise.race([calling.current, wait(3500)]);
      if (cancelled) return;
      hush();
      if (cue.speech.length && view.sound.voice) prepareVoices(cue.speech, view.names);
      if (cue.sting !== 'ninguno') audio.sting(cue.sting);
      const opts = { cast: getCampaign(view.campaign).cast, speed: view.sound.voiceSpeed, enabled: view.sound.voice && view.sound.sound && voiceAvailable(), mood: view.mood, names: view.names };
      if (cue.sting !== 'ninguno' && cue.speech.length) await wait(1600);
      for (const seg of cue.speech) {
        if (cancelled) return;
        if (cue.caption) setLine(seg);
        const t0 = Date.now();
        const said = await narrate([seg], opts);
        if (cancelled) return;
        // Sin voz (apagada o sin permiso), el texto se queda el tiempo de leerlo.
        if (!said && Date.now() - t0 < 400) await wait(1500 + seg.text.length * 55);
        await wait(550);
      }
      if (cancelled) return;
      setLine(null);
      finished.current?.(cue.n);
    })();
    return () => {
      cancelled = true;
      hush();
      setLine(null);
    };
  }, [cue?.n, on]); // eslint-disable-line react-hooks/exhaustive-deps

  // El narrador canta la tirada cuando el dado se detiene (si no está contando otra cosa).
  const roll = view?.lastRoll;
  const rolled = useRef<number | null>(null);
  useEffect(() => {
    if (!view) return;
    const n = roll?.n ?? 0;
    const prev = rolled.current;
    rolled.current = n;
    if (prev === null || n <= prev || !roll || !on) return;
    const t = setTimeout(() => {
      if (isSpeaking()) return;
      const text = [rollLine(roll.kept), `${DEGREE_LABEL[roll.degree]}.`];
      calling.current = narrate(text.map((x) => ({ voice: NARRATOR, text: x })), { cast: getCampaign(view.campaign).cast, speed: view.sound.voiceSpeed, enabled: view.sound.voice && view.sound.sound, mood: 'investigacion' });
    }, 1300);
    return () => clearTimeout(t);
  }, [roll?.n, on]); // eslint-disable-line react-hooks/exhaustive-deps

  return line;
}
