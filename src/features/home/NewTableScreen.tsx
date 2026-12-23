import { useState } from 'react';
import { useStore } from '../../app/store';
import { DEFAULT_CAMPAIGN_ID, getCampaign } from '../../engine/narrative/campaign';
import { createGame } from '../../engine/state/engine';
import { newId } from '../../services/random';

export function NewTableScreen() {
  const { go, openGame, run } = useStore();
  const [tableName, setTableName] = useState('La mesa de los jueves');
  const [diceMode, setDiceMode] = useState<'fisico' | 'digital'>('fisico');
  const campaign = getCampaign(DEFAULT_CAMPAIGN_ID);

  const create = () => {
    const g = run(() => createGame({ id: newId(), tableName, campaign, now: new Date().toISOString(), settings: { diceMode } }));
    if (g) openGame(g);
  };

  return (
    <div className="screen">
      <button className="btn ghost small" onClick={() => go('inicio')}>‹ Volver</button>
      <h1 style={{ marginTop: 16 }}>Dirigir una partida</h1>
      <p>Este móvil será el del máster: verás el guion, las pistas y los secretos de todos. Que nadie más lo mire.</p>
      <div className="card">
        <div className="badge laton">Aventura</div>
        <h3 style={{ marginTop: 8 }}>{campaign.title}</h3>
        <p className="muted small" style={{ marginBottom: 0 }}>{campaign.subtitle}. Londres, noviembre de 1891. Primera escena: el despacho del notario Frederick Wren. De 3 a 6 jugadores, además del máster.</p>
      </div>

      <label className="field" style={{ marginTop: 18 }}>
        <span>Nombre de la mesa</span>
        <input type="text" maxLength={40} value={tableName} onChange={(e) => setTableName(e.target.value)} />
      </label>

      <div className="section-label">Dados</div>
      <div className="choice">
        <button className={diceMode === 'fisico' ? 'on' : ''} aria-pressed={diceMode === 'fisico'} onClick={() => setDiceMode('fisico')}>
          <b>Dados de verdad</b>
          <span>Cada jugador tira en la mesa y escribe el número en su móvil.</span>
        </button>
        <button className={diceMode === 'digital' ? 'on' : ''} aria-pressed={diceMode === 'digital'} onClick={() => setDiceMode('digital')}>
          <b>Dados digitales</b>
          <span>Cada jugador tira desde su móvil.</span>
        </button>
      </div>
      <p className="small muted">Se puede cambiar durante la partida, en Ajustes.</p>
      <button className="btn primary block big" onClick={create}>Abrir la sala</button>
    </div>
  );
}
