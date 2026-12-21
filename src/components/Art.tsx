import { artUrl } from '../services/art';

/**
 * Ilustración incluida en la app, si existe. Si no, no ocupa sitio
 * (o muestra `fallback`).
 */
export function Art({ id, alt, className = 'art', fallback = null }: { id: string; alt: string; className?: string; fallback?: React.ReactNode }) {
  const url = artUrl(id);
  if (!url) return <>{fallback}</>;
  return (
    <figure className={className}>
      <img key={url} src={url} alt={alt} loading="lazy" decoding="async" />
    </figure>
  );
}
