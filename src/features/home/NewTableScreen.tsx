import { useState } from 'react';
import type { Settings } from '../../engine/state/schema';
import { useStore } from '../../app/store';
import { DEFAULT_CAMPAIGN_ID, getCampaign } from '../../engine/narrative/campaign';
import { createGame } from '../../engine/state/engine';
import { newId } from '../../services/random';

export function NewTableScreen() {
  const { go, openGame, run } = useStore();
  const [tableName, setTableName] = useState('La mesa de los jueves');
  const [diceMode, setDiceMode] = useState<'fisico' | 'digital'>('fisico');
  const [director, setDirector] = useState<Settings['director']>('app');
  const [solo, setSolo] = useState(false);
  const campaign = getCampaign(DEFAULT_CAMPAIGN_ID);

  const create = () => {
    const g = run(() => createGame({ id: newId(), tableName, campaign, now: new Date().toISOString(), settings: { diceMode, director, solo } }));
    if (g) openGame(g);
  };

  return (
    <div className="screen">
      <button className="btn ghost small" onClick={() => go('inicio')}>‹ Volver</button>
      <h1 style={{ marginTop: 16 }}>Montar una mesa</h1>
      <div className="section-label">¿Quién dirige?</div>
      <div className="choice">
        <button className={director === 'app' ? 'on' : ''} aria-pressed={director === 'app'} onClick={() => setDirector('app')}>
          <b>La aplicación</b>
          <span>Este dispositivo va al centro de la mesa: enseña el plano, narra en voz alta y lleva la partida solo. Mejor una tableta.</span>
        </button>
        <button className={director === 'humano' ? 'on' : ''} aria-pressed={director === 'humano'} onClick={() => setDirector('humano')}>
          <b>Una persona</b>
          <span>Este será el móvil del máster, con el guion y los secretos de todos: que nadie más lo mire. Hace falta otra pantalla como tablero.</span>
        </button>
      </div>
      <div className="section-label">¿Cuántos jugáis?</div>
      <div className="choice">
        <button className={solo ? '' : 'on'} aria-pressed={!solo} onClick={() => setSolo(false)}>
          <b>En grupo</b>
          <span>De 3 a 6 jugadores. Es como está pensada la historia.</span>
        </button>
        <button className={solo ? 'on' : ''} aria-pressed={solo} onClick={() => setSolo(true)}>
          <b>En solitario</b>
          <span>Para probar el juego: {director === 'humano' ? 'basta un jugador, además del máster y del tablero' : 'este dispositivo dirige y tú juegas con otro móvil'}. Todos los secretos te tocan a ti.</span>
        </button>
      </div>
      <div className="card" style={{ marginTop: 18 }}>
        <div className="badge laton">Aventura</div>
        <h3 style={{ marginTop: 8 }}>{campaign.title}</h3>
        <p className="muted small" style={{ marginBottom: 0 }}>{campaign.subtitle}. Londres, noviembre de 1891. Primera escena: el despacho del notario Frederick Wren. {solo ? 'Un jugador' : 'De 3 a 6 jugadores'}{director === 'humano' ? ', además del máster' : solo ? ', con otro móvil' : ', cada uno con su móvil'}.</p>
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
