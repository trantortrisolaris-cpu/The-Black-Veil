import { Face, shortName } from '../../components/Face';
import { chapterLabel } from '../../engine/narrative/campaign';
import { LondonMap } from '../../components/LondonMap';
import { artUrl } from '../../services/art';
import { LEAVE_VOTE, READY_VOTE } from '../../engine/state/schema';
import type { BoardView } from '../../engine/table/views';

/** Portada de un capítulo nuevo o cartel del desenlace. */
export function ActCover({ view }: { view: BoardView }) {
  const illustrated = view.stage.kind === 'arte' && artUrl(view.stage.art);
  return (
    <div className={`act-cover ${illustrated ? '' : 'bare'}`}>
      <small>{view.ended ? 'Desenlace' : chapterLabel(view.act.number)}</small>
      <h1>{view.ended ? view.ended.title : view.act.title}</h1>
    </div>
  );
}

function Voters({ view, choice }: { view: BoardView; choice: string }) {
  return (
    <span className="voters">
      {view.party.filter((p) => view.votes[p.id] === choice).map((p) => <Face key={p.id} id={p.id} name={p.name} size={34} />)}
    </span>
  );
}

/** Lo que el grupo tiene que decidir, con los votos a la vista. */
export function DecisionPanel({ view }: { view: BoardView }) {
  const count = (choice: string) => Object.values(view.votes).filter((v) => v === choice).length;
  if (view.phase === 'introduccion' && view.director === 'app' && count(READY_VOTE))
    return (
      <div className="decision slim" role="status">
        <p>Listos: {count(READY_VOTE)} de {view.party.length}</p>
        <Voters view={view} choice={READY_VOTE} />
      </div>
    );
  if (view.leave && count(LEAVE_VOTE))
    return (
      <div className="decision slim" role="status">
        <p>{view.leave.label}: {count(LEAVE_VOTE)} de {view.party.length}</p>
        <Voters view={view} choice={LEAVE_VOTE} />
      </div>
    );
  // El director pregunta cuando ha terminado de contar; hasta entonces, la ilustración.
  if (view.exits.filter((e) => e.enabled).length < 2 || (view.auto && !view.auto.deciding)) return null;
  const map = view.map.some((p) => p.arrives);
  return (
    <div className={`decision ${map ? 'with-map' : ''}`} role="status">
      <h2>¿Qué camino tomáis?</h2>
      {map && <LondonMap places={view.map} />}
      <div className="paths">
        {view.exits.map((e) => (
          <div key={e.id} className={`path ${e.enabled ? '' : 'shut'}`}>
            <b>{e.label}</b>
            <small>{e.enabled ? e.hint : e.reason}</small>
            {e.enabled && view.map.find((p) => p.exit === e.id)?.arrives && <small className="eta">Llegada: {view.map.find((p) => p.exit === e.id)!.arrives}</small>}
            <Voters view={view} choice={e.id} />
          </div>
        ))}
      </div>
      <small>Vota cada uno en su móvil. Si hay empate, se hace lo que se propuso primero.</small>
    </div>
  );
}

export const waitingText = (w: NonNullable<BoardView['auto']>['waiting'][number]): string =>
  w.for === 'reaccion' ? `${shortName(w.name)} se recompone` : w.for === 'estabilidad' ? `${shortName(w.name)} pone a prueba su Estabilidad` : `Tira ${shortName(w.name)}`;
