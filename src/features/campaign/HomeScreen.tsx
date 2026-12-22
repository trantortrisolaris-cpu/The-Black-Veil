import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../app/store';
import { VeilLogo } from '../../components/VeilLogo';
import { Atmosphere } from '../../components/Atmosphere';
import { artUrl } from '../../services/art';
import { audio } from '../../services/audio';
import { deleteGame, importGame, listSaves, loadGame, type SaveSummary } from '../../services/storage';

const cover = artUrl('portada/portada');

const PHASE_LABEL = { seleccion: 'Eligiendo investigadores', fichas: 'Repartiendo fichas', introduccion: 'Introducción', juego: 'En juego' } as const;

export function HomeScreen() {
  const { go, openGame, run, showToast } = useStore();
  const [saves, setSaves] = useState<SaveSummary[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => listSaves().then(setSaves).catch(() => setSaves([]));
  useEffect(() => {
    void refresh();
    audio.setAmbience(['lluvia', 'reloj']);
  }, []);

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
      <p className="tagline">Misterio y horror. Inglaterra, 1891.</p>
      <div className="stack" style={{ maxWidth: 380, margin: '0 auto', width: '100%' }}>
        <button className="btn primary block" onClick={() => go('nueva')}>
          Nueva partida
        </button>
        <button className="btn ghost block" onClick={() => go('ayuda')}>
          Cómo se juega
        </button>
        <button className="btn ghost block" onClick={() => fileRef.current?.click()}>
          Importar partida (.json)
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void onImport(e.target.files?.[0])} />
      </div>

      {saves && saves.length > 0 && (
        <div style={{ maxWidth: 480, margin: '30px auto 0', width: '100%', textAlign: 'left' }}>
          <div className="section-label">Continuar</div>
          {saves.map((s) => (
            <div key={s.id} className="card clickable" onClick={async () => {
              try {
                openGame(await loadGame(s.id));
              } catch (e) {
                showToast(e instanceof Error ? e.message : String(e));
              }
            }}>
              <div className="row">
                <strong style={{ flex: 1 }}>{s.tableName}</strong>
                <span className="badge laton">{PHASE_LABEL[s.phase]}</span>
              </div>
              <div className="small muted">{s.investigators.join(' · ') || 'Sin investigadores todavía'}</div>
              <div className="row small muted">
                <span>{new Date(s.updatedAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                <span className="spacer" />
                <button
                  className="btn ghost small"
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (confirm(`¿Borrar la partida «${s.tableName}»? No se puede deshacer.`)) {
                      await deleteGame(s.id);
                      void refresh();
                    }
                  }}
                >
                  Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="small muted" style={{ marginTop: 30 }}>
        El móvil conoce el expediente. Los investigadores conocen sus secretos. Nadie conoce toda la verdad.
      </p>
    </div>
  );
}
