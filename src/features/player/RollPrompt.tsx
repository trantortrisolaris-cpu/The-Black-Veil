import { useEffect, useState, type ReactNode } from 'react';
import { DiceRoller, RollResult } from '../../components/DiceRoller';
import { Sheet } from '../../components/Sheet';
import { resolveCheck, type Degree } from '../../engine/rules/dice';
import { INTENSITY_LABEL, stabilityLoss, TEMPORARY_REACTIONS } from '../../engine/rules/stability';
import { investigatorStat } from '../../engine/state/engine';
import type { PlayerView } from '../../engine/table/views';
import type { Send } from './PlayerApp';

/** Hay que tirar: salta en el móvil de quien tiene que hacerlo. `children`: la barra de voz. */
export function RollPrompt({ view, send, children }: { view: PlayerView; send: Send; children?: ReactNode }) {
  const me = view.me!;
  const [shock, setShock] = useState<{ kept: number; degree: Degree; loss: number } | null>(null);
  const [hidden, setHidden] = useState<string | null>(null);
  const roll = view.rolls.find((r) => r.id !== hidden);
  const check = view.checks[0];
  const digital = view.diceMode === 'digital';
  const wanted = roll && !roll.result ? roll.id : check?.id;
  useEffect(() => {
    if (wanted) navigator.vibrate?.([90, 60, 90]);
  }, [wanted]);

  if (shock)
    return (
      <Sheet closable={false} title="Tu Estabilidad" onClose={() => undefined}>
        <RollResult kept={shock.kept} degree={shock.degree} note={shock.loss ? `Pierdes ${shock.loss} de Estabilidad.` : 'Te mantienes firme.'} />
        <button className="btn primary block" onClick={() => setShock(null)}>Seguir</button>
      </Sheet>
    );

  if (view.reaction)
    return (
      <Sheet closable={false} title="La impresión es fuerte" onClose={() => undefined}>
        <p>¿Cómo reacciona {me.name}? El control sigue siendo tuyo.</p>
        <div className="action-list">
          {TEMPORARY_REACTIONS.map((r) => (
            <button key={r.id} className="action" onClick={() => void send({ t: 'reaccion', id: r.id })}>
              <span className="txt">{r.label}<small>{r.hint}</small></span>
            </button>
          ))}
          <button className="btn ghost block" onClick={() => void send({ t: 'reaccion', id: null })}>Lo interpreto a mi manera</button>
        </div>
        {children}
      </Sheet>
    );

  if (roll)
    return (
      <Sheet closable={false} title={roll.reason} onClose={() => undefined}>
        {roll.result ? (
          <>
            <RollResult kept={roll.result.kept} degree={roll.result.degree} note={view.director === 'app' ? 'Mira el tablero.' : 'El máster está mirando el resultado…'} />
            <button className="btn ghost block" onClick={() => setHidden(roll.id)}>Cerrar</button>
          </>
        ) : (
          <>
            {roll.note && <p className="center small muted">{roll.note}</p>}
            <DiceRoller key={roll.id} stats={roll.stats} modifier={roll.modifier} valueOf={(s) => investigatorStat(me, s)} digital={digital} onRoll={(stat, rolls) => void send({ t: 'tirar', roll: roll.id, stat, rolls })} />
            {view.director === 'app' && roll.requestId && <button className="link center" onClick={() => void send({ t: 'retirar', request: roll.requestId! })}>Mejor no lo hago</button>}
            {children}
          </>
        )}
      </Sheet>
    );

  if (check)
    return (
      <Sheet closable={false} title="Prueba de Estabilidad" onClose={() => undefined}>
        <p><span className="badge burdeos">{INTENSITY_LABEL[check.intensity]}</span></p>
        <p><em>{check.reason}.</em></p>
        <DiceRoller
          key={check.id}
          stats={['estabilidad']}
          valueOf={() => me.stability}
          digital={digital}
          onRoll={(_, rolls) => {
            const r = resolveCheck(me.stability, rolls);
            void send({ t: 'estabilidad', check: check.id, rolls }).then((ok) => ok && setShock({ kept: r.kept, degree: r.degree, loss: stabilityLoss(check.intensity, r.degree) }));
          }}
        />
        {children}
      </Sheet>
    );
  return null;
}
