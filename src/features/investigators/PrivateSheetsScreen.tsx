import { useState } from 'react';
import { useGame } from '../../app/store';
import { Portrait } from '../../components/Portrait';
import { PrivateGate } from '../../components/PrivateGate';
import { getInvestigatorTemplate } from '../../data/investigators';
import { markSheetSeen, startIntroduction } from '../../engine/state/engine';
import { rng } from '../../services/random';
import { PrivateSheet } from './PrivateSheet';

/** Reparto de fichas privadas: cada jugador lee su secreto a solas. */
export function PrivateSheetsScreen() {
  const { game, commit, run } = useGame();
  const [viewing, setViewing] = useState<string | null>(null);
  const allSeen = game.investigators.every((i) => i.privateSheetSeen);
  const inv = viewing ? game.investigators.find((i) => i.id === viewing) : undefined;

  return (
    <div className="screen">
      <h1>Fichas privadas</h1>
      <p className="muted">
        Cada jugador debe leer su ficha a solas: motivación, secreto, un recuerdo incompleto y una pregunta sin resolver. Pasaos el móvil por turnos.
      </p>
      {game.investigators.map((i) => {
        const p = game.players.find((x) => x.id === i.playerId)!;
        const t = getInvestigatorTemplate(i.id);
        return (
          <div key={i.id} className="card clickable" onClick={() => setViewing(i.id)}>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <Portrait name={i.name} {...t.portrait} art={`investigadores/${t.id}`} size={44} />
              <div style={{ flex: 1 }}>
                <strong>{i.name}</strong>
                <div className="small muted">{p.name}</div>
              </div>
              {i.privateSheetSeen ? <span className="badge verde">Leída</span> : <span className="badge burdeos">Pendiente</span>}
            </div>
          </div>
        );
      })}
      <button className="btn primary block" style={{ marginTop: 20 }} disabled={!allSeen} onClick={() => run(() => commit(startIntroduction(game, rng)))}>
        Comenzar la historia
      </button>
      {inv && (
        <PrivateGate
          investigator={inv.name}
          player={game.players.find((p) => p.id === inv.playerId)?.name}
          onCancel={() => setViewing(null)}
          onClose={() => {
            const id = inv.id;
            commit((g) => markSheetSeen(g, id));
            setViewing(null);
          }}
        >
          <PrivateSheet inv={inv} />
        </PrivateGate>
      )}
    </div>
  );
}
