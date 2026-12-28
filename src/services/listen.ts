/**
 * Escuchar al jugador. Una sola manera de pedirlo, tres maneras de hacerlo:
 *  - en el APK, el reconocimiento de voz del sistema Android (plugin nativo);
 *  - en el navegador, la Web Speech API si la tiene;
 *  - si no hay nada, `listenKind()` es null y se escribe (o se dicta con el teclado).
 *
 * El micrófono solo se abre con `listen()` y se cierra siempre: al soltar, al
 * terminar la frase, al cancelar, si el móvil se bloquea o si algo tarda demasiado.
 * Privacidad y compatibilidad: docs/VOICE_ACTIONS.md.
 */
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { SpeechRecognition as Native } from '@capgo/capacitor-speech-recognition';

export const LISTEN_LANG = 'es-ES';
const MAX_ALTERNATIVES = 5;
/** Lo que se espera a que el micrófono se abra (incluye el permiso del navegador). */
const START_MS = 20_000;
/** Nadie habla más que esto de una vez: el micrófono no se queda abierto. */
const MAX_MS = 20_000;
/** Tras soltar, lo que se espera la transcripción definitiva. */
const FINAL_MS = 3000;

export type Silence = 'permiso' | 'permiso_dado' | 'silencio' | 'sin_red' | 'microfono' | 'ocupado' | 'no_disponible' | 'fallo';
export type Outcome =
  | { kind: 'oido'; text: string; alternatives: string[] }
  | { kind: 'nada'; why: Silence }
  | { kind: 'cancelado' };

export interface ListenEvents {
  /** El micrófono ya está abierto. */
  onStart?(): void;
  /** Lo que va entendiendo. */
  onText?(text: string): void;
  /** Una sola vez, pase lo que pase. A partir de aquí el micrófono está cerrado. */
  onEnd(o: Outcome): void;
}
export interface Listening {
  /** Ha terminado de hablar: se cierra el micrófono y se espera la frase. */
  stop(): void;
  /** Se descarta todo. */
  cancel(): void;
}

/** Qué decir cuando no se ha oído nada. */
export const SILENCE_TEXT: Record<Silence, string> = {
  permiso: 'No tengo permiso para usar el micrófono. Actívalo en los ajustes de este sitio o del teléfono, o escríbelo.',
  permiso_dado: 'Listo. Ahora mantén pulsado y habla.',
  silencio: 'No te he oído. Mantén pulsado mientras hablas y suelta al terminar.',
  sin_red: 'Sin conexión no puedo entender tu voz. Escríbelo.',
  microfono: 'No encuentro el micrófono. Quizá lo esté usando otra aplicación.',
  ocupado: 'El micrófono está ocupado. Espera un momento y prueba otra vez.',
  no_disponible: 'Este dispositivo no sabe escuchar en español desde aquí. Escríbelo, o usa el micrófono de tu teclado.',
  fallo: 'No he podido escucharte. Prueba otra vez o escríbelo.',
};

// ------------------------------------------------------------- quien escucha

interface Hooks {
  started(): void;
  /** `texts`: la mejor transcripción y las demás. */
  heard(texts: string[], final: boolean): void;
  failed(why: Silence): void;
  ended(): void;
}
interface Ear {
  open(h: Hooks): void;
  /** Deja de grabar y entrega lo oído. */
  stop(): void;
  /** Cierra ya, sin entregar nada. Se llama siempre al terminar. */
  close(): void;
}

