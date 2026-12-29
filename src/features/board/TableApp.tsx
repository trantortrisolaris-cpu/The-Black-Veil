import { useEffect, useMemo, useState } from 'react';
import { useDirector } from '../../app/director';
import { useRoom } from '../../app/room';
import { useGame } from '../../app/store';
import { useTableSound } from '../../app/table-sound';
import { shortName } from '../../components/Face';
import { busy, dropFor, pause, proceed, recap, repeatLast, resume, rollFor, skipLine } from '../../engine/director';
import { actOf } from '../../engine/narrative/campaign';
import { canFinishSelection, startIntroduction } from '../../engine/state/engine';
import { chronicle, type Chronicle } from '../../engine/investigation';
import { moveToken, removePlayer } from '../../engine/table/table';
import { boardView } from '../../engine/table/views';
import { audio } from '../../services/audio';
import { useAwake } from '../../services/device';
import { rng } from '../../services/random';
import { BoardScreen, fullscreen } from './BoardScreen';
import { waitingText } from './Decisions';
import { TableSettings } from './TableSettings';

/**
 * La tableta que dirige sola: guarda la partida, abre la sala, hace de tablero y
 * de altavoz. Solo pinta `boardView`, igual que un tablero de la red: aquí
 * tampoco puede verse nada que no deba ver toda la mesa.
 */
export function TableApp() {
  const { game, campaign, act, commit, closeGame } = useGame();
  const room = useRoom();
  const [lit, setLit] = useState(false);
  const [settings, setSettings] = useState(false);
  const { spoken, context } = useDirector(lit);
  const view = useMemo(() => boardView(game, campaign), [game, campaign]);
  const line = useTableSound(view, lit, spoken);
  useAwake();

  /** El toque que da permiso para sonar. */
  const light = () => {
    audio.unlock();
    setLit(true);
    fullscreen();
  };
  const exit = () => {
    if (!confirm('¿Cerrar la mesa? La partida queda guardada y los móviles esperarán a que la vuelvas a abrir.')) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    closeGame();
  };

  const claims = room.claims.length > 0 && (
    <div className="board-claims">
      {room.claims.map((c) => {
        const p = game.players.find((x) => x.id === c.playerId);
        return (
          <div key={c.device} className="notice laton">
            <span>Otro móvil quiere la silla de <b>{p?.name}</b>.</span>
            <button className="btn small primary" onClick={() => room.accept(c)}>Dársela</button>
            <button className="btn small ghost" onClick={() => room.reject(c)}>No</button>
          </div>
        );
      })}
    </div>
  );
  const banner = room.error ? (
    <div className="link-banner">{room.error} <button className="link" onClick={room.retry}>Reintentar</button></div>
  ) : room.code && !room.online ? (
    <div className="link-banner">Conectando la sala…</div>
  ) : null;
  const move = (investigator: string, zone: string) => act((g) => moveToken(g, campaign, investigator, zone));

  if (view.phase === 'seleccion') {
    const ready = canFinishSelection(game);
    return (
      <BoardScreen
        view={view}
        line={null}
        onMove={move}
        lobby={
          <div className="host-lobby">
            {!ready.ok && <p className="muted">{ready.reason}</p>}
            <button
              className="btn primary big"
              disabled={!ready.ok}
              onClick={() => {
                light();
                act((g) => startIntroduction(g, rng));
              }}
            >
              Empezar la partida
            </button>
          </div>
        }
      >
        {banner}
        {claims}
        <Corner onSettings={() => setSettings(true)} onExit={exit} />
        {settings && <TableSettings context={context} onExit={exit} onRemove={(id) => { const d = Object.entries(game.table.seats).find(([, p]) => p === id)?.[0]; act((g) => removePlayer(g, id)); if (d) room.kick(d); }} onClose={() => setSettings(false)} />}
      </BoardScreen>
    );
  }

  const d = game.table.director;
  const story = actOf(campaign, game.campaign.sceneId);
  return (
    <BoardScreen view={view} line={line} onMove={move}>
      {banner}
      {claims}
      {!lit ? (
        <div className="reopen">
          <h1>{view.interlude || view.phase !== 'juego' ? view.table : view.beatTitle}</h1>
          {view.phase === 'juego' && !view.ended && <Previously c={chronicle(game, campaign)} />}
          <button className="btn primary big" onClick={light}>Continuar la partida</button>
          {view.phase === 'juego' && story.recap.length > 0 && (
            <button className="btn" onClick={() => { commit((g) => recap(g, campaign)); light(); }}>Contarlo antes en voz alta</button>
          )}
          <p className="small muted">El toque enciende el sonido. Subid el volumen de la tableta.</p>
        </div>
      ) : d.paused ? (
        <div className="reopen">
          <h1>En pausa</h1>
          <button className="btn primary big" onClick={() => act((g) => resume(g, Date.now()))}>Seguir</button>
        </div>
      ) : (
        <Prompts view={view} quiet={!line} onRoll={(id) => act((g) => rollFor(g, id, rng))} onDrop={(id) => act((g) => dropFor(g, id))} onProceed={() => act((g) => proceed(g, campaign, context()))} />
      )}
      {lit && !d.paused && (
        <Corner
          onPause={() => act(pause)}
          onRepeat={d.last.length ? () => act(repeatLast) : undefined}
          onSkip={busy(game) ? () => act(skipLine) : undefined}
          onSettings={() => setSettings(true)}
          onExit={exit}
        />
      )}
      {settings && <TableSettings context={context} onExit={exit} onClose={() => setSettings(false)} />}
    </BoardScreen>
  );
}

