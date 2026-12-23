import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../app/store';
import { useRoom } from '../../app/room';
import { useTableSound } from '../../app/table-sound';
import { formatClock, investigatorName } from '../../engine/narrative/campaign';
import { currentBeat } from '../../engine/state/engine';
import { boardView } from '../../engine/table/views';
import { useAwake } from '../../services/device';
import { CluesTab } from './CluesTab';
import { Lobby } from './Lobby';
import { ScriptTab } from './ScriptTab';
import { SecretsTab, type Draft } from './SecretsTab';
import { SettingsTab } from './SettingsTab';
import { TableTab } from './TableTab';

const TABS = [
  ['guion', 'Guion', '❧'],
  ['mesa', 'Mesa', '⚇'],
  ['secretos', 'Secretos', '✉'],
  ['pistas', 'Pistas', '⚲'],
  ['ajustes', 'Sala', '⚙'],
] as const;
type Tab = (typeof TABS)[number][0];

export function MasterApp() {
  const { game, campaign } = useGame();
  const room = useRoom();
  const [tab, setTab] = useState<Tab>('guion');
  const [draft, setDraft] = useState<Draft>({ to: [], body: '' });
  const [speaker, setSpeaker] = useState(false);
  useAwake();
  // Sin tablero encendido, el móvil del máster puede hacer de altavoz.
  useTableSound(speaker ? boardView(game, campaign) : null, speaker);

  // Una petición nueva vibra, y se avisa si el máster está leyendo más abajo.
  const asked = game.table.requests.length;
  const before = useRef(asked);
  useEffect(() => {
    if (asked > before.current) navigator.vibrate?.(120);
    before.current = asked;
  }, [asked]);
  const [below, setBelow] = useState(false);
  useEffect(() => {
    const look = () => setBelow(window.scrollY > 260);
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, []);

  const claims = room.claims.length > 0 && (
    <div className="claims">
      {room.claims.map((c) => {
        const p = game.players.find((x) => x.id === c.playerId);
        const inv = game.investigators.find((i) => i.playerId === c.playerId);
        return (
          <div key={c.device} className="notice laton">
            <span style={{ flex: 1 }}>Otro móvil quiere la silla de <b>{p?.name}</b>{inv ? ` (${inv.name})` : ''}.</span>
            <button className="btn small primary" onClick={() => room.accept(c)}>Dársela</button>
            <button className="btn small ghost" onClick={() => room.reject(c)}>No</button>
          </div>
        );
      })}
    </div>
  );

  if (game.phase === 'seleccion')
    return <div className="app">{claims}<Lobby /></div>;

  const away = game.players.filter((p) => !room.present(p.id));
  const waiting = game.table.requests.length + game.table.suggestions.length;
  const writeTo = (id: string) => {
    setDraft({ to: [id], body: '' });
    setTab('secretos');
  };

  return (
    <div className="app phone master">
      <header className="topbar">
        <div className="where">
          <div className="loc">{game.phase === 'juego' ? currentBeat(game, campaign).title : campaign.title}</div>
          <div className="time">
            {formatClock(game.clock.start, game.clock.minutes).time} · {room.online ? (away.length ? `sin conexión: ${away.map((p) => p.name).join(', ')}` : 'mesa completa') : (room.error ?? 'conectando la sala…')}
          </div>
        </div>
        <span className={`lamp ${room.online ? (room.boards || speaker ? 'ok' : 'warn') : 'off'}`}>{room.boards ? 'Tablero' : speaker ? 'Altavoz' : 'Sin tablero'}</span>
      </header>
      {claims}
      <main className="screen">
        {tab === 'guion' && <ScriptTab onWrite={writeTo} />}
        {tab === 'mesa' && <TableTab onWrite={writeTo} />}
        {tab === 'secretos' && <SecretsTab draft={draft} setDraft={setDraft} />}
        {tab === 'pistas' && <CluesTab />}
        {tab === 'ajustes' && <SettingsTab speaker={speaker} setSpeaker={setSpeaker} />}
      </main>
      <nav className="tabs five">
        {TABS.map(([id, label, ico]) => (
          <button key={id} className={tab === id ? 'on' : ''} aria-current={tab === id} onClick={() => { setTab(id); window.scrollTo(0, 0); }}>
            <span className="ico" aria-hidden="true">{ico}</span>
            {label}
            {id === 'guion' && waiting > 0 && <span className="count">{waiting}</span>}
          </button>
        ))}
      </nav>
      {(tab !== 'guion' || below) && asked > 0 && (
        <button className="nudge" onClick={() => { setTab('guion'); window.scrollTo({ top: 0 }); }}>{investigatorName(game, game.table.requests[0]!.investigatorId)} pide algo</button>
      )}
    </div>
  );
}
