import { useEffect, useRef, useState } from 'react';
import type { Element } from '../../engine/narrative/campaign';
import { artUrl } from '../../services/art';
import { Atmosphere } from '../../components/Atmosphere';

/**
 * Panorámica explorable del lugar: se mira alrededor deslizando el dedo y se
 * tocan los objetos en su sitio. Las posiciones salen del contenido (`view`).
 */
export function Panorama({ art, start, elements, examined, onSelect, label }: { art: string; start: number; elements: Element[]; examined: Set<string>; onSelect: (id: string) => void; label: string }) {
  const url = artUrl(art);
  const box = useRef<HTMLDivElement>(null);
  const [turned, setTurned] = useState(false);

  // Se empieza mirando al escritorio, no al borde de la imagen.
  const center = () => {
    const el = box.current;
    if (el) el.scrollLeft = (el.scrollWidth * start) / 100 - el.clientWidth / 2;
  };
  useEffect(center, [start]);

  // Con ratón se arrastra; con el dedo, el desplazamiento es el nativo.
  const drag = useRef<{ x: number; left: number } | null>(null);
  const turn = (by: number) => box.current?.scrollBy({ left: by * box.current.clientWidth * 0.7, behavior: 'smooth' });

  if (!url) return null;
  return (
    <div className="panorama-wrap">
      <div
        className="panorama"
        ref={box}
        role="group"
        aria-label={label}
        onScroll={() => !turned && box.current && Math.abs(box.current.scrollLeft - ((box.current.scrollWidth * start) / 100 - box.current.clientWidth / 2)) > 60 && setTurned(true)}
        onPointerDown={(e) => e.pointerType === 'mouse' && (drag.current = { x: e.clientX, left: box.current!.scrollLeft })}
        onPointerMove={(e) => drag.current && (box.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x))}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        <div className="panorama-view">
          <img src={url} alt="" draggable={false} onLoad={center} />
          <span className="gaslight" aria-hidden="true" />
          {elements.map(
            (e) =>
              e.view && (
                <button key={e.id} className={`spot ${examined.has(e.id) ? 'done' : ''}`} style={{ left: `${e.view.x}%`, top: `${e.view.y}%` }} onClick={() => onSelect(e.id)} aria-label={e.label}>
                  <i />
                  <span>{e.label.replace(/^(El|La) /, '')}</span>
                </button>
              ),
          )}
        </div>
      </div>
      <Atmosphere kind="polvo" />
      <button className="look left" aria-label="Mirar a la izquierda" onClick={() => turn(-1)}>‹</button>
      <button className="look right" aria-label="Mirar a la derecha" onClick={() => turn(1)}>›</button>
      {!turned && <div className="panorama-hint">Desliza para mirar alrededor</div>}
    </div>
  );
}
