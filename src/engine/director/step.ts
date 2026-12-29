/**
 * El director automático: hace lo que haría el máster, paso a paso.
 *
 * `step` es pura: recibe el estado y lo que pasa fuera (la hora, quién está
 * conectado, qué se ha terminado de narrar) y devuelve el estado siguiente, o
 * null si no hay nada que hacer. Quien la llama repite hasta null
 * (`src/app/director.ts`). Todo lo que decide pasa por el motor.
 */
import { actOf, speechOf, type Campaign } from '../narrative/campaign';
import { DIRECTOR_EMOTION, DIRECTOR_HINTS, DIRECTOR_LINES } from '../narrative/director-lines';
import { NARRATOR, stripSpeaker } from '../narrative/speech-text';
import { tellNews } from '../investigation';
import { carryOut, rolled } from '../improv';
import {
  actionAvailability,
  canLeaveScene,
  chooseReaction,
  closeInterlude,
  currentBeat,
  currentScene,
  draft,
  findAction,
  GameError,
  leaveScene,
  passTime,
  sceneExits,
  startPlay,
  takeExit,
  visibleElements,
} from '../state/engine';
import type { GameState, Line, TableRequest } from '../state/schema';
import { callRoll, dropRequest, dropRoll, launchBeat, resolveAction, setStage, submitRoll } from '../table/table';
import { advance, busy, clueLine, enqueue, line, markTold, restingStage, resume, say, skipLine, type Clock } from './speaker';
import { answer, handleUtterance, rollStability, whisper, type Interpreter } from './utterance';
import { allReady, decideExit, wantsToLeave } from './votes';

export interface Context extends Clock {
  /** Investigadores cuyo jugador tiene el móvil conectado. */
  present: string[];
  /** Azar para tirar por quien falta (0 ≤ x < 1). */
  rng: () => number;
  interpret?: Interpreter;
}

const SECOND = 1000;
/** Márgenes de espera. Quien está desconectado no detiene a la mesa. */
export const WAIT = {
  /** Desde que cae el dado hasta que se cuenta lo que pasa: lo que tarda el tablero en enseñarlo. */
  dice: 5 * SECOND,
  /** Tirada de una acción: después, los sucesos ya no la esperan. */
  roll: { here: 90 * SECOND, gone: 20 * SECOND },
  /** Acción de alguien que se ha ido: se retira. */
  request: 60 * SECOND,
  /** Prueba de Estabilidad o reacción: después, la resuelve el director. */
  check: { here: 240 * SECOND, gone: 30 * SECOND },
  /** Sobre sin abrir y llamada sin descolgar. */
  note: { here: 25 * SECOND, gone: 5 * SECOND },
  call: { here: 120 * SECOND, gone: 30 * SECOND },
  /** Un corte breve no quita el voto: hasta entonces se cuenta con esa persona. */
  vote: 15 * SECOND,
  /** Pausa antes de tomar la única salida. */
  exit: 6 * SECOND,
  /** Silencio tras el que el narrador da una indicación (la primera, la segunda y la tercera). */
  hint: [150 * SECOND, 240 * SECOND, 420 * SECOND],
  /** Si no queda nada por hacer, el tiempo de la historia avanza solo. */
  stuck: 25 * SECOND,
} as const;

export function step(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  if (state.settings.director !== 'app' || state.phase === 'seleccion' || state.table.director.paused) return null;
  return (
    track(state, ctx) ??
    advance(state, ctx) ??
    calls(state, campaign, ctx) ??
    overdue(state, ctx) ??
    (busy(state) ? null : (story(state, campaign, ctx) ?? resolveNext(state, campaign, ctx) ?? events(state, campaign, ctx) ?? decisions(state, campaign, ctx) ?? rest(state, campaign) ?? idle(state, campaign, ctx)))
  );
}

/** Repite `step` hasta que no haya nada que hacer. */
export function settle(state: GameState, campaign: Campaign, ctx: Context): GameState {
  let s = state;
  for (let i = 0; i < 60; i++) {
    const n = step(s, campaign, ctx);
    if (!n) return s;
    s = n;
  }
  return s;
}

// ------------------------------------------------------------- quién y desde cuándo

export const presentOf = (state: GameState, ctx: Pick<Context, 'present'>): string[] => state.investigators.map((i) => i.id).filter((id) => ctx.present.includes(id) && !state.table.director.benched.includes(id));

