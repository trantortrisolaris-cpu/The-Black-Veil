import { useGame } from '../../app/store';
import { Sheet } from '../../components/Sheet';
import { updateSettings } from '../../engine/state/engine';
import { exportGame } from '../../services/storage';
import { useState } from 'react';
import { hush, voiceAvailable } from '../../services/voice';
import { VoiceCastSheet } from './VoiceCastSheet';

export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { game, commit, closeGame } = useGame();
  const s = game.settings;
  const [castOpen, setCastOpen] = useState(false);
  const set = (patch: Partial<typeof s>) => commit((g) => updateSettings(g, patch));

  const download = () => {
    const blob = new Blob([exportGame(game)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `black-veil-${game.tableName.replace(/\W+/g, '-').toLowerCase()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Sheet title="Ajustes" onClose={onClose}>
      <div className="section-label">Dados</div>
      <div className="row">
        <button className={`chip ${s.diceMode === 'fisico' ? 'on' : ''}`} onClick={() => set({ diceMode: 'fisico' })}>Dados físicos (recomendado)</button>
        <button className={`chip ${s.diceMode === 'digital' ? 'on' : ''}`} onClick={() => set({ diceMode: 'digital' })}>Dados digitales</button>
      </div>

      <div className="section-label">Sonido y atmósfera</div>
      <div className="row">
        <button className={`chip ${s.sound ? 'on' : ''}`} onClick={() => set({ sound: !s.sound })}>{s.sound ? 'Sonido activado' : 'Sonido apagado'}</button>
      </div>
      <label className="field" style={{ marginTop: 10 }}>
        <span>Volumen</span>
        <input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => set({ volume: Number(e.target.value) })} style={{ width: '100%' }} />
      </label>
      <div className="row" style={{ marginTop: 8 }}>
        <button className={`chip ${s.music ? 'on' : ''}`} onClick={() => set({ music: !s.music })}>{s.music ? 'Música: sí' : 'Música: no'}</button>
      </div>

      <div className="section-label">Voz del máster</div>
      {voiceAvailable() ? (
        <>
          <div className="row">
            <button className={`chip ${s.voice ? 'on' : ''}`} onClick={() => { if (s.voice) hush(); set({ voice: !s.voice }); }}>
              {s.voice ? 'Narración en voz alta: sí' : 'Narración en voz alta: no'}
            </button>
            <button className={`chip ${s.autoAdvance ? 'on' : ''}`} disabled={!s.voice} onClick={() => set({ autoAdvance: !s.autoAdvance })}>
              {s.autoAdvance ? 'Avance automático: sí' : 'Avance automático: no'}
            </button>
          </div>
          <label className="field" style={{ marginTop: 10 }}>
            <span>Velocidad de la narración</span>
            <input type="range" min={0.7} max={1.4} step={0.05} value={s.voiceSpeed} disabled={!s.voice} onChange={(e) => set({ voiceSpeed: Number(e.target.value) })} style={{ width: '100%' }} />
          </label>
          <button className="btn ghost block" disabled={!s.voice} onClick={() => setCastOpen(true)}>Voces del reparto…</button>
        </>
      ) : (
        <p className="small muted">Este navegador no ofrece síntesis de voz. En la app de Android, el móvil narra con la voz del sistema.</p>
      )}

      <div className="section-label">Privacidad</div>
      <button className={`chip ${s.hidePrivateInLog ? 'on' : ''}`} onClick={() => set({ hidePrivateInLog: !s.hidePrivateInLog })}>
        {s.hidePrivateInLog ? 'Ocultar avisos privados en el registro' : 'Mostrar avisos privados en el registro'}
      </button>

      <div className="section-label">Partida</div>
      <div className="stack">
        <button className="btn ghost block" onClick={download}>Exportar partida (.json)</button>
        <button className="btn danger block" onClick={() => { hush(); closeGame(); }}>Salir al menú (se guarda sola)</button>
      </div>
      {castOpen && <VoiceCastSheet onClose={() => setCastOpen(false)} />}
    </Sheet>
  );
}
