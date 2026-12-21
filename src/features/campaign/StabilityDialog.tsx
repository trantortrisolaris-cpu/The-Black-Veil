import { useState } from 'react';
import { useGame } from '../../app/store';
import { Sheet } from '../../components/Sheet';
import { chooseReaction, findInv, resolveStabilityCheck, type StabilityResult } from '../../engine/state/engine';
import { DEGREE_LABEL, formatD100 } from '../../engine/rules/dice';
import { INTENSITY_LABEL, TEMPORARY_REACTIONS } from '../../engine/rules/stability';
import { RollPanel } from './RollPanel';

/** Prueba de Estabilidad pendiente. El jugador conserva el control de su reacción. */
export function StabilityDialog({ checkId, onClose }: { checkId: string; onClose: () => void }) {
  const { game, commit, run } = useGame();
  const pending = game.pendingChecks.find((c) => c.id === checkId);
  const [result, setResult] = useState<StabilityResult | null>(null);
  if (!pending && !result) return null;
  const invId = (pending ?? { investigatorId: '' }).investigatorId || result!.state.investigators[0]!.id;
  const inv = findInv(result ? result.state : game, invId);

  const finish = (reaction: string | null) => {
    if (!result) return;
    commit(reaction ? chooseReaction(result.state, invId, reaction) : result.state);
    onClose();
  };

  return (
    <Sheet title={`Estabilidad: ${inv.name}`} onClose={() => (result ? finish(null) : onClose())}>
      {!result && pending && (
        <>
          <p>
            <span className="badge burdeos">{INTENSITY_LABEL[pending.intensity]}</span>
          </p>
          <p><em>{pending.reason}.</em></p>
          <p className="small muted">{inv.name} tira contra su Estabilidad actual. Un éxito reduce o evita la pérdida.</p>
          <RollPanel
            stats={['estabilidad']}
            allowOther={false}
            valueOf={() => inv.stability}
            digital={game.settings.diceMode === 'digital'}
            onConfirm={(c) => {
              const r = run(() => resolveStabilityCheck(game, pending.id, c.rolls, c.modifier));
              if (r) setResult(r);
            }}
          />
        </>
      )}
      {result && (
        <>
          <div className="roll-result">
            <div className="num">{formatD100(result.check.kept)}</div>
            <div className={`degree ${result.check.degree}`}>{DEGREE_LABEL[result.check.degree]}</div>
            <p>{result.loss ? `Pierde ${result.loss} de Estabilidad (queda en ${inv.stability}).` : 'No pierde Estabilidad.'}</p>
          </div>
          {result.suggestReaction ? (
            <>
              <p>
                La impresión es fuerte. <strong>{inv.name}</strong> sufre una reacción temporal. Elige cómo interpretarla —o hazlo a tu manera—. Puedes
                retirarla desde su ficha cuando se recupere.
              </p>
              <div className="stack">
                {TEMPORARY_REACTIONS.map((r) => (
                  <button key={r.id} className="action" onClick={() => finish(r.id)}>
                    <span className="txt">
                      {r.label}
                      <small>{r.hint}</small>
                    </span>
                  </button>
                ))}
                <button className="btn ghost block" onClick={() => finish(null)}>
                  Lo interpretaré a mi manera
                </button>
              </div>
            </>
          ) : (
            <button className="btn primary block" onClick={() => finish(null)}>
              Continuar
            </button>
          )}
        </>
      )}
    </Sheet>
  );
}