/** Quién cuenta en una votación: los presentes y quien acaba de perder la conexión. */
export function voters(state: GameState, ctx: Pick<Context, 'present' | 'now'>): string[] {
  const d = state.table.director;
  const here = presentOf(state, ctx);
  return state.investigators.map((i) => i.id).filter((id) => here.includes(id) || (!d.benched.includes(id) && ctx.now - (d.away[id] ?? ctx.now) < WAIT.vote));
}

/** Todo lo que se está esperando ahora mismo. */
function waiting(state: GameState): string[] {
  return [
    ...state.table.rolls.map((r) => (r.result ? `dado:${r.id}` : `tirada:${r.id}`)),
    ...state.pendingChecks.map((c) => `prueba:${c.id}`),
    ...state.table.reactions.map((id) => `reaccion:${id}`),
    ...state.privateMessages.filter((m) => !m.delivered).map((m) => `mensaje:${m.id}`),
    ...(Object.keys(state.table.votes).length ? ['voto'] : []),
  ];
}

/** Huella de lo que hacen los jugadores: si cambia, es que alguien ha hecho algo. */
function markOf(state: GameState): string {
  const t = state.table;
  return [state.log.length, Object.values(t.zones).join(), JSON.stringify(t.votes), t.requests.map((r) => r.id).join(), Object.values(t.replies).map((r) => r.n).join(), state.privateMessages.filter((m) => m.delivered).length, state.pendingChecks.length].join('|');
}

/** Apunta desde cuándo se espera cada cosa y desde cuándo falta cada uno. */
function track(state: GameState, ctx: Context): GameState | null {
  const d = state.table.director;
  const keys = waiting(state);
  // `salida` la lleva `decisions`, que sabe cuándo empieza a contar.
  const waits = Object.fromEntries([...keys.map((k) => [k, d.waits[k] ?? ctx.now] as const), ...('salida' in d.waits ? [['salida', d.waits.salida!] as const] : [])]);
  const here = presentOf(state, ctx);
  const away = Object.fromEntries(state.investigators.filter((i) => !here.includes(i.id)).map((i) => [i.id, d.away[i.id] ?? ctx.now]));
  const mark = markOf(state);
  const same = (a: object, b: object) => JSON.stringify(a) === JSON.stringify(b);
  if (mark === d.mark && same(waits, d.waits) && same(away, d.away)) return null;
  const s = draft(state);
  Object.assign(s.table.director, { waits, away }, mark === d.mark ? {} : { mark, activity: ctx.now, hints: 0 });
  return s;
}

function expired(state: GameState, ctx: Context, key: string, who: string, limit: { here: number; gone: number }): boolean {
  const d = state.table.director;
  const since = d.waits[key] ?? ctx.now;
  const gone = d.away[who];
  return ctx.now - since >= limit.here || (gone !== undefined && ctx.now - Math.max(since, gone) >= limit.gone);
}

/** ¿Hay algo personal a medias que deba terminar antes de seguir con la historia? */
function unsettled(state: GameState, ctx: Context): boolean {
  // Las pruebas y reacciones siempre: `overdue` las resuelve si se alargan.
  if (state.pendingChecks.length || state.table.reactions.length) return true;
  return state.privateMessages.some((m) => !m.delivered && !expired(state, ctx, `mensaje:${m.id}`, m.to, m.kind === 'llamada' ? WAIT.call : WAIT.note));
}

/** ¿Hay acciones a medias? */
function acting(state: GameState, ctx: Context): boolean {
  return state.table.requests.some((q) => {
    const roll = state.table.rolls.find((r) => r.requestId === q.id);
    return !roll || Boolean(roll.result) || !expired(state, ctx, `tirada:${roll.id}`, q.investigatorId, WAIT.roll);
  });
}

// ------------------------------------------------------------------ peticiones

