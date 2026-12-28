import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { PlayerView } from '../../engine/table/views';
import { listen, listenKind, SILENCE_TEXT, type Listening, type Silence } from '../../services/listen';
import { hush } from '../../services/voice';
import '../../styles/speak.css';
import type { Send } from './PlayerApp';

const NOTICE_KEY = 'tbv:voz-aviso';
/** Menos que esto es un toque: se queda escuchando hasta el siguiente. */
const TAP_MS = 350;
/** Hay que subir el dedo esto por encima del botón para revisar antes de enviar. */
const REVIEW_PX = 36;
/** Cabe de sobra en el límite del intent (600). */
const MAX_TEXT = 500;
const REPLY_MS = 15_000;
/** Por mucho que se mantenga pulsado, pasado este tiempo ya no se vuelve a escuchar. */
const HOLD_MS = 60_000;

const buzz = (pattern: number | number[]) => void navigator.vibrate?.(pattern);
const noticed = () => localStorage.getItem(NOTICE_KEY) === 'si';

interface Heard {
  text: string;
  alternatives: string[];
}
/** quieto → abriendo → oyendo → cerrando → quieto. `pausa`: ya hay frase, pero sigue pulsando. */
type Phase = 'quieto' | 'abriendo' | 'oyendo' | 'cerrando' | 'pausa';

