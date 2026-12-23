import { Art } from './Art';
import type { DocumentContent } from '../engine/table/table';

/** Documento diegético presentado como papel de 1891. */
export function DocumentView({ doc, art = true }: { doc: DocumentContent; art?: boolean }) {
  return (
    <>
      {art && <Art id={`documentos/${doc.id}`} alt={doc.title} className="art document-art" />}
      <article className={`paper ${doc.kind}`}>
        {doc.kind !== 'nota' && <h3>{doc.title}</h3>}
        {doc.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {doc.list && (
          <ol>
            {doc.list.map((item, i) => (
              <li key={i} className={item.startsWith('~~') ? 'struck' : undefined}>
                {item.startsWith('~~') ? '████████████' : item}
              </li>
            ))}
          </ol>
        )}
        {doc.footer && <div className="footer">{doc.footer}</div>}
      </article>
    </>
  );
}
