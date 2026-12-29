import { Capacitor } from '@capacitor/core';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Atmosphere } from '../../components/Atmosphere';
import { BeatCurtain } from '../../components/BeatCurtain';
import { Face, shortName } from '../../components/Face';
import { Qr, RoomCode } from '../../components/Qr';
import { DEGREE_LABEL, formatD100 } from '../../engine/rules/dice';
import { getCampaign } from '../../engine/narrative/campaign';
import type { SpeechSegment } from '../../engine/narrative/speech-text';
import type { BoardView } from '../../engine/table/views';
import { artUrl } from '../../services/art';
import { joinUrl } from '../../services/device';
import { ActCover, DecisionPanel } from './Decisions';
import { MapBoard } from './MapBoard';
import { StageLayer } from './StageLayer';

/** En la app de Android ya lo hace la propia aplicación (`MainActivity`). */
export const fullscreen = () => void (!Capacitor.isNativePlatform() && document.documentElement.requestFullscreen?.().catch(() => undefined));

/** Lo que se ve en el centro de la mesa, venga de la red o de la propia tableta. `lobby`: lo que se añade a la sala de espera. */
export function BoardScreen({ view, line, onMove, lobby, children }: { view: BoardView; line: SpeechSegment | null; onMove: (investigator: string, zone: string) => void; lobby?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`board ${line ? 'speaking' : ''}`}>
      {view.phase === 'seleccion' ? <Lobby view={view}>{lobby}</Lobby> : <Table view={view} onMove={onMove} />}
      <DiceReveal view={view} />
      {line && (
        <div className="caption" key={line.text} aria-live="polite">
          <Speaker view={view} voice={line.voice} />
          <p>{line.text}</p>
        </div>
      )}
      {children}
    </div>
  );
}

/** Mientras se llena la mesa: el QR, el código y quién ha llegado. */
function Lobby({ view, children }: { view: BoardView; children?: ReactNode }) {
  const url = artUrl('portada/portada');
  return (
    <div className="lobby">
      {url && <img className="lobby-art" src={url} alt="" />}
      <Atmosphere kind="polvo" />
      <div className="lobby-in">
        <div>
          <h1>The Black Veil</h1>
          <p className="muted">{view.table}</p>
          <div className="arrivals">
            {view.players.map((p) => (
              <div key={p.id} className="arrival">
                {p.investigator ? <Face id={p.investigator} size={72} /> : <div className="empty-face">?</div>}
                <b>{p.name}</b>
                <small>{p.investigator ? shortName(view.party.find((x) => x.playerId === p.id)?.name ?? '') : 'eligiendo…'}</small>
              </div>
            ))}
            {!view.players.length && <p className="muted">Todavía no ha llegado nadie.</p>}
          </div>
          {children}
        </div>
        <div className="join-card">
          {view.room ? (
            <>
              <Qr text={joinUrl(view.room)} label="Código QR para unirse a la mesa" />
              <p>Escanéalo con tu móvil o entra con el código</p>
              <RoomCode code={view.room} />
            </>
          ) : (
            <p>Abriendo la sala…</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Table({ view, onMove }: { view: BoardView; onMove: (i: string, z: string) => void }) {
  return (
    <div className="table">
      <header className="plate">
        <strong>{view.beatTitle}</strong>
        <span>{view.phase === 'juego' ? view.location : 'Londres, 17 de noviembre de 1891'}</span>
      </header>
      <div className="clock" aria-label={`Son las ${view.time}`}>
        <Dial time={view.time} />
        <span>{view.time}</span>
      </div>
      <main>{view.phase === 'juego' ? <MapBoard view={view} onMove={onMove} /> : <div className="map" />}</main>
      <footer className="party">
        {view.party.map((p) => (
          <div key={p.id} className={p.down ? 'down' : ''}>
            <Face id={p.id} name={p.name} size={44} />
            <span>
              <b>{shortName(p.name)}</b>
              <small>{p.player}</small>
            </span>
          </div>
        ))}
      </footer>
      <StageLayer view={view} />
      {(view.interlude || view.ended) && <ActCover view={view} />}
      {!['teorias', 'documento', 'pista'].includes(view.stage.kind) && <DecisionPanel view={view} />}
      {view.phase === 'juego' && !view.interlude && <BeatCurtain id={view.beatId} title={view.beatTitle} />}
    </div>
  );
}

function Dial({ time }: { time: string }) {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18.5" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="20" y1="3.5" x2="20" y2={i % 3 ? 5.5 : 7} transform={`rotate(${i * 30} 20 20)`} />
      ))}
      <line className="hand" x1="20" y1="21" x2="20" y2="11" transform={`rotate(${(h % 12) * 30 + m / 2} 20 20)`} />
      <line className="hand thin" x1="20" y1="21" x2="20" y2="6.5" transform={`rotate(${m * 6} 20 20)`} />
    </svg>
  );
}

function Speaker({ view, voice }: { view: BoardView; voice: string }) {
  const url = artUrl(`personajes/${voice}`);
  if (voice === 'narrador' || !url) return null;
  const name = getCampaign(view.campaign).cast.find((c) => c.id === voice)?.name;
  return (
    <figure>
      <img src={url} alt="" />
      <figcaption>{name}</figcaption>
    </figure>
  );
}

/** La tirada pública, a la vista de todos, con su segundo de suspense. */
function DiceReveal({ view }: { view: BoardView }) {
  const [shown, setShown] = useState<BoardView['lastRoll']>(null);
  const [open, setOpen] = useState(false);
  const seen = useRef<number | null>(null);
  const roll = view.lastRoll;
  const hide = useCallback(() => setShown(null), []);
  useEffect(() => {
    const n = roll?.n ?? 0;
    const prev = seen.current;
    seen.current = n;
    if (prev === null || n <= prev || !roll) return;
    setShown(roll);
    setOpen(false);
    const a = setTimeout(() => setOpen(true), 1300);
    const b = setTimeout(hide, 5600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [roll?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!shown) return null;
  const who = view.party.find((p) => p.id === shown.investigatorId);
  return (
    <div className={`dice-reveal ${open ? `open ${shown.degree}` : ''}`} role="status" onClick={hide}>
      {who && <Face id={who.id} name={who.name} size={84} />}
      <div className="what">{who?.name} · {shown.label}</div>
      <div className="big-die">{open ? formatD100(shown.kept) : '··'}</div>
      <div className="degree">{open ? DEGREE_LABEL[shown.degree] : ' '}</div>
    </div>
  );
}
