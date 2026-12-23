import { getInvestigatorTemplate } from '../data/investigators';
import { Portrait } from './Portrait';

/** Retrato de un investigador por su id. */
export function Face({ id, name, size = 56 }: { id: string; name?: string; size?: number }) {
  const t = getInvestigatorTemplate(id);
  return <Portrait name={name ?? t.name} {...t.portrait} art={`investigadores/${id}`} size={size} />;
}

/** «Dra. Pembroke», «Lord Ashcombe»… para las etiquetas pequeñas. */
export function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const title = /^(Dr\.?|Dra\.?|Lord|Lady|Prof\.?|Professor|Profesora?|Mrs\.|Mr\.|Miss|Sir)$/i.test(parts[0]!) ? `${parts[0]} ` : '';
  return title + parts.at(-1)!;
}
