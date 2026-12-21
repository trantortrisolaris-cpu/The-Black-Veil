import { useState } from 'react';
import { useGame } from '../../app/store';
import { DocumentView } from '../../components/DocumentView';
import { Sheet } from '../../components/Sheet';
import { getClue, investigatorName, render } from '../../engine/narrative/campaign';
import { shareClue } from '../../engine/state/engine';
import type { EvidenceStatus } from '../../engine/state/schema';

const STATUS: Record<EvidenceStatus, { label: string; cls: string }> = {
  descubierta: { label: 'Descubierta', cls: '' },
  analizada: { label: 'Analizada', cls: 'laton' },
  compartida: { label: 'Compartida', cls: 'verde' },
  malinterpretada: { label: 'Malinterpretada', cls: 'burdeos' },
};

/**
 * Registro de evidencias. Solo muestra lo visible para jugadores: lo que la
 * pista demuestra «realmente» y su tipo (esencial, señuelo…) son notas del máster.
 */
export function EvidenceView() {
  const { game, campaign, commit, run } = useGame();
  const [doc, setDoc] = useState<string | null>(null);
  const entries = Object.entries(game.evidence).sort((a, b) => a[1].minute - b[1].minute);
  const docs = [campaign.invitationDocument, ...entries.map(([id]) => getClue(campaign, id).document).filter((d): d is string => Boolean(d))];

  return (
    <div className="screen">
      <h2>Documentos</h2>
      <div className="action-list">
        {[...new Set(docs)].map((d) => (
          <button key={d} className="action" onClick={() => setDoc(d)}>
            <span className="ico">✉</span>
            <span className="txt">{campaign.documents.find((x) => x.id === d)?.title}</span>
          </button>
        ))}
      </div>

      <h2 style={{ marginTop: 24 }}>Pistas ({entries.length})</h2>
      {entries.length === 0 && <p className="muted">Todavía no habéis encontrado nada. Examinad la escena.</p>}
      {entries.map(([id, e]) => {
        const clue = getClue(campaign, id);
        const levels = [clue.levels.base, e.detail !== 'base' ? clue.levels.detalle : undefined, e.detail === 'critico' ? clue.levels.critico : undefined].filter(Boolean) as string[];
        const st = STATUS[e.status];
        return (
          <div key={id} className="card">
            <div className="row">
              <strong style={{ flex: 1 }}>{clue.name}</strong>
              <span className={`badge ${st.cls}`}>{st.label}</span>
            </div>
            <div className="small muted">{clue.location}</div>
            {levels.map((t, i) => (
              <p key={i} style={{ marginTop: 8, marginBottom: 0 }}>{render(t, game)}</p>
            ))}
            <div className="small muted" style={{ marginTop: 8 }}>
              La conocen: {e.knownBy.map((k) => investigatorName(game, k)).join(', ')}
            </div>
            <div className="row" style={{ marginTop: 8 }}>
              {clue.document && (
                <button className="btn ghost small" onClick={() => setDoc(clue.document!)}>Ver documento</button>
              )}
              {e.status !== 'compartida' && (
                <button className="btn ghost small" onClick={() => { const n = run(() => shareClue(game, id)); if (n) commit(n); }}>
                  Compartir con el grupo
                </button>
              )}
            </div>
          </div>
        );
      })}
      {doc && (
        <Sheet onClose={() => setDoc(null)}>
          <DocumentView id={doc} campaign={campaign} game={game} />
        </Sheet>
      )}
    </div>
  );
}
