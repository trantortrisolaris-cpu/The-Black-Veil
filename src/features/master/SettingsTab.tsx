import { useState } from 'react';
import { useRoom } from '../../app/room';
import { useGame } from '../../app/store';
import { Qr, RoomCode } from '../../components/Qr';
import { setDirector } from '../../engine/director';
import type { Mood } from '../../engine/narrative/content-schema';
import { formatClock } from '../../engine/narrative/campaign';
import { currentScene, updateSettings } from '../../engine/state/engine';
import type { Settings } from '../../engine/state/schema';
import { launchBeat, setMood } from '../../engine/table/table';
import { joinUrl } from '../../services/device';
import { downloadGame } from '../../services/storage';
import { VoiceCastSheet } from './VoiceCastSheet';

const MOODS: [Mood | null, string][] = [[null, 'La del guion'], ['calma', 'Calma'], ['investigacion', 'Investigación'], ['tension', 'Tensión'], ['horror', 'Horror'], ['silencio', 'Silencio']];

export function SettingsTab({ speaker, setSpeaker }: { speaker: boolean; setSpeaker: (on: boolean) => void }) {
  const { game, campaign, act, closeGame, lastSaved } = useGame();
  const room = useRoom();
  const [voices, setVoices] = useState(false);
  const s = game.settings;
  const set = (p: Partial<Settings>) => act((g) => updateSettings(g, p));

  return (
    <>
      {room.code && (
        <div className="join-row">
          <Qr text={joinUrl(room.code)} label="Código QR de la sala" />
          <div>
            <RoomCode code={room.code} />
            <p className="small muted">{room.online ? 'Sala abierta. Quien se haya caído puede volver con este código.' : 'Conectando…'}</p>
          </div>
        </div>
      )}
      <div className="section-label">Dados</div>
      <div className="row">
        <button className={`chip ${s.diceMode === 'fisico' ? 'on' : ''}`} onClick={() => set({ diceMode: 'fisico' })}>De verdad</button>
        <button className={`chip ${s.diceMode === 'digital' ? 'on' : ''}`} onClick={() => set({ diceMode: 'digital' })}>En el móvil</button>
      </div>
      <div className="section-label">Música del tablero</div>
      <div className="row">
        {MOODS.map(([m, label]) => <button key={label} className={`chip ${game.table.mood === m ? 'on' : ''}`} onClick={() => act((g) => setMood(g, m))}>{label}</button>)}
      </div>
      <div className="section-label">Sonido</div>
      <div className="row">
        <button className={`chip ${s.sound ? 'on' : ''}`} aria-pressed={s.sound} onClick={() => set({ sound: !s.sound })}>Sonido: {s.sound ? 'sí' : 'no'}</button>
        <button className={`chip ${s.music ? 'on' : ''}`} aria-pressed={s.music} onClick={() => set({ music: !s.music })}>Música: {s.music ? 'sí' : 'no'}</button>
        <button className={`chip ${s.voice ? 'on' : ''}`} aria-pressed={s.voice} onClick={() => set({ voice: !s.voice })}>Voz: {s.voice ? 'sí' : 'no'}</button>
      </div>
      <label className="field" style={{ marginTop: 10 }}>
        <span>Volumen</span>
        <input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => set({ volume: Number(e.target.value) })} style={{ width: '100%' }} />
      </label>
      <label className="field">
        <span>Velocidad de la narración</span>
        <input type="range" min={0.7} max={1.3} step={0.05} value={s.voiceSpeed} onChange={(e) => set({ voiceSpeed: Number(e.target.value) })} style={{ width: '100%' }} />
      </label>
      <button className={`chip ${speaker ? 'on' : ''}`} aria-pressed={speaker} onClick={() => setSpeaker(!speaker)}>{speaker ? 'Este móvil también suena' : 'Que suene en este móvil (si no hay tablero)'}</button>
      <button className="link" style={{ display: 'block', marginTop: 10 }} onClick={() => setVoices(true)}>Voces de los personajes en este móvil</button>

      {game.phase === 'juego' && (
        <>
          <div className="section-label">Saltar a otro momento</div>
          <div className="action-list">
            {currentScene(game, campaign).beats.map((b) => (
              <button key={b.id} className="action" disabled={b.id === game.campaign.beatId} onClick={() => confirm(`¿Pasar ahora a «${b.title}»?`) && act((g) => launchBeat(g, campaign, b.id))}>
                <span className="txt">{b.title}<small>{b.id === game.campaign.beatId ? 'Estáis aquí' : game.campaign.beatsEntered.includes(b.id) ? 'Ya ha pasado' : 'Pendiente'}</small></span>
              </button>
            ))}
          </div>
        </>
      )}

      <details className="plain-list">
        <summary>Crónica de la partida ({game.log.length})</summary>
        {[...game.log].reverse().map((l) => (
          <div key={l.id} className={`log-entry ${l.kind}`}>
            <span className="t">{formatClock(game.clock.start, l.minute).time}</span>
            <span className="x">{l.private ? '(secreto) ' : ''}{l.text}</span>
          </div>
        ))}
      </details>
      <div className="stack" style={{ marginTop: 16 }}>
        <button
          className="btn ghost block"
          onClick={() => confirm('Este dispositivo pasará a ser el tablero y dirigirá solo la partida: ponlo en el centro de la mesa. ¿Seguir?') && act((g) => setDirector(g, 'app', Date.now()))}
        >
          Que dirija la aplicación
        </button>
        <button className="btn ghost block" onClick={() => downloadGame(game)}>Guardar una copia (.json)</button>
        <button className="btn danger block" onClick={() => confirm('¿Cerrar la mesa? Los demás esperarán hasta que la vuelvas a abrir.') && closeGame()}>Cerrar la mesa</button>
        {lastSaved && <p className="small muted center">Guardado a las {lastSaved}</p>}
      </div>
      {voices && <VoiceCastSheet onClose={() => setVoices(false)} />}
    </>
  );
}
