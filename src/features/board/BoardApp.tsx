import { useState } from 'react';
import { useStore } from '../../app/store';
import { LINK_TEXT, useTable } from '../../app/table-client';
import { useTableSound } from '../../app/table-sound';
import { RoomCode } from '../../components/Qr';
import { audio } from '../../services/audio';
import { useAwake, type Seat } from '../../services/device';
import { BoardScreen, fullscreen } from './BoardScreen';

/** El tablero como un dispositivo más: recibe su vista por la sala. */
export function BoardApp({ seat }: { seat: Seat }) {
  const { showToast, sit } = useStore();
  const { view: any, link, send, leave } = useTable(seat, showToast);
  const view = any?.role === 'tablero' ? any : null;
  const [lit, setLit] = useState(false);
  // Si la mesa la dirige una tableta, el altavoz es ella: dos a la vez harían eco.
  const extra = view?.director === 'app';
  const line = useTableSound(view, lit && !extra);
  useAwake();

  const exit = () => {
    if (!confirm('¿Quitar este tablero de la mesa? La partida no se pierde.')) return;
    void leave();
    if (document.fullscreenElement) void document.exitFullscreen();
    sit(null);
  };
  const light = () => {
    audio.unlock();
    setLit(true);
    fullscreen();
  };

  if (!view)
    return (
      <div className="link-wait">
        <RoomCode code={seat.code} />
        <p>{link.reason ?? LINK_TEXT[link.state]}</p>
        <button className="btn ghost" onClick={() => sit(null)}>Salir</button>
      </div>
    );

  return (
    <BoardScreen view={view} line={line} onMove={(investigator, zone) => void send({ t: 'mover_ficha', investigator, zone })}>
      {link.state !== 'en_mesa' && <div className="link-banner">{link.reason ?? LINK_TEXT[link.state]}</div>}
      {!lit && (
        <button className="light-up" onClick={light}>
          <b>Encender el tablero</b>
          <span>{extra ? 'Pantalla completa. El sonido sale de la tableta que dirige' : 'Sonido y pantalla completa'}</span>
        </button>
      )}
      <button className="board-exit" aria-label="Quitar este tablero" onClick={exit}>✕</button>
    </BoardScreen>
  );
}
