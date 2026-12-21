import type { Campaign } from '../engine/narrative/campaign';
import { documentSpeech, getDocument, render } from '../engine/narrative/campaign';
import { useNarrator } from '../app/narration';
import { Art } from './Art';
import type { GameState } from '../engine/state/schema';

/** Documento diegético presentado como papel de 1891. */
export function DocumentView({ id, campaign, game }: { id: string; campaign: Campaign; game: GameState }) {
  const doc = getDocument(campaign, id);
  const { enabled, say } = useNarrator();
  return (
    <>
    <Art id={`documentos/${id}`} alt={doc.title} className="art document-art" />
    <article className={`paper ${doc.kind}`}>
      {enabled && (
        <button className="paper-read" aria-label="Leer en voz alta" onClick={() => void say(documentSpeech(campaign, id, game))}>
          🗣
        </button>
      )}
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
    </>
  );
}