/** Pide las tiradas en cuanto llega cada petición, aunque se esté narrando: nadie espera a los demás para tirar. */
function calls(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  if (state.table.director.next || state.phase !== 'juego' || state.campaign.interlude) return null;
  for (const q of state.table.requests) {
    if (q.kind === 'susurro') return whisper(dropRequest(state, q.id), q.investigatorId, q.text);
    if (q.improv) {
      const c = campaign.improv.find((d) => d.id === q.improv)?.check;
      if (!c) return dropRequest(state, q.id);
      if (state.table.rolls.some((r) => r.requestId === q.id)) continue;
      return callRoll(state, { investigatorId: q.investigatorId, stats: c.stats, reason: c.label, requestId: q.id });
    }
    if (!q.ref) return handleUtterance(dropRequest(state, q.id), campaign, q.investigatorId, q.text, [], ctx.interpret);
    const no = refusal(state, campaign, q);
    if (no) return answer(dropRequest(state, q.id), q.investigatorId, { text: no });
    const a = findAction(state, campaign, q.ref);
    if (a.kind !== 'check' || state.table.rolls.some((r) => r.requestId === q.id)) continue;
    return callRoll(state, {
      investigatorId: q.investigatorId,
      stats: a.skills?.length ? a.skills : ['buscar_examinar'],
      modifier: a.modifierHint?.modifier ?? 'normal',
      reason: a.label,
      ...(a.modifierHint ? { note: a.modifierHint.reason } : {}),
      requestId: q.id,
    });
  }
  return null;
}

/** Por qué una petición ya no se puede atender (o null si se puede). */
function refusal(state: GameState, campaign: Campaign, q: TableRequest): string | null {
  try {
    const av = actionAvailability(state, campaign, q.ref!);
    if (av.enabled) return state.investigators.find((i) => i.id === q.investigatorId)!.hp > 0 ? null : 'No estás en condiciones de hacerlo.';
    return av.done ? 'Alguien se te ha adelantado: ya está hecho.' : av.visible && av.reason ? av.reason : 'El momento ha pasado.';
  } catch (e) {
    if (e instanceof GameError) return 'El momento ha pasado.';
    throw e;
  }
}

const d100 = (ctx: Pick<Context, 'rng'>): number => Math.floor(ctx.rng() * 100) + 1;

/** Quien falta (o tarda demasiado) no detiene a los demás. */
function overdue(state: GameState, ctx: Context): GameState | null {
  for (const c of state.pendingChecks) if (expired(state, ctx, `prueba:${c.id}`, c.investigatorId, WAIT.check)) return rollStability(state, c.id, [d100(ctx)]);
  for (const id of state.table.reactions) if (expired(state, ctx, `reaccion:${id}`, id, WAIT.check)) return chooseReaction(state, id, null);
  for (const r of state.table.rolls) {
    if (r.result) {
      if (!r.requestId) return dropRoll(state, r.id); // suelta, de cuando dirigía una persona
      continue;
    }
    if (!expired(state, ctx, `tirada:${r.id}`, r.investigatorId, { here: Infinity, gone: WAIT.request })) continue;
    return r.requestId ? answer(dropRequest(state, r.requestId), r.investigatorId, { text: 'Te fuiste a mitad y no se ha hecho nada. Puedes volver a pedirlo.' }) : dropRoll(state, r.id);
  }
  return null;
}

/** Resuelve una acción, la primera que esté lista, y la cuenta en el tablero (o no, si es privada). */
function resolveNext(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  if (state.table.director.next || state.phase !== 'juego') return null;
  for (const q of state.table.requests) {
    if (!q.ref && !q.improv) continue;
    const roll = state.table.rolls.find((r) => r.requestId === q.id);
    if (roll) {
      if (!roll.result || ctx.now - (state.table.director.waits[`dado:${roll.id}`] ?? ctx.now) < WAIT.dice) continue;
    } else if (!q.ref || findAction(state, campaign, q.ref).kind === 'check') continue;
    if (!q.ref) {
      const p = rolled(state, campaign, q.improv!, roll!.result!.degree === 'exito' || roll!.result!.degree === 'critico');
      const done = dropRequest(state, q.id);
      return p ? answer(carryOut(done, campaign, q.investigatorId, q.text, p), q.investigatorId, { heard: q.text, text: stripSpeaker(p.text), silent: true }) : done;
    }
    let s: GameState;
    try {
      s = resolveAction(state, campaign, { ref: q.ref, actorId: q.investigatorId, requestId: q.id, choice: { defer: true } });
    } catch (e) {
      if (e instanceof GameError) return answer(dropRequest(state, q.id), q.investigatorId, { text: e.message });
      throw e;
    }
    return tellOutcome(state, s, campaign);
  }
  return null;
}

