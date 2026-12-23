import { useEffect, useRef, useState } from 'react';
import { getCampaign } from '../../engine/narrative/campaign';
import type { PlayerView } from '../../engine/table/views';
import { artUrl } from '../../services/art';
import { audio } from '../../services/audio';
import { hush, narrate } from '../../services/voice';
import type { Send } from './PlayerApp';

/**
 * Un secreto llega como un sobre cerrado: se lee solo mientras se mantiene el
 * dedo encima, para que nadie lo vea de reojo. Una llamada hace sonar el móvil.
 */
export function Incoming({ view, send }: { view: PlayerView; send: Send }) {
  const next = view.messages.find((m) => !m.delivered);
  const [busy, setBusy] = useState(false);
  if (!next) return null;
  const done = () => {
    setBusy(true);
    void send({ t: 'abrir', message: next.id }).finally(() => setBusy(false));
  };
  return next.kind === 'llamada' ? <Call key={next.id} view={view} message={next} done={done} busy={busy} /> : <Envelope key={next.id} view={view} message={next} done={done} busy={busy} />;
}

type Props = { view: PlayerView; message: PlayerView['messages'][number]; done: () => void; busy: boolean };

function Envelope({ view, message, done, busy }: Props) {
  const [held, setHeld] = useState(false);
  const [read, setRead] = useState(false);
  const url = message.art ? artUrl(message.art) : undefined;
  useEffect(() => void navigator.vibrate?.([60, 90, 60, 90, 180]), []);
  const open = () => {
    setHeld(true);
    setRead(true);
  };
  return (
    <div className="incoming" role="dialog" aria-modal="true" aria-label="Mensaje secreto">
      <div
        className={`envelope ${held ? 'open' : ''}`}
        role="button"
        tabIndex={0}
        aria-pressed={held}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          open();
        }}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), held ? setHeld(false) : open())}
        onContextMenu={(e) => e.preventDefault()}
      >
        {held ? (
          <div className={`letter ${url ? 'with-art' : ''}`}>
            {url && <img src={url} alt={message.title} draggable={false} />}
            <h2>{message.title}</h2>
            <p>{message.body}</p>
          </div>
        ) : (
          <div className="sealed">
            <i aria-hidden="true">✦</i>
            <h2>Solo para {view.me!.name}</h2>
            <p>Que nadie mire. Mantén el dedo sobre la pantalla para leer.</p>
          </div>
        )}
      </div>
      <button className="btn primary block big" disabled={!read || busy} onClick={done}>{read ? 'Guardar silencio y seguir' : 'Primero, léelo'}</button>
    </div>
  );
}

function Call({ view, message, done, busy }: Props) {
  const [state, setState] = useState<'suena' | 'habla' | 'fin'>('suena');
  const alive = useRef(true);
  const url = artUrl('personajes/voz_telefono') ?? artUrl('elementos/telefono');

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      hush();
    };
  }, []);
  useEffect(() => {
    if (state !== 'suena') return;
    const ring = () => {
      audio.sting('telefono');
      navigator.vibrate?.([700, 250, 700]);
    };
    ring();
    const t = setInterval(ring, 5200);
    return () => clearInterval(t);
  }, [state]);

  const answer = async () => {
    audio.unlock();
    navigator.vibrate?.(0);
    setState('habla');
    await new Promise((r) => setTimeout(r, 1200));
    if (alive.current && message.speech) await narrate(message.speech, { cast: getCampaign(view.campaign).cast, mood: 'horror', names: view.names });
    if (alive.current) setState('fin');
  };

  return (
    <div className={`incoming call ${state}`} role="dialog" aria-modal="true" aria-label="Llamada">
      {url && <img className="call-art" src={url} alt="" />}
      <div className="call-text">
        {state === 'suena' && (<><h2>Tu teléfono está sonando</h2><p>Solo el tuyo.</p></>)}
        {state === 'habla' && (<><h2>Acércatelo al oído</h2><p>Nadie más puede oírlo.</p></>)}
        {state === 'fin' && (<><h2>La línea queda muerta</h2><p className="heard">{message.body}</p></>)}
      </div>
      {state === 'suena' && <button className="btn primary block big" onClick={() => void answer()}>Descolgar</button>}
      {state === 'habla' && <button className="btn danger block" onClick={() => { hush(); setState('fin'); }}>Colgar</button>}
      {state === 'fin' && (
        <div className="row">
          <button className="btn ghost" style={{ flex: 1 }} onClick={() => void answer()}>Oírlo otra vez</button>
          <button className="btn primary" style={{ flex: 1 }} disabled={busy} onClick={done}>Colgar</button>
        </div>
      )}
    </div>
  );
}
