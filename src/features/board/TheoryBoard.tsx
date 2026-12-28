import { shortName } from '../../components/Face';
import type { BoardView } from '../../engine/table/views';

/** Lo que cree la mesa: teorías clavadas con las pistas que las sostienen. */
export function TheoryBoard({ view }: { view: BoardView }) {
  const name = (id: string) => shortName(view.party.find((p) => p.id === id)?.name ?? '');
  return (
    <div className="stage cork">
      <h1>Lo que creemos</h1>
      <div className="notes">
        {view.theories.map((t) => (
          <article key={t.id} className={t.believe.length > t.doubt.length ? 'firm' : ''}>
            <p>{t.text}</p>
            {t.clues.length > 0 && <ul>{t.clues.map((c) => <li key={c.id}>{c.name}</li>)}</ul>}
            <small>
              {name(t.by)}
              {t.believe.length > 0 && ` · Lo creen: ${t.believe.map(name).join(', ')}`}
              {t.doubt.length > 0 && ` · Lo dudan: ${t.doubt.map(name).join(', ')}`}
            </small>
          </article>
        ))}
      </div>
    </div>
  );
}
