import { useEffect } from 'react';
import { HelpScreen } from '../features/campaign/HelpScreen';
import { HomeScreen } from '../features/campaign/HomeScreen';
import { IntroScreen } from '../features/campaign/IntroScreen';
import { GameScreen } from '../features/campaign/GameScreen';
import { NewTableScreen } from '../features/campaign/NewTableScreen';
import { PrivateSheetsScreen } from '../features/investigators/PrivateSheetsScreen';
import { SelectionScreen } from '../features/investigators/SelectionScreen';
import { audio } from '../services/audio';
import { GameProvider, useStore } from './store';

function Router() {
  const { screen, game, toast } = useStore();

  useEffect(() => {
    if (!game || game.phase !== 'juego') {
      audio.setAmbience(['lluvia', 'reloj']);
      audio.setMood('calma');
    }
  }, [game?.phase, screen]); // eslint-disable-line react-hooks/exhaustive-deps

  let content;
  if (screen === 'partida' && game) {
    if (game.phase === 'seleccion') content = <div className="app"><SelectionScreen /></div>;
    else if (game.phase === 'fichas') content = <div className="app"><PrivateSheetsScreen /></div>;
    else if (game.phase === 'introduccion') content = <div className="app"><IntroScreen /></div>;
    else content = <GameScreen />;
  } else if (screen === 'nueva') content = <div className="app"><NewTableScreen /></div>;
  else if (screen === 'ayuda') content = <div className="app"><HelpScreen /></div>;
  else content = <div className="app"><HomeScreen /></div>;

  return (
    <>
      {content}
      {toast && <div className="toast" role="alert">{toast}</div>}
    </>
  );
}

export function App() {
  return (
    <GameProvider>
      <Router />
    </GameProvider>
  );
}
