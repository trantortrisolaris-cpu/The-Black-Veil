import { useState } from 'react';
import { useStore } from '../../app/store';
import { CODE_LENGTH, normalizeCode } from '../../net/mqtt';
import type { Role } from '../../net/protocol';
import { audio } from '../../services/audio';
import { codeFromHash, lastSeat } from '../../services/device';

export function JoinScreen() {
  const { go, sit } = useStore();
  const [fromQr] = useState(codeFromHash);
  const [role, setRole] = useState<Role>(fromQr?.role ?? 'jugador');
  const [code, setCode] = useState(fromQr?.code ?? '');
  const [name, setName] = useState(lastSeat()?.name ?? '');
  const ready = code.length === CODE_LENGTH && (role === 'tablero' || name.trim());

  const clearHash = () => fromQr && history.replaceState(null, '', location.pathname + location.search);
  const join = () => {
    if (!ready) return;
    audio.unlock(); // este toque da permiso para que suene la mesa
    clearHash();
    sit({ code, role, name: name.trim() });
  };

  return (
    <form
      className="screen"
      onSubmit={(e) => {
        e.preventDefault();
        join();
      }}
    >
      <button type="button" className="btn ghost small" onClick={() => { clearHash(); go('inicio'); }}>‹ Inicio</button>
      <h1 style={{ marginTop: 16 }}>Sentarse a la mesa</h1>
      <label className="field">
        <span>Código de la sala (sale en la tableta del centro o en el móvil del máster)</span>
        <input className="code-input" type="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ABC 234" value={code} onChange={(e) => setCode(normalizeCode(e.target.value))} />
      </label>
      <div className="section-label">Este dispositivo es…</div>
      <div className="choice">
        <button type="button" className={role === 'jugador' ? 'on' : ''} aria-pressed={role === 'jugador'} onClick={() => setRole('jugador')}>
          <b>Mi móvil de jugador</b>
          <span>Tu ficha, tus objetos, tus pistas y tus secretos.</span>
        </button>
        <button type="button" className={role === 'tablero' ? 'on' : ''} aria-pressed={role === 'tablero'} onClick={() => setRole('tablero')}>
          <b>El tablero</b>
          <span>Otra pantalla a la vista de todos. Si dirige la aplicación, ya lo es la tableta que abrió la mesa.</span>
        </button>
      </div>
      {role === 'jugador' && (
        <label className="field" style={{ marginTop: 16 }}>
          <span>Tu nombre</span>
          <input type="text" maxLength={24} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      )}
      <button className="btn primary block big" style={{ marginTop: 18 }} disabled={!ready}>Entrar</button>
    </form>
  );
}
