// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const native = vi.hoisted(() => {
  const listeners: Record<string, ((e: never) => void)[]> = {};
  return {
    on: false,
    listeners,
    permission: 'granted',
    afterAsk: 'granted',
    available: true,
    calls: [] as string[],
    startFails: [] as string[],
    emit: (name: string, e: unknown) => [...(listeners[name] ?? [])].forEach((f) => f(e as never)),
  };
});
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => native.on } }));
vi.mock('@capgo/capacitor-speech-recognition', () => ({
  SpeechRecognition: {
    available: async () => ({ available: native.available }),
    checkPermissions: async () => ({ speechRecognition: native.permission }),
    requestPermissions: async () => (native.calls.push('pedir'), { speechRecognition: (native.permission = native.afterAsk) }),
    addListener: async (name: string, fn: (e: never) => void) => {
      (native.listeners[name] ??= []).push(fn);
      return { remove: async () => void native.listeners[name]!.splice(native.listeners[name]!.indexOf(fn), 1) };
    },
    start: async (o: { language: string; partialResults: boolean }) => {
      native.calls.push(`start ${o.language}`);
      const fail = native.startFails.shift();
      if (fail) throw new Error(fail);
      return {};
    },
    stop: async () => void native.calls.push('stop'),
    forceStop: async () => void native.calls.push('forceStop'),
  },
}));

import { isListening, listen, listenKind, type Outcome } from '../src/services/listen';

/** Reconocimiento de voz del navegador, de mentira. Apunta si el micrófono está abierto. */
class FakeRecognition {
  static all: FakeRecognition[] = [];
  static throws = false;
  lang = '';
  continuous = true;
  interimResults = false;
  maxAlternatives = 1;
  mic = false;
  onstart: (() => void) | null = null;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  stopped = 0;
  constructor() {
    FakeRecognition.all.push(this);
  }
  start() {
    if (FakeRecognition.throws) throw new Error('InvalidStateError');
    this.mic = true;
  }
  stop() {
    this.mic = false;
    this.stopped++;
  }
  abort() {
    this.mic = false;
  }
  say(final: boolean, ...texts: string[]) {
    this.results([{ final, texts }]);
  }
  results(list: { final: boolean; texts: string[] }[]) {
    this.onresult?.({ results: list.map((r) => Object.assign(r.texts.map((transcript) => ({ transcript })), { isFinal: r.final })) });
  }
  fail(error: string) {
    this.mic = false;
    this.onerror?.({ error });
    this.onend?.();
  }
  end() {
    this.mic = false;
    this.onend?.();
  }
}
const rec = () => FakeRecognition.all.at(-1)!;
const open = () => {
  const out: Outcome[] = [];
  const texts: string[] = [];
  const started = vi.fn();
  const l = listen({ onStart: started, onText: (t) => texts.push(t), onEnd: (o) => out.push(o) });
  return { ...l, out, texts, started };
};
const hide = (state: string) => {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
};

