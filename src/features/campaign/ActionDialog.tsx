import { useEffect, useState } from 'react';
import { useNarrator } from '../../app/narration';
import { rollLine } from '../../engine/narrative/recording';
import { NARRATOR } from '../../engine/narrative/speech-text';
import { useGame } from '../../app/store';
import { Sheet } from '../../components/Sheet';
import { findAction, freeAction, performAction, statValue, type ActionRef, type ActionResult } from '../../engine/state/engine';
import { DEGREE_LABEL, formatD100 } from '../../engine/rules/dice';
import { type StatId } from '../../engine/rules/skills';
import { RollPanel, type RollChoice } from './RollPanel';

let lastActor: string | null = null;

function ActorPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { game } = useGame();
  return (
    <>
      <div className="section-label" style={{ marginTop: 4 }}>¿Quién lo hace?</div>
      <div className="row">
        {game.investigators.map((i) => (
          <button key={i.id} className={`chip ${value === i.id ? 'on' : ''}`} disabled={i.hp <= 0} onClick={() => onChange(i.id)}>
            {i.name}
          </button>
        ))}
      </div>
    </>
  );
}

export function ResultView({ result, onClose }: { result: ActionResult; onClose: () => void }) {
  const c = result.check;
  const { say } = useNarrator();
  // El máster anuncia la tirada y narra lo que ocurre, con la voz de quien hable.
  useEffect(() => {
    const intro = c ? [rollLine(c.kept), `${DEGREE_LABEL[c.degree]}.`].map((text) => ({ voice: NARRATOR, text })) : [];
    void say([...intro, ...result.speech]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);
  return (
    <div>
      {c && (
        <div className="roll-result">
          <div className="num">{formatD100(c.kept)}</div>
          <div className={`degree ${c.degree}`}>{DEGREE_LABEL[c.degree]}</div>
          <p className="small muted">
            {c.statLabel} {c.skill}. {c.explanation}
          </p>
        </div>
      )}
      {result.text && <p className="outcome">{result.text}</p>}
      {result.sceneChanged && <p className="small muted center">La escena cambia…</p>}
      <button className="btn primary block" onClick={onClose}>
        Continuar
      </button>
    </div>
  );
}

/** Acción guionizada de la escena (con o sin tirada). */
export function ActionDialog({ actionRef, onClose }: { actionRef: ActionRef; onClose: (r?: ActionResult) => void }) {
  const { game, campaign, commit, run } = useGame();
  const action = findAction(game, campaign, actionRef);
  const [actor, setActor] = useState<string>(lastActor && game.investigators.some((i) => i.id === lastActor) ? lastActor : game.investigators[0]!.id);
  const [result, setResult] = useState<ActionResult | null>(null);

  const doIt = (roll?: RollChoice) => {
    const r = run(() => performAction(game, campaign, actionRef, actor, roll));
    if (!r) return;
    lastActor = actor;
    setResult(r);
  };
  const finish = () => {
    if (result) commit(result.state);
    onClose(result ?? undefined);
  };

  return (
    <Sheet title={action.label} onClose={result ? finish : () => onClose()} closable>
      {result ? (
        <ResultView result={result} onClose={finish} />
      ) : (
        <>
          {action.hint && <p className="muted">{action.hint}</p>}
          <ActorPicker value={actor} onChange={setActor} />
          {action.kind === 'check' ? (
            <RollPanel
              key={actor}
              stats={(action.skills ?? ['buscar_examinar']) as StatId[]}
              valueOf={(s) => statValue(game, actor, s)}
              digital={game.settings.diceMode === 'digital'}
              hint={action.modifierHint}
              onConfirm={doIt}
            />
          ) : (
            <button className="btn primary block" style={{ marginTop: 18 }} onClick={() => doIt()}>
              Hacerlo
            </button>
          )}
          <p className="small muted center" style={{ marginTop: 10 }}>Tiempo aproximado: {action.time} min</p>
        </>
      )}
    </Sheet>
  );
}

/** Acción libre declarada por la mesa: se registra, con tirada opcional. La mesa interpreta el resultado. */
export function FreeActionDialog({ onClose }: { onClose: () => void }) {
  const { game, commit, run } = useGame();
  const [actor, setActor] = useState(lastActor ?? game.investigators[0]!.id);
  const [desc, setDesc] = useState('');
  const [withRoll, setWithRoll] = useState(true);
  const [result, setResult] = useState<ActionResult | null>(null);

  const doIt = (roll?: RollChoice) => {
    const r = run(() => freeAction(game, actor, desc, roll));
    if (!r) return;
    lastActor = actor;
    setResult(r);
  };
  const finish = () => {
    if (result) commit(result.state);
    onClose();
  };

  return (
    <Sheet title="Acción libre" onClose={result ? finish : onClose}>
      {result ? (
        <>
          <ResultView result={result} onClose={finish} />
          <p className="small muted center" style={{ marginTop: 8 }}>Interpretad el resultado en la mesa. Queda anotado en el registro.</p>
        </>
      ) : (
        <>
          <p className="small muted">
            Para todo lo que la escena no prevé. En esta versión el máster guionizado no improvisa: la acción y su tirada quedan registradas y la mesa decide qué
            significan.
          </p>
          <label className="field">
            <span>¿Qué intentáis?</span>
            <textarea style={{ minHeight: 70 }} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ej.: Buscar huellas en la escalera" />
          </label>
          <ActorPicker value={actor} onChange={setActor} />
          <div className="row" style={{ marginTop: 12 }}>
            <button className={`chip ${withRoll ? 'on' : ''}`} onClick={() => setWithRoll(true)}>Con tirada</button>
            <button className={`chip ${!withRoll ? 'on' : ''}`} onClick={() => setWithRoll(false)}>Sin tirada</button>
          </div>
          {withRoll ? (
            <RollPanel key={actor} stats={['buscar_examinar', 'psicologia', 'atletismo']} valueOf={(s) => statValue(game, actor, s)} digital={game.settings.diceMode === 'digital'} onConfirm={doIt} />
          ) : (
            <button className="btn primary block" style={{ marginTop: 14 }} onClick={() => doIt()} disabled={!desc.trim()}>
              Anotar
            </button>
          )}
        </>
      )}
    </Sheet>
  );
}

