import { Atmosphere } from '../../components/Atmosphere';
import { DocumentView } from '../../components/DocumentView';
import { Panorama } from '../../components/Panorama';
import { getCampaign, getScene } from '../../engine/narrative/campaign';
import type { BoardView } from '../../engine/table/views';
import { TheoryBoard } from './TheoryBoard';
import { artUrl } from '../../services/art';

/** Lo que se pone encima del plano: ilustraciones, documentos, pistas o la vista de 360°. */
export function StageLayer({ view }: { view: BoardView }) {
  const st = view.stage;
  if (st.kind === 'plano') return null;
  if (st.kind === 'teorias') return <TheoryBoard view={view} />;
  if (st.kind === 'panorama') {
    const pano = getScene(getCampaign(view.campaign), view.sceneId).panorama;
    return pano ? (
      <div className="stage pano">
        <Panorama art={pano.art} start={pano.start} elements={[]} examined={new Set()} onSelect={() => undefined} label="Vista del lugar" />
      </div>
    ) : null;
  }
  if (st.kind === 'arte') {
    const url = artUrl(st.art);
    if (!url) return null;
    return (
      <div className="stage art-stage" key={st.art}>
        <img className="backdrop" src={url} alt="" />
        <img className="front" src={url} alt={st.title} />
        <span className="gaslight" aria-hidden="true" />
        <Atmosphere kind={/llegada|fin|introduccion/.test(st.art) ? 'lluvia' : 'polvo'} />
        {st.title && !view.interlude && !view.ended && <h1>{st.title}</h1>}
      </div>
    );
  }
  if (st.kind === 'documento')
    return (
      <div className="stage doc-stage" key={st.doc.id}>
        <DocumentView doc={st.doc} art={false} />
      </div>
    );
  return (
    <div className="stage doc-stage" key={st.id}>
      <div className="clue-card">
        <span className="badge laton">Pista</span>
        <h1>{st.name}</h1>
        {st.text.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
      {st.doc && <DocumentView doc={st.doc} art={false} />}
    </div>
  );
}
