import { useState } from 'react';
import { useGame } from '../../app/store';
import { Portrait } from '../../components/Portrait';
import { getInvestigatorTemplate } from '../../data/investigators';
import { investigatorName } from '../../engine/narrative/campaign';
import { setJournal, setSecretStatus } from '../../engine/state/engine';
import { SecretStatus, type InvestigatorState } from '../../engine/state/schema';

const STATUS_LABEL: Record<SecretStatus, string> = {
  oculto: 'Oculto',
  insinuado: 'Insinuado',
  compartido: 'Compartido',
  descubierto: 'Descubierto',
  resuelto: 'Resuelto',
};

/** Contenido de la ficha privada. Solo se muestra dentro de PrivateGate. */
export function PrivateSheet({ inv, editable = true }: { inv: InvestigatorState; editable?: boolean }) {
  const { game, commit } = useGame();
  const t = getInvestigatorTemplate(inv.id);
  const [journal, setJ] = useState(inv.journal);
  const notes = game.privateMessages.filter((m) => m.to === inv.id && m.delivered);
  const bondName = (id: string) => (game.investigators.some((i) => i.id === id) ? investigatorName(game, id) : getInvestigatorTemplate(id).name);

  return (
    <div>
      <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
        <Portrait name={inv.name} {...t.portrait} art={`investigadores/${t.id}`} size={64} />
        <div>
          <h2 style={{ marginBottom: 2 }}>{inv.name}</h2>
          <div className="small muted">{t.profession}</div>
        </div>
      </div>

      <div className="section-label">Motivación</div>
      <p>{t.motivation}</p>

      <div className="section-label">Tu secreto</div>
      <div className="card" style={{ borderColor: 'var(--burdeos-2)' }}>
        <p style={{ marginBottom: 6 }}>{t.secret}</p>
        {editable && (
          <div className="row small">
            <span className="muted">Estado:</span>
            {SecretStatus.options.map((s) => (
              <button key={s} className={`chip ${inv.secretStatus === s ? 'on' : ''}`} style={{ minHeight: 32, padding: '2px 10px' }} onClick={() => commit((g) => setSecretStatus(g, inv.id, s))}>
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="small muted">Revelarlo, ocultarlo o reinterpretarlo es decisión tuya. Nadie te obliga a traicionar al grupo.</p>

      <div className="section-label">Un recuerdo incompleto</div>
      <p>{t.incompleteMemory}</p>

      <div className="section-label">Tu pregunta</div>
      <p><em>{t.personalQuestion}</em></p>

      <div className="section-label">Vínculos</div>
      {t.bonds.map((b) => (
        <p key={b.with} className="small">
          <strong>{bondName(b.with)}:</strong> {b.text}
          {!game.investigators.some((i) => i.id === b.with) && <span className="muted"> (no está en esta mesa)</span>}
        </p>
      ))}

      {notes.length > 0 && (
        <>
          <div className="section-label">Notas privadas recibidas</div>
          {notes.map((n) => (
            <div key={n.id} className="card">
              <strong>{n.title}</strong>
              <p className="small" style={{ marginTop: 4 }}>{n.body}</p>
            </div>
          ))}
        </>
      )}

      {editable && (
        <>
          <div className="section-label">Diario personal</div>
          <textarea value={journal} placeholder="Lo que sospechas, lo que callas…" onChange={(e) => setJ(e.target.value)} onBlur={() => journal !== inv.journal && commit((g) => setJournal(g, inv.id, journal))} />
        </>
      )}
    </div>
  );
}