/** El resultado se dice en voz alta, salvo lo que solo oye quien actuó. Si comparte una pista, se enseña. */
function tellOutcome(before: GameState, s: GameState, campaign: Campaign): GameState {
  const o = s.table.outcome;
  s.table.outcome = null;
  if (!o || o.privately) return s;
  const shared = Object.entries(s.evidence).find(([id, e]) => e.status === 'compartida' && before.evidence[id]?.status !== 'compartida')?.[0];
  const id = `resultado:${o.id}`;
  if (shared) enqueue(s, clueLine(s, campaign, shared, o.speech, id));
  else enqueue(s, line(id, { speech: o.speech, ...withStage(restingStage(s, campaign)) }));
  return s;
}

const withStage = (stage: Line['stage'] | null): Pick<Line, 'stage'> => (stage ? { stage } : {});

// ------------------------------------------------------------------ la historia

/** Introducción, portadas de acto y narración de cada momento al entrar en él. */
function story(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  const told = state.table.director.told;
  if (state.phase === 'introduccion') {
    if (!told.includes('introduccion')) {
      const s = draft(state);
      markTold(s, 'introduccion');
      const stage = { kind: 'arte' as const, art: 'portada/introduccion', title: '' };
      enqueue(s, ...campaign.introduction.map((t) => line('introduccion', { speech: [{ voice: NARRATOR, text: t, emotion: DIRECTOR_EMOTION }], stage })), line('introduccion', { speech: say(DIRECTOR_LINES.listos), stage }));
      return s;
    }
    return allReady(state, voters(state, ctx)) ? begin(state, campaign) : null;
  }
  if (state.campaign.interlude) {
    const act = actOf(campaign, state.campaign.sceneId);
    const id = `acto:${act.id}`;
    if (told.includes(id)) return closeInterlude(state, campaign);
    const s = draft(state);
    markTold(s, id);
    const stage = { kind: 'arte' as const, art: `actos/${act.id}`, title: act.title };
    enqueue(s, line(id, { stage, hold: 3500 }), ...act.opening.map((t) => line(id, { stage, speech: speechOf(t, s) })), line(id, { stage, hold: 1500 }));
    return s;
  }
  const beat = currentBeat(state, campaign);
  const id = `momento:${beat.id}`;
  const news = tellNews(state, campaign);
  if (news) return news;
  if (told.includes(id)) {
    if (state.table.director.beat === beat.id) return null;
    const s = draft(state);
    s.table.director.beat = beat.id;
    return s;
  }
  const s = draft(state);
  s.table.director.beat = beat.id;
  markTold(s, id);
  const stage = { kind: 'arte' as const, art: `momentos/${beat.id}`, title: beat.title };
  enqueue(s, ...beat.narration.map((t, i) => line(id, { stage, speech: speechOf(t, s), ...(i === 0 ? { sting: beat.sting } : {}), ...(i === beat.narration.length - 1 ? { hold: 1200 } : {}) })));
  return s;
}

function begin(state: GameState, campaign: Campaign): GameState {
  const s = draft(state);
  s.table.votes = {};
  return startPlay(s, campaign);
}

/** Lo que sigue a la última acción y los momentos que propone el guion, cuando la mesa está en calma. */
function events(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  const d = state.table.director;
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended) return null;
  if (d.next) {
    if (unsettled(state, ctx)) return null;
    const s = launchBeat(state, campaign, d.next);
    s.table.director.next = null;
    return s;
  }
  const beat = state.table.suggestions[0];
  if (!beat || unsettled(state, ctx) || acting(state, ctx)) return null;
  // Un suceso interrumpe la exploración, no otro suceso.
  const scene = currentScene(state, campaign);
  if (!currentBeat(state, campaign).exploration && scene.events.some((e) => e.beat === beat)) return null;
  return launchBeat(state, campaign, beat);
}

// ------------------------------------------------------------ decisiones del grupo

