import { useState } from 'react';
import { useRoom } from '../../app/room';
import { useGame } from '../../app/store';
import { DiceRoller } from '../../components/DiceRoller';
import { Face } from '../../components/Face';
import { Sheet } from '../../components/Sheet';
import { getInvestigatorTemplate } from '../../data/investigators';
import type { Modifier } from '../../engine/rules/dice';
import { DEGREE_LABEL } from '../../engine/rules/dice';
import { ATTRIBUTES, SKILL_IDS, statLabel, type StatId } from '../../engine/rules/skills';
import { INTENSITY_LABEL, type Intensity } from '../../engine/rules/stability';
import { applyOps, clearCondition, draft, resolveStabilityCheck, statValue } from '../../engine/state/engine';
import type { InvestigatorState } from '../../engine/state/schema';
import type { Operation } from '../../engine/state/operations';
import { callRoll, dropRoll, moveToken, submitRoll, zoneState } from '../../engine/table/table';

/** Las personas: dónde están, cómo están y qué les pides. */
export function TableTab({ onWrite }: { onWrite: (id: string) => void }) {
  const { game, campaign, act } = useGame();
  const room = useRoom();
  const [open, setOpen] = useState<string | null>(null);
  const zones = zoneState(game, campaign);
  const loose = game.table.rolls.filter((r) => !r.requestId);
  const inv = game.investigators.find((i) => i.id === open);

  return (
    <>
      {loose.map((r) => (
        <section key={r.id} className="card result">
          <small>{game.investigators.find((i) => i.id === r.investigatorId)?.name} · {r.reason}{r.secret ? ' · en secreto' : ''}</small>
          {r.result ? (
            <div className="row"><b className={`degree-word ${r.result.degree}`}>{r.result.kept} — {DEGREE_LABEL[r.result.degree]}</b><span className="muted small">{statLabel(r.result.stat)} {r.result.value}</span><span className="spacer" /><button className="btn small ghost" onClick={() => act((g) => dropRoll(g, r.id))}>Visto</button></div>
          ) : r.secret ? (
            <DiceRoller stats={r.stats} modifier={r.modifier} valueOf={(s) => statValue(game, r.investigatorId, s)} digital={game.settings.diceMode === 'digital'} onRoll={(s, d) => act((g) => submitRoll(g, r.id, s, d))} />
          ) : (
            <div className="row"><span className="waiting" style={{ flex: 1 }}>Esperando la tirada…</span><button className="btn small ghost" onClick={() => act((g) => dropRoll(g, r.id))}>Anular</button></div>
          )}
        </section>
      ))}
      <div className="row" style={{ marginBottom: 12 }}>
        <button className={`chip ${game.table.frozen ? 'on' : ''}`} onClick={() => act((g) => ({ ...g, table: { ...g.table, frozen: !g.table.frozen } }))}>{game.table.frozen ? 'Fichas detenidas' : 'Las fichas se mueven libremente'}</button>
      </div>
      {game.investigators.map((i) => {
        const player = game.players.find((p) => p.id === i.playerId);
        const check = game.pendingChecks.find((c) => c.investigatorId === i.id);
        const unread = game.privateMessages.some((m) => m.to === i.id && !m.delivered);
        return (
          <section key={i.id} className="card person">
            <button className="person-head" onClick={() => setOpen(i.id)}>
              <Face id={i.id} name={i.name} size={54} />
              <span>
                <b>{i.name}</b>
                <small>{player?.name}{room.present(i.playerId) ? '' : ' · sin conexión'}{unread ? ' · tiene un mensaje sin abrir' : ''}</small>
                <small>Salud {i.hp}/{i.maxHp} · Estabilidad {i.stability}{i.conditions.length ? ` · ${i.conditions.join(', ')}` : ''}</small>
              </span>
            </button>
            {check && (
              <div className="row small">
                <span className="waiting" style={{ flex: 1 }}>Prueba de Estabilidad: {check.reason}</span>
                <StabilityByHand id={check.id} />
              </div>
            )}
            <div className="row">
              <select className="chip-select grow" aria-label={`Zona de ${i.name}`} value={game.table.zones[i.id] ?? ''} onChange={(e) => act((g) => moveToken(g, campaign, i.id, e.target.value, true))}>
                {!game.table.zones[i.id] && <option value="">Sin colocar</option>}
                {zones.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
              </select>
              <button className="btn small" onClick={() => setOpen(i.id)}>Pedir o cambiar</button>
              <button className="btn small" onClick={() => onWrite(i.id)}>Secreto</button>
            </div>
          </section>
        );
      })}
      {inv && <Person key={inv.id} inv={inv} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Si alguien no puede tirar (sin móvil, sin batería), tira el máster. */
function StabilityByHand({ id }: { id: string }) {
  const { game, act } = useGame();
  const [open, setOpen] = useState(false);
  const c = game.pendingChecks.find((x) => x.id === id);
  if (!c) return null;
  return (
    <>
      <button className="btn small ghost" onClick={() => setOpen(true)}>Tirar aquí</button>
      {open && (
        <Sheet title="Prueba de Estabilidad" onClose={() => setOpen(false)}>
          <DiceRoller stats={['estabilidad']} valueOf={(s) => statValue(game, c.investigatorId, s)} digital={game.settings.diceMode === 'digital'} onRoll={(_, d) => { act((g) => resolveStabilityCheck(g, id, d).state); setOpen(false); }} />
        </Sheet>
      )}
    </>
  );
}

function Person({ inv, onClose }: { inv: InvestigatorState; onClose: () => void }) {
  const { game, campaign, act } = useGame();
  const t = getInvestigatorTemplate(inv.id);
  const [stat, setStat] = useState<StatId>('buscar_examinar');
  const [modifier, setModifier] = useState<Modifier>('normal');
  const [reason, setReason] = useState('');
  const [item, setItem] = useState('');
  const op = (...ops: Operation[]) =>
    act((g) => {
      const s = draft(g);
      applyOps(s, campaign, ops, inv.id);
      return s;
    });
  const ask = (secret: boolean) => act((g) => callRoll(g, { investigatorId: inv.id, stats: [stat], modifier, reason: reason.trim() || statLabel(stat), secret })) && onClose();
  const step = (label: string, value: string, field: 'hp' | 'stability' | 'money', by: number) => (
    <div className="stepper">
      <span>{label}</span>
      <button aria-label={`Quitar ${label}`} onClick={() => op({ op: 'adjust', target: inv.id, stat: field, delta: -by })}>−</button>
      <b>{value}</b>
      <button aria-label={`Añadir ${label}`} onClick={() => op({ op: 'adjust', target: inv.id, stat: field, delta: by })}>+</button>
    </div>
  );
  return (
    <Sheet title={inv.name} onClose={onClose}>
      <div className="section-label">Pedir una tirada</div>
      <select aria-label="Habilidad" value={stat} onChange={(e) => setStat(e.target.value as StatId)}>
        {[...SKILL_IDS, ...ATTRIBUTES].map((s) => <option key={s} value={s}>{statLabel(s)} ({statValue(game, inv.id, s)})</option>)}
      </select>
      <input style={{ marginTop: 8 }} type="text" maxLength={120} placeholder="¿Para qué? (lo verá al tirar)" aria-label="Motivo" value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="seg" style={{ margin: '8px 0' }}>
        {(['normal', 'ventaja', 'penalizacion'] as const).map((m) => <button key={m} className={`chip ${modifier === m ? 'on' : ''}`} onClick={() => setModifier(m)}>{m === 'normal' ? 'Normal' : m === 'ventaja' ? 'Ventaja' : 'Penalización'}</button>)}
      </div>
      <div className="row two">
        <button className="btn primary" onClick={() => ask(false)}>Que tire</button>
        <button className="btn" onClick={() => ask(true)}>Tiro yo en secreto</button>
      </div>

      <div className="section-label">Prueba de Estabilidad</div>
      <div className="seg">
        {(['leve', 'moderada', 'grave'] as Intensity[]).map((n) => (
          <button key={n} className="chip" onClick={() => op({ op: 'stability_check', target: inv.id, intensity: n, reason: reason.trim() || 'Algo que no debería estar ahí' }) && onClose()}>{INTENSITY_LABEL[n]}</button>
        ))}
      </div>

      <div className="section-label">Estado</div>
      {step('Salud', `${inv.hp}/${inv.maxHp}`, 'hp', 1)}
      {step('Estabilidad', String(inv.stability), 'stability', 1)}
      {step('Dinero (peniques)', String(inv.money), 'money', 12)}
      {inv.conditions.length > 0 && (
        <div className="row" style={{ marginTop: 8 }}>
          {inv.conditions.map((c) => <button key={c} className="chip" onClick={() => act((g) => clearCondition(g, inv.id, c))}>{c} ✕</button>)}
        </div>
      )}

      <div className="section-label">Objetos</div>
      <p className="small">{inv.items.map((i) => i.name).join(' · ') || 'Ninguno'}</p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (item.trim() && op({ op: 'add_item', target: inv.id, item: item.trim() })) setItem('');
        }}
      >
        <input style={{ flex: 1, width: 'auto' }} type="text" maxLength={80} placeholder="Darle un objeto" aria-label="Objeto nuevo" value={item} onChange={(e) => setItem(e.target.value)} />
        <button className="btn small" disabled={!item.trim()}>Dar</button>
      </form>

      <div className="section-label">Lo que esconde</div>
      <p className="small"><b>Secreto</b> ({inv.secretStatus}): {t.secret}</p>
      <p className="small"><b>Le mueve:</b> {t.motivation}</p>
      <p className="small"><b>Recuerdo incompleto:</b> {t.incompleteMemory}</p>
      {inv.journal && <p className="small"><b>Diario:</b> {inv.journal}</p>}
    </Sheet>
  );
}
