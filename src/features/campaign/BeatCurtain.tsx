import { useEffect, useRef, useState } from 'react';

/** El velo cae un instante al cambiar de momento y deja ver su título. No bloquea la pantalla. */
export function BeatCurtain({ id, title }: { id: string; title: string }) {
  const previous = useRef<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    const first = previous.current === null;
    const changed = previous.current !== id;
    previous.current = id;
    if (first || !changed) return;
    window.scrollTo({ top: 0 });
    setShown(title);
    const t = setTimeout(() => setShown(null), 2300);
    return () => clearTimeout(t);
  }, [id, title]);
  if (!shown) return null;
  return (
    <div className="curtain" aria-hidden="true">
      <span>✦</span>
      <strong>{shown}</strong>
    </div>
  );
}