/** Controles de la mesa: discretos, en una esquina. */
function Corner({ onPause, onRepeat, onSkip, onSettings, onExit }: { onPause?: () => void; onRepeat?: () => void; onSkip?: () => void; onSettings: () => void; onExit: () => void }) {
  return (
    <div className="corner" role="toolbar" aria-label="Controles de la mesa">
      {onPause && <button aria-label="Pausa" title="Pausa" onClick={onPause}>❚❚</button>}
      {onPause && <button aria-label="Repetir lo último" title="Repetir lo último" disabled={!onRepeat} onClick={onRepeat}>↺</button>}
      {onPause && <button aria-label="Saltar la narración" title="Saltar la narración" disabled={!onSkip} onClick={onSkip}>⏭</button>}
      <button aria-label="Ajustes de la mesa" title="Ajustes" onClick={onSettings}>⚙</button>
      <button aria-label="Cerrar la mesa" title="Cerrar la mesa" onClick={onExit}>✕</button>
    </div>
  );
}

/** Tiempo antes de ofrecer saltarse a alguien: que nadie se sienta empujado. */
const PATIENCE_MS = 15_000;

/** A quién se espera, qué se puede hacer y cómo seguir si algo se atasca. */
function Prompts({ view, quiet, onRoll, onDrop, onProceed }: { view: ReturnType<typeof boardView>; quiet: boolean; onRoll: (id: string) => void; onDrop: (id: string) => void; onProceed: () => void }) {
  const auto = view.auto!;
  const key = auto.waiting.map((w) => `${w.id}:${w.for}`).join();
  const [late, setLate] = useState('');
  useEffect(() => {
    if (!key) return;
    const t = setTimeout(() => setLate(key), PATIENCE_MS);
    return () => clearTimeout(t);
  }, [key]);

  if (view.phase === 'introduccion') return quiet ? <div className="prompts"><button className="btn small" onClick={onProceed}>Ya nos hemos presentado</button></div> : null;
  if (view.ended) return null;
  const voting = view.exits.some((e) => Object.values(view.votes).includes(e.id));
  return (
    <div className="prompts">
      {quiet && auto.waiting.map((w, i) => (
        <div key={`${w.id}${w.for}${i}`} className="prompt">
          <span>{waitingText(w)}…</span>
          {late === key && (
            <>
              <button className="btn small" onClick={() => onRoll(w.id)}>{w.for === 'reaccion' ? 'Seguir' : `Tirar por ${shortName(w.name)}`}</button>
              {w.for === 'tirada' && <button className="btn small ghost" onClick={() => onDrop(w.id)}>Dejarlo</button>}
            </>
          )}
        </div>
      ))}
      {quiet && !auto.waiting.length && auto.reading && <div className="prompt"><span>Mirad vuestros móviles…</span></div>}
      {quiet && !auto.waiting.length && auto.hint.length > 0 && <div className="prompt hint"><span>Podríais probar: {auto.hint.join(' · ')}</span></div>}
      {quiet && voting && <button className="btn small" onClick={onProceed}>Cerrar la votación</button>}
    </div>
  );
}

/** «Previamente…»: para retomar la partida otro día. Solo lo que sabe toda la mesa. */
function Previously({ c }: { c: Chronicle }) {
  return (
    <section className="previously">
      <h2>Previamente…</h2>
      <p className="muted"><span className="cap">{c.when}</span> · {c.chapter}</p>
      {c.story.map((t, i) => <p key={i}>{t}</p>)}
      <dl>
        <dt>Habéis estado en</dt><dd>{c.places.join(' · ')}</dd>
        {c.clues.length > 0 && <><dt>Sabéis todos</dt><dd>{c.clues.join(' · ')}</dd></>}
        {c.theories.length > 0 && <><dt>Creéis que</dt><dd>{c.theories.map((t) => `«${t}»`).join(' ')}</dd></>}
      </dl>
    </section>
  );
}
