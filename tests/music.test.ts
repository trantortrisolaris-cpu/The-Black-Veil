/** Música pregrabada: existen las piezas y el reproductor encadena el bucle con fundido. */
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCampaign } from '../src/engine/narrative/campaign';
import { MusicPlayer } from '../src/services/music-player';

describe('piezas de música', () => {
  const c = getCampaign('habitacion17');
  const moods = new Set(['calma', ...c.scenes.flatMap((s) => [s.mood, ...s.beats.map((b) => b.mood).filter(Boolean)])]);
  moods.delete('silencio');

  it('cada estado de ánimo usado tiene su archivo', () => {
    for (const m of moods) {
      const f = join(__dirname, '..', 'public', 'music', `${m}.mp3`);
      expect(existsSync(f), `falta public/music/${m}.mp3 (npm run music:render)`).toBe(true);
      expect(statSync(f).size).toBeLessThan(3 * 1024 * 1024);
    }
  });
});

class FakeAudio {
  static all: FakeAudio[] = [];
  src: string;
  volume = 1;
  currentTime = 0;
  duration = 100;
  paused = true;
  ended = false;
  preload = '';
  loop = false;
  constructor(src: string) {
    this.src = src;
    FakeAudio.all.push(this);
  }
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

describe('MusicPlayer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeAudio.all = [];
    vi.stubGlobal('Audio', FakeAudio);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('funde la entrada y solapa la siguiente vuelta antes del final', () => {
    const p = new MusicPlayer();
    p.setGain(1);
    p.setMood('investigacion');
    expect(FakeAudio.all).toHaveLength(1);
    const first = FakeAudio.all[0]!;
    expect(first.src).toContain('music/investigacion.mp3');
    vi.advanceTimersByTime(4000);
    expect(first.volume).toBeCloseTo(1, 2);
    first.currentTime = 94; // cerca del final
    vi.advanceTimersByTime(200);
    expect(FakeAudio.all).toHaveLength(2);
    vi.advanceTimersByTime(3000);
    const second = FakeAudio.all[1]!;
    // A mitad del solape suenan las dos, sin hueco de silencio.
    expect(first.volume).toBeGreaterThan(0.3);
    expect(second.volume).toBeGreaterThan(0.3);
    vi.advanceTimersByTime(4000);
    expect(first.paused).toBe(true);
    expect(second.volume).toBeCloseTo(1, 2);
  });

  it('al cambiar de estado de ánimo se funde con la nueva pieza y el silencio la apaga', () => {
    const p = new MusicPlayer();
    p.setMood('calma');
    vi.advanceTimersByTime(4000);
    p.setMood('horror');
    expect(FakeAudio.all[1]!.src).toContain('horror');
    vi.advanceTimersByTime(4000);
    expect(FakeAudio.all[0]!.paused).toBe(true);
    p.setMood('silencio');
    vi.advanceTimersByTime(4000);
    expect(FakeAudio.all.every((a) => a.paused)).toBe(true);
  });

  it('la atenuación baja el volumen mientras habla el narrador', () => {
    const p = new MusicPlayer();
    p.setMood('calma');
    vi.advanceTimersByTime(4000);
    p.setGain(0.35);
    expect(FakeAudio.all[0]!.volume).toBeCloseTo(0.35, 2);
  });
});
