import { useState } from 'react';
import { useGame } from '../../app/store';
import { Portrait } from '../../components/Portrait';
import { PrivateGate } from '../../components/PrivateGate';
import { getInvestigatorTemplate } from '../../data/investigators';
import { clearCondition, statValue } from '../../engine/state/engine';
import { SKILL_IDS, SKILLS } from '../../engine/rules/skills';
import { formatMoney, HEALTH_LABEL, healthStatus } from '../../engine/rules/stability';
import { AttributesGrid } from './InvestigatorDetails';
import { PrivateSheet } from './PrivateSheet';

/** Pestaña «Fichas»: información pública de cada investigador y acceso a su ficha privada. */
export function SheetsView() {
  const { game, commit } = useGame();
  const [open, setOpen] = useState<string | null>(game.investigators[0]?.id ?? null);
  const [privateFor, setPrivateFor] = useState<string | null>(null);
  const priv = privateFor ? game.investigators.find((i) => i.id === privateFor) : undefined;

  return (
    <div className="screen">
      {game.investigators.map((inv) => {
        const t = getInvestigatorTemplate(inv.id);
        const player = game.players.find((p) => p.id === inv.playerId);
        const expanded = open === inv.id;
        const hs = healthStatus(inv.hp, inv.maxHp);
        return (
          <div key={inv.id} className="card">
            <div className="row clickable" style={{ flexWrap: 'nowrap', cursor: 'pointer' }} onClick={() => setOpen(expanded ? null : inv.id)}>
              <Portrait name={inv.name} {...t.portrait} art={`investigadores/${t.id}`} size={72} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{inv.name}</strong>
                <div className="small muted">{player?.name} · {inv.pronouns}</div>
                <div className="row small" style={{ gap: 6, marginTop: 4 }}>
                  <span style={{ width: 70 }}>Salud {inv.hp}/{inv.maxHp}</span>
                  <div className="bar" style={{ flex: 1 }}><i style={{ width: `${(inv.hp / inv.maxHp) * 100}%` }} /></div>
                </div>
                <div className="row small" style={{ gap: 6 }}>
                  <span style={{ width: 70 }}>Estab. {inv.stability}</span>
                  <div className="bar stab" style={{ flex: 1 }}><i style={{ width: `${inv.stability}%` }} /></div>
                </div>
              </div>
              <span className="muted">{expanded ? '▴' : '▾'}</span>
            </div>
            {inv.conditions.length > 0 && (
              <div className="row" style={{ marginTop: 8 }}>
                {inv.conditions.map((c) => (
                  <button key={c} className="chip" onClick={() => confirm(`¿${inv.name} ya se ha recuperado de «${c}»?`) && commit((g) => clearCondition(g, inv.id, c))}>
                    {c} ✕
                  </button>
                ))}
              </div>
            )}
            {expanded && (
              <div style={{ marginTop: 12 }}>
                <p className="small"><em>{inv.appearance}</em></p>
                <p className="small muted">{t.profession} · {t.age} años · {HEALTH_LABEL[hs]} · <span style={{ whiteSpace: "nowrap" }}>{formatMoney(inv.money)}</span></p>
                <div className="section-label">Atributos</div>
                <AttributesGrid t={t} />
                <div className="section-label">Habilidades</div>
                <div className="stat-grid">
                  {SKILL_IDS.map((s) => (
                    <div key={s} className={t.skills[s] !== undefined ? 'hi' : undefined}>
                      <span>{SKILLS[s].label}</span>
                      <b>{statValue(game, inv.id, s)}</b>
                    </div>
                  ))}
                </div>
                <div className="section-label">Inventario</div>
                <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>
                  {inv.items.map((it) => (
                    <li key={it.id}>
                      {it.name}
                      {it.note && <span className="muted"> — {it.note}</span>}
                    </li>
                  ))}
                </ul>
                <button className="btn ghost block" style={{ marginTop: 14 }} onClick={() => setPrivateFor(inv.id)}>
                  Ficha privada, secreto y diario
                </button>
              </div>
            )}
          </div>
        );
      })}
      {priv && (
        <PrivateGate investigator={priv.name} player={game.players.find((p) => p.id === priv.playerId)?.name} onCancel={() => setPrivateFor(null)} onClose={() => setPrivateFor(null)}>
          <PrivateSheet inv={priv} />
        </PrivateGate>
      )}
    </div>
  );
}
