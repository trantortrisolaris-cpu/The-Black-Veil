import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../app/store';
import { Atmosphere } from '../../components/Atmosphere';
import { VeilLogo } from '../../components/VeilLogo';
import { artUrl } from '../../services/art';
import { lastSeat } from '../../services/device';
import { deleteGame, importGame, listSaves, loadGame, type SaveSummary } from '../../services/storage';

const cover = artUrl('portada/portada');
const PHASE_LABEL = { seleccion: 'Reuniendo la mesa', introduccion: 'Introducción', juego: 'En juego' } as const;

export function HomeScreen() {
  const { go, openGame, run, showToast, sit } = useStore();
  const [saves, setSaves] = useState<SaveSummary[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const seat = lastSeat();

  const refresh = () => listSaves().then(setSaves).catch(() => setSaves([]));
  useEffect(() => void refresh(), []);

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    const text = await f.text();
    const game = run(() => importGame(text));
    if (game) openGame(game);
  };

  return (
    <div className={`title-screen ${cover ? 'illustrated' : ''}`}>
      {cover ? (
        <div className="cover" aria-hidden="true">
          <img src={cover} alt="" />
          <span className="gaslight" />
          <Atmosphere kind="polvo" />
        </div>
      ) : (
        <VeilLogo />
      )}
      <h1>The Black Veil</h1>
      <p className="tagline">Un tablero que cuenta la historia y un móvil lleno de secretos para cada jugador.</p>
      <div className="stack home-actions">
        {seat && (
          <button className="btn primary block" onClick={() => sit(seat)}>
            Volver a la mesa {seat.code} <small>{seat.role === 'tablero' ? 'como tablero' : `como ${seat.name}`}</small>
          </button>
        )}
        <button className={`btn block ${seat ? '' : 'primary'}`} onClick={() => go('unirse')}>
          Unirse a una mesa <small>jugador o tablero</small>
        </button>
        <button className="btn block" onClick={() => go('nueva')}>
          Montar una mesa <small>la dirige la aplicación o una persona</small>
        </button>
        <button className="btn ghost block" onClick={() => go('ayuda')}>Cómo se juega</button>
      </div>

      {saves.length > 0 && (
        <div style={{ maxWidth: 480, margin: '30px auto 0', width: '100%', textAlign: 'left' }}>
          <div className="section-label">Partidas de este dispositivo</div>
          {saves.map((s) => (
            <div key={s.id} className="card">
              <div className="row">
                <strong style={{ flex: 1 }}>{s.tableName}</strong>
                <span className="badge laton">{PHASE_LABEL[s.phase]}</span>
              </div>
              <div className="small muted">{s.director === 'app' ? 'Dirige la aplicación' : 'Dirige una persona'}</div>
              <div className="small muted">{s.investigators.join(' · ') || 'Sin investigadores todavía'}</div>
              <div className="small muted">{new Date(s.updatedAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</div>
              <div className="row" style={{ marginTop: 8 }}>
                <button
                  className="btn small"
                  onClick={async () => {
                    try {
                      openGame(await loadGame(s.id));
                    } catch (e) {
                      showToast(e instanceof Error ? e.message : String(e));
                    }
                  }}
                >
                  Continuar
                </button>
                <span className="spacer" />
                <button
                  className="btn ghost small"
                  onClick={async () => {
                    if (!confirm(`¿Borrar la partida «${s.tableName}»? No se puede deshacer.`)) return;
                    await deleteGame(s.id);
                    void refresh();
                  }}
                >
                  Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <button className="link center" style={{ marginTop: 18 }} onClick={() => fileRef.current?.click()}>Importar una partida guardada (.json)</button>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void onImport(e.target.files?.[0])} />
    </div>
  );
}
