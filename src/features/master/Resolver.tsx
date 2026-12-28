import { useState } from 'react';
import { useGame } from '../../app/store';
import { DiceRoller, RollResult } from '../../components/DiceRoller';
import { Sheet } from '../../components/Sheet';
import { investigatorName, render } from '../../engine/narrative/campaign';
import { stripSpeaker } from '../../engine/narrative/speech-text';
import { DEGREE_LABEL, type Degree, type Modifier } from '../../engine/rules/dice';
import { ATTRIBUTES, SKILL_IDS, statLabel, type StatId } from '../../engine/rules/skills';
import { actionAvailability, findAction, plannedOutcome, statValue, type ActionRef } from '../../engine/state/engine';
import type { TableRequest } from '../../engine/state/schema';
import { callRoll, dropRequest, resolveAction, resolveFree, submitRoll } from '../../engine/table/table';
import { describeOp } from './describe';

const DEGREES: Degree[] = ['critico', 'exito', 'fallo', 'pifia'];

/**
 * El máster decide qué pasa con una acción: concederla, pedir una tirada (a la
 * vista o en secreto), cambiar el resultado y descartar consecuencias.
 */
export function Resolver({ actorId, actionRef, request, onDone }: { actorId: string; actionRef?: ActionRef; request?: TableRequest; onDone?: () => void }) {
  const { game, campaign, act, run } = useGame();
  const action = actionRef ? run(() => findAction(game, campaign, actionRef)) : undefined;
  const roll = game.table.rolls.find((r) => (request ? r.requestId === request.id : false));
  const suggested = action?.skills ?? [];
  const [stats, setStats] = useState<StatId[]>(suggested.length ? suggested : ['buscar_examinar']);
  const [modifier, setModifier] = useState<Modifier>('normal');
  const [forced, setForced] = useState<Degree | null>(null);
  const [skip, setSkip] = useState<number[]>([]);
  const [asking, setAsking] = useState(false);
  const [story, setStory] = useState(() => (request?.suggest ? stripSpeaker(request.suggest) : ''));
  const [minutes, setMinutes] = useState(5);
  const [behind, setBehind] = useState(false);

  const name = investigatorName(game, actorId);
  const check = action?.kind === 'check';
  const degree = forced ?? roll?.result?.degree ?? null;
  const outcome = action && (!check || degree) ? plannedOutcome(action, degree ?? undefined) : null;
  const available = actionRef ? run(() => actionAvailability(game, campaign, actionRef)) : undefined;

  const ask = (secret: boolean) =>
    act((g) => callRoll(g, { investigatorId: actorId, stats, modifier, reason: action?.label ?? request?.text ?? 'Una tirada', secret, requestId: request?.id })) && setAsking(false);
  const apply = () => {
    const ok = action
      ? act((g) => resolveAction(g, campaign, { ref: actionRef!, actorId, requestId: request?.id, choice: { ...(forced ? { degree: forced } : {}), skip } }))
      : act((g) => resolveFree(g, request!.id, story, minutes));
    if (ok) onDone?.();
  };
  const toggle = (s: StatId) => setStats((l) => (l.includes(s) ? (l.length > 1 ? l.filter((x) => x !== s) : l) : [...l, s]));

  const secretRoll = roll?.secret && !roll.result;
  const showAsk = request && !roll && (asking || (check && !forced));

  return (
    <div className="resolver">
      {available && !available.enabled && <p className="small muted">El guion no la da por disponible: {available.reason ?? 'todavía no toca'}.</p>}

      {showAsk && (
        <>
          <div className="row">
            {[...new Set([...suggested, ...stats])].map((s) => (
              <button key={s} className={`chip ${stats.includes(s) ? 'on' : ''}`} onClick={() => toggle(s)}>{statLabel(s)} <b>{statValue(game, actorId, s)}</b></button>
            ))}
            <select className="chip-select" aria-label="Otra habilidad" value="" onChange={(e) => setStats([e.target.value as StatId])}>
              <option value="">Otra…</option>
              {[...SKILL_IDS, ...ATTRIBUTES].map((s) => <option key={s} value={s}>{statLabel(s)} ({statValue(game, actorId, s)})</option>)}
            </select>
          </div>
          <div className="seg">
            {(['normal', 'ventaja', 'penalizacion'] as const).map((m) => (
              <button key={m} className={`chip ${modifier === m ? 'on' : ''}`} onClick={() => setModifier(m)}>{m === 'normal' ? 'Normal' : m === 'ventaja' ? 'Ventaja' : 'Penalización'}</button>
            ))}
          </div>
          {action?.modifierHint && <p className="small muted">El guion sugiere {action.modifierHint.modifier === 'ventaja' ? 'ventaja' : 'penalización'}: {action.modifierHint.reason}.</p>}
          <div className="row two">
            <button className="btn primary" onClick={() => ask(false)}>Que tire</button>
            <button className="btn" onClick={() => ask(true)}>Tiro yo en secreto</button>
          </div>
        </>
      )}

      {roll && !roll.result && !roll.secret && <p className="waiting">Esperando la tirada de {name}… <button className="link" onClick={() => setBehind(true)}>Tirar por su personaje</button></p>}
      {(secretRoll || behind) && roll && !roll.result && (
        <DiceRoller stats={roll.stats} modifier={roll.modifier} valueOf={(s) => statValue(game, actorId, s)} digital={game.settings.diceMode === 'digital'} onRoll={(s, dice) => { act((g) => submitRoll(g, roll.id, s, dice)); setBehind(false); }} />
      )}
      {roll?.result && <RollResult kept={roll.result.kept} degree={roll.result.degree} note={`${statLabel(roll.result.stat)} ${roll.result.value}${roll.secret ? ' · tirada secreta' : ''}`} />}

      {check && (
        <div className="override">
          <small>{roll?.result ? '¿Lo cambias?' : 'O decide tú, sin tirada:'}</small>
          <div className="seg four">
            {DEGREES.map((d) => (
              <button key={d} className={`chip ${degree === d ? 'on' : ''}`} onClick={() => { setForced(forced === d ? null : d); setSkip([]); }}>{DEGREE_LABEL[d]}</button>
            ))}
          </div>
        </div>
      )}

      {outcome && (
        <div className="preview">
          <p className="outcome">{render(outcome.text, game, actorId) || 'Sin texto: cuéntalo tú.'}</p>
          {outcome.ops.map((op, i) => op.op !== 'log' && (
            <label key={i} className="consequence">
              <input type="checkbox" checked={!skip.includes(i)} onChange={() => setSkip((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))} />
              <span>{describeOp(op, game, campaign, actorId)}</span>
            </label>
          ))}
        </div>
      )}

      {!action && request?.kind === 'libre' && (
        <>
          {!roll && !asking && <button className="btn small" onClick={() => setAsking(true)}>Pedir una tirada</button>}
          <textarea className="short" aria-label="Qué ocurre" placeholder="Qué ocurre (opcional: puedes contarlo de viva voz)" value={story} onChange={(e) => setStory(e.target.value)} />
          <label className="row small"><span className="muted">Minutos que lleva</span><input className="tiny" type="number" min={0} max={240} value={minutes} onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))} /></label>
        </>
      )}

      <div className="row two">
        {request && <button className="btn ghost" onClick={() => act((g) => dropRequest(g, request.id))}>No puede ser</button>}
        <button className="btn primary" disabled={Boolean(action && !outcome) || Boolean(roll && !roll.result && !forced)} onClick={apply}>{action ? 'Que ocurra' : 'Resuelto'}</button>
      </div>
    </div>
  );
}

/** El máster lanza una acción del guion por su cuenta y elige quién la hace. */
export function DirectAction({ actionRef, onClose }: { actionRef: ActionRef; onClose: () => void }) {
  const { game, campaign } = useGame();
  const [actor, setActor] = useState(() => {
    const el = game.table.zones;
    return game.investigators.find((i) => i.hp > 0 && el[i.id])?.id ?? game.investigators[0]!.id;
  });
  const a = findAction(game, campaign, actionRef);
  return (
    <Sheet title={a.label} onClose={onClose}>
      {a.hint && <p className="muted small">{a.hint}</p>}
      <div className="section-label">¿Quién lo hace?</div>
      <div className="row">
        {game.investigators.map((i) => <button key={i.id} className={`chip ${actor === i.id ? 'on' : ''}`} onClick={() => setActor(i.id)}>{i.name}</button>)}
      </div>
      <Resolver key={actor} actorId={actor} actionRef={actionRef} onDone={onClose} />
      {a.kind === 'check' && <p className="small muted">Si quieres que tire el jugador, que lo pida desde su móvil, o pídele una tirada en «Mesa».</p>}
    </Sheet>
  );
}
