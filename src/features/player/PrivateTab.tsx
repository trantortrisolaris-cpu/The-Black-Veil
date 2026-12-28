import { useEffect, useState } from 'react';
import { Art } from '../../components/Art';
import { shortName } from '../../components/Face';
import { getInvestigatorTemplate } from '../../data/investigators';
import { SecretStatus } from '../../engine/state/schema';
import type { PlayerView } from '../../engine/table/views';
import type { Send } from './PlayerApp';

const STATUS_LABEL: Record<SecretStatus, string> = { oculto: 'Oculto', insinuado: 'Insinuado', compartido: 'Compartido', descubierto: 'Descubierto', resuelto: 'Resuelto' };

/** Lo que tu personaje no cuenta a nadie. */
export function PrivateTab({ view, send }: { view: PlayerView; send: Send }) {
  const me = view.me!;
  const app = view.director === 'app';
  const t = getInvestigatorTemplate(me.id);
  const [to, setTo] = useState('master');
  const [note, setNote] = useState('');
  const [journal, setJournal] = useState(me.journal);
  const read = view.messages.filter((m) => m.delivered && m.kind !== 'senuelo').reverse();
  useEffect(() => {
    if (!me.privateSheetSeen) void send({ t: 'ficha_vista' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="private-banner">Solo para {me.name}</div>
      <div className="section-label">Pasar una nota en secreto</div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim()) return;
          void send(to === 'master' ? { t: 'susurro', text: note } : { t: 'nota', to, text: note }).then((ok) => ok && setNote(''));
        }}
      >
        <div className="row">
          <button type="button" className={`chip ${to === 'master' ? 'on' : ''}`} onClick={() => setTo('master')}>{app ? 'Al narrador' : 'Al máster'}</button>
          {view.party.filter((p) => p.id !== me.id).map((p) => (
            <button key={p.id} type="button" className={`chip ${to === p.id ? 'on' : ''}`} onClick={() => setTo(p.id)}>{shortName(p.name)}</button>
          ))}
        </div>
        <textarea className="short" style={{ marginTop: 8 }} maxLength={600} aria-label="Texto de la nota" placeholder={to === 'master' ? '«Mientras hablan, me guardo la carta en el bolsillo.»' : (app ? 'Lo que solo esa persona debe leer' : 'Lo que solo esa persona debe leer (el máster también lo ve)')} value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn block" disabled={!note.trim()}>Pasar la nota</button>
      </form>

      {read.length > 0 && (
        <>
          <div className="section-label">Lo que solo tú has visto</div>
          {read.map((m) => (
            <details key={m.id} className="place">
              <summary><b>{m.title}</b></summary>
              {m.art && <Art id={m.art} alt={m.title} />}
              <p>{m.body}</p>
            </details>
          ))}
        </>
      )}

      <div className="section-label">Tu secreto</div>
      <div className="card secret">
        <p>{t.secret}</p>
        <div className="row small">
          {SecretStatus.options.map((s) => (
            <button key={s} className={`chip mini ${me.secretStatus === s ? 'on' : ''}`} onClick={() => void send({ t: 'secreto', status: s })}>{STATUS_LABEL[s]}</button>
          ))}
        </div>
      </div>
      <p className="small muted">Contarlo, esconderlo o darle la vuelta es decisión tuya.</p>
      <div className="section-label">Lo que te mueve</div>
      <p>{t.motivation}</p>
      <div className="section-label">Un recuerdo incompleto</div>
      <p>{t.incompleteMemory}</p>
      <div className="section-label">Tu pregunta</div>
      <p><em>{t.personalQuestion}</em></p>
      <div className="section-label">Lo que te une a los demás</div>
      {t.bonds.filter((b) => view.party.some((p) => p.id === b.with)).map((b) => (
        <p key={b.with} className="small"><strong>{view.party.find((p) => p.id === b.with)!.name}:</strong> {b.text}</p>
      ))}
      <div className="section-label">Tu diario</div>
      <textarea value={journal} maxLength={5000} aria-label="Diario" placeholder="Lo que sospechas, lo que callas…" onChange={(e) => setJournal(e.target.value)} onBlur={() => journal !== me.journal && void send({ t: 'diario', text: journal })} />
    </>
  );
}
