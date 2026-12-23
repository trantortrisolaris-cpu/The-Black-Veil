import { artUrl } from '../services/art';

/** Retrato de camafeo generado en SVG: silueta, emblema e iniciales. Original y ligero. */
export function Portrait({ name, color, accent, emblem, size = 64, art }: { name: string; color: string; accent: string; emblem: string; size?: number; art?: string }) {
  const url = art ? artUrl(art) : undefined;
  if (url) return <img className="portrait portrait-img" src={url} draggable={false} alt={`Retrato de ${name}`} width={size} height={size * 1.25} />;
  const initials = name
    .replace(/^(Dr\.|Lord|Lady|Professor|Prof\.|Mrs\.|Mr\.|Miss)\s+/i, '')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const id = `g-${name.replace(/\W/g, '')}`;
  return (
    <svg className="portrait" width={size} height={size * 1.25} viewBox="0 0 80 100" role="img" aria-label={`Retrato de ${name}`}>
      <defs>
        <radialGradient id={id} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
        <clipPath id={`${id}-c`}>
          <ellipse cx="40" cy="50" rx="34" ry="44" />
        </clipPath>
      </defs>
      <ellipse cx="40" cy="50" rx="38" ry="48" fill="none" stroke={accent} strokeWidth="2" />
      <ellipse cx="40" cy="50" rx="34" ry="44" fill={`url(#${id})`} />
      <g clipPath={`url(#${id}-c)`} fill="#0d0c0b" opacity="0.88">
        <circle cx="40" cy="42" r="14" />
        <path d="M12 100 C14 74 26 62 40 62 C54 62 66 74 68 100 Z" />
      </g>
      <text x="40" y="20" textAnchor="middle" fontSize="11" fill={accent} opacity="0.9">{emblem}</text>
      <text x="40" y="88" textAnchor="middle" fontSize="12" fontFamily="IM Fell English, serif" fill={accent}>{initials}</text>
    </svg>
  );
}
