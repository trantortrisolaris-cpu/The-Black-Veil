import { useState } from 'react';
import { Face } from '../../components/Face';
import { PublicInfo } from '../../components/InvestigatorDetails';
import { Sheet } from '../../components/Sheet';
import { getInvestigatorTemplate, INVESTIGATORS } from '../../data/investigators';
import type { PlayerView } from '../../engine/table/views';
import type { Send } from './PlayerApp';

const ROLE_LABEL = { investigacion: 'Investigación', medicina: 'Medicina', social_ocultismo: 'Relaciones y ocultismo' } as const;

export function PickInvestigator({ view, send, exit }: { view: PlayerView; send: Send; exit: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const me = view.me;

  const choose = async (template: string) => {
    setBusy(true);
    const ok = await send({ t: 'elegir', template, ...(name.trim() ? { name: name.trim() } : {}) });
    setBusy(false);
    if (ok) setOpen(null);
  };

  return (
    <div className="screen">
      <button className="btn ghost small" onClick={exit}>‹ Salir</button>
      <h1 style={{ marginTop: 16 }}>{me ? 'Ya tienes investigador' : '¿Quién vas a ser?'}</h1>
      <p className="muted">
        {me ? 'Puedes cambiar mientras el máster no empiece. Cuando empiece, aquí verás lo que tu personaje no cuenta a nadie.' : `${view.playerName}, elige un investigador. Su secreto lo conocerás al empezar, y solo tú.`}
      </p>
      <div className="pick-grid">
        {INVESTIGATORS.map((t) => {
          const taken = !view.freeInvestigators.includes(t.id);
          const mine = me?.id === t.id;
          const by = view.party.find((p) => p.id === t.id);
          return (
            <button key={t.id} className={`pick ${mine ? 'mine' : ''}`} disabled={taken} onClick={() => { setName(mine ? me.name : ''); setOpen(t.id); }}>
              <Face id={t.id} size={110} />
              <b>{mine ? me.name : t.name}</b>
              <small>{t.profession}</small>
              {mine ? <span className="badge laton">Tú</span> : taken ? <span className="badge">{by?.player}</span> : <span className="badge verde">{ROLE_LABEL[t.role]}</span>}
            </button>
          );
        })}
      </div>
      {open && (
        <Sheet title={getInvestigatorTemplate(open).name} art={`investigadores/${open}`} onClose={() => setOpen(null)}>
          <PublicInfo t={getInvestigatorTemplate(open)} />
          <label className="field" style={{ marginTop: 16 }}>
            <span>¿Prefieres otro nombre? (opcional)</span>
            <input type="text" maxLength={40} placeholder={getInvestigatorTemplate(open).name} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <button className="btn primary block big" disabled={busy} onClick={() => void choose(open)}>{busy ? 'Un momento…' : 'Ser este investigador'}</button>
        </Sheet>
      )}
    </div>
  );
}