interface WebResult {
  isFinal: boolean;
  length: number;
  [i: number]: { transcript: string };
}
interface WebRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: { results: ArrayLike<WebResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type WebRecognitionClass = new () => WebRecognition;

const webClass = (): WebRecognitionClass | undefined => {
  const w = globalThis as unknown as { SpeechRecognition?: WebRecognitionClass; webkitSpeechRecognition?: WebRecognitionClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const WEB_ERRORS: Record<string, Silence> = {
  'not-allowed': 'permiso',
  'service-not-allowed': 'permiso',
  'audio-capture': 'microfono',
  network: 'sin_red',
  'no-speech': 'silencio',
  'language-not-supported': 'no_disponible',
};

/** Junta los trozos de una frase. Algún Android repite el anterior dentro del siguiente. */
function joinResults(results: ArrayLike<WebResult>): { texts: string[]; final: boolean } {
  const list = Array.from(results).filter((r) => r.length > 0);
  const last = list.at(-1);
  if (!last) return { texts: [], final: false };
  let before = '';
  const now = last[0]!.transcript.trim();
  for (const r of list.slice(0, -1)) {
    const t = r[0]!.transcript.trim();
    before = t.toLowerCase().startsWith(before.toLowerCase()) ? t : `${before} ${t}`.trim();
  }
  if (now.toLowerCase().startsWith(before.toLowerCase())) before = '';
  const texts = Array.from({ length: last.length }, (_, i) => `${before} ${last[i]!.transcript}`.replace(/\s+/g, ' ').trim());
  return { texts, final: last.isFinal };
}

function webEar(Recognition: WebRecognitionClass): Ear {
  const r = new Recognition();
  r.lang = LISTEN_LANG;
  r.continuous = false;
  r.interimResults = true;
  r.maxAlternatives = MAX_ALTERNATIVES;
  return {
    open(h) {
      r.onstart = () => h.started();
      r.onresult = (e) => {
        const { texts, final } = joinResults(e.results);
        h.heard(texts, final);
      };
      r.onerror = (e) => h.failed(WEB_ERRORS[e.error] ?? 'fallo');
      r.onend = () => h.ended();
      r.start();
    },
    stop: () => r.stop(),
    close() {
      r.onstart = r.onresult = r.onerror = r.onend = null;
      r.abort();
    },
  };
}

const NATIVE_ERRORS: Record<string, Silence> = {
  INSUFFICIENT_PERMISSIONS: 'permiso',
  AUDIO: 'microfono',
  NETWORK: 'sin_red',
  NETWORK_TIMEOUT: 'sin_red',
  SERVER: 'sin_red',
  SERVER_DISCONNECTED: 'sin_red',
  NO_MATCH: 'silencio',
  SPEECH_TIMEOUT: 'silencio',
  RECOGNIZER_BUSY: 'ocupado',
  UNKNOWN_12: 'no_disponible', // ERROR_LANGUAGE_NOT_SUPPORTED
  UNKNOWN_13: 'no_disponible', // ERROR_LANGUAGE_UNAVAILABLE
};
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function nativeEar(): Ear {
  let closed = false;
  let opened = false;
  let session: number | undefined;
  const handles: PluginListenerHandle[] = [];
  const release = () => handles.splice(0).forEach((x) => void x.remove());

  async function open(h: Hooks): Promise<void> {
    if (!(await Native.available()).available) return h.failed('no_disponible');
    if ((await Native.checkPermissions()).speechRecognition !== 'granted') {
      const asked = (await Native.requestPermissions()).speechRecognition;
      // El aviso del sistema se ha llevado el dedo del botón: se le pide que pulse de nuevo.
      return h.failed(asked === 'granted' ? 'permiso_dado' : 'permiso');
    }
    handles.push(
      await Native.addListener('partialResults', (e) => session !== undefined && e.matches?.length && h.heard(e.matches, false)),
      await Native.addListener('error', (e) => e.sessionId === session && h.failed(NATIVE_ERRORS[e.code] ?? 'fallo')),
      await Native.addListener('listeningState', (e) => {
        if (e.state === 'startingListening') session = e.sessionId;
        else if (e.sessionId !== session) return;
        else if (e.state === 'started') h.started();
        else if (e.state === 'stopped') h.ended();
      }),
    );
    if (closed) return release();
    opened = true;
    const go = () => Native.start({ language: LISTEN_LANG, maxResults: MAX_ALTERNATIVES, partialResults: true, popup: false });
    try {
      await go();
    } catch (e) {
      // La escucha anterior aún se está cerrando.
      if (closed || !/already running/i.test(String((e as Error)?.message))) throw e;
      await wait(400);
      if (!closed) await go();
    }
    if (closed) void Native.forceStop({ timeout: 0 }).catch(() => undefined);
  }
  return {
    open: (h) => void open(h).catch(() => h.failed('fallo')),
    stop: () => void Native.stop().catch(() => undefined),
    close() {
      closed = true;
      release();
      if (opened) void Native.forceStop({ timeout: 0 }).catch(() => undefined);
    },
  };
}

// ----------------------------------------------------------------- escuchar

/** Cómo puede escuchar este dispositivo; null si solo se puede escribir. */
export function listenKind(): 'nativo' | 'navegador' | null {
  if (Capacitor.isNativePlatform()) return 'nativo';
  return webClass() ? 'navegador' : null;
}

let active: Listening | null = null;
/** ¿Hay un micrófono abierto (o abriéndose)? */
export const isListening = (): boolean => active !== null;

/** Abre el micrófono. Llamar siempre desde un gesto del jugador. */
export function listen(ev: ListenEvents): Listening {
  active?.cancel();
  const kind = listenKind();
  if (!kind) {
    ev.onEnd({ kind: 'nada', why: 'no_disponible' });
    return { stop() {}, cancel() {} };
  }

  let ear: Ear | null = null;
  let texts: string[] = [];
  let why: Silence | null = null;
  let started = false;
  let stopping = false;
  let over = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const after = (ms: number, fn: () => void) => {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  };

  const finish = (o: Outcome) => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', hidden);
    window.removeEventListener('pagehide', cancel);
    if (active === self) active = null;
    try {
      ear?.close();
    } catch {
      /* ya estaba cerrado */
    }
    ev.onEnd(o);
  };
  /** Con lo que haya: si algo se entendió, vale aunque el servicio se haya cortado. */
  const settle = () => {
    const all = [...new Set(texts.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean))];
    if (all.length) finish({ kind: 'oido', text: all[0]!, alternatives: all.slice(1, MAX_ALTERNATIVES) });
    else finish({ kind: 'nada', why: why ?? 'silencio' });
  };
  const cancel = () => finish({ kind: 'cancelado' });
  /** Móvil bloqueado u otra aplicación delante. */
  const hidden = () => document.visibilityState === 'hidden' && cancel();
  const stop = () => {
    if (over || stopping) return;
    stopping = true;
    // Soltó antes de que se abriera: no hay nada que oír, y no debe abrirse después.
    if (!started) return finish({ kind: 'nada', why: 'silencio' });
    after(FINAL_MS, settle);
    try {
      ear?.stop();
    } catch {
      settle();
    }
  };
  const self: Listening = { stop, cancel };
  active = self;
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('pagehide', cancel);
  after(START_MS, () => {
    why = 'fallo';
    settle();
  });

  const hooks: Hooks = {
    started() {
      if (over || started) return;
      started = true;
      after(MAX_MS, stop);
      ev.onStart?.();
    },
    heard(list, final) {
      if (over || !list.some((t) => t.trim())) return;
      hooks.started();
      texts = list;
      ev.onText?.(list[0]!.trim());
      // Definitivo y ya soltó: no hace falta esperar más.
      if (final && stopping) settle();
    },
    failed(w) {
      if (over) return;
      why = w;
      settle();
    },
    ended: settle,
  };
  try {
    ear = kind === 'nativo' ? nativeEar() : webEar(webClass()!);
    ear.open(hooks);
  } catch {
    why = 'fallo';
    settle();
  }
  return self;
}
