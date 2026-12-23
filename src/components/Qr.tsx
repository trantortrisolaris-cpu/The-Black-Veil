import { useMemo } from 'react';
import { renderSVG } from 'uqr';

/** Código QR para entrar en la sala con la cámara del móvil. */
export function Qr({ text, label }: { text: string; label: string }) {
  const svg = useMemo(() => renderSVG(text, { border: 2, whiteColor: '#efe6d2', blackColor: '#1a1510' }), [text]);
  return <div className="qr" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** Código en grupos de tres, fácil de dictar. */
export function RoomCode({ code }: { code: string }) {
  return (
    <span className="room-code" aria-label={`Código de sala: ${code.split('').join(' ')}`}>
      {code.slice(0, 3)}
      <i />
      {code.slice(3)}
    </span>
  );
}
