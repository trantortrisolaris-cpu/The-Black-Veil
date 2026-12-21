import { useState, type ReactNode } from 'react';

/**
 * Información privada en un único móvil (diseño §10.4):
 * «Pasa el dispositivo a X» → el jugador confirma → contenido → «Cerrar y devolver».
 * No garantiza privacidad física: solo evita que el contenido quede en la pantalla común.
 */
export function PrivateGate({
  investigator,
  player,
  onClose,
  onCancel,
  children,
}: {
  investigator: string;
  player?: string;
  onClose: () => void;
  onCancel?: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <div className="private-gate" role="dialog" aria-modal="true">
        <div className="ornament">✦ ✦ ✦</div>
        <p className="muted">Pasa el dispositivo a</p>
        <div className="who">{investigator}</div>
        {player && <p className="muted">(jugador: {player})</p>}
        <p className="small muted" style={{ maxWidth: 360 }}>
          Asegúrate de que nadie más mira la pantalla antes de continuar.
        </p>
        <div className="stack" style={{ width: '100%', maxWidth: 360, marginTop: 20 }}>
          <button className="btn primary block" onClick={() => setOpen(true)}>
            Soy yo: mostrar
          </button>
          {onCancel && (
            <button className="btn ghost block" onClick={onCancel}>
              Ahora no
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="private-content" role="dialog" aria-modal="true">
      <div className="inner">
        <div className="private-banner">Solo para {investigator}</div>
        {children}
        <button className="btn primary block" style={{ marginTop: 24 }} onClick={onClose}>
          Cerrar y devolver
        </button>
      </div>
    </div>
  );
}
