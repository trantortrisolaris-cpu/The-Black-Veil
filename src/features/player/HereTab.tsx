import { useState } from 'react';
import { DocumentView } from '../../components/DocumentView';
import { Panorama } from '../../components/Panorama';
import { Sheet } from '../../components/Sheet';
import { getCampaign, getScene } from '../../engine/narrative/campaign';
import type { PlayerActionView, PlayerView } from '../../engine/table/views';
import type { Send } from './PlayerApp';

/** Dónde estás, qué tienes cerca y qué le pides al máster. */
export function HereTab({ view, send }: { view: PlayerView; send: Send }) {
  const [look, setLook] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [letter, setLetter] = useState(false);
  const zone = view.party.find((p) => p.id === view.me!.id)?.zone;
  const here = view.places.filter((p) => p.here);
  const scene = getScene(getCampaign(view.campaign), view.sceneId);
  const place = view.places.find((p) => p.id === open);

  if (view.phase === 'introduccion')
    return (
      <>
        <h2>Antes de empezar</h2>
        <p>Preséntate a la mesa: nombre, aspecto, a qué te dedicas y por qué has venido. Tu secreto está en <b>Privado</b>; tú decides cuándo sale.</p>
        {view.invitation && (
          <>
            <p>Esta carta es la que te ha traído hasta aquí:</p>
            <DocumentView doc={view.invitation} />
          </>
        )}
      </>
    );

  return (
    <>
      <h2 className="scene-title">{view.beatTitle}</h2>
      {view.requests.length > 0 && (
        <div className="asked">
          {view.requests.map((r) => (
            <div key={r.id}>
              <span>
                <b>{r.kind === 'susurro' ? 'En secreto: ' : ''}{r.ref ? labelOf(view, r.ref.owner, r.ref.action) : r.text}</b>
                <small>El máster lo está pensando…</small>
              </span>
              <button className="icon-btn" aria-label="Retirar la petición" onClick={() => void send({ t: 'retirar', request: r.id })}>✕</button>
            </div>
          ))}
        </div>
      )}

      {view.beatActions.length > 0 && (
        <>
          <div className="section-label">¿Qué haces?</div>
          <Actions list={view.beatActions} send={send} />
        </>
      )}

      {view.exploration && (
        <>
          <div className="section-label">Mueve tu ficha</div>
          <div className="row">
            {view.zones.map((z) => (
              <button key={z.id} className={`chip ${z.id === zone ? 'on' : ''}`} disabled={!z.open || view.frozen || z.id === zone} onClick={() => void send({ t: 'mover', zone: z.id })}>
                {z.label}
              </button>
            ))}
          </div>
          {view.frozen && <p className="small muted">El máster ha detenido el movimiento.</p>}
          {view.hasPanorama && scene.panorama && (
            <button className="btn block" style={{ marginTop: 12 }} onClick={() => setLook(true)}>Mirar alrededor</button>
          )}
          <div className="section-label">Tienes cerca</div>
          {here.map((p) => (
            <details key={p.id} className="place">
              <summary>
                <b>{p.label}</b>
                {p.actions.length > 0 && p.actions.every((a) => a.done) && <span className="badge">visto</span>}
              </summary>
              <p>{p.description}</p>
              <Actions list={p.actions} send={send} />
            </details>
          ))}
          {!here.length && <p className="muted">Aquí no hay nada que llame la atención.</p>}
        </>
      )}

      <div className="section-label">Otra cosa</div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) void send({ t: 'libre', text }).then((ok) => ok && setText(''));
        }}
      >
        <textarea className="short" maxLength={600} placeholder="Escribe con tus palabras lo que intentas hacer…" aria-label="Lo que intentas hacer" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn block" disabled={!text.trim()}>Proponérselo al máster</button>
      </form>
      {view.invitation && <button className="link center" style={{ marginTop: 16 }} onClick={() => setLetter(true)}>Releer la carta de Wren</button>}

      {letter && view.invitation && <Sheet onClose={() => setLetter(false)}><DocumentView doc={view.invitation} /></Sheet>}
      {look && scene.panorama && (
        <div className="fullscreen">
          <Panorama
            art={scene.panorama.art}
            start={scene.panorama.start}
            label={scene.title}
            elements={view.places.filter((p) => p.x !== undefined).map((p) => ({ id: p.id, label: p.label, view: { x: p.x!, y: p.y! } }))}
            examined={new Set(view.places.filter((p) => p.actions.some((a) => a.done)).map((p) => p.id))}
            onSelect={setOpen}
          />
          <button className="btn close-look" onClick={() => setLook(false)}>Dejar de mirar</button>
        </div>
      )}
      {place && (
        <Sheet title={place.label} art={`elementos/${place.id}`} onClose={() => setOpen(null)}>
          <p>{place.description}</p>
          {place.here ? (
            <Actions list={place.actions} send={(i) => send(i).then((ok) => { if (ok) setOpen(null); return ok; })} />
          ) : (
            <button className="btn primary block" onClick={() => void send({ t: 'mover', zone: place.zone! })}>Acercarme ({view.zones.find((z) => z.id === place.zone)?.label})</button>
          )}
        </Sheet>
      )}
    </>
  );
}

function labelOf(view: PlayerView, owner: string, action: string): string {
  const list = [...view.beatActions, ...view.places.flatMap((p) => p.actions)];
  return list.find((a) => a.ref.owner === owner && a.ref.action === action)?.label ?? 'Tu petición';
}

function Actions({ list, send }: { list: PlayerActionView[]; send: Send }) {
  if (!list.length) return null;
  return (
    <div className="action-list">
      {list.map((a) => (
        <button key={`${a.ref.owner}/${a.ref.action}`} className={`action ${a.done ? 'done' : ''}`} disabled={!a.enabled || a.asked} onClick={() => void send({ t: 'pedir', ref: a.ref })}>
          <span className="txt">
            {a.label}
            <small>{a.asked ? 'Pedido al máster' : a.enabled ? a.hint : a.reason}</small>
          </span>
        </button>
      ))}
    </div>
  );
}
