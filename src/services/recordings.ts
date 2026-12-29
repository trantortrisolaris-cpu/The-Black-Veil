/** Reproductor de la narración grabada. De dónde sale cada archivo lo decide clips.ts. */
import { clipInTime, clips, fetchClip } from './clips';

interface Playing {
  cancel: () => void;
}

let playing: Playing | null = null;

/** ¿Hay grabaciones y se pueden reproducir? `recordingsAvailable.has(clave)` consulta una. */
export function recordingsAvailable(): boolean {
  return typeof Audio !== 'undefined' && Object.keys(clips).length > 0;
}
recordingsAvailable.has = (key: string): boolean => key in clips;

/** Va trayendo las frases siguientes para que no haya cortes. */
export function preloadRecording(key: string): void {
  void fetchClip(key).catch(() => undefined);
}

/** Reproduce una grabación. Se rechaza si se interrumpe, si no llega a tiempo o si el archivo falla. */
export function playRecording(key: string, speed = 1): Promise<void> {
  stopRecording();
  return new Promise<void>((resolve, reject) => {
    let audio: HTMLAudioElement | null = null;
    let url = '';
    let limit: ReturnType<typeof setTimeout> | undefined;
    let over = false;
    const finish = (then: () => void) => {
      if (over) return;
      over = true;
      clearTimeout(limit);
      if (audio) audio.onended = audio.onerror = null;
      if (url) URL.revokeObjectURL(url);
      if (playing === me) playing = null;
      then();
    };
    const fail = () => finish(() => reject(new Error('grabación interrumpida')));
    const me: Playing = {
      cancel: () => {
        audio?.pause();
        fail();
      },
    };
    playing = me;
    clipInTime(key).then((blob) => {
      if (over) return;
      url = URL.createObjectURL(blob);
      audio = new Audio(url);
      audio.playbackRate = speed;
      audio.preservesPitch = true;
      // Si el sistema detiene el audio sin avisar (llamada entrante…), la partida no se queda esperando.
      limit = setTimeout(() => finish(resolve), ((clips[key]?.[0] ?? 10) / speed) * 1000 + 6000);
      audio.onended = () => finish(resolve);
      audio.onerror = fail;
      audio.play().catch(fail);
    }, fail);
  });
}

export function stopRecording(): void {
  playing?.cancel();
}
