import type { Element } from '../../engine/narrative/campaign';

/**
 * Plano del despacho de Wren (vista cenital, sin cuadrícula: en investigación
 * prima la claridad espacial). Los puntos de interés salen del contenido.
 */
export function OfficeMap({
  elements,
  examined,
  onSelect,
}: {
  elements: Element[];
  /** Elementos con alguna acción ya realizada. */
  examined: Set<string>;
  onSelect: (id: string) => void;
}) {
  const wall = '#6b6150';
  const wood = '#3b2a1d';
  return (
    <div className="map-wrap">
      <svg viewBox="-4 -4 108 108" role="img" aria-label="Plano del despacho de Frederick Wren">
        <defs>
          <pattern id="floor" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#1a1612" />
            <path d="M0 3 H6 M3 0 V3 M0 6 V3" stroke="#221d17" strokeWidth="0.5" />
          </pattern>
          <radialGradient id="lamp" cx="50%" cy="40%" r="40%">
            <stop offset="0%" stopColor="#e0c47c" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#e0c47c" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Rellano */}
        <rect x="0" y="86" width="100" height="14" fill="#14110e" />
        <text x="80" y="95" fontSize="2.6" fill="#6b6150">Rellano · escalera</text>
        <path d="M70 99 h6 v-3 h6 v-3 h6 v-3" fill="none" stroke="#3a3328" strokeWidth="0.6" />
        {/* Suelo y luz */}
        <rect x="2" y="2" width="96" height="82" fill="url(#floor)" />
        <rect x="2" y="2" width="96" height="82" fill="url(#lamp)" />
        {/* Alfombra */}
        <rect x="26" y="24" width="48" height="44" rx="1" fill="#3a1a1f" opacity="0.55" stroke="#5a2a30" strokeWidth="0.4" />
        {/* Muros */}
        <path d="M2 2 H43 M57 2 H98 V84 H57 M43 84 H2 V2" fill="none" stroke={wall} strokeWidth="2" />
        {/* Ventana */}
        <rect x="43" y="1" width="14" height="2" fill="#5b7480" opacity="0.6" />
        {/* Puerta (abierta) */}
        <path d="M43 84 A12 12 0 0 1 55 72" fill="none" stroke={wall} strokeWidth="0.4" strokeDasharray="1 1" />
        <line x1="43" y1="84" x2="55" y2="72" stroke={wood} strokeWidth="1.4" />
        {/* Escritorio */}
        <rect x="30" y="30" width="40" height="22" fill={wood} stroke="#5a4330" strokeWidth="0.6" />
        <rect x="33" y="33" width="20" height="12" fill="#22402f" opacity="0.8" />
        <circle cx="50" cy="66" r="4" fill="#2b2018" stroke="#5a4330" strokeWidth="0.4" />
        {/* Archivo */}
        <rect x="3" y="50" width="6" height="32" fill="#2b2018" stroke="#5a4330" strokeWidth="0.4" />
        {Array.from({ length: 7 }, (_, i) => (
          <line key={i} x1="3" x2="9" y1={54 + i * 4} y2={54 + i * 4} stroke="#5a4330" strokeWidth="0.3" />
        ))}
        {/* Reloj de pared */}
        <rect x="3" y="24" width="4" height="12" fill={wood} stroke="#c2a35a" strokeWidth="0.3" />
        {/* Chimenea */}
        <rect x="93" y="36" width="5" height="18" fill="#26221d" stroke={wall} strokeWidth="0.5" />
        <rect x="94" y="40" width="3" height="10" fill="#0c0b0a" />
        {/* Butaca de visitas */}
        <rect x="70" y="58" width="9" height="9" rx="2" fill="#3a2a22" stroke="#5a4330" strokeWidth="0.3" />

        {elements.map((e) => {
          const done = examined.has(e.id);
          return (
            <g
              key={e.id}
              className={`hotspot ${done ? 'done' : 'pulse'}`}
              transform={`translate(${e.map.x} ${e.map.y})`}
              onClick={() => onSelect(e.id)}
              role="button"
              tabIndex={0}
              aria-label={e.label}
              onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && onSelect(e.id)}
            >
              <circle r="5.5" fill="transparent" />
              <circle className="ring" r="3.4" />
              <text>{e.icon}</text>
              <text className="label" y="6.2">{e.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
