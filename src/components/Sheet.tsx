import { useEffect, type ReactNode } from 'react';

/** Hoja modal inferior. */
export function Sheet({ title, onClose, children, closable = true }: { title?: ReactNode; onClose: () => void; children: ReactNode; closable?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closable && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, closable]);
  return (
    <div className="overlay" onClick={closable ? onClose : undefined}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="grip" />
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
