import { Art } from '../../components/Art';
import { shortName } from '../../components/Face';
import { chapterLabel } from '../../engine/narrative/campaign';
import { LondonMap } from '../../components/LondonMap';
import type { PlayerView } from '../../engine/table/views';
import type { Send } from './PlayerApp';

/** Portada de capítulo o desenlace: ahora toca mirar al tablero. */
export function Cover({ view }: { view: PlayerView }) {
  return (
    <div className="phone-cover">
      <Art id={view.ended ? `momentos/${view.beatId}` : `actos/${view.act.id}`} alt="" />
      <small>{view.ended ? 'Desenlace' : chapterLabel(view.act.number)}</small>
      <h1>{view.ended ? view.ended.title : view.act.title}</h1>
      <p className="muted">{view.ended ? 'La historia termina aquí. Tus pistas, tu ficha y tu secreto siguen en este móvil: ahora podéis contároslo todo.' : 'Escuchad.'}</p>
    </div>
  );
}

/** Elegir camino entre todos. Los votos se ven. */
export function Ballot({ view, send }: { view: PlayerView; send: Send }) {
  if (!view.exits.length) return null;
  const app = view.director === 'app';
  const open = view.exits.filter((e) => e.enabled);
  const mine = view.votes[view.me!.id];
  // Con un solo camino, la aplicación sigue sola.
  if (app && open.length === 1) return <p className="muted">Escuchad: enseguida seguís adelante.</p>;
  return (
    <>
      <div className="section-label">¿Qué camino tomáis?</div>
      <p className="small muted">{app ? 'Hablad y votad. Gana el más votado; si hay empate, el que se propuso primero.' : 'Hablad y votad. El máster dirá cuándo os vais.'}</p>
      {view.map.some((p) => p.arrives) && <LondonMap places={view.map} onPick={(e) => void send({ t: 'votar', choice: mine === e ? null : e })} />}
      <div className="action-list">
        {view.exits.map((e) => {
          const spot = view.map.find((p) => p.exit === e.id);
          const who = view.party.filter((p) => view.votes[p.id] === e.id).map((p) => shortName(p.name));
          return (
            <button key={e.id} className={`action ${mine === e.id ? 'chosen' : ''}`} aria-pressed={mine === e.id} disabled={!e.enabled} onClick={() => void send({ t: 'votar', choice: mine === e.id ? null : e.id })}>
              <span className="txt">
                {e.label}
                <small>{e.enabled ? e.hint : e.reason}</small>
                {e.enabled && spot?.arrives && <small>Llegaríais el {spot.arrives}{spot.hours ? `. ${spot.hours}.` : ''}</small>}
                {who.length > 0 && <small className="who">Lo eligen: {who.join(', ')}</small>}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
