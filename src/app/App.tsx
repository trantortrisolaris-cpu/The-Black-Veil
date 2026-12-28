import { useEffect } from 'react';
import { BoardApp } from '../features/board/BoardApp';
import { TableApp } from '../features/board/TableApp';
import { HelpScreen } from '../features/home/HelpScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { JoinScreen } from '../features/home/JoinScreen';
import { NewTableScreen } from '../features/home/NewTableScreen';
import { MasterApp } from '../features/master/MasterApp';
import { PlayerApp } from '../features/player/PlayerApp';
import { codeFromHash } from '../services/device';
import { GameProvider, useStore } from './store';
import { RoomProvider } from './room';

function Router() {
  const { screen, go, game, seat, toast } = useStore();

  // Quien llega con el QR va directo a sentarse.
  useEffect(() => {
    if (codeFromHash()) go('unirse');
  }, [go]);

  let content;
  if (screen === 'partida' && game)
    content = (
      <RoomProvider key={game.id}>
        {game.settings.director === 'app' ? <TableApp /> : <MasterApp />}
      </RoomProvider>
    );
  else if (screen === 'mesa' && seat) content = seat.role === 'tablero' ? <BoardApp seat={seat} /> : <PlayerApp seat={seat} />;
  else if (screen === 'nueva') content = <div className="app"><NewTableScreen /></div>;
  else if (screen === 'unirse') content = <div className="app"><JoinScreen /></div>;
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
