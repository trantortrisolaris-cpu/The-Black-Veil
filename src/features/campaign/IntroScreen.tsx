import { useState } from 'react';
import { useGame } from '../../app/store';
import { DocumentView } from '../../components/DocumentView';
import { Portrait } from '../../components/Portrait';
import { getInvestigatorTemplate } from '../../data/investigators';
import { startPlay } from '../../engine/state/engine';
import { speak, speechAvailable } from '../../services/speech';

/** Introducción: llegada bajo la lluvia, la invitación y la presentación de los investigadores. */
export function IntroScreen() {
  const { game, campaign, commit, run } = useGame();
  const [n, setN] = useState(1);
  const [step, setStep] = useState<'relato' | 'carta' | 'presentacion'>('relato');
  const paras = campaign.introduction;

  return (
    <div className="screen">
      <div className="ornament">✦ ✦ ✦</div>
      <h1 className="center">{campaign.title}</h1>
      <p className="center muted">{campaign.subtitle}</p>

      {step === 'relato' && (
        <>
          <div className="narration" style={{ marginTop: 20 }}>
            {paras.slice(0, n).map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {game.settings.voice && speechAvailable() && (
            <button className="btn ghost small" onClick={() => speak(paras.slice(0, n).join(' '))}>🗣 Leer en voz alta</button>
          )}
          <button className="btn primary block" style={{ marginTop: 14 }} onClick={() => (n < paras.length - 1 ? setN(n + 1) : setStep('carta'))}>
            {n < paras.length - 1 ? 'Continuar ›' : 'Leer la carta'}
          </button>
        </>
      )}

      {step === 'carta' && (
        <>
          <p className="muted small" style={{ marginTop: 20 }}>Que alguien lea la carta en voz alta.</p>
          <DocumentView id={campaign.invitationDocument} campaign={campaign} game={game} />
          <button className="btn primary block" style={{ marginTop: 18 }} onClick={() => setStep('presentacion')}>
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
                  <Portrait name={i.name} {...t.portrait} size={44} />
                  <div>
                    <strong>{i.name}</strong>
                    <div className="small muted">{t.profession} · {game.players.find((p) => p.id === i.playerId)?.name}</div>
                    <div className="small"><em>{i.appearance}</em></div>
                  </div>
                </div>
              </div>
            );
          })}
          <button className="btn primary block" style={{ marginTop: 18 }} onClick={() => { const s = run(() => startPlay(game, campaign)); if (s) commit(s); }}>
            Subir la escalera
          </button>
        </>
      )}
    </div>
  );
}