function decisions(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  const d = state.table.director;
  if (state.phase !== 'juego' || d.next || state.campaign.ended || unsettled(state, ctx) || acting(state, ctx)) return null;
  const present = voters(state, ctx);
  if (canLeaveScene(state, campaign) && wantsToLeave(state, present)) return leave(state, campaign);

  if (d.exit) return takeExit(state, campaign, d.exit);
  const open = sceneExits(state, campaign).filter((e) => e.enabled);
  if (!open.length) return null;
  if (open.length === 1 && !anythingLeft(state, campaign)) {
    if (!('salida' in d.waits)) {
      const s = draft(state);
      s.table.director.waits.salida = ctx.now;
      return s;
    }
    return ctx.now - d.waits.salida! >= WAIT.exit ? takeExit(state, campaign, open[0]!.id) : null;
  }
  const ask = `decidir:${state.campaign.beatId}`;
  if (open.length > 1 && !d.told.includes(ask)) {
    const s = draft(state);
    markTold(s, ask);
    enqueue(s, line(ask, { speech: say(DIRECTOR_LINES.decidir) }));
    return s;
  }
  return choosePath(state, campaign, present, ctx.now - (d.waits.voto ?? ctx.now));
}

function choosePath(state: GameState, campaign: Campaign, present: string[], waited: number, force = false): GameState | null {
  const r = decideExit(state, campaign, present, waited, force);
  if (!r) return null;
  const s = draft(state);
  s.table.director.exit = r.exit;
  enqueue(s, line('decidido', { speech: say(r.tie ? DIRECTOR_LINES.empate : DIRECTOR_LINES.decidido) }));
  return s;
}

function leave(state: GameState, campaign: Campaign): GameState {
  const r = leaveScene(state, campaign, Object.keys(state.table.votes)[0] ?? state.investigators[0]!.id);
  // Lo que se recupera al salir se cuenta antes que el momento siguiente.
  if (r.speech.length) enqueue(r.state, line('cierre', { speech: r.speech, stage: { kind: 'plano' } }));
  r.state.table.suggestions = [];
  return r.state;
}

// ---------------------------------------------------------------- calma y silencios

/** Sin nada que contar, el tablero vuelve al plano. */
function rest(state: GameState, campaign: Campaign): GameState | null {
  const stage = restingStage(state, campaign);
  return stage && JSON.stringify(stage) !== JSON.stringify(state.table.stage) ? setStage(state, stage) : null;
}

/** Acciones del guion que alguien podría hacer ahora. */
function openActions(state: GameState, campaign: Campaign, scope: 'beat' | 'element', owner: { id: string; actions: { id: string; label: string }[] }): string[] {
  return owner.actions.flatMap((a) => {
    const av = actionAvailability(state, campaign, { scope, owner: owner.id, action: a.id });
    return av.enabled && !av.done ? [a.label] : [];
  });
}

/** Sugerencias para el tablero cuando la mesa se queda parada: solo cosas que están a la vista de todos. */
export function publicOptions(state: GameState, campaign: Campaign): string[] {
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended) return [];
  const explored = new Set(state.table.explored);
  const near = visibleElements(state, campaign).filter((e) => (!e.zone || explored.has(e.zone)) && openActions(state, campaign, 'element', e).length);
  const all = [...openActions(state, campaign, 'beat', currentBeat(state, campaign)), ...near.map((e) => e.label)];
  if (all.length < 4 && canLeaveScene(state, campaign)) all.push(currentScene(state, campaign).leave.label);
  return all.slice(0, 4);
}

/** Si nadie hace nada, una indicación suave; si además no queda nada que hacer, pasa el tiempo. */
function idle(state: GameState, campaign: Campaign, ctx: Context): GameState | null {
  const d = state.table.director;
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended || currentBeat(state, campaign).ending) return null;
  if (d.next || unsettled(state, ctx) || state.table.requests.length || state.table.rolls.length) return null;
  const quiet = ctx.now - d.activity;
  const exploring = Boolean(currentBeat(state, campaign).exploration);
  if (exploring && !canLeaveScene(state, campaign) && quiet >= WAIT.stuck && !anythingLeft(state, campaign)) {
    const s = passTime(state, campaign, 10);
    s.table.director.activity = ctx.now;
    return s;
  }
  const limit = WAIT.hint[d.hints];
  if (limit === undefined || quiet < limit) return null;
  const s = draft(state);
  enqueue(s, line(`aviso:${d.hints}`, { speech: say(DIRECTOR_HINTS[d.hints]!) }));
  s.table.director.hints += 1;
  return s;
}

