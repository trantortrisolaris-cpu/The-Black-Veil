import { Face } from '../../components/Face';
import { AttributesGrid } from '../../components/InvestigatorDetails';
import { getInvestigatorTemplate } from '../../data/investigators';
import { SKILL_IDS, SKILLS } from '../../engine/rules/skills';
import { formatMoney, HEALTH_LABEL, healthStatus } from '../../engine/rules/stability';
import { investigatorStat } from '../../engine/state/engine';
import type { PlayerView } from '../../engine/table/views';

export function SheetTab({ view }: { view: PlayerView }) {
  const me = view.me!;
  const t = getInvestigatorTemplate(me.id);
  const own = SKILL_IDS.filter((s) => t.skills[s] !== undefined).sort((a, b) => t.skills[b]! - t.skills[a]!);
  const rest = SKILL_IDS.filter((s) => t.skills[s] === undefined);
  return (
    <>
      <div className="sheet-hero">
        <Face id={me.id} name={me.name} size={132} />
        <div>
          <h2>{me.name}</h2>
          <p className="muted small">{t.age} años · {t.profession}</p>
          <p className="small"><em>{t.personality}</em></p>
        </div>
      </div>
      <div className="gauges">
        <div><small>Salud</small><b>{me.hp}<i>/{me.maxHp}</i></b><span>{HEALTH_LABEL[healthStatus(me.hp, me.maxHp)]}</span></div>
        <div><small>Estabilidad</small><b>{me.stability}<i>/{me.startStability}</i></b><span>{me.stability >= me.startStability * 0.8 ? 'Serenidad' : me.stability >= me.startStability * 0.5 ? 'Inquietud' : 'Al límite'}</span></div>
        <div><small>Dinero</small><b className="money">{formatMoney(me.money)}</b></div>
      </div>
      {me.conditions.length > 0 && (
        <>
          <div className="section-label">Reacciones</div>
          <div className="row">{me.conditions.map((c) => <span key={c} className="badge burdeos">{c}</span>)}</div>
        </>
      )}
      <div className="section-label">Objetos</div>
      <ul className="items">
        {me.items.map((i) => (
          <li key={i.id}><b>{i.name}</b>{i.note && <small>{i.note}</small>}</li>
        ))}
      </ul>
      <div className="section-label">Habilidades</div>
      <div className="stat-grid">
        {own.map((s) => (
          <div key={s} className={t.highlighted.includes(s) ? 'hi' : ''}><span>{SKILLS[s].label}</span><b>{t.skills[s]}</b></div>
        ))}
      </div>
      <details className="plain-list">
        <summary>Lo que no dominas</summary>
        <div className="stat-grid">{rest.map((s) => <div key={s}><span>{SKILLS[s].label}</span><b>{investigatorStat(me, s)}</b></div>)}</div>
      </details>
      <div className="section-label">Atributos</div>
      <AttributesGrid t={t} />
      <div className="section-label">Trasfondo</div>
      <p className="small">{t.background}</p>
    </>
  );
}
