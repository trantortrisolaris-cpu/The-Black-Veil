import { useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../../app/store';
import { Sheet } from '../../components/Sheet';
import { investigatorName, render, speechOf } from '../../engine/narrative/campaign';
import { NARRATOR, speakerOf } from '../../engine/narrative/speech-text';
import { Hero } from '../../components/Hero';
import { BeatCurtain } from './BeatCurtain';
import { Panorama } from './Panorama';
import { privateNoteLine, stabilityLine } from '../../engine/narrative/recording';
import { artUrl } from '../../services/art';
import { useNarrator, useParagraphReveal } from '../../app/narration';
import {
  actionAvailability,
  canLeaveScene,
  currentBeat,
  currentScene,
  leaveScene,
  visibleElements,
  type ActionRef,
  type ActionResult,
} from '../../engine/state/engine';
import { OfficeMap } from '../maps/OfficeMap';
import { PrivateMessagesNotice } from '../private-messages/PrivateMessages';
import { ActionDialog, FreeActionDialog } from './ActionDialog';
import { StabilityDialog } from './StabilityDialog';

function ActionButton({ refx, label, hint, icon, onPick }: { refx: ActionRef; label: string; hint?: string; icon: string; onPick: (r: ActionRef) => void }) {
  const { game, campaign } = useGame();
  const av = actionAvailability(game, campaign, refx);
  if (!av.visible) return null;
  return (
    <button className={`action ${av.done ? 'done' : ''}`} disabled={!av.enabled} onClick={() => onPick(refx)}>
      <span className="ico">{av.done ? '✓' : icon}</span>
      <span className="txt">
        {label}
        {(av.reason || hint) && <small>{av.enabled ? hint : av.reason}</small>}
      </span>
    </button>
  );
}

/** Momentos ya presentados con pausas en esta sesión (al recargar se vuelven a narrar). */
const presented = new Set<string>();

export function SceneView({ onShowTab }: { onShowTab: (t: 'pruebas') => void }) {
  const { game, campaign, commit, run } = useGame();
  const scene = currentScene(game, campaign);
  const beat = currentBeat(game, campaign);
  const [picked, setPicked] = useState<ActionRef | null>(null);
  const [element, setElement] = useState<string | null>(null);
  const [freeOpen, setFreeOpen] = useState(false);
  const [checkOpen, setCheckOpen] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<{ beat: string; text: string } | null>(null);
  const narrator = useNarrator();

  // La narración se presenta con pausas y, si la voz está activa, el móvil la lee.
  const presentedKey = `${game.id}:${beat.id}`;
  const paragraphs = beat.narration.map((p) => render(p, game));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const spoken = useMemo(() => beat.narration.map((p) => speechOf(p, game)), [beat.id, game.campaign.vars]);
  const { shown, all: allShown, next, repeat } = useParagraphReveal(beat.id, spoken, presented.has(presentedKey) ? Number.POSITIVE_INFINITY : 1);
  if (allShown) presented.add(presentedKey);

  // El máster anuncia en voz alta las notas privadas y las pruebas de Estabilidad nuevas.
  const announced = useRef<Set<string> | null>(null);
  useEffect(() => {
    const keys = [
      ...game.privateMessages.filter((m) => !m.delivered).map((m) => `m:${m.to}`),
      ...game.pendingChecks.map((c) => `c:${c.id}:${c.investigatorId}`),
    ];
    if (!announced.current) {
      announced.current = new Set(keys); // lo que ya estaba al abrir no se repite
      return;
    }
    const fresh = [...new Set(keys)].filter((k) => !announced.current!.has(k));
    fresh.forEach((k) => announced.current!.add(k));
    const lines = fresh.map((k) => {
      const [kind, a, b] = k.split(':');
      return kind === 'm'
        ? privateNoteLine(investigatorName(game, a!))
        : stabilityLine(investigatorName(game, b!));
    });
    if (lines.length) void narrator.say(lines.map((text) => ({ voice: NARRATOR, text })), true);
  }, [game, narrator]);

  const elements = visibleElements(game, campaign);
  const examined = useMemo(() => new Set(game.campaign.actionsDone.map((k) => k.split('/')[0]!)), [game.campaign.actionsDone]);
  const selectedElement = element ? elements.find((e) => e.id === element) : undefined;
  const canLeave = canLeaveScene(game, campaign);

  const openElement = (id: string) => {
    setElement(id);
    const e = elements.find((x) => x.id === id);
    if (e) void narrator.say(speechOf(e.description, game));
  };

  const onActionClosed = (r?: ActionResult) => {
    setPicked(null);
    if (r?.text && !r.sceneChanged) setLastOutcome({ beat: r.state.campaign.beatId, text: r.text });
    else setLastOutcome(null);
  };

  const leave = () => {
    if (!confirm('¿Dais por terminada la inspección del despacho?')) return;
    const r = run(() => leaveScene(game, campaign, game.investigators[0]!.id));
    if (r) {
      commit(r.state);
      setLastOutcome(r.text ? { beat: r.state.campaign.beatId, text: r.text } : null);
    }
  };

  const found = Object.keys(game.evidence).length;
  const essentials = campaign.clues.filter((c) => c.type === 'esencial');

  return (
    <div className="screen">
      <BeatCurtain id={beat.id} title={beat.title} />
      <Hero
        art={[`momentos/${beat.id}`, `escenas/${scene.id}`]}
        alt={beat.title}
        atmosphere={beat.id === 'fin' ? 'lluvia' : 'polvo'}
        className={(beat.mood ?? scene.mood) === 'horror' ? 'dread' : ''}
      >
        <div className="scene-title">{beat.title}</div>
        {narrator.enabled && (
          <button className="icon-btn" aria-label="Repetir la narración" onClick={repeat}>
            🗣
          </button>
        )}
      </Hero>

      <PrivateMessagesNotice />
      {game.pendingChecks.map((c) => (
        <div key={c.id} className="notice laton">
          <span style={{ fontSize: '1.3rem' }}>☾</span>
          <span style={{ flex: 1 }}>
            Prueba de Estabilidad: <strong>{game.investigators.find((i) => i.id === c.investigatorId)?.name}</strong>
          </span>
          <button className="btn small primary" onClick={() => setCheckOpen(c.id)}>Tirar</button>
        </div>
      ))}

      <div className="narration">
        {paragraphs.slice(0, shown).map((p, i) => {
          const who = speakerOf(beat.narration[i]!);
          const face = who ? artUrl(`personajes/${who}`) : undefined;
          return (
            <p key={`${beat.id}-${i}`} className={[face && 'with-speaker', !allShown && i < shown - 1 && 'past'].filter(Boolean).join(' ') || undefined}>
              {face && <img className="speaker-art" src={face} alt="" />}
              {p}
            </p>
          );
        })}
      </div>
      {!allShown && (
        <button className="btn ghost block" onClick={next}>
          Continuar ›
        </button>
      )}

      {allShown && (
        <>
          {lastOutcome && lastOutcome.beat === beat.id && <p className="outcome">{lastOutcome.text}</p>}

          {beat.actions.length > 0 && (
            <>
              <div className="section-label">¿Qué hacéis?</div>
              <div className="action-list">
                {beat.actions.map((a) => (
                  <ActionButton key={a.id} refx={{ scope: 'beat', owner: beat.id, action: a.id }} label={a.label} hint={a.hint} icon={a.kind === 'check' ? '⚄' : '›'} onPick={setPicked} />
                ))}
              </div>
            </>
          )}

          {beat.exploration && (
            <>
              <div className="section-label">Mirad alrededor y tocad los objetos</div>
              {scene.panorama && artUrl(scene.panorama.art) ? (
                <Panorama {...scene.panorama} elements={elements} examined={examined} onSelect={openElement} label={scene.title} />
              ) : (
                <OfficeMap elements={elements} examined={examined} onSelect={openElement} />
              )}
              <details className="plain-list">
                <summary>Ver la lista de lo que hay</summary>
                <div className="chips">
                  {elements.map((e) => (
                    <button key={e.id} className={`chip ${examined.has(e.id) ? 'on' : ''}`} onClick={() => openElement(e.id)}>
                      {examined.has(e.id) ? '✓' : e.icon} {e.label}
                    </button>
                  ))}
                </div>
              </details>
              <div className="section-label">Más opciones</div>
              <div className="stack">
                <button className="btn ghost block" onClick={() => setFreeOpen(true)}>
                  Acción libre
                </button>
                <button className="btn block" disabled={!canLeave} onClick={leave}>
                  {scene.leave.label}
                </button>
                {!canLeave && !game.pendingChecks.length && <p className="small muted center">Aún puede ocurrir algo aquí. Seguid investigando.</p>}
              </div>
            </>
          )}

          {beat.ending && (
            <div className="card" style={{ marginTop: 18 }}>
              <h3>Expediente de la escena</h3>
              <p>
                Pistas encontradas: <strong>{found}</strong> de {campaign.clues.length}. Esenciales: {essentials.filter((c) => c.id in game.evidence).length} de {essentials.length}.
              </p>
              <p className="small muted">
                Revisad las pruebas, comparad lo que sabe cada uno y formulad vuestras hipótesis. ¿Quién escribió la nota? ¿Qué es la habitación 17?
              </p>
              <button className="btn primary block" onClick={() => onShowTab('pruebas')}>
                Revisar las pruebas
              </button>
            </div>
          )}
        </>
      )}

      {selectedElement && !picked && (
        <Sheet title={selectedElement.label} art={`elementos/${selectedElement.id}`} onClose={() => { narrator.hush(); setElement(null); }}>
          <p>{render(selectedElement.description, game)}</p>
          <div className="action-list">
            {selectedElement.actions.map((a) => (
              <ActionButton
                key={a.id}
                refx={{ scope: 'element', owner: selectedElement.id, action: a.id }}
                label={a.label}
                hint={a.hint ?? (a.kind === 'check' ? 'Requiere tirada' : undefined)}
                icon={a.kind === 'check' ? '⚄' : '›'}
                onPick={(r) => {
                  narrator.hush();
                  setPicked(r);
                  setElement(null);
                }}
              />
            ))}
          </div>
        </Sheet>
      )}
      {picked && <ActionDialog actionRef={picked} onClose={onActionClosed} />}
      {freeOpen && <FreeActionDialog onClose={() => setFreeOpen(false)} />}
      {checkOpen && <StabilityDialog checkId={checkOpen} onClose={() => setCheckOpen(null)} />}
    </div>
  );
}
