import { useState } from 'react';
import { useRoom } from '../../app/room';
import { useGame } from '../../app/store';
import { Face } from '../../components/Face';
import { Sheet } from '../../components/Sheet';
import { actOf, chapterLabel, investigatorName, render, speechOf } from '../../engine/narrative/campaign';
import { NARRATOR, type SpeechSegment } from '../../engine/narrative/speech-text';
import { actionAvailability, canLeaveScene, closeInterlude, currentBeat, currentScene, findAction, leaveScene, sceneExits, startPlay, takeExit, visibleElements, type ActionRef } from '../../engine/state/engine';
import { LEAVE_VOTE, type Stage, type TableRequest } from '../../engine/state/schema';
import { clearOutcome, dismissSuggestion, launchBeat, playCue, resolveFree, sendSecret, setStage, stopCue } from '../../engine/table/table';
import { DirectAction, Resolver } from './Resolver';

/** El guion: lo que se lee, lo que piden los jugadores y lo que puede pasar ahora. */
export function ScriptTab({ onWrite }: { onWrite: (investigatorId: string) => void }) {
  const { game, campaign, act } = useGame();
  const room = useRoom();
  const [direct, setDirect] = useState<ActionRef | null>(null);
  const [closing, setClosing] = useState(false);
  const scene = currentScene(game, campaign);
  const beat = currentBeat(game, campaign);
  const narrate = (speech: SpeechSegment[]) => act((g) => playCue(g, { speech }));
  const intro = game.phase === 'introduccion';
  const cover = game.campaign.interlude ? actOf(campaign, scene.id) : null;
  const paragraphs = intro
    ? campaign.introduction.map((t) => ({ text: t, speech: [{ voice: NARRATOR, text: t, emotion: 'misterio' }] }))
    : (cover?.opening ?? beat.narration).map((t) => ({ text: render(t, game), speech: speechOf(t, game) }));
  const { outcome, suggestions, requests } = game.table;
  const speaking = (game.table.cue?.speech.length ?? 0) > 0;

  const narration = (
    <section className="read">
      {paragraphs.map((p, i) => (
        <p key={i}>
          {p.text}
          <button className="say" aria-label="Narrar solo este párrafo en el tablero" onClick={() => narrate(p.speech)}>▸</button>
        </p>
      ))}
      <div className="row two">
        <button className="btn primary" onClick={() => narrate(paragraphs.flatMap((p) => p.speech))}>{room.boards ? 'Narrar en el tablero' : 'Narrar'}</button>
        <button className="btn ghost" disabled={!speaking} onClick={() => act(stopCue)}>Callar</button>
      </div>
      <p className="small muted">Léelo tú en voz alta o deja que lo narre el tablero.</p>
    </section>
  );

  if (intro)
    return (
      <>
        <h2>Antes de empezar</h2>
        {narration}
        <div className="gm-notes">
          <p>Cada móvil muestra ya la carta de Wren, la ficha y el secreto de su personaje. Dales un par de minutos para leerlos.</p>
          <p>Pide que cada uno presente a su investigador en voz alta.</p>
        </div>
        <button className="btn primary block big" style={{ marginTop: 18 }} onClick={() => act((g) => startPlay(g, campaign))}>Subir al despacho de Wren</button>
      </>
    );

  if (cover)
    return (
      <>
        <div className="section-label">{chapterLabel(cover.number)}</div>
        <h2 className="scene-title">{cover.title}</h2>
        {paragraphs.length > 0 && narration}
        <p className="small muted">El tablero enseña la portada. La escena empieza cuando la abras.</p>
        <button className="btn primary block big" style={{ marginTop: 18 }} onClick={() => act((g) => closeInterlude(g, campaign))}>Empezar: {beat.title}</button>
      </>
    );

  const exits = sceneExits(game, campaign);
  const votes = (choice: string) => Object.entries(game.table.votes).filter(([, v]) => v === choice).map(([id]) => investigatorName(game, id));
  const wantOut = votes(LEAVE_VOTE);

  return (
    <>
      {outcome && (
        <section className="card result">
          <small>{investigatorName(game, outcome.actorId)} · {outcome.title}</small>
          <p>{outcome.text}</p>
          {outcome.privately && <p className="small waiting">Solo lo oye esa persona, en su móvil. La mesa no sabe nada.</p>}
          <div className="row">
            <button className={`btn small ${outcome.privately ? 'ghost' : 'primary'}`} onClick={() => narrate(outcome.speech)}>{outcome.privately ? 'Narrarlo a todos' : 'Narrar'}</button>
            {!outcome.privately && <button className="btn small" onClick={() => act((g) => clearOutcome(sendSecret(g, { to: [outcome.actorId], title: outcome.title, body: outcome.text })))}>Que lo sepa solo esa persona</button>}
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => act(clearOutcome)}>Ya lo he contado</button>
          </div>
        </section>
      )}

      {suggestions.map((id) => {
        const b = scene.beats.find((x) => x.id === id);
        return b && (
          <section key={id} className="card event">
            <small>El guion propone</small>
            <h3>{b.title}</h3>
            <p className="small">{render(b.narration[0]!, game)}</p>
            <div className="row two">
              <button className="btn primary" onClick={() => act((g) => launchBeat(g, campaign, id))}>Que ocurra ahora</button>
              <button className="btn ghost" onClick={() => act((g) => dismissSuggestion(g, id))}>Hoy no</button>
            </div>
          </section>
        );
      })}

      {requests.map((q) => <Request key={q.id} q={q} onWrite={onWrite} />)}

      <Projector />

      <h2 className="scene-title">{beat.title}</h2>
      {narration}
      {beat.gm.length > 0 && <div className="gm-notes">{beat.gm.map((t, i) => <p key={i}>{t}</p>)}</div>}

      {game.campaign.ended && (
        <section className="card result">
          <small>Desenlace</small>
          <h3>{beat.final?.title ?? beat.title}</h3>
          <p className="small">La historia termina aquí. La partida queda guardada, con su crónica en «Sala».</p>
        </section>
      )}
      {exits.length > 0 && (
        <>
          <div className="section-label">¿Adónde van?</div>
          <p className="small muted">Pueden votarlo en sus móviles. Decides tú cuándo se van.</p>
          <div className="action-list">
            {exits.map((e) => {
              const who = votes(e.id);
              return (
                <button key={e.id} className="action" disabled={!e.enabled} onClick={() => confirm(`¿Seguir por «${e.label}»? La escena se cierra.`) && act((g) => takeExit(g, campaign, e.id))}>
                  <span className="txt">{e.label}<small>{who.length ? `Lo proponen: ${who.join(', ')}` : e.enabled ? e.hint : e.reason}</small></span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {beat.actions.length > 0 && (
        <>
          <div className="section-label">Lo que pueden intentar</div>
          <Scripted scope="beat" owner={beat.id} actions={beat.actions} onPick={setDirect} />
        </>
      )}
      {beat.exploration && (
        <>
          <div className="section-label">El lugar</div>
          {visibleElements(game, campaign).map((e) => (
            <details key={e.id} className="place">
              <summary>
                <b>{e.label}</b>
                <small>{scene.board?.zones.find((z) => z.id === e.zone)?.label}</small>
              </summary>
              <p>{e.description}</p>
              <button className="btn small ghost" onClick={() => act((g) => setStage(g, { kind: 'arte', art: `elementos/${e.id}`, title: e.label }))}>Enseñarlo en el tablero</button>
              <Scripted scope="element" owner={e.id} actions={e.actions} onPick={setDirect} />
            </details>
          ))}
        </>
      )}
      {scene.leave && beat.exploration && (
        <button className="btn block" style={{ marginTop: 20 }} disabled={!canLeaveScene(game, campaign)} onClick={() => setClosing(true)}>{scene.leave.label}{wantOut.length > 0 && <small>Lo proponen: {wantOut.join(', ')}</small>}</button>
      )}

      {direct && <DirectAction actionRef={direct} onClose={() => setDirect(null)} />}
      {closing && (
        <Sheet title="Cerrar la escena" onClose={() => setClosing(false)}>
          <p>Si falta alguna pista esencial, aparecerá en los móviles de todos, para que la historia pueda seguir.</p>
          <p className="muted small">Faltan: {campaign.clues.filter((c) => c.type === 'esencial' && !(c.id in game.evidence)).map((c) => c.name).join(', ') || 'ninguna'}.</p>
          <button
            className="btn primary block"
            onClick={() => {
              act((g) => {
                const r = leaveScene(g, campaign, g.investigators[0]!.id);
                return r.text ? playCue(r.state, { speech: r.speech }) : r.state;
              });
              setClosing(false);
            }}
          >
            Cerrarla
          </button>
        </Sheet>
      )}
    </>
  );
}

function Scripted({ scope, owner, actions, onPick }: { scope: ActionRef['scope']; owner: string; actions: { id: string; label: string; hint?: string; kind: string }[]; onPick: (r: ActionRef) => void }) {
  const { game, campaign } = useGame();
  return (
    <div className="action-list">
      {actions.map((a) => {
        const ref = { scope, owner, action: a.id };
        const av = actionAvailability(game, campaign, ref);
        if (!av.visible) return null;
        return (
          <button key={a.id} className={`action ${av.done ? 'done' : ''}`} disabled={!av.enabled} onClick={() => onPick(ref)}>
            <span className="txt">{a.label}<small>{av.enabled ? a.hint : av.reason}</small></span>
            {a.kind === 'check' && <span className="badge">tirada</span>}
          </button>
        );
      })}
    </div>
  );
}

function Request({ q, onWrite }: { q: TableRequest; onWrite: (id: string) => void }) {
  const { game, campaign, act } = useGame();
  const name = investigatorName(game, q.investigatorId);
  const element = q.ref?.scope === 'element' ? currentScene(game, campaign).elements.find((e) => e.id === q.ref!.owner)?.label : undefined;
  const title = q.ref ? findActionLabel() : q.text;
  function findActionLabel() {
    try {
      return findAction(game, campaign, q.ref!).label;
    } catch {
      return 'Ya no se puede: la escena ha cambiado';
    }
  }
  return (
    <section className={`card request ${q.kind}`}>
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <Face id={q.investigatorId} name={name} size={44} />
        <div style={{ flex: 1 }}>
          <small>{q.kind === 'susurro' ? `${name}, en secreto` : `${name} quiere`}</small>
          <div className="ask">{title}</div>
          {element && <small>{element}</small>}
        </div>
      </div>
      {q.kind === 'susurro' ? (
        <div className="row two">
          <button className="btn" onClick={() => { act((g) => resolveFree(g, q.id, '')); onWrite(q.investigatorId); }}>Responder</button>
          <button className="btn primary" onClick={() => act((g) => resolveFree(g, q.id, ''))}>Entendido</button>
        </div>
      ) : (
        <Resolver actorId={q.investigatorId} actionRef={q.ref} request={q} />
      )}
    </section>
  );
}

/** Qué enseña el tablero ahora mismo. */
function Projector() {
  const { game, campaign, act } = useGame();
  const scene = currentScene(game, campaign);
  const beat = currentBeat(game, campaign);
  const st = game.table.stage;
  const show = (stage: Stage) => act((g) => setStage(g, stage));
  const sting = (s: 'golpe' | 'campana' | 'telefono') => act((g) => playCue(g, { sting: s, caption: false }));
  return (
    <section className="projector" aria-label="El tablero enseña">
      <div className="row">
        <button className={`chip ${st.kind === 'plano' ? 'on' : ''}`} onClick={() => show({ kind: 'plano' })}>Plano</button>
        <button className={`chip ${st.kind === 'arte' ? 'on' : ''}`} onClick={() => show({ kind: 'arte', art: `momentos/${beat.id}`, title: beat.title })}>Ilustración</button>
        {scene.panorama && <button className={`chip ${st.kind === 'panorama' ? 'on' : ''}`} onClick={() => show({ kind: 'panorama' })}>360°</button>}
        {(st.kind === 'documento' || st.kind === 'pista') && <span className="chip on">{st.kind === 'pista' ? campaign.clues.find((c) => c.id === st.id)?.name : campaign.documents.find((d) => d.id === st.id)?.title}</span>}
        <span className="spacer" />
        <button className="chip" onClick={() => sting('golpe')}>Golpe</button>
        <button className="chip" onClick={() => sting('campana')}>Campana</button>
      </div>
    </section>
  );
}
