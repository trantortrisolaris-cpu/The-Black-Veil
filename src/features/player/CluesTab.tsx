import { useState } from 'react';
import { DocumentView } from '../../components/DocumentView';
import { shortName } from '../../components/Face';
import { Sheet } from '../../components/Sheet';
import type { PlayerView } from '../../engine/table/views';
import type { DocumentContent } from '../../engine/table/table';
import { Agenda, Theories } from './Notebook';
import type { Send } from './PlayerApp';

const PARTS = [['pistas', 'Pistas'], ['teorias', 'Teorías'], ['agenda', 'Agenda']] as const;

/** Todo lo de investigar: lo que sabes tú, lo que creéis todos y lo que ha pasado. */
export function CluesTab({ view, send }: { view: PlayerView; send: Send }) {
  const [part, setPart] = useState<(typeof PARTS)[number][0]>('pistas');
  return (
    <>
      <div className="chips parts" role="tablist">
        {PARTS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={part === id} className={`chip ${part === id ? 'on' : ''}`} onClick={() => setPart(id)}>
            {label}{id === 'teorias' && view.theories.length > 0 && ` (${view.theories.length})`}
          </button>
        ))}
      </div>
      {part === 'pistas' && <Clues view={view} send={send} />}
      {part === 'teorias' && <Theories view={view} send={send} />}
      {part === 'agenda' && <Agenda view={view} />}
    </>
  );
}

/** Lo que sabe tu personaje. Enseñarlo es decisión tuya. */
function Clues({ view, send }: { view: PlayerView; send: Send }) {
  const [doc, setDoc] = useState<DocumentContent | null>(null);
  const [show, setShow] = useState<string | null>(null);
  const others = view.party.filter((p) => p.id !== view.me!.id);
  const sharing = view.clues.find((c) => c.id === show);

  return (
    <>
      <h2>Lo que sabes</h2>
      {!view.clues.length && <p className="muted">Todavía nada. Lo que descubras aparecerá aquí, y solo aquí.</p>}
      {view.clues.map((c) => {
        const alone = c.knownBy.length === 1;
        return (
          <article key={c.id} className="card clue">
            <div className="row">
              <strong style={{ flex: 1 }}>{c.name}</strong>
              {alone ? <span className="badge burdeos">Solo tú</span> : c.shared ? <span className="badge verde">Todos</span> : <span className="badge">{c.knownBy.length} lo sabéis</span>}
            </div>
            <div className="small muted">{c.location}</div>
            {c.text.map((t, i) => <p key={i}>{t}</p>)}
            <div className="row">
              {c.doc && <button className="btn ghost small" onClick={() => setDoc(c.doc!)}>Ver el documento</button>}
              {!c.shared && <button className="btn small" onClick={() => setShow(c.id)}>Enseñar…</button>}
            </div>
          </article>
        );
      })}
      {doc && <Sheet onClose={() => setDoc(null)}><DocumentView doc={doc} /></Sheet>}
      {sharing && (
        <Sheet title={`Enseñar: ${sharing.name}`} onClose={() => setShow(null)}>
          <p className="muted small">Quien la reciba la tendrá en su móvil. Nadie más se entera.</p>
          <div className="stack">
            {others.map((p) => (
              <button key={p.id} className="btn block" disabled={sharing.knownBy.includes(p.id)} onClick={() => void send({ t: 'mostrar', clue: sharing.id, to: p.id }).then((ok) => ok && setShow(null))}>
                Solo a {shortName(p.name)} {sharing.knownBy.includes(p.id) && <small>ya la conoce</small>}
              </button>
            ))}
            <button className="btn primary block" onClick={() => void send({ t: 'mostrar', clue: sharing.id, to: null }).then((ok) => ok && setShow(null))}>A toda la mesa</button>
          </div>
        </Sheet>
      )}
    </>
  );
}
