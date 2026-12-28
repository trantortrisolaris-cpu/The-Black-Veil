import { useRoom } from '../../app/room';
import { useGame } from '../../app/store';
import { Face } from '../../components/Face';
import { Qr, RoomCode } from '../../components/Qr';
import { canFinishSelection, MAX_PLAYERS, minPlayers, startIntroduction } from '../../engine/state/engine';
import { removePlayer } from '../../engine/table/table';
import { joinUrl } from '../../services/device';
import { setDirector } from '../../engine/director';
import { rng } from '../../services/random';

export function Lobby() {
  const { game, act, closeGame } = useGame();
  const room = useRoom();
  const ready = canFinishSelection(game);
  const deviceOf = (playerId: string) => Object.entries(game.table.seats).find(([, p]) => p === playerId)?.[0];

  return (
    <div className="screen">
      <button className="btn ghost small" onClick={closeGame}>‹ Salir</button>
      <h1 style={{ marginTop: 16 }}>{game.tableName}</h1>
      {room.error ? (
        <div className="notice">
          <span style={{ flex: 1 }}>{room.error}</span>
          <button className="btn small" onClick={room.retry}>Reintentar</button>
        </div>
      ) : !room.code ? (
        <p className="muted">Abriendo la sala…</p>
      ) : (
        <div className="join-row">
          <Qr text={joinUrl(room.code)} label="Código QR para unirse a la mesa" />
          <div>
            <RoomCode code={room.code} />
            <p className="small">Los jugadores escanean el QR con la cámara. También pueden abrir el juego y escribir el código.</p>
            <p className="small muted">{room.online ? 'Sala abierta' : 'Conectando…'}</p>
          </div>
        </div>
      )}

      <div className="section-label">El tablero</div>
      {room.boards ? (
        <p>Tablero conectado{room.boards > 1 ? ` (${room.boards} pantallas)` : ''}. Tócalo una vez para encender el sonido.</p>
      ) : (
        <p className="muted">Entra con el mismo código desde la tableta del centro y elige «El tablero».</p>
      )}

      <div className="section-label">Jugadores ({game.players.length} de {MAX_PLAYERS})</div>
      {!game.players.length && <p className="muted">{minPlayers(game) === 1 ? 'Basta con uno. Aparecerá aquí.' : `Hacen falta al menos ${minPlayers(game)}. Irán apareciendo aquí.`}</p>}
      {game.players.map((p) => {
        const inv = game.investigators.find((i) => i.playerId === p.id);
        return (
          <div key={p.id} className="card seat">
            {inv ? <Face id={inv.id} name={inv.name} size={52} /> : <div className="empty-face small">?</div>}
            <div style={{ flex: 1 }}>
              <strong>{p.name}</strong>
              <div className="small muted">{inv?.name ?? 'Eligiendo investigador…'}{room.present(p.id) ? '' : ' · sin conexión'}</div>
            </div>
            <button
              className="icon-btn"
              aria-label={`Quitar a ${p.name}`}
              onClick={() => {
                if (!confirm(`¿Quitar a ${p.name} de la mesa?`)) return;
                const d = deviceOf(p.id);
                act((g) => removePlayer(g, p.id));
                if (d) room.kick(d);
              }}
            >
              ✕
            </button>
          </div>
        );
      })}
      <div style={{ marginTop: 22 }}>
        {!ready.ok && <p className="small muted center">{ready.reason}</p>}
        <button className="btn primary block big" disabled={!ready.ok} onClick={() => act((g) => startIntroduction(g, rng))}>Empezar la partida</button>
        <button className="link center" onClick={() => act((g) => setDirector(g, 'app', Date.now()))}>Prefiero que dirija la aplicación</button>
      </div>
    </div>
  );
}
