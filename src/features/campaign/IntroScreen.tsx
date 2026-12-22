import { useEffect, useMemo, useState } from 'react';
import { useNarrator, useParagraphReveal } from '../../app/narration';
import { documentSpeech } from '../../engine/narrative/campaign';
import { NARRATOR } from '../../engine/narrative/speech-text';
import { useGame } from '../../app/store';
import { DocumentView } from '../../components/DocumentView';
import { Hero } from '../../components/Hero';
import { Portrait } from '../../components/Portrait';
import { getInvestigatorTemplate } from '../../data/investigators';
import { startPlay } from '../../engine/state/engine';

/** Introducción: llegada bajo la lluvia, la invitación y la presentación de los investigadores. */
export function IntroScreen() {
  const { game, campaign, commit, run } = useGame();
  const [step, setStep] = useState<'relato' | 'carta' | 'presentacion'>('relato');
  const paras = campaign.introduction;
  const story = useMemo(() => paras.slice(0, -1).map((text) => [{ voice: NARRATOR, text }]), [paras]);
  const { shown, all, next, repeat, enabled } = useParagraphReveal('intro', story, 1);
  const { say, hush } = useNarrator();

  // La carta la lee su autor; la presentación, el narrador.
  useEffect(() => {
    if (step === 'carta') void say(documentSpeech(campaign, campaign.invitationDocument, game));
    if (step === 'presentacion') void say([{ voice: NARRATOR, text: paras[paras.length - 1]! }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  const go = (to: typeof step) => {
    hush();
    setStep(to);
  };

  return (
    <div className="screen">
      {step === 'relato' ? (
        <Hero art={['portada/introduccion']} alt="Hatton Row bajo la lluvia" atmosphere="lluvia" className="tall">
          <div className="hero-heading">
            <h1>{campaign.title}</h1>
            <p>{campaign.subtitle}</p>
          </div>
        </Hero>
      ) : (
        <>
          <div className="ornament">✦ ✦ ✦</div>
          <h1 className="center">{campaign.title}</h1>
        </>
      )}

      {step === 'relato' && (
        <>
          <div className="narration" style={{ marginTop: 20 }}>
            {paras.slice(0, shown).map((p, i) => <p key={i} className={!all && i < shown - 1 ? 'past' : undefined}>{p}</p>)}
          </div>
          {enabled && (
            <button className="btn ghost small" onClick={repeat}>🗣 Repetir</button>
          )}
          <button className="btn primary block" style={{ marginTop: 14 }} onClick={() => (all ? go('carta') : next())}>
            {all ? 'Leer la carta' : 'Continuar ›'}
          </button>
        </>
      )}

      {step === 'carta' && (
        <>
          <p className="muted small" style={{ marginTop: 20 }}>{enabled ? 'Escuchad la carta.' : 'Que alguien lea la carta en voz alta.'}</p>
          <DocumentView id={campaign.invitationDocument} campaign={campaign} game={game} />
          <button className="btn primary block" style={{ marginTop: 18 }} onClick={() => go('presentacion')}>
            Continuar ›
          </button>
        </>
      )}

      {step === 'presentacion' && (
        <>
          <div className="narration" style={{ marginTop: 20 }}>
            <p>{paras[paras.length - 1]}</p>
          </div>
          {game.investigators.map((i) => {
            const t = getInvestigatorTemplate(i.id);
            return (
              <div key={i.id} className="card">
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <Portrait name={i.name} {...t.portrait} art={`investigadores/${t.id}`} size={72} />
                  <div>
                    <strong>{i.name}</strong>
                    <div className="small muted">{t.profession} · {game.players.find((p) => p.id === i.playerId)?.name}</div>
                    <div className="small"><em>{i.appearance}</em></div>
                  </div>
                </div>
              </div>
            );
          })}
          <button className="btn primary block" style={{ marginTop: 18 }} onClick={() => { hush(); const s = run(() => startPlay(game, campaign)); if (s) commit(s); }}>
            Subir la escalera
          </button>
        </>
      )}
    </div>
  );
}
