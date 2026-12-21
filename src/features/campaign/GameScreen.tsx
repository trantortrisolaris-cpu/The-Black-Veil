import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../app/store';
import { formatClock } from '../../engine/narrative/campaign';
import { currentBeat, currentScene } from '../../engine/state/engine';
import { audio } from '../../services/audio';
import { Capacitor } from '@capacitor/core';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { EvidenceView } from '../clues/EvidenceView';
import { SheetsView } from '../investigators/SheetsView';
import { LogView } from '../journal/LogView';
import { SceneView } from './SceneView';
import { SettingsSheet } from './SettingsSheet';

type Tab = 'escena' | 'pruebas' | 'fichas' | 'registro';

export function GameScreen() {
  const { game, campaign, commit, lastSaved } = useGame();
  const [tab, setTab] = useState<Tab>('escena');
  const [settings, setSettings] = useState(false);
  const scene = currentScene(game, campaign);
  const beat = currentBeat(game, campaign);
  const clock = formatClock(game.clock.start, game.clock.minutes);
  const prevBeat = useRef(beat.id);

  useEffect(() => {
    audio.setAmbience(scene.ambience);
  }, [scene.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    audio.setMood(beat.mood ?? scene.mood);
  }, [beat.id, scene.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Durante la partida la pantalla no se apaga (el móvil está sobre la mesa).
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void KeepAwake.keepAwake().catch(() => undefined);
    return () => void KeepAwake.allowSleep().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (prevBeat.current !== beat.id) {
      prevBeat.current = beat.id;
      audio.sting(beat.sting);
      setTab('escena');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [beat.id, beat.sting]);

  const attention = game.pendingChecks.length > 0 || game.privateMessages.some((m) => !m.delivered);

  return (
    <div className="app">
      <header className="topbar">
        <div className="where">
          <div className="loc">{scene.location}</div>
          <div className="time">
            {clock.dateLabel} · {clock.time} {lastSaved && <span className="saved">· guardado {lastSaved}</span>}
          </div>
        </div>
        <button className="icon-btn" aria-label={game.settings.sound ? 'Silenciar' : 'Activar sonido'} onClick={() => commit((g) => ({ ...g, settings: { ...g.settings, sound: !g.settings.sound } }))}>
          {game.settings.sound ? '🔈' : '🔇'}
        </button>
        <button className="icon-btn" aria-label="Ajustes" onClick={() => setSettings(true)}>⚙</button>
      </header>

      <main style={{ flex: 1 }}>
        {tab === 'escena' && <SceneView onShowTab={setTab} />}
        {tab === 'pruebas' && <EvidenceView />}
        {tab === 'fichas' && <SheetsView />}
        {tab === 'registro' && <LogView />}
      </main>

      <nav className="tabs">
        {([
          ['escena', '◈', 'Escena'],
          ['pruebas', '✉', `Pruebas (${Object.keys(game.evidence).length})`],
          ['fichas', '☰', 'Fichas'],
          ['registro', '≡', 'Registro'],
        ] as const).map(([id, ico, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            <span className="ico">{ico}</span>
            {label}
            {id === 'escena' && attention && tab !== 'escena' && <span className="dot" />}
          </button>
        ))}
      </nav>
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </div>
  );
}
