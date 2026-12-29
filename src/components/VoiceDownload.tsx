import { useEffect, useRef, useState } from 'react';
import { clips, downloadClips, keepClips, missingClips } from '../services/clips';

/** Descargar todas las voces de una vez, para no depender de la conexión durante la partida. */
export function VoiceDownload() {
  const total = Object.keys(clips).length;
  const [left, setLeft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const stop = useRef<AbortController | null>(null);

  useEffect(() => {
    void missingClips().then((m) => setLeft(m.length));
    return () => stop.current?.abort();
  }, []);

  if (left === null) return null;
  const run = async () => {
    stop.current = new AbortController();
    setBusy(true);
    setFailed(false);
    await keepClips();
    const { signal } = stop.current;
    const missing = await downloadClips(Object.keys(clips), { signal, onProgress: (done, all) => setLeft(all - done) });
    setLeft(missing);
    setBusy(false);
    setFailed(missing > 0 && !signal.aborted);
  };
  // 64 kbit/s: 8 kB por segundo de audio.
  const mb = Math.round((Object.values(clips).reduce((n, [s]) => n + s, 0) * 8) / 1000 * (left / total));

  return (
    <div className="stack">
      {left === 0 ? (
        <p className="small muted">Todas las voces están guardadas en este dispositivo.</p>
      ) : (
        <>
          <button className="btn small" onClick={() => (busy ? stop.current?.abort() : void run())}>
            {busy ? `Descargando… ${Math.round((1 - left / total) * 100)} % · Parar` : `Descargar todas las voces (${Math.max(1, mb)} MB)`}
          </button>
          <p className="small muted" role="status">
            {failed ? 'No han llegado todas. Comprueba la conexión y vuelve a intentarlo: sigue por donde iba.' : 'No hace falta: se descargan solas según avanza la partida. Hazlo antes si vais a jugar con datos o mala cobertura.'}
          </p>
        </>
      )}
    </div>
  );
}
