/**
 * Música generativa original (Web Audio API).
 *
 * La app compone en tiempo real música de cámara victoriana sintetizada:
 * piano, cuerdas, violonchelo, pizzicato y caja de música. Cada estado de ánimo
 * tiene su escala, tempo, progresión de acordes e instrumentación. Nada se
 * repite exactamente igual y no hay archivos de audio ni licencias.
 */
import type { Mood } from '../engine/narrative/content-schema';

type Quality = 'm' | 'M' | 'dim' | 'cluster';
interface Chord {
  root: number; // semitonos sobre la tónica
  q: Quality;
}

interface MoodSpec {
  bpm: number;
  scale: number[];
  progression: Chord[];
  /** Compases por acorde. */
  barsPerChord: number;
  pad: number; // nivel del colchón de cuerdas (0 = nada)
  bass: 'largo' | 'pulso' | 'ninguno';
  melody: { instrument: 'piano' | 'cajita'; density: number; level: number };
  pizz: number; // probabilidad por corchea de un pizzicato
  boom: number; // probabilidad por compás de un golpe grave
  detune: number; // desafinación en cents (inquietud)
}

const TONIC = 50; // Re3 en MIDI

const SPECS: Record<Exclude<Mood, 'silencio'>, MoodSpec> = {
  calma: {
    bpm: 58,
    scale: [0, 2, 3, 5, 7, 9, 10], // dórico
    progression: [
      { root: 0, q: 'm' },
      { root: 10, q: 'M' },
      { root: 5, q: 'm' },
      { root: 0, q: 'm' },
    ],
    barsPerChord: 2,
    pad: 0.07,
    bass: 'largo',
    melody: { instrument: 'piano', density: 0.32, level: 0.16 },
    pizz: 0,
    boom: 0,
    detune: 0,
  },
  investigacion: {
    bpm: 70,
    scale: [0, 2, 3, 5, 7, 8, 10], // eólico
    progression: [
      { root: 0, q: 'm' },
      { root: 5, q: 'm' },
      { root: 8, q: 'M' },
      { root: 7, q: 'M' },
    ],
    barsPerChord: 2,
    pad: 0.05,
    bass: 'largo',
    melody: { instrument: 'piano', density: 0.24, level: 0.13 },
    pizz: 0.35,
    boom: 0,
    detune: 0,
  },
  tension: {
    bpm: 88,
    scale: [0, 1, 3, 5, 7, 8, 11], // menor armónica con segunda menor
    progression: [
      { root: 0, q: 'm' },
      { root: 1, q: 'M' },
      { root: 0, q: 'm' },
      { root: 7, q: 'M' },
    ],
    barsPerChord: 1,
    pad: 0.06,
    bass: 'pulso',
    melody: { instrument: 'piano', density: 0.14, level: 0.11 },
    pizz: 0.1,
    boom: 0.15,
    detune: 6,
  },
  horror: {
    bpm: 40,
    scale: [0, 1, 4, 6, 7, 10, 11],
    progression: [
      { root: 0, q: 'cluster' },
      { root: 1, q: 'cluster' },
      { root: 6, q: 'dim' },
      { root: 11, q: 'cluster' },
    ],
    barsPerChord: 2,
    pad: 0.06,
    bass: 'largo',
    melody: { instrument: 'cajita', density: 0.2, level: 0.09 },
    pizz: 0,
    boom: 0.3,
    detune: 22,
  },
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function chordNotes(c: Chord): number[] {
  switch (c.q) {
    case 'M':
      return [0, 4, 7].map((x) => c.root + x);
    case 'm':
      return [0, 3, 7].map((x) => c.root + x);
    case 'dim':
      return [0, 3, 6].map((x) => c.root + x);
    case 'cluster':
      return [0, 1, 5].map((x) => c.root + x);
  }
}

/** Una pieza en curso con un estado de ánimo. */
export class MusicPiece {
  private out: GainNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime: number;
  private step = 0; // corcheas desde el inicio
  private melodyPos = 7; // grado actual (índice en escala extendida)
  private phraseLeft = 0;
  private restLeft = 4;
  private padNodes: { stop: (t: number) => void } | null = null;
  private readonly spec: MoodSpec;

  constructor(
    private ctx: BaseAudioContext,
    dest: AudioNode,
    private reverb: AudioNode,
    mood: Exclude<Mood, 'silencio'>,
    realtime = true,
  ) {
    this.spec = SPECS[mood];
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.gain.setTargetAtTime(1, ctx.currentTime, 1.5);
    this.out.connect(dest);
    this.nextTime = ctx.currentTime + 0.2;
    if (realtime) this.timer = setInterval(() => this.scheduleUntil(this.ctx.currentTime + 0.5), 100);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const t = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, 1.2);
    this.padNodes?.stop(t + 4);
    setTimeout(() => this.out.disconnect(), 6000);
  }

  // ---------------------------------------------------------------- programación

  private get eighth(): number {
    return 30 / this.spec.bpm;
  }

  /** Programa las notas hasta el instante dado (en tiempo real o para renderizar sin conexión). */
  scheduleUntil(until: number): void {
    while (this.nextTime < until) {
      this.onStep(this.step, this.nextTime);
      this.step++;
      this.nextTime += this.eighth * (this.step % 2 ? 1.04 : 0.96); // leve swing
    }
  }

  private chordAt(step: number): Chord {
    const bar = Math.floor(step / 8);
    const idx = Math.floor(bar / this.spec.barsPerChord) % this.spec.progression.length;
    return this.spec.progression[idx]!;
  }

  private onStep(step: number, t: number): void {
    const s = this.spec;
    const inBar = step % 8;
    const chord = this.chordAt(step);
    const chordChanged = inBar === 0 && Math.floor(step / 8) % s.barsPerChord === 0;

    if (chordChanged) {
      if (s.pad > 0) this.padChord(chord, t);
      if (s.bass === 'largo') this.cello(TONIC - 12 + chord.root, t, this.eighth * 8 * s.barsPerChord * 0.95, 0.1);
    }
    if (s.bass === 'pulso' && inBar % 2 === 0) this.cello(TONIC - 12 + chord.root, t, this.eighth * 0.9, inBar === 0 ? 0.12 : 0.07);
    if (inBar === 0 && Math.random() < s.boom) this.boom(t);
    if (s.pizz > 0 && Math.random() < s.pizz) {
      const notes = chordNotes(chord);
      this.pluck(TONIC + notes[Math.floor(Math.random() * notes.length)]!, t);
    }
    this.melody(step, t, chord);
  }

  /** Melodía: frases cortas por grados conjuntos, con silencios entre ellas. */
  private melody(step: number, t: number, chord: Chord): void {
    const s = this.spec;
    if (step % 2) return; // en negras
    if (this.restLeft > 0) {
      this.restLeft--;
      if (this.restLeft === 0) this.phraseLeft = 3 + Math.floor(Math.random() * 5);
      return;
    }
    if (this.phraseLeft <= 0) {
      this.restLeft = 4 + Math.floor(Math.random() * 8);
      return;
    }
    if (Math.random() > s.melody.density * 2.2) return;
    this.phraseLeft--;
    const strong = step % 8 === 0;
    const r = Math.random();
    const move = r < 0.35 ? -1 : r < 0.7 ? 1 : r < 0.82 ? 2 : r < 0.94 ? -2 : 0;
    this.melodyPos = Math.max(3, Math.min(13, this.melodyPos + move));
    let midi = this.degreeToMidi(this.melodyPos);
    if (strong) {
      // En tiempo fuerte, a la nota del acorde más cercana.
      const tones = chordNotes(chord).flatMap((x) => [TONIC + 12 + x, TONIC + 24 + x, TONIC + x]);
      midi = tones.reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a));
    }
    const dur = this.eighth * (2 + Math.floor(Math.random() * 3) * 2);
    if (s.melody.instrument === 'piano') this.piano(midi, t, dur, s.melody.level);
    else this.musicBox(midi + 12, t, s.melody.level);
  }

  private degreeToMidi(deg: number): number {
    const sc = this.spec.scale;
    const oct = Math.floor(deg / sc.length);
    return TONIC + oct * 12 + sc[((deg % sc.length) + sc.length) % sc.length]!;
  }

  private detuned(): number {
    return (Math.random() * 2 - 1) * this.spec.detune;
  }

  // ---------------------------------------------------------------- instrumentos

  private voiceOut(level: number, wet: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = level;
    g.connect(this.out);
    if (wet > 0) {
      const send = this.ctx.createGain();
      send.gain.value = wet;
      g.connect(send).connect(this.reverb);
    }
    return g;
  }

  private piano(midi: number, t: number, dur: number, level: number): void {
    const ctx = this.ctx;
    const out = this.voiceOut(level, 0.5);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, t);
    lp.frequency.exponentialRampToValueAtTime(900, t + 1.5);
    lp.connect(out);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(1, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.25, t + 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(1.8, dur * 2));
    env.connect(lp);
    const f = mtof(midi);
    [
      { type: 'triangle' as OscillatorType, mult: 1, g: 0.8 },
      { type: 'sine' as OscillatorType, mult: 2, g: 0.25 },
      { type: 'sine' as OscillatorType, mult: 3.01, g: 0.08 },
    ].forEach((p) => {
      const o = ctx.createOscillator();
      o.type = p.type;
      o.frequency.value = f * p.mult;
      o.detune.value = this.detuned();
      const g = ctx.createGain();
      g.gain.value = p.g;
      o.connect(g).connect(env);
      o.start(t);
      o.stop(t + Math.max(2, dur * 2) + 0.1);
    });
  }

  private musicBox(midi: number, t: number, level: number): void {
    const ctx = this.ctx;
    const out = this.voiceOut(level, 0.7);
    const f = mtof(midi);
    [1, 2.76, 5.4].forEach((ratio, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * ratio;
      o.detune.value = this.detuned();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.6 / (i * 2 + 1), t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6 / (i + 1));
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 1.7);
    });
  }

  private pluck(midi: number, t: number): void {
    const ctx = this.ctx;
    const out = this.voiceOut(0.07, 0.35);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = mtof(midi);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(lp).connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.4);
  }

  private cello(midi: number, t: number, dur: number, level: number): void {
    const ctx = this.ctx;
    const out = this.voiceOut(level, 0.3);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 650;
    lp.Q.value = 2;
    const env = ctx.createGain();
    const atk = Math.min(0.4, dur / 3);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(1, t + atk);
    env.gain.setValueAtTime(1, t + dur - Math.min(0.3, dur / 3));
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2);
    lp.connect(env).connect(out);
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    vib.frequency.value = 5;
    vibG.gain.value = 6; // cents
    vib.connect(vibG);
    [0, 7].forEach((cents) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = mtof(midi);
      o.detune.value = cents + this.detuned();
      vibG.connect(o.detune);
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.3);
    });
    vib.start(t);
    vib.stop(t + dur + 0.3);
  }

  private padChord(chord: Chord, t: number): void {
    const ctx = this.ctx;
    const dur = this.eighth * 8 * this.spec.barsPerChord;
    this.padNodes?.stop(t + 1.5);
    const out = this.voiceOut(this.spec.pad, 0.6);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 800;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(1, t + 1.8);
    lp.connect(env).connect(out);
    const oscs: OscillatorNode[] = [];
    for (const n of chordNotes(chord)) {
      for (const d of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(TONIC + n);
        o.detune.value = d + this.detuned();
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 6);
        oscs.push(o);
      }
    }
    this.padNodes = {
      stop: (at: number) => {
        env.gain.cancelScheduledValues(at);
        env.gain.setTargetAtTime(0.0001, at, 0.8);
      },
    };
  }

  private boom(t: number): void {
    const ctx = this.ctx;
    const out = this.voiceOut(0.22, 0.6);
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(70, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 1.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 2.6);
  }
}

/** Reverberación de sala generada (ruido con caída exponencial). */
export function makeReverb(ctx: BaseAudioContext, seconds = 3.2): ConvolverNode {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}
