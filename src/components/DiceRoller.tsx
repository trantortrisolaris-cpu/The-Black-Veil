import { useEffect, useRef, useState } from 'react';
import { criticalThreshold, DEGREE_LABEL, diceNeeded, formatD100, parseD100, type Degree, type Modifier } from '../engine/rules/dice';
import { statLabel, type StatId } from '../engine/rules/skills';
import { rollD100 } from '../services/random';

/**
 * Una tirada, con la mejor habilidad ya elegida. Con dados digitales rueda en pantalla; con dados
 * físicos se escribe el número. El grado lo calcula siempre el motor.
 */
export function DiceRoller({ stats, modifier = 'normal', valueOf, digital, onRoll }: { stats: StatId[]; modifier?: Modifier; valueOf: (s: StatId) => number; digital: boolean; onRoll: (stat: StatId, rolls: number[]) => void }) {
  const [stat, setStat] = useState<StatId>(() => stats.reduce((a, b) => (valueOf(b) > valueOf(a) ? b : a)));
  const [typed, setTyped] = useState(['', '']);
  const [manual, setManual] = useState(!digital);
  const [rolling, setRolling] = useState<number[] | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const n = diceNeeded(modifier);
  const value = valueOf(stat);
  const parsed = typed.slice(0, n).map((d) => parseD100(d));
  const ready = parsed.every((x) => x !== null);

  const roll = () => {
    if (rolling) return;
    const final = Array.from({ length: n }, rollD100);
    let left = 14;
    navigator.vibrate?.(Array.from({ length: 13 }, (_, i) => 12 + (i % 3) * 6));
    setRolling(final.map(rollD100));
    timer.current = setInterval(() => {
      if (--left > 0) return setRolling(final.map(rollD100));
      clearInterval(timer.current);
      setRolling(final);
      setTimeout(() => onRoll(stat, final), 700);
    }, 75);
  };

  return (
    <div className="roller">
      {stats.length > 1 && (
        <div className="row center-row">
          {stats.map((s) => (
            <button key={s} className={`chip ${s === stat ? 'on' : ''}`} disabled={Boolean(rolling)} onClick={() => setStat(s)}>
              {statLabel(s)} <b>{valueOf(s)}</b>
            </button>
          ))}
        </div>
      )}
      <p className="target center">
        {stats.length === 1 && <>{statLabel(stat)} · </>}saca <b>{value}</b> o menos
        <small>crítico con {Math.max(1, criticalThreshold(value))} o menos</small>
      </p>
      {modifier !== 'normal' && (
        <p className="center">
          <span className={`badge ${modifier === 'ventaja' ? 'verde' : 'burdeos'}`}>{modifier === 'ventaja' ? 'Ventaja: vale el menor' : 'Penalización: vale el mayor'}</span>
        </p>
      )}
      {!manual ? (
        <>
          <div className="dice-faces" aria-live="polite">
            {(rolling ?? Array.from({ length: n }, () => 0)).map((d, i) => (
              <div key={i} className={`die ${rolling ? 'moving' : ''}`}>{d ? formatD100(d) : '··'}</div>
            ))}
          </div>
          <button className="btn primary block big" disabled={Boolean(rolling)} onClick={roll}>Tirar los dados</button>
        </>
      ) : (
        <>
          <div className="dice-inputs">
            {Array.from({ length: n }, (_, i) => (
              <input key={i} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} placeholder="d100" aria-label={`Dado ${i + 1}`} value={typed[i]} onChange={(e) => setTyped((d) => d.map((x, j) => (j === i ? e.target.value.replace(/\D/g, '') : x)))} />
            ))}
          </div>
          <p className="small muted center">Tira {n === 2 ? 'dos veces ' : ''}los dos dados de diez y escribe el número. 00 = 100.</p>
          <button className="btn primary block big" disabled={!ready} onClick={() => onRoll(stat, parsed as number[])}>Entregar la tirada</button>
        </>
      )}
      {digital && !rolling && (
        <button className="link center" onClick={() => setManual((m) => !m)}>{manual ? 'Usar los dados de la pantalla' : 'He tirado dados de verdad'}</button>
      )}
    </div>
  );
}

export function RollResult({ kept, degree, note }: { kept: number; degree: Degree; note?: string }) {
  return (
    <div className="roll-result">
      <div className="num">{formatD100(kept)}</div>
      <div className={`degree ${degree}`}>{DEGREE_LABEL[degree]}</div>
      {note && <p className="small muted">{note}</p>}
    </div>
  );
}
