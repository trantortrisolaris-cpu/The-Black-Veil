/**
 * Atmósfera sonora procedural (Web Audio API). Todo el sonido es original y se
 * sintetiza en el dispositivo: no hay archivos de audio ni licencias.
 *
 * - Nunca debe tapar la conversación: volúmenes bajos por defecto.
 * - Se apaga de inmediato con setEnabled(false).
 */

import type { Mood } from '../engine/narrative/content-schema';
import { MusicPlayer } from './music-player';

export type AmbienceLayer = 'lluvia' | 'reloj' | 'dron' | 'fuego' | 'viento' | 'tren';
export type Sting = 'telefono' | 'golpe' | 'campana' | 'ninguno';

interface Layer {
  stop(): void;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private layers = new Map<AmbienceLayer, Layer>();
  private wanted: AmbienceLayer[] = [];
  private enabled = true;
  private volume = 0.6;
  private music = new MusicPlayer();
  private mood: Mood = 'silencio';
  private musicOn = true;
  private musicLevel = 0.7;
  private ambienceBus: GainNode | null = null;
  private ambienceLevel = 0.7;
  private ducked = false;

  /** Debe llamarse desde un gesto del usuario (requisito de los navegadores). */
  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? this.volume : 0;
      this.master.connect(this.ctx.destination);
      this.ambienceBus = this.ctx.createGain();
      this.ambienceBus.gain.value = this.ambienceLevel;
      this.ambienceBus.connect(this.master);
      this.noise = this.makeNoise();
      this.sync();
    }
    if (this.ctx.state === 'suspended' && this.enabled) void this.ctx.resume();
    if (this.enabled) this.music.resume();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setValueAtTime(on ? this.volume : 0, this.ctx.currentTime);
    if (on) {
      void this.ctx.resume();
      this.sync();
    } else {
      this.stopAll();
      void this.ctx.suspend();
    }
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.master && this.enabled) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    this.music.setGain(this.musicGain());
  }

  /** Estado de ánimo de la música (pieza pregrabada que suena en bucle). */
  setMood(mood: Mood): void {
    this.mood = mood;
    this.syncMusic();
  }

  setMusicEnabled(on: boolean): void {
    this.musicOn = on;
    this.syncMusic();
  }

  /** Volumen propio de la música, dentro del general (0–1). */
  setMusicVolume(v: number): void {
    this.musicLevel = Math.max(0, Math.min(1, v));
    this.music.setGain(this.musicGain());
  }

  /** Volumen propio del ambiente (lluvia, reloj, fuego…); 0 lo calla. */
  setAmbienceVolume(v: number): void {
    this.ambienceLevel = Math.max(0, Math.min(1, v));
    if (this.ctx && this.ambienceBus) this.ambienceBus.gain.setTargetAtTime(this.ambienceLevel, this.ctx.currentTime, 0.1);
  }

  /** Baja la música mientras habla el narrador. */
  duck(on: boolean): void {
    this.ducked = on;
    this.music.setGain(this.musicGain());
  }

  private musicGain(): number {
    // La música va por debajo de la conversación de la mesa.
    return (this.enabled ? this.volume : 0) * 0.86 * this.musicLevel * (this.ducked ? 0.35 : 1);
  }

  private syncMusic(): void {
    this.music.setGain(this.musicGain());
    this.music.setMood(this.enabled && this.musicOn ? this.mood : 'silencio');
  }

  setAmbience(layers: AmbienceLayer[]): void {
    this.wanted = [...layers];
    this.sync();
  }

  sting(kind: Sting): void {
    if (!this.ctx || !this.master || !this.enabled || kind === 'ninguno') return;
    // El teléfono y los golpes también se sienten en la mesa (si el dispositivo vibra).
    if (kind === 'telefono') {
      this.phoneRing();
      navigator.vibrate?.([700, 250, 700, 1400, 700, 250, 700]);
    }
    if (kind === 'golpe') {
      this.knock();
      navigator.vibrate?.([120, 260, 120, 260, 160]);
    }
    if (kind === 'campana') this.bell(196, 4);
  }

  // ------------------------------------------------------------------ interno

  private sync(): void {
    this.syncMusic();
    if (!this.ctx || !this.enabled) return;
    for (const [name, layer] of this.layers) {
      if (!this.wanted.includes(name)) {
        layer.stop();
        this.layers.delete(name);
      }
    }
    for (const name of this.wanted) {
      if (!this.layers.has(name)) this.layers.set(name, this.startLayer(name));
    }
  }

  private stopAll(): void {
    for (const l of this.layers.values()) l.stop();
    this.layers.clear();
    this.music.setMood('silencio');
  }

  private makeNoise(): AudioBuffer {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = buf.getChannelData(0);
    // Ruido rosado aproximado (Paul Kellet).
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    return buf;
  }

  private noiseSource(): AudioBufferSourceNode {
    const src = this.ctx!.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.loopStart = Math.random();
    return src;
  }

  /** Crea un bus con fundido de entrada y devuelve su parada con fundido de salida. */
  private bus(level: number): { gain: GainNode; fadeOut: (after?: () => void) => void } {
    const ctx = this.ctx!;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(level, ctx.currentTime, 1.2);
    gain.connect(this.ambienceBus!);
    return {
      gain,
      fadeOut: (after) => {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.6);
        setTimeout(() => {
          after?.();
          gain.disconnect();
        }, 3000);
      },
    };
  }

  private startLayer(name: AmbienceLayer): Layer {
    switch (name) {
      case 'lluvia':
        return this.rain();
      case 'reloj':
        return this.clock();
      case 'dron':
        return this.drone();
      case 'fuego':
        return this.fire();
      case 'viento':
        return this.wind();
      case 'tren':
        return this.train();
    }
  }

  private rain(): Layer {
    const ctx = this.ctx!;
    const { gain, fadeOut } = this.bus(0.35);
    const src = this.noiseSource();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 400;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    src.connect(hp).connect(lp).connect(gain);
    src.start();
    // Gotas sueltas contra el cristal.
    const timer = setInterval(() => {
      if (Math.random() < 0.6) this.drop(gain);
    }, 180);
    return {
      stop: () => {
        clearInterval(timer);
        fadeOut(() => src.stop());
      },
    };
  }

  private drop(dest: AudioNode): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 1800 + Math.random() * 2400;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.05 * Math.random() + 0.01, ctx.currentTime + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
    o.connect(g).connect(dest);
    o.start();
    o.stop(ctx.currentTime + 0.05);
  }

  private clock(): Layer {
    const ctx = this.ctx!;
    const { gain, fadeOut } = this.bus(0.5);
    let tic = true;
    const timer = setInterval(() => {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = tic ? 3200 : 2600;
      bp.Q.value = 8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      src.connect(bp).connect(g).connect(gain);
      src.start(ctx.currentTime, Math.random());
      src.stop(ctx.currentTime + 0.06);
      tic = !tic;
    }, 1000);
    return { stop: () => { clearInterval(timer); fadeOut(); } };
  }

  /** Música ambiental original: un dron grave y notas sueltas en modo frigio. */
  private drone(): Layer {
    const ctx = this.ctx!;
    const { gain, fadeOut } = this.bus(0.22);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    lp.connect(gain);
    const oscs = [55, 55.4, 82.4].map((f) => {
      const o = ctx.createOscillator();
      o.type = f > 80 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.connect(lp);
      o.start();
      return o;
    });
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start();
    // Eco sencillo para las notas.
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.62;
    const fb = ctx.createGain();
    fb.gain.value = 0.42;
    delay.connect(fb).connect(delay);
    delay.connect(gain);
    const scale = [220, 233.1, 261.6, 293.7, 329.6, 349.2, 392, 440];
    let alive = true;
    const playNote = () => {
      if (!alive) return;
      const f = scale[Math.floor(Math.random() * scale.length)]!;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5);
      o.connect(g);
      g.connect(gain);
      g.connect(delay);
      o.start();
      o.stop(ctx.currentTime + 3.6);
      setTimeout(playNote, 4000 + Math.random() * 6000);
    };
    const first = setTimeout(playNote, 2500);
    return {
      stop: () => {
        alive = false;
        clearTimeout(first);
        fadeOut(() => {
          oscs.forEach((o) => o.stop());
          lfo.stop();
        });
      },
    };
  }

  private fire(): Layer {
    const ctx = this.ctx!;
    const { gain, fadeOut } = this.bus(0.3);
    const src = this.noiseSource();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    src.connect(lp).connect(gain);
    src.start();
    const timer = setInterval(() => {
      if (Math.random() < 0.5) this.drop(gain);
    }, 120);
    return { stop: () => { clearInterval(timer); fadeOut(() => src.stop()); } };
  }

  private wind(): Layer {
    const ctx = this.ctx!;
    const { gain, fadeOut } = this.bus(0.25);
    const src = this.noiseSource();
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 500;
    bp.Q.value = 3;
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 0.08;
    lg.gain.value = 300;
    lfo.connect(lg).connect(bp.frequency);
    src.connect(bp).connect(gain);
    src.start();
    lfo.start();
    return { stop: () => fadeOut(() => { src.stop(); lfo.stop(); }) };
  }

  private train(): Layer {
    const ctx = this.ctx!;
    const { gain, fadeOut } = this.bus(0.25);
    const src = this.noiseSource();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    const am = ctx.createGain();
    am.gain.value = 0.6;
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 2.2;
    lg.gain.value = 0.4;
    lfo.connect(lg).connect(am.gain);
    src.connect(lp).connect(am).connect(gain);
    src.start();
    lfo.start();
    return { stop: () => fadeOut(() => { src.stop(); lfo.stop(); }) };
  }

  /** Timbre de teléfono de campanillas: dos tonos con trémolo, cuatro veces. */
  private phoneRing(): void {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(this.master!);
    const tones = [880, 1180].map((f) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      o.connect(g);
      o.start();
      return o;
    });
    const t0 = ctx.currentTime + 0.05;
    for (let r = 0; r < 4; r++) {
      const start = t0 + r * 3;
      for (let k = 0; k < 30; k++) {
        const t = start + k * 0.05;
        g.gain.setValueAtTime(k % 2 ? 0.02 : 0.22, t);
      }
      g.gain.setValueAtTime(0, start + 1.5);
    }
    tones.forEach((o) => o.stop(t0 + 12));
    setTimeout(() => g.disconnect(), 13000);
  }

  private knock(): void {
    const ctx = this.ctx!;
    [0, 0.35, 0.7].forEach((dt) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(120, ctx.currentTime + dt);
      o.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + dt + 0.15);
      g.gain.setValueAtTime(0.8, ctx.currentTime + dt);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dt + 0.2);
      o.connect(g).connect(this.master!);
      o.start(ctx.currentTime + dt);
      o.stop(ctx.currentTime + dt + 0.25);
    });
  }

  private bell(freq: number, times: number): void {
    const ctx = this.ctx!;
    for (let i = 0; i < times; i++) {
      const t = ctx.currentTime + i * 2.2;
      [1, 2.76, 5.4].forEach((ratio, j) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = freq * ratio;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25 / (j + 1), t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
        o.connect(g).connect(this.master!);
        o.start(t);
        o.stop(t + 4.1);
      });
    }
  }
}

export const audio = new AudioEngine();
