import { useState } from 'react';
import { useRoom } from '../../app/room';
import { useGame } from '../../app/store';
import { Qr, RoomCode } from '../../components/Qr';
import { SoundMixer } from '../../components/SoundMixer';
import { VoiceDownload } from '../../components/VoiceDownload';
import { Sheet } from '../../components/Sheet';
import { bench, setDirector, type Context } from '../../engine/director';
import { updateSettings } from '../../engine/state/engine';
import type { Settings } from '../../engine/state/schema';
import { joinUrl } from '../../services/device';
import { recordingsAvailable } from '../../services/recordings';
import { downloadGame } from '../../services/storage';
import { recordedVoice, setRecordedVoice } from '../../services/voice';

/** Ajustes de la tableta. Los ve toda la mesa: aquí no puede haber nada del guion ni de nadie en particular. */
export function TableSettings({ context, onClose, onExit, onRemove }: { context: () => Context; onClose: () => void; onExit: () => void; onRemove?: (playerId: string) => void }) {
  const { game, act, commit, lastSaved } = useGame();
  const room = useRoom();
  const [recorded, setRecorded] = useState(recordedVoice);
  const s = game.settings;
  const set = (p: Partial<Settings>) => act((g) => updateSettings(g, p));

  return (
    <Sheet title="La mesa" onClose={onClose}>
      {room.code && (
        <div className="join-row">
          <Qr text={joinUrl(room.code)} label="Código QR de la sala" />
          <div>
            <RoomCode code={room.code} />
            <p className="small muted">Quien se haya caído vuelve con este código. Desde otro móvil, pide su silla y aquí se le da.</p>
          </div>
        </div>
      )}
      {game.players.length > 0 && <div className="section-label">Jugadores</div>}
      {game.players.map((p) => {
        const inv = game.investigators.find((i) => i.playerId === p.id);
        const out = Boolean(inv && game.table.director.benched.includes(inv.id));
        return (
          <div key={p.id} className="row seat-row">
            <span className="spacer"><b>{p.name}</b> <span className="small muted">{inv?.name ?? 'eligiendo'}{room.present(p.id) ? '' : ' · sin conexión'}{out ? ' · ausente' : ''}</span></span>
            {inv && !onRemove && <button className={`chip ${out ? 'on' : ''}`} aria-pressed={out} onClick={() => act((g) => bench(g, inv.id, !out))}>{out ? 'Ha vuelto' : 'Se ausenta'}</button>}
            {onRemove && <button className="btn small ghost" aria-label={`Quitar a ${p.name}`} onClick={() => confirm(`¿Quitar a ${p.name} de la mesa?`) && onRemove(p.id)}>Quitar</button>}
          </div>
        );
      })}
      {!onRemove && <p className="small muted">A quien está ausente no se le espera, ni cuenta en las votaciones.</p>}

      <div className="section-label">Dados</div>
      <div className="row">
        <button className={`chip ${s.diceMode === 'fisico' ? 'on' : ''}`} onClick={() => set({ diceMode: 'fisico' })}>De verdad</button>
        <button className={`chip ${s.diceMode === 'digital' ? 'on' : ''}`} onClick={() => set({ diceMode: 'digital' })}>En el móvil</button>
      </div>
      <div className="section-label">Sonido</div>
      <SoundMixer settings={s} set={set} />
      {recordingsAvailable() && <button className={`chip ${recorded ? 'on' : ''}`} aria-pressed={recorded} onClick={() => { setRecordedVoice(!recorded); setRecorded(!recorded); }}>{recorded ? 'Voces grabadas' : 'Voz del dispositivo'}</button>}
      {recordingsAvailable() && recorded && <VoiceDownload />}
      <div className="section-label">Secretos</div>
      <button className={`chip ${game.table.decoys ? 'on' : ''}`} aria-pressed={game.table.decoys} onClick={() => commit((g) => ({ ...g, table: { ...g.table, decoys: !g.table.decoys } }))}>Señuelos: {game.table.decoys ? 'sí' : 'no'}</button>
      <p className="small muted">Cuando alguien recibe un secreto, los demás reciben un sobre sin importancia.</p>

      <div className="stack" style={{ marginTop: 16 }}>
        <button
          className="btn ghost block"
          onClick={() => {
            if (!confirm('Este dispositivo pasará a enseñar el guion y los secretos de todos: debe cogerlo quien vaya a dirigir, y hará falta otra pantalla como tablero. ¿Seguir?')) return;
            if (document.fullscreenElement) void document.exitFullscreen();
            act((g) => setDirector(g, 'humano', context().now));
          }}
        >
          Que dirija una persona
        </button>
        <button className="btn ghost block" onClick={() => downloadGame(game)}>Guardar una copia (.json)</button>
        <button className="btn danger block" onClick={onExit}>Cerrar la mesa</button>
        {lastSaved && <p className="small muted center">Guardado a las {lastSaved}</p>}
      </div>
    </Sheet>
  );
}
