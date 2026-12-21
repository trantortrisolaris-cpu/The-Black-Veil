import { useGame } from '../../app/store';
import { formatClock } from '../../engine/narrative/campaign';

/** Registro de acontecimientos. Las entradas privadas pueden ocultarse del registro común. */
export function LogView() {
  const { game } = useGame();
  const entries = game.log.filter((l) => !(l.private && game.settings.hidePrivateInLog));
  return (
    <div className="screen">
      <h2>Registro</h2>
      {entries.length === 0 && <p className="muted">Aún no ha ocurrido nada.</p>}
      {[...entries].reverse().map((l) => (
        <div key={l.id} className={`log-entry ${l.kind}`}>
          <span className="t">{formatClock(game.clock.start, l.minute).time}</span>
          <span className="x">{l.text}</span>
        </div>
      ))}
    </div>
  );
}
