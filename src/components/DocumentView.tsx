import type { Campaign } from '../engine/narrative/campaign';
import { getDocument, render } from '../engine/narrative/campaign';
import type { GameState } from '../engine/state/schema';

/** Documento diegético presentado como papel de 1891. */
export function DocumentView({ id, campaign, game }: { id: string; campaign: Campaign; game: GameState }) {
  const doc = getDocument(campaign, id);
  return (
    <article className={`paper ${doc.kind}`}>
      {doc.kind !== 'nota' && <h3>{doc.title}</h3>}
      {doc.body.map((p, i) => (
        <p key={i}>{render(p, game)}</p>
      ))}
      {doc.list && (
        <ol>
          {doc.list.map((item, i) => {
            const struck = item.startsWith('~~');
            return (
              <li key={i} className={struck ? 'struck' : undefined}>
                {struck ? '████████████' : render(item, game)}
              </li>
            );
          })}
        </ol>
      )}
      {doc.footer && <div className="footer">{render(doc.footer, game)}</div>}
    </article>
  );
}