beforeEach(() => {
  vi.useFakeTimers();
  FakeRecognition.all = [];
  FakeRecognition.throws = false;
  native.on = false;
  vi.stubGlobal('webkitSpeechRecognition', FakeRecognition);
});
afterEach(() => {
  // Pase lo que pase en cada prueba, no queda ningún micrófono abierto.
  expect(FakeRecognition.all.filter((r) => r.mic)).toEqual([]);
  expect(isListening()).toBe(false);
  hide('visible');
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('en el navegador', () => {
  it('pide español, provisionales, cinco versiones y una sola frase', () => {
    const s = open();
    expect(rec()).toMatchObject({ lang: 'es-ES', interimResults: true, maxAlternatives: 5, continuous: false });
    s.cancel();
    expect(s.out).toEqual([{ kind: 'cancelado' }]);
  });
  it('una frase normal: provisional, soltar, definitiva', () => {
    const s = open();
    rec().onstart!();
    expect(s.started).toHaveBeenCalledOnce();
    rec().say(false, 'fuerzo la');
    s.stop();
    expect(rec().stopped).toBe(1);
    expect(s.out).toEqual([]);
    rec().say(true, 'fuerzo la cerradura', 'fuerza la cerradura', 'fuerzo la cerradura');
    expect(s.texts).toEqual(['fuerzo la', 'fuerzo la cerradura']);
    expect(s.out).toEqual([{ kind: 'oido', text: 'fuerzo la cerradura', alternatives: ['fuerza la cerradura'] }]);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('el navegador corta solo al acabar la frase', () => {
    const s = open();
    rec().onstart!();
    rec().say(true, 'escucho');
    rec().end();
    s.stop();
    expect(s.out).toEqual([{ kind: 'oido', text: 'escucho', alternatives: [] }]);
  });
  it('vale lo provisional si nunca llega lo definitivo', () => {
    const s = open();
    rec().onstart!();
    rec().say(false, 'miro la foto');
    s.stop();
    vi.advanceTimersByTime(3000);
    expect(s.out).toEqual([{ kind: 'oido', text: 'miro la foto', alternatives: [] }]);
  });
  it('junta los trozos y no repite los que Android duplica', () => {
    const s = open();
    rec().onstart!();
    rec().results([{ final: true, texts: ['miro la foto'] }, { final: false, texts: ['y la nota'] }]);
    rec().results([{ final: true, texts: ['miro'] }, { final: true, texts: ['miro la foto', 'miro la moto'] }]);
    s.stop();
    rec().end();
    expect(s.texts).toEqual(['miro la foto y la nota', 'miro la foto']);
    expect(s.out[0]).toEqual({ kind: 'oido', text: 'miro la foto', alternatives: ['miro la moto'] });
  });
  for (const [error, why] of [['not-allowed', 'permiso'], ['service-not-allowed', 'permiso'], ['network', 'sin_red'], ['no-speech', 'silencio'], ['audio-capture', 'microfono'], ['language-not-supported', 'no_disponible'], ['raro', 'fallo']] as const)
    it(`error ${error}`, () => {
      const s = open();
      rec().fail(error);
      expect(s.out).toEqual([{ kind: 'nada', why }]);
    });
  it('silencio: se cierra sin haber oído nada', () => {
    const s = open();
    rec().onstart!();
    rec().end();
    expect(s.out).toEqual([{ kind: 'nada', why: 'silencio' }]);
  });
  it('soltar antes de que se abra el micrófono lo cierra y no lo deja abrirse luego', () => {
    const s = open();
    s.stop();
    expect(rec().mic).toBe(false);
    expect(rec().onstart).toBeNull();
    expect(s.out).toEqual([{ kind: 'nada', why: 'silencio' }]);
  });
  it('bloquear el móvil o salir de la página cancela', () => {
    const s = open();
    rec().onstart!();
    rec().say(false, 'le digo a');
    hide('hidden');
    expect(s.out).toEqual([{ kind: 'cancelado' }]);
    hide('visible');
    const t = open();
    window.dispatchEvent(new Event('pagehide'));
    expect(t.out).toEqual([{ kind: 'cancelado' }]);
  });
  it('nunca queda abierto: tope de tiempo, sin arrancar y sin contestar al parar', () => {
    const long = open();
    rec().onstart!();
    vi.advanceTimersByTime(20_000);
    expect(rec().stopped).toBe(1);
    vi.advanceTimersByTime(3000);
    expect(long.out).toEqual([{ kind: 'nada', why: 'silencio' }]);
    const mute = open();
    vi.advanceTimersByTime(20_000);
    expect(mute.out).toEqual([{ kind: 'nada', why: 'fallo' }]);
  });
  it('una escucha nueva cierra la anterior', () => {
    const a = open();
    const first = rec();
    const b = open();
    expect(first.mic).toBe(false);
    expect(a.out).toEqual([{ kind: 'cancelado' }]);
    b.cancel();
    b.cancel();
    expect(b.out).toHaveLength(1);
  });
  it('si el navegador se niega a arrancar, se dice', () => {
    FakeRecognition.throws = true;
    expect(open().out).toEqual([{ kind: 'nada', why: 'fallo' }]);
  });
  it('sin reconocimiento, solo se escribe', () => {
    vi.stubGlobal('webkitSpeechRecognition', undefined);
    expect(listenKind()).toBeNull();
    expect(open().out).toEqual([{ kind: 'nada', why: 'no_disponible' }]);
  });
});

describe('en el APK (plugin simulado)', () => {
  const settle = () => vi.advanceTimersByTimeAsync(0);
  const state = (s: string, sessionId = 1) => native.emit('listeningState', { state: s, sessionId });
  const none = () => Object.values(native.listeners).flat().length === 0;
  beforeEach(() => {
    Object.assign(native, { on: true, permission: 'granted', afterAsk: 'granted', available: true });
    native.calls.length = 0;
    native.startFails.length = 0;
    Object.values(native.listeners).forEach((l) => l.splice(0));
  });
  afterEach(() => expect(none()).toBe(true));

  it('una frase', async () => {
    const s = open();
    await settle();
    state('startingListening');
    state('started');
    native.emit('partialResults', { matches: ['leo la'] });
    s.stop();
    native.emit('partialResults', { matches: ['leo la nota', 'león la nota'] });
    state('stopped');
    expect(native.calls.slice(0, 2)).toEqual(['start es-ES', 'stop']);
    expect(s.out).toEqual([{ kind: 'oido', text: 'leo la nota', alternatives: ['león la nota'] }]);
  });
  it('la primera vez pide permiso y no abre el micrófono sin que se pulse otra vez', async () => {
    native.permission = 'prompt';
    const s = open();
    await settle();
    expect(native.calls).toEqual(['pedir']);
    expect(s.out).toEqual([{ kind: 'nada', why: 'permiso_dado' }]);
  });
  it('permiso denegado', async () => {
    Object.assign(native, { permission: 'prompt', afterAsk: 'denied' });
    const s = open();
    await settle();
    expect(s.out).toEqual([{ kind: 'nada', why: 'permiso' }]);
  });
  it('teléfono sin servicio de reconocimiento', async () => {
    native.available = false;
    const s = open();
    await settle();
    expect(s.out).toEqual([{ kind: 'nada', why: 'no_disponible' }]);
  });
  for (const [code, why] of [['NETWORK', 'sin_red'], ['NO_MATCH', 'silencio'], ['SPEECH_TIMEOUT', 'silencio'], ['RECOGNIZER_BUSY', 'ocupado'], ['AUDIO', 'microfono'], ['UNKNOWN_13', 'no_disponible'], ['CLIENT', 'fallo']] as const)
    it(`error ${code}`, async () => {
      const s = open();
      await settle();
      state('startingListening');
      native.emit('error', { code, message: '', sessionId: 1 });
      expect(s.out).toEqual([{ kind: 'nada', why }]);
      await settle();
    });
  it('cancelar mientras se abre lo cierra igualmente', async () => {
    const s = open();
    s.cancel();
    await settle();
    expect(native.calls).toEqual([]);
    const t = open();
    await settle();
    t.cancel();
    expect(native.calls.at(-1)).toBe('forceStop');
  });
  it('no se confunde con el final de la escucha anterior', async () => {
    native.startFails.push('Speech recognition is already running.');
    const s = open();
    await settle();
    state('stopped', 7);
    expect(s.out).toEqual([]);
    await vi.advanceTimersByTimeAsync(400);
    state('startingListening', 8);
    state('started', 8);
    native.emit('partialResults', { matches: ['escucho'] });
    state('stopped', 8);
    expect(s.out).toEqual([{ kind: 'oido', text: 'escucho', alternatives: [] }]);
    expect(native.calls.filter((c) => c.startsWith('start'))).toHaveLength(2);
  });
});
