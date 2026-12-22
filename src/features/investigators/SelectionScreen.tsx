import { useState } from 'react';
import { useGame } from '../../app/store';
import { Portrait } from '../../components/Portrait';
import { Sheet } from '../../components/Sheet';
import { getInvestigatorTemplate, INVESTIGATORS } from '../../data/investigators';
import { assignInvestigator, canFinishSelection, finishSelection, recommendedForThree } from '../../engine/state/engine';
import { PublicInfo } from './InvestigatorDetails';

const ROLE_LABEL = { investigacion: 'Investigación', medicina: 'Medicina', social_ocultismo: 'Relaciones y ocultismo' } as const;

export function SelectionScreen() {
  const { game, commit, run, closeGame } = useGame();
  const firstFree = game.players.find((p) => !game.investigators.some((i) => i.playerId === p.id))?.id ?? game.players[0]!.id;
  const [playerId, setPlayerId] = useState(firstFree);
  const [detail, setDetail] = useState<string | null>(null);
  const [custom, setCustom] = useState({ name: '', pronouns: '', appearance: '' });
  const recommended = game.players.length === 3 ? recommendedForThree() : [];
  const ready = canFinishSelection(game);
  const player = game.players.find((p) => p.id === playerId)!;

  const openDetail = (id: string) => {
    const t = getInvestigatorTemplate(id);
    const mine = game.investigators.find((i) => i.id === id && i.playerId === playerId);
    setCustom({ name: mine?.name ?? t.name, pronouns: mine?.pronouns ?? t.pronouns, appearance: mine?.appearance ?? t.appearance });
    setDetail(id);
  };

  const choose = () => {
    if (!detail) return;
    const next = run(() => assignInvestigator(game, playerId, detail, custom));
    if (!next) return;
    commit(next);
    setDetail(null);
    const nextFree = game.players.find((p) => p.id !== playerId && !next.investigators.some((i) => i.playerId === p.id));
    if (nextFree) setPlayerId(nextFree.id);
  };

  return (
    <div className="screen">
      <button className="btn ghost small" onClick={closeGame}>‹ Salir</button>
      <h1 style={{ marginTop: 16 }}>Los investigadores</h1>
      <p className="muted">Cada jugador elige un investigador. Los secretos no se muestran aquí: los recibiréis en privado.</p>

      <div className="section-label">¿Quién elige?</div>
      <div className="row">
        {game.players.map((p) => {
          const inv = game.investigators.find((i) => i.playerId === p.id);
          return (
            <button key={p.id} className={`chip ${p.id === playerId ? 'on' : ''}`} onClick={() => setPlayerId(p.id)}>
              {p.name}
              {inv ? ` · ${inv.name.split(' ').slice(-1)[0]}` : ''}
            </button>
          );
        })}
      </div>

      {recommended.length > 0 && (
        <div className="notice laton" style={{ marginTop: 14 }}>
          <span>✦</span>
          <span className="small">Con tres jugadores conviene repartir funciones: investigación, medicina y relaciones u ocultismo (marcados con ✦).</span>
        </div>
      )}

      <div className="section-label">Elige para {player.name}</div>
      {INVESTIGATORS.map((t) => {
        const owner = game.investigators.find((i) => i.id === t.id);
        const ownerPlayer = owner ? game.players.find((p) => p.id === owner.playerId) : undefined;
        const mine = owner?.playerId === playerId;
        return (
          <div key={t.id} className={`card clickable ${mine ? 'selected' : ''}`} onClick={() => (!owner || mine) && openDetail(t.id)} style={{ opacity: owner && !mine ? 0.45 : 1 }}>
            <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Portrait name={t.name} {...t.portrait} art={`investigadores/${t.id}`} size={86} />
              <div style={{ flex: 1 }}>
                <strong>{owner?.name ?? t.name}</strong> {recommended.includes(t.id) && <span title="Recomendado">✦</span>}
                <div className="small muted">{t.profession}</div>
                <div className="row" style={{ marginTop: 4 }}>
                  <span className="badge">{ROLE_LABEL[t.role]}</span>
                  {ownerPlayer && <span className="badge laton">{ownerPlayer.name}</span>}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: 20 }}>
        {!ready.ok && <p className="small muted center">{ready.reason}</p>}
        <button className="btn primary block" disabled={!ready.ok} onClick={() => run(() => commit(finishSelection(game)))}>
          Repartir fichas privadas
        </button>
      </div>

      {detail && (
        <Sheet title={getInvestigatorTemplate(detail).name} onClose={() => setDetail(null)}>
          <div className="row" style={{ marginBottom: 10 }}>
            <Portrait name={getInvestigatorTemplate(detail).name} {...getInvestigatorTemplate(detail).portrait} art={`investigadores/${detail}`} size={120} />
          </div>
          <PublicInfo t={getInvestigatorTemplate(detail)} />
          <div className="section-label">Personalizar (opcional)</div>
          <label className="field">
            <span>Nombre</span>
            <input type="text" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
          </label>
          <label className="field">
            <span>Pronombres</span>
            <input type="text" value={custom.pronouns} onChange={(e) => setCustom({ ...custom, pronouns: e.target.value })} />
          </label>
          <label className="field">
            <span>Aspecto</span>
            <textarea value={custom.appearance} onChange={(e) => setCustom({ ...custom, appearance: e.target.value })} style={{ minHeight: 80 }} />
          </label>
          <button className="btn primary block" onClick={choose}>
            Elegir para {player.name}
          </button>
        </Sheet>
      )}
    </div>
  );
}
