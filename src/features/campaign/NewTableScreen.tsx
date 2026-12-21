import { useState } from 'react';
import { useStore } from '../../app/store';
import { DEFAULT_CAMPAIGN_ID, getCampaign } from '../../engine/narrative/campaign';
import { createGame, MAX_PLAYERS, MIN_PLAYERS } from '../../engine/state/engine';
import { newId } from '../../services/random';

export function NewTableScreen() {
  const { go, openGame, run } = useStore();
  const [tableName, setTableName] = useState('La mesa de los jueves');
  const [names, setNames] = useState<string[]>(['', '', '']);
  const [diceMode, setDiceMode] = useState<'fisico' | 'digital'>('fisico');
  const campaign = getCampaign(DEFAULT_CAMPAIGN_ID);

  const setCount = (n: number) => setNames((prev) => Array.from({ length: n }, (_, i) => prev[i] ?? ''));
  const filled = names.map((n, i) => n.trim() || `Jugador ${i + 1}`);

  const create = () => {
    const g = run(() => createGame({ id: newId(), tableName, playerNames: filled, campaign, now: new Date().toISOString(), settings: { diceMode } }));
    if (g) openGame(g);
  };

  return (
    <div className="screen">
      <button className="btn ghost small" onClick={() => go('inicio')}>‹ Volver</button>
      <h1 style={{ marginTop: 16 }}>Nueva partida</h1>
      <div className="card">
        <div className="badge laton">Aventura</div>
        <h3 style={{ marginTop: 8 }}>{campaign.title}</h3>
        <p className="muted small">{campaign.subtitle}. Londres, noviembre de 1891. Primera escena jugable: el despacho del notario Frederick Wren.</p>
      </div>

      <label className="field" style={{ marginTop: 18 }}>
        <span>Nombre de la mesa</span>
        <input type="text" value={tableName} onChange={(e) => setTableName(e.target.value)} />
      </label>

      <div className="section-label">Número de jugadores</div>
      <div className="row">
        {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => i + MIN_PLAYERS).map((n) => (
          <button key={n} className={`chip ${names.length === n ? 'on' : ''}`} onClick={() => setCount(n)}>
            {n}
          </button>
        ))}
      </div>

      <div className="section-label">Jugadores</div>
      {names.map((n, i) => (
        <label key={i} className="field">
          <span>Jugador {i + 1}</span>
          <input type="text" placeholder={`Jugador ${i + 1}`} value={n} onChange={(e) => setNames((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))} />
        </label>
      ))}

      <div className="section-label">Dados</div>
      <div className="row">
        <button className={`chip ${diceMode === 'fisico' ? 'on' : ''}`} onClick={() => setDiceMode('fisico')}>Dados físicos</button>
        <button className={`chip ${diceMode === 'digital' ? 'on' : ''}`} onClick={() => setDiceMode('digital')}>Dados digitales</button>
      </div>
      <p className="small muted">
        {diceMode === 'fisico'
          ? 'Tiráis dos d10 (decenas y unidades) o un d100 en la mesa e introducís el número; la app calcula el resultado.'
          : 'La app tira los dados por vosotros.'}{' '}
        Se puede cambiar durante la partida en Ajustes (⚙).
      </p>
      <button className="btn primary block" onClick={create}>
        Sentarse a la mesa
      </button>
    </div>
  );
}
