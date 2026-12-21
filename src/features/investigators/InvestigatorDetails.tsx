import type { InvestigatorTemplate } from '../../engine/narrative/content-schema';
import { ATTRIBUTES, ATTRIBUTE_LABEL, SKILLS, type SkillId } from '../../engine/rules/skills';
import { formatMoney } from '../../engine/rules/stability';

/** Información pública de un investigador (sin secretos). */
export function PublicInfo({ t }: { t: InvestigatorTemplate }) {
  return (
    <>
      <p className="muted small" style={{ marginBottom: 6 }}>
        {t.age} años · {t.profession}
      </p>
      <p><em>{t.personality}</em></p>
      <p className="small">{t.background}</p>
      <div className="section-label">Habilidades destacadas</div>
      <div className="stat-grid">
        {t.highlighted.map((s) => (
          <div key={s} className="hi">
            <span>{SKILLS[s as SkillId].label}</span>
            <b>{t.skills[s as SkillId]}</b>
          </div>
        ))}
      </div>
      <div className="section-label">Objetos</div>
      <p className="small">{t.items.map((i) => i.name).join(' · ')}</p>
      <p className="small muted">
        Salud {t.hp} · Estabilidad {t.stability} · {formatMoney(t.money)}
      </p>
    </>
  );
}

export function AttributesGrid({ t }: { t: InvestigatorTemplate }) {
  return (
    <div className="stat-grid">
      {ATTRIBUTES.map((a) => (
        <div key={a}>
          <span>{ATTRIBUTE_LABEL[a]}</span>
          <b>{t.attributes[a]}</b>
        </div>
      ))}
    </div>
  );
}
