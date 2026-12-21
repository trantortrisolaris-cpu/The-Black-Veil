import { useState } from 'react';
import { criticalThreshold, diceNeeded, parseD100, type Modifier } from '../../engine/rules/dice';
import { ATTRIBUTES, SKILL_IDS, statLabel, type StatId } from '../../engine/rules/skills';
import { rollD100 } from '../../services/random';

export interface RollChoice {
  stat: StatId;
  modifier: Modifier;
  rolls: number[];
}

/**
 * Panel de tirada: habilidad, ventaja/penalización y dados.
 * El jugador introduce el resultado del dado físico (o pulsa «Tirar» en modo digital).
 * El cálculo del grado lo hace siempre el motor.
 */
export function RollPanel({
  stats,
  allowOther = true,
  valueOf,
  digital,
  hint,
  confirmLabel = 'Resolver',
  onConfirm,
}: {
  stats: StatId[];
  allowOther?: boolean;
  valueOf: (s: StatId) => number;
  digital: boolean;
  hint?: { modifier: 'ventaja' | 'penalizacion'; reason: string };
  confirmLabel?: string;
  onConfirm: (c: RollChoice) => void;
}) {
  const [stat, setStat] = useState<StatId>(stats[0] ?? 'buscar_examinar');
  const [modifier, setModifier] = useState<Modifier>('normal');
  const [dice, setDice] = useState<string[]>(['', '']);
  const [other, setOther] = useState(false);
  const n = diceNeeded(modifier);
  const parsed = dice.slice(0, n).map((d) => parseD100(d));
  const valid = parsed.every((x) => x !== null);
  const value = valueOf(stat);

  const rollDigital = () => setDice([String(rollD100()), String(rollD100())]);

  return (
    <div>
      <div className="section-label" style={{ marginTop: 8 }}>Habilidad</div>
      <div className="row">
        {stats.map((s) => (
          <button key={s} className={`chip ${s === stat && !other ? 'on' : ''}`} onClick={() => { setStat(s); setOther(false); }}>
            {statLabel(s)} {valueOf(s)}
          </button>
        ))}
        {allowOther && (
          <button className={`chip ${other ? 'on' : ''}`} onClick={() => setOther(true)}>
            Otro enfoque…
          </button>
        )}
      </div>
      {other && (
        <label className="field" style={{ marginTop: 10 }}>
          <span>Si el jugador argumenta otro enfoque y la mesa lo acepta:</span>
          <select value={stat} onChange={(e) => setStat(e.target.value as StatId)}>
            <optgroup label="Habilidades">
              {SKILL_IDS.map((s) => (
                <option key={s} value={s}>{statLabel(s)} ({valueOf(s)})</option>
              ))}
            </optgroup>
            <optgroup label="Atributos">
              {ATTRIBUTES.map((a) => (
                <option key={a} value={a}>{statLabel(a)} ({valueOf(a)})</option>
              ))}
            </optgroup>
          </select>
        </label>
      )}

      <div className="section-label">Circunstancias</div>
      <div className="seg">
        {(['normal', 'ventaja', 'penalizacion'] as const).map((m) => (
          <button key={m} className={`chip ${modifier === m ? 'on' : ''}`} style={{ justifyContent: 'center' }} onClick={() => setModifier(m)}>
            {m === 'normal' ? 'Normal' : m === 'ventaja' ? 'Ventaja' : 'Penalización'}
          </button>
        ))}
      </div>
      {hint && (
        <p className="small muted" style={{ marginTop: 6 }}>
          Sugerencia: {hint.modifier === 'ventaja' ? 'ventaja' : 'penalización'} — {hint.reason}. La mesa decide.
        </p>
      )}

      <p className="target center" style={{ marginTop: 14 }}>
        Hay que sacar <b>{value}</b> o menos · crítico con <b>{Math.max(1, criticalThreshold(value))}</b> o menos
      </p>

      <div className="dice-inputs">
        {Array.from({ length: n }, (_, i) => (
          <input
            key={i}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={3}
            placeholder="d100"
            aria-label={`Dado ${i + 1}`}
            value={dice[i]}
            onChange={(e) => setDice((d) => d.map((x, j) => (j === i ? e.target.value.replace(/\D/g, '') : x)))}
          />
        ))}
      </div>
      <p className="small muted center" style={{ marginTop: 6 }}>
        {n === 2 ? 'Lanzad dos d100: con ventaja cuenta el menor; con penalización, el mayor. ' : ''}00 = 100.
      </p>
      <div className="row" style={{ marginTop: 8 }}>
        {digital && (
          <button className="btn ghost" style={{ flex: 1 }} onClick={rollDigital}>
            🎲 Tirar
          </button>
        )}
        <button className="btn primary" style={{ flex: 2 }} disabled={!valid} onClick={() => onConfirm({ stat, modifier, rolls: parsed as number[] })}>
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
