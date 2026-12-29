import { useState } from 'react';
import { shortName } from '../../components/Face';
import { DocumentView } from '../../components/DocumentView';
import { LondonMap } from '../../components/LondonMap';
import { Sheet } from '../../components/Sheet';
import type { PlayerView } from '../../engine/table/views';
import type { Send } from './PlayerApp';

/** Teorías de toda la mesa. El juego no dice si acertáis. */
export function Theories({ view, send }: { view: PlayerView; send: Send }) {
  const [text, setText] = useState('');
  const [linking, setLinking] = useState<string | null>(null);
  const me = view.me!.id;
  const name = (id: string) => (id === me ? 'Tú' : shortName(view.party.find((p) => p.id === id)?.name ?? ''));
  const open = view.theories.find((t) => t.id === linking);
  const common = view.clues.filter((c) => c.knownBy.length >= view.party.length);
  const add = () => void send({ t: 'teoria', text }).then((ok) => ok && setText(''));

  return (
    <>
      <p className="muted small">¿Qué creéis que ha pasado? Todos veis lo mismo. El juego no os dirá si acertáis.</p>
      <textarea className="short" maxLength={240} aria-label="Tu teoría" placeholder="Wren escribió la nota él mismo, porque…" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn primary small" disabled={text.trim().length < 3} onClick={add}>Clavarla en el tablero</button>
        {view.theories.length > 0 && <button className="btn ghost small" onClick={() => void send({ t: 'ver_teorias' })}>Verlas en el tablero</button>}
      </div>
      <p className="small muted">También puedes decirle a tu móvil: «Mi teoría es que…».</p>
      {view.theories.map((t) => (
        <article key={t.id} className="card theory">
          <p>{t.text}</p>
          <div className="small muted">{t.by === me ? 'Propuesta tuya' : `La propone ${name(t.by)}`}{t.believe.length > 0 && ` · Lo creen: ${t.believe.map(name).join(', ')}`}{t.doubt.length > 0 && ` · Lo dudan: ${t.doubt.map(name).join(', ')}`}</div>
          {t.clues.length > 0 && (
            <div className="chips" style={{ marginTop: 10 }}>
              {t.clues.map((c) => <button key={c.id} className="chip mini on" aria-label={`Quitar el hilo a ${c.name}`} onClick={() => void send({ t: 'hilo', theory: t.id, clue: c.id, on: false })}>{c.name} ✕</button>)}
            </div>
          )}
          <div className="row" style={{ marginTop: 10 }}>
            {([['creo', 'Lo creo', t.believe], ['dudo', 'Lo dudo', t.doubt]] as const).map(([v, label, who]) => (
              <button key={v} className={`chip ${who.includes(me) ? 'on' : ''}`} aria-pressed={who.includes(me)} onClick={() => void send({ t: 'juicio', theory: t.id, vote: who.includes(me) ? null : v })}>{label}</button>
            ))}
            <button className="chip" onClick={() => setLinking(t.id)}>Unir pista…</button>
            {(t.by === me || !t.believe.length) && <button className="chip" onClick={() => void send({ t: 'quitar_teoria', theory: t.id })}>Retirar</button>}
          </div>
        </article>
      ))}
      {open && (
        <Sheet title="¿Qué pista la sostiene?" onClose={() => setLinking(null)}>
          <p className="muted small">Solo salen las que conoce toda la mesa. Las tuyas, enséñalas antes en «Pistas».</p>
          <div className="stack">
            {common.filter((c) => !open.clues.some((x) => x.id === c.id)).map((c) => (
              <button key={c.id} className="btn block" onClick={() => void send({ t: 'hilo', theory: open.id, clue: c.id, on: true }).then((ok) => ok && setLinking(null))}>{c.name}</button>
            ))}
            {!common.length && <p>Todavía no hay ninguna pista de todos.</p>}
          </div>
        </Sheet>
      )}
    </>
  );
}

/** Dónde estáis, qué día es y qué ha dicho cada uno. */
export function Agenda({ view }: { view: PlayerView }) {
  const [paper, setPaper] = useState<PlayerView['agenda'][number]['doc'] | null>(null);
  return (
    <>
      <p style={{ margin: '4px 0 12px' }}><b className="cap">{view.date}</b> · {view.time}</p>
      {view.map.length > 0 && <LondonMap places={view.map} />}
      <div className="section-label">Hasta ahora</div>
      <ul className="agenda">
        {view.agenda.map((e, i) => <li key={i} className={e.kind}><small>{e.when}</small>{e.doc ? <button className="link" onClick={() => setPaper(e.doc)}>{e.text}</button> : e.text}</li>)}
      </ul>
      <div className="section-label">Lo que os han dicho</div>
      {!view.notebook.length && <p className="muted small">Pregunta a quien te encuentres. Lo que conteste se apunta aquí solo.</p>}
      {view.notebook.map((n) => (
        <details key={n.id} className="place">
          <summary><b>{n.name}</b>{n.offended && <span className="badge burdeos">Ofendido con vosotros</span>}</summary>
          {n.said.map((x, i) => (
            <div key={i} className="said">
              <small>Sobre «{x.topic}»</small>
              {x.lines.map((l, k) => <p key={k}>{l}</p>)}
            </div>
          ))}
        </details>
      ))}
      {paper && (
        <Sheet title="La prensa" onClose={() => setPaper(null)}>
          <DocumentView doc={paper} />
        </Sheet>
      )}
    </>
  );
}
