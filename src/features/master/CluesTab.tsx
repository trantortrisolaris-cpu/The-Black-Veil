import { useState } from 'react';
import { useGame } from '../../app/store';
import { DocumentView } from '../../components/DocumentView';
import { shortName } from '../../components/Face';
import { Sheet } from '../../components/Sheet';
import { investigatorName } from '../../engine/narrative/campaign';
import { discover, draft, shareClue } from '../../engine/state/engine';
import { clueText, documentContent, setStage } from '../../engine/table/table';

const TYPE: Record<string, string> = { esencial: 'Esencial', adicional: 'Adicional', senuelo: 'Señuelo', peligrosa: 'Peligrosa' };

/** Todas las pistas de la aventura, con la verdad detrás de cada una. */
export function CluesTab() {
  const { game, campaign, act } = useGame();
  const [doc, setDoc] = useState<string | null>(null);
  const found = campaign.clues.filter((c) => c.id in game.evidence);
  const rest = campaign.clues.filter((c) => !(c.id in game.evidence));
  const npcs = campaign.npcs;

  const give = (clue: string, id: string) =>
    act((g) => {
      if (g.evidence[clue]) return shareClue(g, clue, [id]);
      const s = draft(g);
      discover(s, campaign, clue, 'base', id);
      return s;
    });

  const card = (c: (typeof campaign.clues)[number]) => {
    const e = game.evidence[c.id];
    return (
      <details key={c.id} className="place">
        <summary>
          <b>{c.name}</b>
          <span className={`badge ${c.type === 'esencial' ? 'laton' : c.type === 'peligrosa' ? 'burdeos' : ''}`}>{TYPE[c.type]}</span>
        </summary>
        <p className="small muted">{c.location}{e ? ` · la conocen: ${e.knownBy.map((k) => shortName(investigatorName(game, k))).join(', ')}` : ''}</p>
        {clueText(game, campaign, c.id).map((t, i) => <p key={i}>{t}</p>)}
        <div className="gm-notes">
          <p><b>Demuestra:</b> {c.proves}</p>
          <p><b>No demuestra:</b> {c.doesNotProve}</p>
          {c.gmNotes && <p>{c.gmNotes}</p>}
        </div>
        <div className="row">
          <button className="btn small" onClick={() => act((g) => setStage(g, { kind: 'pista', id: c.id }))}>Enseñar en el tablero</button>
          {c.document && <button className="btn small ghost" onClick={() => setDoc(c.document!)}>Documento</button>}
          <select className="chip-select" aria-label={`Dar «${c.name}» a`} value="" onChange={(ev) => give(c.id, ev.target.value)}>
            <option value="">Dársela a…</option>
            {game.investigators.filter((i) => !e?.knownBy.includes(i.id)).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </div>
      </details>
    );
  };

  return (
    <>
      {game.table.theories.length > 0 && <button className="btn small" style={{ marginBottom: 14 }} onClick={() => act((g) => setStage(g, { kind: 'teorias' }))}>Enseñar las teorías en el tablero ({game.table.theories.length})</button>}
      <h2>Encontradas ({found.length})</h2>
      {found.map(card)}
      {!found.length && <p className="muted">Ninguna todavía.</p>}
      <h2 style={{ marginTop: 24 }}>Por encontrar ({rest.length})</h2>
      {rest.map(card)}
      <h2 style={{ marginTop: 24 }}>Personajes</h2>
      {npcs.map((n) => (
        <details key={n.id} className="place">
          <summary><b>{n.name}</b></summary>
          <p>{n.description}</p>
          <div className="gm-notes">
            <p><b>Habla:</b> {n.voice}</p>
            <p><b>Quiere:</b> {n.goal}</p>
            <p><b>Teme:</b> {n.fear}</p>
            <p><b>Sabe:</b> {n.knows.join('. ')}.</p>
            {n.lies.length > 0 && <p><b>Miente:</b> {n.lies.join(' ')}</p>}
            <p><b>Le convence:</b> {n.canChangeMind}</p>
          </div>
          <button className="btn small ghost" onClick={() => act((g) => setStage(g, { kind: 'arte', art: `personajes/${n.id}`, title: n.name }))}>Enseñar su retrato</button>
        </details>
      ))}
      {doc && (
        <Sheet onClose={() => setDoc(null)}>
          <DocumentView doc={documentContent(game, campaign, doc)} />
          <button className="btn primary block" style={{ marginTop: 12 }} onClick={() => act((g) => setStage(g, { kind: 'documento', id: doc })) && setDoc(null)}>Enseñar en el tablero</button>
        </Sheet>
      )}
    </>
  );
}
