import type { PlaceView } from '../engine/table/views';

/** Plano de Londres en 1891, dibujado para el juego. Los sitios llegan en % (engine/investigation). */
const W = 1000;
const H = 640;
const THAMES = 'M-20 560 C 90 610 170 610 250 560 C 330 510 380 540 440 500 C 500 460 500 400 512 350 C 522 312 560 304 620 308 C 700 314 740 338 800 330 C 860 322 880 372 930 380 C 970 386 990 372 1030 380';
const ROADS = [
  'M-10 330 L 200 322 L 400 318 L 520 262 L 700 262 L 1010 220',
  'M330 -10 L 372 120 L 420 230 L 470 330 L 486 470',
  'M560 -10 L 548 120 L 530 250 L 540 300',
  'M-10 170 L 180 186 L 420 190 L 640 178 L 1010 90',
  'M660 -10 L 672 140 L 690 262 L 690 310',
  'M200 322 L 250 440 L 300 520',
  'M560 640 L 590 520 L 610 420 L 600 308',
  'M610 420 L 760 440 L 1010 520',
  'M410 640 L 480 560 L 590 520 L 760 440',
  'M850 -10 L 826 150 L 806 330',
];
const LANES = Array.from({ length: 26 }, (_, i) => {
  const x = 60 + ((i * 137) % 900);
  const y = 40 + ((i * 89) % 250);
  return `M${x} ${y} l${40 + ((i * 31) % 60)} ${-14 + ((i * 17) % 30)} M${x + 20} ${y - 26} l${8 - ((i * 7) % 18)} 62`;
}).join(' ');
const RAIL = 'M556 304 L 566 352 L 640 402 L 770 448 L 1010 470';

export function LondonMap({ places, voters, onPick }: { places: PlaceView[]; voters?: (exit: string) => string[]; onPick?: (exit: string) => void }) {
  return (
    <div className="london">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <radialGradient id="ld-paper" cx="50%" cy="45%" r="75%">
            <stop offset="0" stopColor="#d9c79c" />
            <stop offset="0.7" stopColor="#bfa775" />
            <stop offset="1" stopColor="#7d6843" />
          </radialGradient>
          <filter id="ld-ink"><feTurbulence baseFrequency="0.02" numOctaves="3" seed="7" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
          <filter id="ld-grain"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.13  0 0 0 0 0.06  0 0 0 0.28 0" /></filter>
        </defs>
        <rect width={W} height={H} fill="url(#ld-paper)" />
        <g filter="url(#ld-ink)" fill="none" strokeLinecap="round">
          <path d="M150 340 L 330 334 L 336 420 L 190 430 Z M260 120 L 370 90 L 390 176 L 290 190 Z M250 20 L 360 6 L 380 60 L 270 76 Z M392 470 L 470 440 L 476 478 L 410 500 Z" fill="#8f9465" fillOpacity="0.55" stroke="#5e6240" />
          <path d={LANES} stroke="#6b5636" strokeOpacity="0.4" strokeWidth="2" />
          <path d={ROADS.join(' ')} stroke="#5b4526" strokeOpacity="0.55" strokeWidth="9" />
          <path d={ROADS.join(' ')} stroke="#d6c496" strokeWidth="5" />
          <path d={THAMES} stroke="#3d4a47" strokeWidth="50" />
          <path d={THAMES} stroke="#6f827a" strokeWidth="44" />
          <path d={THAMES} stroke="#8a9b90" strokeWidth="2" strokeDasharray="40 60" transform="translate(0 8)" />
          <path d="M486 440 L 545 452 M530 300 L 566 366 M600 270 L 604 352 M690 290 L 694 362" stroke="#5b4526" strokeWidth="7" />
          <path d={RAIL} stroke="#2f2416" strokeWidth="3" />
          <path d={RAIL} stroke="#2f2416" strokeWidth="11" strokeDasharray="2 12" />
        </g>
        <g fill="#4a3820" fontFamily="var(--titulo)" fontSize="19" opacity="0.75" textAnchor="middle" fontStyle="italic">
          <text x="250" y="388">Hyde Park</text>
          <text x="326" y="146">Regent’s Park</text>
          <text x="872" y="205" fontSize="22">Whitechapel</text>
          <text x="300" y="600" fontSize="22">Chelsea</text>
          <text x="650" y="600" fontSize="22">Lambeth</text>
          <text x="140" y="90" fontSize="26">LONDRES, 1891</text>
          <text x="820" y="372" fontSize="20" fill="#e2dcc4">El Támesis</text>
        </g>
        <rect width={W} height={H} filter="url(#ld-grain)" />
        <rect x="9" y="9" width={W - 18} height={H - 18} fill="none" stroke="#3d2d17" strokeWidth="3" />
        <rect x="17" y="17" width={W - 34} height={H - 34} fill="none" stroke="#3d2d17" strokeWidth="1" />
      </svg>
      {places.map((p) => {
        const who = (p.exit && voters?.(p.exit)) || [];
        const cls = `ld-spot ${p.side} ${p.here ? 'here' : ''} ${p.arrives ? 'open' : ''} ${p.visited ? 'visited' : ''}`;
        const body = (
          <>
            <i />
            <span><b>{p.name}</b><small>{p.here ? 'Estáis aquí' : (p.arrives ?? (p.visited ? 'Ya habéis estado' : 'Todavía no'))}{who.length > 0 && ` · ${who.join(', ')}`}</small></span>
          </>
        );
        const style = { left: `${p.x}%`, top: `${p.y}%` };
        return p.arrives && onPick ? <button key={p.scene} type="button" className={cls} style={style} onClick={() => onPick(p.exit!)}>{body}</button> : <div key={p.scene} className={cls} style={style}>{body}</div>;
      })}
    </div>
  );
}
