import { useEffect, useMemo, useState } from 'react';
import { useGame } from '../../app/store';
import { Sheet } from '../../components/Sheet';
import { render } from '../../engine/narrative/campaign';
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
import { speak, speechAvailable } from '../../services/speech';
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
  const [reveal, setReveal] = useState<{ beat: string; n: number }>({ beat: beat.id, n: presented.has(`${game.id}:${beat.id}`) ? Number.POSITIVE_INFINITY : 1 });
  const [picked, setPicked] = useState<ActionRef | null>(null);
  const [element, setElement] = useState<string | null>(null);
  const [freeOpen, setFreeOpen] = useState(false);
  const [checkOpen, setCheckOpen] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<{ beat: string; text: string } | null>(null);

  // Al cambiar de momento, la narración se presenta con pausas.
  useEffect(() => {
    if (reveal.beat !== beat.id) setReveal({ beat: beat.id, n: 1 });
  }, [beat.id, reveal.beat]);

  const paragraphs = beat.narration.map((p) => render(p, game));
  const shown = reveal.beat === beat.id ? Math.min(reveal.n, paragraphs.length) : paragraphs.length;
  const allShown = shown >= paragraphs.length;
  if (allShown) presented.add(`${game.id}:${beat.id}`);
  const elements = visibleElements(game, campaign);
  const examined = useMemo(() => new Set(game.campaign.actionsDone.map((k) => k.split('/')[0]!)), [game.campaign.actionsDone]);
  const selectedElement = element ? elements.find((e) => e.id === element) : undefined;
  const canLeave = canLeaveScene(game, campaign);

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

      <div className="row">
        <div className="scene-title" style={{ flex: 1 }}>{beat.title}</div>
        {game.settings.voice && speechAvailable() && (
          <button className="icon-btn" aria-label="Leer en voz alta" onClick={() => speak(paragraphs.slice(0, shown).join(' '))}>
            🗣
          </button>
        )}
      </div>

      <div className="narration">
        {paragraphs.slice(0, shown).map((p, i) => (
          <p key={`${beat.id}-${i}`}>{p}</p>
        ))}
      </div>
      {!allShown && (
        <button className="btn ghost block" onClick={() => setReveal({ beat: beat.id, n: shown + 1 })}>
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
              <div className="section-label">El despacho · toca un punto para examinarlo</div>
              <OfficeMap elements={elements} examined={examined} onSelect={setElement} />
              <div className="action-list" style={{ marginTop: 10 }}>
                {elements.map((e) => (
                  <button key={e.id} className={`action ${examined.has(e.id) ? 'done' : ''}`} onClick={() => setElement(e.id)}>
                    <span className="ico">{e.icon}</span>
                    <span className="txt">{e.label}</span>
                  </button>
                ))}
              </div>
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
        <Sheet title={selectedElement.label} onClose={() => setElement(null)}>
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
