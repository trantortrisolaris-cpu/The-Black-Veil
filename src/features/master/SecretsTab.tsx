import { useGame } from '../../app/store';
import { artSlots } from '../../data/art/slots';
import { Art } from '../../components/Art';
import { shortName } from '../../components/Face';
import { investigatorName } from '../../engine/narrative/campaign';
import { sendSecret } from '../../engine/table/table';

export interface Draft {
  to: string[];
  body: string;
  title?: string;
  art?: string;
  call?: boolean;
}

const IDEAS = ['Has oído pasos detrás de ti. Nadie más los ha oído.', 'No te fíes de quien tienes a la derecha.', 'Por un instante no recuerdas cómo has llegado a esta habitación.', 'Alguien te ha metido algo en el bolsillo.'];

/** Secretos: lo que solo una persona de la mesa va a saber. */
export function SecretsTab({ draft, setDraft }: { draft: Draft; setDraft: (d: Draft) => void }) {
  const { game, campaign, act } = useGame();
  const set = (p: Partial<Draft>) => setDraft({ ...draft, ...p });
  const toggle = (id: string) => set({ to: draft.to.includes(id) ? draft.to.filter((x) => x !== id) : [...draft.to, id] });
  const sent = game.privateMessages.filter((m) => m.kind !== 'senuelo').slice(-14).reverse();
  const images = artSlots(campaign).filter((s) => ['momento', 'elemento', 'personaje', 'privada', 'documento'].includes(s.kind));

  return (
    <>
      <h2>Un secreto para…</h2>
      <div className="row">
        {game.investigators.map((i) => <button key={i.id} className={`chip ${draft.to.includes(i.id) ? 'on' : ''}`} onClick={() => toggle(i.id)}>{shortName(i.name)}</button>)}
      </div>
      <textarea style={{ marginTop: 10 }} maxLength={2000} aria-label="Texto del secreto" placeholder={draft.call ? 'Lo que dirá la voz al descolgar…' : 'Lo que solo esa persona va a leer…'} value={draft.body} onChange={(e) => set({ body: e.target.value })} />
      <div className="row scroll-row">
        {IDEAS.map((t) => <button key={t} className="chip mini" onClick={() => set({ body: t })}>{t}</button>)}
      </div>
      <div className="choice compact" style={{ marginTop: 10 }}>
        <button className={!draft.call ? 'on' : ''} aria-pressed={!draft.call} onClick={() => set({ call: false })}><b>Un sobre cerrado</b><span>Se lee manteniendo el dedo.</span></button>
        <button className={draft.call ? 'on' : ''} aria-pressed={Boolean(draft.call)} onClick={() => set({ call: true, art: undefined })}><b>Una llamada</b><span>Le suena el móvil y oye la voz.</span></button>
      </div>
      {!draft.call && (
        <label className="field" style={{ marginTop: 10 }}>
          <span>Con una imagen que nadie más verá (opcional)</span>
          <select value={draft.art ?? ''} onChange={(e) => set({ art: e.target.value || undefined })}>
            <option value="">Sin imagen</option>
            {images.map((s) => <option key={s.id} value={s.id}>{s.id.replace('/', ': ').replaceAll('_', ' ')}</option>)}
          </select>
        </label>
      )}
      {draft.art && <Art id={draft.art} alt="Imagen elegida" />}
      <button className={`chip ${game.table.decoys ? 'on' : ''}`} aria-pressed={game.table.decoys} onClick={() => act((g) => ({ ...g, table: { ...g.table, decoys: !g.table.decoys } }))}>
        {game.table.decoys ? 'Los demás reciben un señuelo' : 'Sin señuelos: se notará quién lo recibe'}
      </button>
      <button className="btn primary block big" style={{ marginTop: 14 }} disabled={!draft.to.length || (!draft.body.trim() && !draft.art)} onClick={() => act((g) => sendSecret(g, draft)) && setDraft({ to: [], body: '' })}>
        {draft.call ? 'Hacer que suene' : 'Enviar'}
      </button>

      <div className="section-label">Enviados</div>
      {!sent.length && <p className="muted">Ninguno todavía.</p>}
      {sent.map((m) => (
        <details key={m.id} className="place">
          <summary>
            <b>{shortName(investigatorName(game, m.to))}: {m.title}</b>
            <span className={`badge ${m.delivered ? 'verde' : ''}`}>{m.delivered ? 'leído' : 'sin abrir'}</span>
          </summary>
          <p className="small">{m.body}</p>
        </details>
      ))}
    </>
  );
}