/** «Mantén pulsado para hablar», lo que se ha entendido y la respuesta. Va encima de las pestañas o dentro de una hoja. */
export function SpeakBar({ view, send }: { view: PlayerView; send: Send }) {
  const [kind] = useState(listenKind);
  const [phase, setPhase] = useState<Phase>('quieto');
  const [holding, setHolding] = useState(false);
  const [away, setAway] = useState(false);
  const [live, setLive] = useState('');
  const [notice, setNotice] = useState(false);
  const [problem, setProblem] = useState<Silence | null>(null);
  /** Texto que se está escribiendo; null si el campo está cerrado. */
  const [draft, setDraft] = useState<string | null>(null);
  const [sent, setSent] = useState<{ text: string; after: number } | null>(null);
  const reply = view.reply;
  const replyN = reply?.n ?? -1;
  // Al volver a la mesa no se repite una respuesta vieja, salvo que espere contestación.
  const [closed, setClosed] = useState(() => (reply && !reply.options.length ? reply.n : -1));
  const field = useRef<HTMLInputElement>(null);

  // Lo que dura una pulsación vive fuera del dibujo.
  const g = useRef<{ ear: Listening | null; down: number; byPointer: boolean; hold: boolean; review: boolean; parts: Heard | null; retry: boolean }>({
    ear: null, down: 0, byPointer: false, hold: false, review: false, parts: null, retry: false,
  }).current;
  useEffect(() => () => {
    g.hold = false;
    g.ear?.cancel();
  }, [g]);

  const waiting = sent !== null && replyN === sent.after;
  const open = reply && replyN !== closed && !waiting ? reply : null;
  useEffect(() => {
    if (!open || open.options.length) return;
    const t = setTimeout(() => setClosed(open.n), REPLY_MS);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => setSent(null), 6000);
    return () => clearTimeout(t);
  }, [waiting, sent]);

  const say = async (h: Heard) => {
    const text = h.text.trim().slice(0, MAX_TEXT);
    if (!text) return;
    setDraft(null);
    setProblem(null);
    setSent({ text, after: replyN });
    const ok = await send({ t: 'decir', text, alternatives: h.alternatives.map((a) => a.slice(0, MAX_TEXT)).slice(0, 5) });
    // Si no ha llegado, no se pierde lo dicho.
    if (!ok) {
      setSent(null);
      setDraft(text);
    }
  };

  const write = (text = '') => {
    setProblem(null);
    setNotice(false);
    setDraft(text);
    setTimeout(() => field.current?.focus(), 0);
  };

  const done = () => {
    const h = g.parts;
    g.parts = null;
    g.ear = null;
    setPhase('quieto');
    setLive('');
    setAway(false);
    setHolding(false);
    if (!h) return;
    if (g.review) write(h.text);
    else void say(h);
  };

  const start = () => {
    hush(); // que el micrófono no oiga al propio móvil
    setProblem(null);
    setPhase('abriendo');
    const before = g.parts;
    const join = (t: string) => (before ? `${before.text} ${t}` : t);
    g.ear = listen({
      onStart: () => {
        setPhase('oyendo');
        if (!before) buzz(25);
      },
      onText: (t) => setLive(join(t)),
      onEnd: (o) => {
        g.ear = null;
        if (o.kind === 'oido') {
          g.parts = { text: join(o.text), alternatives: o.alternatives.map(join) };
          // El sistema corta en cada pausa; mientras siga pulsando, aún no ha terminado.
          if (g.hold && Date.now() - g.down < HOLD_MS) return start();
        }
        if (o.kind === 'cancelado') {
          g.parts = null;
          g.hold = false;
        } else if (o.kind === 'nada' && !g.parts) {
          buzz([15, 50, 15]);
          g.retry = o.why === 'permiso' && g.hold && Date.now() - g.down < TAP_MS;
          setProblem(o.why);
          g.hold = false;
        } else if (g.hold) return setPhase('pausa');
        else buzz(15);
        done();
      },
    });
  };

  const begin = () => {
    if (!noticed()) return setNotice(true);
    if (phase !== 'quieto') return;
    g.review = false;
    g.parts = null;
    setSent(null);
    setDraft(null);
    if (open && !open.options.length) setClosed(open.n);
    start();
  };
  const finish = (review = false) => {
    g.hold = false;
    g.review = review;
    if (g.ear) {
      setPhase('cerrando');
      g.ear.stop();
    } else if (phase !== 'quieto') done();
  };
  const discard = () => {
    g.hold = false;
    g.parts = null;
    if (g.ear) g.ear.cancel();
    else done();
  };

  // --- Dedo: mantener, o un toque para empezar y otro para terminar.
  const tooFar = (e: PointerEvent) => e.clientY < e.currentTarget.getBoundingClientRect().top - REVIEW_PX;
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    g.byPointer = true;
    g.retry = false;
    if (phase !== 'quieto') return finish();
    if (!noticed()) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    g.down = Date.now();
    g.hold = true;
    setHolding(true);
    begin();
  };
  const release = (e: PointerEvent<HTMLButtonElement>) => {
    if (!g.hold) return setHolding(false);
    g.hold = false;
    setHolding(false);
    if (Date.now() - g.down >= TAP_MS) finish(tooFar(e));
  };
  const onPointerCancel = () => {
    setHolding(false);
    if (g.hold) discard();
  };
  // --- Teclado y lectores de pantalla: solo llega el clic.
  const onClick = () => {
    const pointer = g.byPointer;
    g.byPointer = false;
    if (!noticed()) return setNotice(true);
    if (pointer) {
      // Hay navegadores que solo abren el micrófono al levantar el dedo.
      if (g.retry) begin();
      g.retry = false;
      return;
    }
    if (phase === 'quieto') begin();
    else finish();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
    if (e.key === 'Escape' && phase !== 'quieto') discard();
  };

  const busy = phase !== 'quieto';
  const label = phase === 'abriendo' ? 'Un momento…' : phase === 'cerrando' ? 'Entendiendo…' : phase === 'pausa' ? 'Suelta para enviarlo' : phase === 'oyendo' ? (!holding ? 'Te escucho. Toca al terminar' : away ? 'Suelta para revisarlo' : 'Te escucho. Suelta al terminar') : 'Mantén pulsado para hablar';
  const typing = draft !== null || !kind;

  return (
    <section className={`speak ${phase}`} aria-label="Hablar con el juego">
      {notice && (
        <div className="speak-card" role="alertdialog" aria-label="Antes de usar el micrófono">
          <p>
            Tu voz la convierte en texto el sistema de tu {kind === 'nativo' ? 'teléfono' : 'navegador'}, que puede enviar el audio a su proveedor (Google, Apple…); el juego no la graba, solo recibe el texto.
          </p>
          <div className="speak-row">
            <button className="btn small primary" autoFocus onClick={() => { localStorage.setItem(NOTICE_KEY, 'si'); setNotice(false); }}>De acuerdo</button>
            <button className="btn small ghost" onClick={() => write()}>Prefiero escribir</button>
          </div>
        </div>
      )}

      {busy && (
        <div className="speak-card live">
          <p className="speak-live" aria-live="off">{live || (phase === 'abriendo' ? 'Abriendo el micrófono…' : 'Di qué haces. Por ejemplo: «miro por la ventana».')}</p>
          {holding ? (
            <small className={away ? 'on' : ''}>{away ? 'Podrás corregirlo antes de enviarlo.' : 'Sube el dedo si quieres revisarlo antes de enviarlo.'}</small>
          ) : (
            <div className="speak-row">
              <button className="link" onClick={() => finish(true)}>Revisar antes de enviar</button>
              <button className="link" onClick={discard}>Descartar</button>
            </div>
          )}
        </div>
      )}

      {!busy && !notice && problem && (
        <div className="speak-card" role="status">
          <Close onClick={() => setProblem(null)} />
          <p>{SILENCE_TEXT[problem]}</p>
          {problem !== 'permiso_dado' && !typing && <button className="link" onClick={() => write()}>Escribirlo</button>}
        </div>
      )}

      {!busy && !notice && !problem && waiting && draft === null && (
        <div className="speak-card" role="status">
          <Close onClick={() => setSent(null)} />
          <p className="speak-heard">«{sent.text}» <button className="link" onClick={() => write(sent.text)}>Corregir</button></p>
          {view.director === 'humano' && <p>Se lo he dicho al máster.</p>}
        </div>
      )}

      {!busy && !notice && !problem && open && draft === null && (
        <div className="speak-card" role="status">
          <Close onClick={() => setClosed(open.n)} />
          {open.heard && (
            <p className="speak-heard">
              He entendido: «{open.heard}» <button className="link" onClick={() => write(open.heard)}>Corregir</button>
            </p>
          )}
          <p>{open.text}</p>
          {open.options.length > 0 && (
            <div className="speak-options">
              {open.options.map((o) => (
                <button key={o.id} className="btn small" onClick={() => { setClosed(open.n); void send({ t: 'escoger', option: o.id }).then((ok) => !ok && setClosed(-1)); }}>{o.label}</button>
              ))}
              <button className="link" onClick={() => setClosed(open.n)}>Nada de eso</button>
            </div>
          )}
        </div>
      )}

      {typing && !busy ? (
        <form className="speak-row" onSubmit={(e) => { e.preventDefault(); void say({ text: draft ?? '', alternatives: [] }); }}>
          <input
            type="text"
            ref={field}
            value={draft ?? ''}
            maxLength={MAX_TEXT}
            enterKeyHint="send"
            autoComplete="off"
            aria-label="Escribe qué haces"
            placeholder={kind ? '¿Qué haces?' : 'Escribe, o dicta con tu teclado'}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="btn primary speak-send" disabled={!draft?.trim()}>Decir</button>
          {kind && <button type="button" className="icon-btn" aria-label="Volver a hablar" onClick={() => setDraft(null)}><Mic /></button>}
        </form>
      ) : (
        <div className="speak-row">
          <button
            type="button"
            className="speak-main"
            aria-pressed={busy}
            aria-label={busy ? label : 'Hablar: mantén pulsado, o toca para empezar y otra vez para terminar'}
            onPointerDown={onPointerDown}
            onPointerMove={(e) => g.hold && setAway(tooFar(e))}
            onPointerUp={release}
            onPointerCancel={onPointerCancel}
            onClick={onClick}
            onKeyDown={onKeyDown}
            onContextMenu={(e) => e.preventDefault()}
          >
            <Mic />
            <span>{label}</span>
          </button>
          {!busy && <button type="button" className="icon-btn speak-write" aria-label="Escribirlo en vez de hablar" onClick={() => write()}>✎</button>}
        </div>
      )}
    </section>
  );
}

const Close = ({ onClick }: { onClick: () => void }) => <button className="speak-close" aria-label="Cerrar" onClick={onClick}>✕</button>;

const Mic = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
  </svg>
);
