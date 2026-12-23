import { useRef, useState } from 'react';
import { Face, shortName } from '../../components/Face';
import type { BoardView } from '../../engine/table/views';
import { artUrl } from '../../services/art';

/** Sitio de cada ficha dentro de una zona, para que no se tapen. */
function slot(i: number, n: number, rx: number, ry: number): [number, number] {
  if (n === 1) return [0, 0];
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const wide = Math.min(rx * 0.52, 7.5);
  const tall = Math.min(ry * 0.5, 11);
  return [Math.cos(a) * wide, Math.sin(a) * tall];
}

/**
 * El plano con sus fichas. Las zonas sin pisar siguen en penumbra. Una ficha se
 * mueve arrastrándola, o tocándola y tocando después su destino.
 */
export function MapBoard({ view, onMove }: { view: BoardView; onMove: (investigator: string, zone: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const url = view.boardArt ? artUrl(view.boardArt) : undefined;

  const at = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const zoneAt = (x: number, y: number) =>
    view.zones
      .map((z) => ({ z, d: Math.hypot((x - z.x) / z.rx, (y - z.y) / z.ry) }))
      .sort((a, b) => a.d - b.d)
      .find((o) => o.d < 1.25)?.z;
  const move = (id: string, zone?: string) => {
    if (zone && view.party.find((p) => p.id === id)?.zone !== zone) onMove(id, zone);
  };

  return (
    <div className="map" ref={box}>
      {url && <img className="map-art" src={url} alt="Plano del lugar visto desde arriba" draggable={false} />}
      <span className="gaslight" aria-hidden="true" />
      <svg className="fog" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="claro">
            <stop offset="55%" stopColor="#000" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <mask id="niebla">
            <rect width="100" height="100" fill="#fff" />
            {view.zones.map((z) => (
              <ellipse key={z.id} className="hole" cx={z.x} cy={z.y} rx={z.rx * 1.25} ry={z.ry * 1.25} fill="url(#claro)" style={{ opacity: z.explored ? 1 : 0 }} />
            ))}
          </mask>
        </defs>
        <rect width="100" height="100" fill="#07080a" opacity="0.86" mask="url(#niebla)" />
      </svg>

      {view.zones.map((z) => (
        <button
          key={z.id}
          className={`zone ${picked && z.open ? 'target' : ''} ${z.open ? '' : 'shut'}`}
          style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.rx * 1.5}%`, height: `${z.ry * 1.5}%` }}
          tabIndex={picked ? 0 : -1}
          disabled={!picked}
          onClick={() => {
            if (picked) move(picked, z.id);
            setPicked(null);
          }}
          aria-label={`Mover a ${z.label}`}
        >
          {picked && <span>{z.open ? z.label : `${z.label} (cerrado)`}</span>}
        </button>
      ))}

      {view.pins.map((p) => (
        <div key={p.id} className={`pin ${p.found ? 'found' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <i />
          <span>{p.label.replace(/^(El|La) /, '')}</span>
        </div>
      ))}

      {view.zones.flatMap((z) => {
        const here = view.party.filter((p) => p.zone === z.id);
        return here.map((p, i) => {
          const [dx, dy] = slot(i, here.length, z.rx, z.ry);
          const d = drag?.id === p.id && drag.moved ? drag : null;
          return (
            <button
              key={p.id}
              className={`token ${picked === p.id ? 'picked' : ''} ${d ? 'dragging' : ''} ${p.down ? 'down' : ''}`}
              style={{ left: `${d ? d.x : z.x + dx}%`, top: `${d ? d.y : z.y + dy}%` }}
              aria-label={`Ficha de ${p.name}`}
              aria-pressed={picked === p.id}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag({ id: p.id, ...at(e), moved: false });
              }}
              onPointerMove={(e) => {
                if (drag?.id !== p.id) return;
                const q = at(e);
                if (drag.moved || Math.hypot(q.x - drag.x, q.y - drag.y) > 1.5) setDrag({ id: p.id, ...q, moved: true });
              }}
              onPointerUp={(e) => {
                if (drag?.moved) {
                  const q = at(e);
                  move(p.id, zoneAt(q.x, q.y)?.id);
                  setPicked(null);
                }
              }}
              onDragStart={(e) => e.preventDefault()}
              onPointerCancel={() => setDrag(null)}
              onClick={() => {
                if (!drag?.moved) setPicked((v) => (v === p.id ? null : p.id));
                setDrag(null);
              }}
            >
              <Face id={p.id} name={p.name} size={64} />
              <span>{shortName(p.name)}</span>
            </button>
          );
        });
      })}
    </div>
  );
}
