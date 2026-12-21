/**
 * Reproductor de la música pregrabada (public/music/<estado>.mp3).
 *
 * Reproducir un archivo cuesta muy poco al móvil y no se entrecorta. El bucle
 * se hace con dos reproductores que se solapan unos segundos (fundido
 * cruzado), así no se nota el punto de unión. Al cambiar de estado de ánimo,
 * la pieza anterior se funde con la nueva.
 *
 * Las piezas se generan con `npm run music:render` (scripts/render-music.mjs).
 */
import type { Mood } from '../engine/narrative/content-schema';

const LOOP_FADE = 6; // segundos de solape al repetir
const MOOD_FADE = 3; // segundos de fundido al cambiar de estado de ánimo
const TICK = 100; // ms

type PlayableMood = Exclude<Mood, 'silencio'>;

interface Voice {
  el: HTMLAudioElement;
  mood: PlayableMood;
  /** Volumen relativo (0–1) y su objetivo, para los fundidos. */
  level: number;
  target: number;
  step: number;
  /** Ya se ha lanzado la siguiente vuelta del bucle. */
  relayed: boolean;
}

export function musicUrl(mood: PlayableMood): string {
  return `${import.meta.env.BASE_URL}music/${mood}.mp3`;
}

export class MusicPlayer {
  private voices: Voice[] = [];
  private mood: Mood = 'silencio';
  private gain = 1; // volumen general × atenuación
  private timer: ReturnType<typeof setInterval> | null = null;

  /** Estado de ánimo deseado ('silencio' apaga la música con un fundido). */
  setMood(mood: Mood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    for (const v of this.voices) this.fadeTo(v, 0, MOOD_FADE);
    if (mood !== 'silencio') this.start(mood, MOOD_FADE);
    this.ensureTimer();
  }

  /** Volumen general (0–1), ya combinado con la atenuación por voz. */
  setGain(g: number): void {
    this.gain = Math.max(0, Math.min(1, g));
    for (const v of this.voices) this.apply(v);
  }

  /** Reintenta reproducir tras un gesto del usuario (requisito de los navegadores). */
  resume(): void {
    for (const v of this.voices) if (v.el.paused && v.target > 0) void v.el.play().catch(() => undefined);
  }

  stopAll(): void {
    this.mood = 'silencio';
    for (const v of this.voices) {
      v.el.pause();
      v.el.src = '';
    }
    this.voices = [];
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  // ------------------------------------------------------------------ interno

  private start(mood: PlayableMood, fade: number, from = 0): void {
    if (typeof Audio === 'undefined') return;
    const el = new Audio(musicUrl(mood));
    el.preload = 'auto';
    el.loop = false;
    el.volume = 0;
    if (from > 0) el.currentTime = from;
    const v: Voice = { el, mood, level: 0, target: 0, step: 0, relayed: false };
    this.voices.push(v);
    this.fadeTo(v, 1, fade);
    void el.play().catch(() => undefined); // si aún no hubo gesto, resume() lo arranca
  }

  private fadeTo(v: Voice, target: number, seconds: number): void {
    v.target = target;
    v.step = Math.abs(target - v.level) / Math.max(1, (seconds * 1000) / TICK);
  }

  private apply(v: Voice): void {
    // Curva de igual potencia para que el solape no baje de volumen.
    const curve = Math.sin((v.level * Math.PI) / 2);
    v.el.volume = Math.max(0, Math.min(1, curve * this.gain));
  }

  private ensureTimer(): void {
    if (!this.timer) this.timer = setInterval(() => this.tick(), TICK);
  }

  private tick(): void {
    for (const v of [...this.voices]) {
      if (v.level !== v.target) {
        v.level = v.level < v.target ? Math.min(v.target, v.level + v.step) : Math.max(v.target, v.level - v.step);
        this.apply(v);
      }
      // Bucle: poco antes del final arranca otra vuelta que se solapa.
      const d = v.el.duration;
      if (!v.relayed && v.target > 0 && Number.isFinite(d) && d > LOOP_FADE * 2 && v.el.currentTime >= d - LOOP_FADE - 1) {
        v.relayed = true;
        this.start(v.mood, LOOP_FADE);
        this.fadeTo(v, 0, LOOP_FADE);
      }
      // Si el archivo terminó sin relevo (duración desconocida), vuelve a empezar.
      if (v.el.ended && !v.relayed && v.target > 0) {
        v.relayed = true;
        this.start(v.mood, 0.5);
      }
      // Fuera las que ya se han apagado o han terminado.
      if ((v.level === 0 && v.target === 0) || v.el.ended) {
        v.el.pause();
        v.el.src = '';
        this.voices = this.voices.filter((x) => x !== v);
      }
    }
    if (!this.voices.length && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
