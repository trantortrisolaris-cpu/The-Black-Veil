import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../app/store';
import { LINK_TEXT, useTable } from '../../app/table-client';
import { Face, shortName } from '../../components/Face';
import { RoomCode } from '../../components/Qr';
import type { PlayerIntent } from '../../engine/table/intents';
import type { PlayerView } from '../../engine/table/views';
import { audio } from '../../services/audio';
import { useAwake, type Seat } from '../../services/device';
import { CluesTab } from './CluesTab';
import { HereTab } from './HereTab';
import { Incoming } from './Incoming';
import { PickInvestigator } from './PickInvestigator';
import { PrivateTab } from './PrivateTab';
import { RollPrompt } from './RollPrompt';
import { SheetTab } from './SheetTab';
import { SpeakBar } from './SpeakBar';

export type Send = (i: PlayerIntent) => Promise<boolean>;
const TABS = [
  ['aqui', 'Aquí', '⌖'],
  ['ficha', 'Ficha', '☗'],
  ['pistas', 'Pistas', '⚲'],
  ['privado', 'Privado', '✉'],
] as const;
type Tab = (typeof TABS)[number][0];

export function PlayerApp({ seat }: { seat: Seat }) {
  const { showToast, sit } = useStore();
  const { view: any, link, send, claim, leave } = useTable(seat, showToast);
  const view = any?.role === 'jugador' ? any : null;
  const [tab, setTab] = useState<Tab>('aqui');
  const [seen, setSeen] = useState<string[]>([]);
  useAwake();

  // Al llegar, se sienta con su nombre sin pedir nada más.
  const asked = useRef(false);
  const mustSit = view && !view.playerId && view.phase === 'seleccion' && link.state === 'en_mesa';
  useEffect(() => {
    if (!mustSit || asked.current) return;
    asked.current = true;
    void send({ t: 'sentarse', name: seat.name || 'Jugador' });
  }, [mustSit, send, seat.name]);

  // El móvil del jugador calla: la música es cosa del tablero.
  useEffect(() => {
    audio.setEnabled(true);
    audio.setMusicEnabled(false);
    audio.setAmbience([]);
  }, []);

  const clueKey = view?.clues.map((c) => `${c.id}:${c.text.length}`).join() ?? '';
  useEffect(() => {
    if (tab === 'pistas') setSeen(clueKey.split(','));
  }, [tab, clueKey]);

  const exit = () => {
    if (!confirm('¿Levantarte de la mesa? Podrás volver con el mismo código y todo seguirá igual.')) return;
    void leave();
    sit(null);
  };

  if (!view || link.state === 'fuera')
    return (
      <div className="link-wait">
        <RoomCode code={seat.code} />
        <p>{link.reason ?? LINK_TEXT[link.state]}</p>
        <button className="btn ghost" onClick={() => sit(null)}>Salir</button>
      </div>
    );
  const banner = link.state !== 'en_mesa' && <div className="phone-banner">{LINK_TEXT[link.state]}</div>;

  if (!view.playerId) return <div className="app">{banner}<TakeSeat view={view} claim={claim} exit={() => sit(null)} /></div>;
  if (view.phase === 'seleccion') return <div className="app">{banner}<PickInvestigator view={view} send={send} exit={exit} /></div>;
  if (!view.me) return <div className="app"><div className="screen"><p>La partida ha empezado sin que eligieras investigador. Avisa a los demás.</p></div></div>;

  const news = view.clues.some((c) => !seen.includes(`${c.id}:${c.text.length}`));
  // Si toca tirar, la barra de voz va dentro de esa hoja: el resultado también se puede dictar.
  const rolling = view.reaction || view.checks.length > 0 || view.rolls.some((r) => !r.result);
  const speak = view.phase === 'juego' && !view.interlude && !view.ended ? <SpeakBar view={view} send={send} /> : null;
  const zone = view.zones.find((z) => z.id === view.party.find((p) => p.id === view.me!.id)?.zone);
  return (
    <div className="app phone">
      {banner}
      <header className="topbar">
        <Face id={view.me.id} name={view.me.name} size={34} />
        <div className="where">
          <div className="loc">{shortName(view.me.name)}</div>
          <div className="time">{view.time}{zone ? ` · ${zone.label}` : ''}</div>
        </div>
        <Vital label="Salud" value={view.me.hp} max={view.me.maxHp} />
        <Vital label="Estabilidad" value={view.me.stability} max={view.me.startStability} kind="stab" />
        <button className="icon-btn" aria-label="Levantarse de la mesa" onClick={exit}>⏻</button>
      </header>
      <main className="screen">
        {tab === 'aqui' && <HereTab view={view} send={send} />}
        {tab === 'ficha' && <SheetTab view={view} />}
        {tab === 'pistas' && <CluesTab view={view} send={send} />}
        {tab === 'privado' && <PrivateTab view={view} send={send} />}
      </main>
      <div className="dock">
        {!rolling && speak}
        <nav className="tabs">
          {TABS.map(([id, label, ico]) => (
            <button key={id} className={tab === id ? 'on' : ''} aria-current={tab === id} onClick={() => { setTab(id); window.scrollTo(0, 0); }}>
              <span className="ico" aria-hidden="true">{ico}</span>
              {label}
              {id === 'pistas' && news && tab !== 'pistas' && <span className="dot" />}
            </button>
          ))}
        </nav>
      </div>
      <RollPrompt view={view} send={send}>{rolling && speak}</RollPrompt>
      <Incoming view={view} send={send} />
    </div>
  );
}

export function Vital({ label, value, max, kind = '' }: { label: string; value: number; max: number; kind?: string }) {
  return (
    <div className={`vital ${kind}`} aria-label={`${label}: ${value} de ${max}`}>
      <b>{value}</b>
      <div className={`bar ${kind}`}><i style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} /></div>
      <small>{label}</small>
    </div>
  );
}

/** La partida ya está en marcha y este móvil no tiene silla. */
function TakeSeat({ view, claim, exit }: { view: PlayerView; claim: (playerId: string) => unknown; exit: () => void }) {
  const [asked, setAsked] = useState<string | null>(null);
  if (view.phase === 'seleccion') return <div className="screen center"><p className="muted" style={{ marginTop: '30vh' }}>Sentándote a la mesa…</p></div>;
  return (
    <div className="screen">
      <h1>La partida ya ha empezado</h1>
      <p>Si has cambiado de móvil, elige tu silla. {view.director === 'app' ? 'Hay que aceptarlo en la tableta.' : 'El máster tiene que aceptarlo.'}</p>
      <div className="action-list">
        {view.emptySeats.map((s) => (
          <button key={s.id} className="action" disabled={asked !== null} onClick={() => { setAsked(s.id); void claim(s.id); }}>
            <span className="txt">{s.name}<small>{asked === s.id ? view.director === 'app' ? 'Acéptalo en la tableta…' : 'Esperando al máster…' : s.investigator}</small></span>
          </button>
        ))}
      </div>
      <button className="btn ghost block" style={{ marginTop: 20 }} onClick={exit}>Salir</button>
    </div>
  );
}
