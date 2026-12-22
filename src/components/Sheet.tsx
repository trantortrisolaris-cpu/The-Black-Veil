import { useEffect, type ReactNode } from 'react';
import { artUrl } from '../services/art';

/** Hoja modal inferior. */
export function Sheet({ title, onClose, children, closable = true, art }: { title?: ReactNode; /** Ilustración de cabecera («carpeta/id»), si existe. */ art?: string; onClose: () => void; children: ReactNode; closable?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closable && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, closable]);
  return (
    <div className="overlay" onClick={closable ? onClose : undefined}>
      <div className={`sheet ${art && artUrl(art) ? 'illustrated' : ''}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="grip" />
        {art && artUrl(art) && <img className="sheet-art" src={artUrl(art)} alt="" decoding="async" />}
        {(title || closable) && (
          <div className="sheet-head">
            {title ? <h2>{title}</h2> : <span className="spacer" />}
            {closable && (
              <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
                ✕
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
