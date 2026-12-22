import type { ReactNode } from 'react';
import { artUrl } from '../services/art';
import { Atmosphere, type AtmosphereKind } from './Atmosphere';

/** Ilustración a sangre, viva (movimiento de cámara lento, luz de gas, lluvia) y con el título encima. */
export function Hero({ art, alt, atmosphere = 'polvo', flicker = true, className = '', children }: { art: (string | undefined)[]; alt: string; atmosphere?: AtmosphereKind; flicker?: boolean; className?: string; children?: ReactNode }) {
  const url = art.map((id) => id && artUrl(id)).find(Boolean);
  if (!url) return <div className="hero-plain">{children}</div>;
  return (
    <figure className={`hero ${className}`}>
      <img key={url} src={url} alt={alt} decoding="async" />
      {flicker && <span className="gaslight" aria-hidden="true" />}
      <Atmosphere kind={atmosphere} />
      <figcaption>{children}</figcaption>
    </figure>
  );
}
