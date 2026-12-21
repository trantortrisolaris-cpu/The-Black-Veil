import { useState } from 'react';
import { useGame } from '../../app/store';
import { PrivateGate } from '../../components/PrivateGate';
import { investigatorName } from '../../engine/narrative/campaign';
import { NARRATOR } from '../../engine/narrative/speech-text';
import { useNarrator } from '../../app/narration';
import { markPrivateDelivered } from '../../engine/state/engine';

/** Aviso de notas privadas pendientes y entrega con pantalla privada. */
export function PrivateMessagesNotice() {
  const { game, commit } = useGame();
  const { enabled, say, hush } = useNarrator();
  const [forId, setForId] = useState<string | null>(null);
  const pending = game.privateMessages.filter((m) => !m.delivered);
  const recipients = [...new Set(pending.map((m) => m.to))];
  if (!recipients.length && !forId) return null;
  const msgs = forId ? game.privateMessages.filter((m) => m.to === forId && !m.delivered) : [];
  const inv = forId ? game.investigators.find((i) => i.id === forId) : undefined;

  return (
    <>
      {recipients.map((id) => (
        <div key={id} className="notice">
          <span style={{ fontSize: '1.3rem' }}>✉</span>
          <span style={{ flex: 1 }}>Nota privada para <strong>{investigatorName(game, id)}</strong></span>
          <button className="btn small" onClick={() => setForId(id)}>Entregar</button>
        </div>
      ))}
      {forId && inv && (
        <PrivateGate
          investigator={inv.name}
          player={game.players.find((p) => p.id === inv.playerId)?.name}
          onCancel={() => setForId(null)}
          onClose={() => {
            hush();
            const ids = msgs.map((m) => m.id);
            commit((g) => ids.reduce((acc, id) => markPrivateDelivered(acc, id), g));
            setForId(null);
          }}
        >
          {msgs.map((m) => (
            <div key={m.id} className="card" style={{ marginBottom: 12 }}>
              <h3>{m.title}</h3>
              <p style={{ fontSize: '1.15rem' }}>{m.body}</p>
            </div>
          ))}
          {enabled && (
            <button className="btn ghost small block" onClick={() => void say(msgs.flatMap((m) => [{ voice: NARRATOR, text: m.title }, { voice: NARRATOR, text: m.body }]))}>
              🎧 Escuchar (solo con auriculares puestos)
            </button>
          )}
          <p className="small muted">Puedes releerla en tu ficha privada. Contarla o no es decisión tuya.</p>
        </PrivateGate>
      )}
    </>
  );
}
