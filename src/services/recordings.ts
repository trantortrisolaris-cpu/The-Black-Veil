/**
 * Reproductor de la narración grabada (public/voice/<clave>.mp3).
 * El manifiesto lista las grabaciones incluidas y su duración en segundos.
 */
import manifest from '../data/voice/manifest.json';

const clips = manifest as Record<string, number>;

interface Playing {
  audio: HTMLAudioElement;
  cancel: () => void;
}

let playing: Playing | null = null;
let ahead: { key: string; audio: HTMLAudioElement } | null = null;

/** ¿Hay grabaciones y se pueden reproducir? `recordingsAvailable.has(clave)` consulta una. */
export function recordingsAvailable(): boolean {
  return typeof Audio !== 'undefined' && Object.keys(clips).length > 0;
}
recordingsAvailable.has = (key: string): boolean => key in clips;

function load(key: string): HTMLAudioElement {
  const audio = new Audio(`${import.meta.env.BASE_URL}voice/${key}.mp3`);
  audio.preload = 'auto';
  return audio;
}

/** Va cargando la frase siguiente para que no haya cortes. */
export function preloadRecording(key: string): void {
  if (ahead?.key !== key) ahead = { key, audio: load(key) };
}

/** Reproduce una grabación. Se rechaza si se interrumpe o si el archivo falla. */
export function playRecording(key: string, speed = 1): Promise<void> {
  stopRecording();
  const audio = ahead?.key === key ? ahead.audio : load(key);
  ahead = null;
  audio.playbackRate = speed;
  audio.preservesPitch = true;
  return new Promise<void>((resolve, reject) => {
    // Si el sistema detiene el audio sin avisar (llamada entrante…), la partida no se queda esperando.
    const limit = setTimeout(() => finish(resolve), ((clips[key] ?? 10) / speed) * 1000 + 6000);
    const finish = (then: () => void) => {
      clearTimeout(limit);
      audio.onended = audio.onerror = null;
      if (playing?.audio === audio) playing = null;
      then();
    };
    const fail = () => finish(() => reject(new Error('grabación interrumpida')));
    playing = {
      audio,
      cancel: () => {
        audio.pause();
        fail();
      },
    };
    audio.onended = () => finish(resolve);
    audio.onerror = fail;
    audio.play().catch(fail);
  });
}

export function stopRecording(): void {
  playing?.cancel();
}