/** ¿Queda alguna acción sin hacer en la escena, aunque sea en una zona sin explorar? */
function anythingLeft(state: GameState, campaign: Campaign): boolean {
  return openActions(state, campaign, 'beat', currentBeat(state, campaign)).length > 0 || visibleElements(state, campaign).some((e) => openActions(state, campaign, 'element', e).length > 0);
}

// ------------------------------------------------------------ controles de la tableta

/** Salta la espera: empieza a jugar, abre el acto o cierra la votación con los votos que haya. */
export function proceed(state: GameState, campaign: Campaign, ctx: Pick<Context, 'present' | 'now'>): GameState {
  if (state.phase === 'introduccion') {
    const s = clear(state);
    markTold(s, 'introduccion');
    return begin(s, campaign);
  }
  if (state.campaign.interlude) {
    const s = clear(state);
    markTold(s, `acto:${state.campaign.interlude}`);
    return closeInterlude(s, campaign);
  }
  const open = sceneExits(state, campaign).filter((e) => e.enabled);
  if (open.length === 1) return takeExit(clear(state), campaign, open[0]!.id);
  const s = choosePath(state, campaign, voters(state, ctx), 0, true);
  if (!s) throw new GameError('Todavía no ha votado nadie.');
  return s;
}

function clear(state: GameState): GameState {
  const s = skipLine(state);
  s.table.director.queue = [];
  return s;
}

/** Hace por alguien todo lo que tiene pendiente: dados y reacciones. */
export function rollFor(state: GameState, investigatorId: string, rng: () => number): GameState {
  let s = state;
  for (const r of state.table.rolls) {
    if (r.investigatorId !== investigatorId || r.result || r.secret) continue;
    s = submitRoll(s, r.id, r.stats[0]!, r.modifier === 'normal' ? [d100({ rng })] : [d100({ rng }), d100({ rng })]);
  }
  for (const c of state.pendingChecks) if (c.investigatorId === investigatorId) s = rollStability(s, c.id, [d100({ rng })]);
  if (s.table.reactions.includes(investigatorId)) s = chooseReaction(s, investigatorId, null);
  return s;
}

/** Retira las acciones a medias de alguien, para que la mesa siga. */
export function dropFor(state: GameState, investigatorId: string): GameState {
  let s = state;
  for (const q of state.table.requests) if (q.investigatorId === investigatorId) s = dropRequest(s, q.id);
  for (const r of s.table.rolls) if (r.investigatorId === investigatorId) s = dropRoll(s, r.id);
  return s;
}

/** Da por ausente a alguien (o lo devuelve a la mesa): no cuenta en las votaciones y no se le espera. */
export function bench(state: GameState, investigatorId: string, out: boolean): GameState {
  const s = draft(state);
  const d = s.table.director;
  d.benched = d.benched.filter((id) => id !== investigatorId);
  if (out) d.benched.push(investigatorId);
  return s;
}

/** Cambia de director a mitad de partida sin repetir lo ya contado. */
export function setDirector(state: GameState, mode: GameState['settings']['director'], now: number): GameState {
  if (mode === state.settings.director) return state;
  if (mode === 'app') {
    const s = resume(state, now);
    s.settings.director = 'app';
    s.table.frozen = false;
    s.table.outcome = null;
    s.table.rolls = s.table.rolls.filter((r) => r.requestId && !r.secret);
    for (const id of s.campaign.beatsEntered) markTold(s, `momento:${id}`);
    s.table.director.beat = s.campaign.beatId;
    return s;
  }
  const s = clear(state);
  s.settings.director = 'humano';
  const d = s.table.director;
  // Lo que iba a ocurrir a continuación queda propuesto a la persona que dirige.
  if (d.next && !s.table.suggestions.includes(d.next)) s.table.suggestions.unshift(d.next);
  Object.assign(d, { paused: false, next: null, exit: null, choices: {} });
  s.table.replies = {};
  return s;
}

/** «Anteriormente…»: para retomar la historia otro día. */
export function recap(state: GameState, campaign: Campaign): GameState {
  const act = actOf(campaign, state.campaign.sceneId);
  if (!act.recap.length) return state;
  const s = draft(state);
  s.table.director.queue.unshift(...act.recap.map((t) => line(`resumen:${act.id}`, { stage: { kind: 'arte', art: `actos/${act.id}`, title: act.title }, speech: speechOf(t, s) })));
  return s;
}
