/**
 * La mesa: todo lo que hacen el máster y los jugadores desde sus pantallas.
 *
 * Son funciones puras sobre GameState, igual que el resto del motor. El máster
 * es la autoridad: los móviles proponen (peticiones, tiradas) y aquí se decide.
 */
import { getInvestigatorTemplate, INVESTIGATORS } from '../../data/investigators';
import { currentScene, draft, enterBeat, evalCondition, findAction, findInv, freeAction, GameError, MAX_PLAYERS, nextId, performAction, pushLog, statValue, actionAvailability, type ActionRef, type ActionResult, type MasterChoice } from '../state/engine';
import type { GameState, RollRequest, Stage, TableRequest } from '../state/schema';
import type { Campaign } from '../narrative/campaign';
import { getBeat, getClue, getDocument, render, speechOf } from '../narrative/campaign';
import type { Mood } from '../narrative/content-schema';
import { DEGREE_LABEL, formatD100, resolveCheck, type Modifier } from '../rules/dice';
import { statLabel, type StatId } from '../rules/skills';
import { stripSpeaker, type SpeechSegment } from '../narrative/speech-text';

const MAX_TEXT = 600;
const clean = (t: string) => t.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);

// --------------------------------------------------------------------- sillas

export function investigatorOf(state: GameState, playerId: string) {
  return state.investigators.find((i) => i.playerId === playerId);
}

/** Sienta un dispositivo a la mesa: crea al jugador si no estaba. */
export function sitDown(state: GameState, device: string, name: string): GameState {
  const s = draft(state);
  const label = clean(name).slice(0, 24);
  if (!label) throw new GameError('Escribe tu nombre.');
  const mine = s.players.find((p) => p.id === s.table.seats[device]);
  if (mine) {
    mine.name = label;
    return s;
  }
  if (s.phase !== 'seleccion') throw new GameError('La partida ya ha empezado: pide una silla que esté libre.');
  if (s.players.length >= MAX_PLAYERS) throw new GameError('La mesa está completa.');
  let n = 1;
  while (s.players.some((p) => p.id === `J${n}`)) n++;
  s.players.push({ id: `J${n}`, name: label });
  s.table.seats[device] = `J${n}`;
  return s;
}

/** Cambia de dispositivo la silla de un jugador (móvil sin batería, otro teléfono…). */
export function takeSeat(state: GameState, device: string, playerId: string): GameState {
  if (!state.players.some((p) => p.id === playerId)) throw new GameError('Esa silla no existe.');
  const s = draft(state);
  for (const [d, p] of Object.entries(s.table.seats)) if (p === playerId) delete s.table.seats[d];
  s.table.seats[device] = playerId;
  return s;
}

/** Quita a un jugador antes de empezar. Con la partida en marcha solo se libera su silla. */
export function removePlayer(state: GameState, playerId: string): GameState {
  const s = draft(state);
  for (const [d, p] of Object.entries(s.table.seats)) if (p === playerId) delete s.table.seats[d];
  if (s.phase === 'seleccion') {
    s.players = s.players.filter((p) => p.id !== playerId);
    s.investigators = s.investigators.filter((i) => i.playerId !== playerId);
  }
  return s;
}

// -------------------------------------------------------------------- tablero

export function zoneState(state: GameState, campaign: Campaign) {
  const board = state.phase === 'juego' ? currentScene(state, campaign).board : undefined;
  return (board?.zones ?? []).map((z) => ({ ...z, open: evalCondition(z.requires, state), explored: state.table.explored.includes(z.id) }));
}

export function moveToken(state: GameState, campaign: Campaign, investigatorId: string, zoneId: string, byMaster = false): GameState {
  const zone = zoneState(state, campaign).find((z) => z.id === zoneId);
  if (!zone) throw new GameError('Esa zona no existe.');
  if (!byMaster) {
    if (state.table.frozen) throw new GameError('El máster ha detenido el movimiento.');
    if (!zone.open) throw new GameError(zone.lockedHint ?? 'No se puede pasar.');
    if (findInv(state, investigatorId).hp <= 0) throw new GameError('No puede moverse: necesita ayuda.');
  }
  const s = draft(state);
  s.table.zones[findInv(s, investigatorId).id] = zoneId;
  if (!s.table.explored.includes(zoneId)) s.table.explored.push(zoneId);
  return s;
}

export function setStage(state: GameState, stage: Stage): GameState {
  const s = draft(state);
  s.table.stage = stage;
  return s;
}

export function setMood(state: GameState, mood: Mood | null): GameState {
  const s = draft(state);
  s.table.mood = mood;
  return s;
}

/** Hace sonar el tablero: narración grabada y/o un golpe de efecto. */
export function playCue(state: GameState, cue: { speech?: SpeechSegment[]; sting?: 'telefono' | 'golpe' | 'campana' | 'ninguno'; caption?: boolean }): GameState {
  const s = draft(state);
  s.table.cue = { n: (state.table.cue?.n ?? 0) + 1, speech: cue.speech ?? [], sting: cue.sting ?? 'ninguno', caption: cue.caption ?? true };
  return s;
}

/** Silencio en el tablero. */
export function stopCue(state: GameState): GameState {
  return playCue(state, { caption: false });
}

/** Lanza un momento del guion: cambia la escena, la ilustración y la música. */
export function launchBeat(state: GameState, campaign: Campaign, beatId: string): GameState {
  if (state.phase !== 'juego') throw new GameError('La partida no ha empezado.');
  const s = draft(state);
  const beat = getBeat(currentScene(s, campaign), beatId);
  s.table.suggestions = s.table.suggestions.filter((b) => b !== beatId);
  s.table.outcome = null;
  const before = s.privateMessages.length;
  enterBeat(s, campaign, beat.id, s.investigators[0]!.id);
  addDecoys(s, before);
  return s;
}

export function dismissSuggestion(state: GameState, beatId: string): GameState {
  const s = draft(state);
  s.table.suggestions = s.table.suggestions.filter((b) => b !== beatId);
  return s;
}

// ----------------------------------------------------------------- peticiones

function pushRequest(state: GameState, r: Omit<TableRequest, 'id' | 'minute'>): GameState {
  const mine = state.table.requests.filter((q) => q.investigatorId === r.investigatorId);
  if (mine.length >= 5) throw new GameError('Espera a que se atienda lo que ya has pedido.');
  const s = draft(state);
  s.table.requests.push({ ...r, id: nextId(s, 'R'), minute: s.clock.minutes });
  return s;
}

export function requestAction(state: GameState, campaign: Campaign, investigatorId: string, ref: ActionRef): GameState {
  if (findInv(state, investigatorId).hp <= 0) throw new GameError('Estás incapacitado: necesitas ayuda.');
  const av = actionAvailability(state, campaign, ref, investigatorId);
  if (!av.enabled) throw new GameError(av.reason ?? 'Ahora no se puede hacer eso.');
  if (state.table.requests.some((q) => q.investigatorId === investigatorId && q.ref?.owner === ref.owner && q.ref.action === ref.action)) throw new GameError('Ya lo has pedido.');
  return pushRequest(state, { investigatorId, kind: 'accion', ref, text: '' });
}

export function requestFree(state: GameState, investigatorId: string, text: string, kind: 'libre' | 'susurro' = 'libre'): GameState {
  if (!clean(text)) throw new GameError('Escribe qué quieres hacer.');
  findInv(state, investigatorId);
  return pushRequest(state, { investigatorId, kind, text: clean(text) });
}

/** Acción del guion pedida de palabra a un máster humano: él decide aunque el personaje esté lejos. */
export function requestHeard(state: GameState, investigatorId: string, ref: ActionRef, text: string): GameState {
  findInv(state, investigatorId);
  return pushRequest(state, { investigatorId, kind: 'accion', ref, text: clean(text) });
}

export function dropRequest(state: GameState, requestId: string): GameState {
  const s = draft(state);
  s.table.requests = s.table.requests.filter((r) => r.id !== requestId);
  s.table.rolls = s.table.rolls.filter((r) => r.requestId !== requestId);
  return s;
}

// -------------------------------------------------------------------- tiradas

export interface RollCall {
  investigatorId: string;
  stats: StatId[];
  modifier?: Modifier;
  reason: string;
  /** Por qué hay ventaja o penalización. */
  note?: string;
  /** El máster tira tras la pantalla y nadie se entera. */
  secret?: boolean;
  requestId?: string;
}

export function callRoll(state: GameState, call: RollCall): GameState {
  if (!call.stats.length) throw new GameError('Elige qué habilidad se tira.');
  const s = draft(state);
  findInv(s, call.investigatorId);
  if (call.requestId) s.table.rolls = s.table.rolls.filter((r) => r.requestId !== call.requestId);
  s.table.rolls.push({
    id: nextId(s, 'T'),
    investigatorId: call.investigatorId,
    stats: call.stats,
    modifier: call.modifier ?? 'normal',
    reason: call.reason,
    ...(call.note ? { note: call.note } : {}),
    secret: Boolean(call.secret),
    ...(call.requestId ? { requestId: call.requestId } : {}),
  });
  return s;
}

export function submitRoll(state: GameState, rollId: string, stat: StatId, rolls: number[]): GameState {
  const s = draft(state);
  const r = s.table.rolls.find((x) => x.id === rollId);
  if (!r) throw new GameError('Esa tirada ya no hace falta.');
  if (r.result) throw new GameError('Esa tirada ya está hecha.');
  if (!r.stats.includes(stat)) throw new GameError('Esa tirada no admite esa habilidad.');
  const value = statValue(s, r.investigatorId, stat);
  const c = resolveCheck(value, rolls, r.modifier);
  r.result = { stat, value, rolls, kept: c.kept, degree: c.degree };
  if (!r.secret) announceRoll(s, r.investigatorId, statLabel(stat), c.kept, c.degree);
  // Las tiradas sueltas quedan en la crónica; las de una acción, al resolverla.
  if (!r.requestId) pushLog(s, 'tirada', `${findInv(s, r.investigatorId).name} — ${r.reason}: ${statLabel(stat)} ${value}, sale ${formatD100(c.kept)} → ${DEGREE_LABEL[c.degree]}.`, r.secret);
  return s;
}

/** Enseña una tirada pública en el tablero. */
export function announceRoll(s: GameState, investigatorId: string, label: string, kept: number, degree: NonNullable<RollRequest['result']>['degree']): void {
  s.table.lastRoll = { n: (s.table.lastRoll?.n ?? 0) + 1, investigatorId, label, kept, degree };
}

export function dropRoll(state: GameState, rollId: string): GameState {
  const s = draft(state);
  s.table.rolls = s.table.rolls.filter((r) => r.id !== rollId);
  return s;
}

// ------------------------------------------------------------------ resolución

function finish(state: GameState, res: ActionResult, title: string, actorId: string, requestId?: string): GameState {
  const s = draft(res.state);
  if (requestId) {
    s.table.requests = s.table.requests.filter((r) => r.id !== requestId);
    s.table.rolls = s.table.rolls.filter((r) => r.requestId !== requestId);
  }
  addDecoys(s, state.privateMessages.length);
  s.table.outcome = res.text ? { id: nextId(s, 'O'), actorId, title, text: res.text, speech: res.speech, privately: Boolean(res.call) } : null;
  return s;
}

/**
 * Aplica una acción del guion. Si hay una tirada hecha para la petición, se usa;
 * el máster puede imponer el grado o descartar consecuencias.
 */
export function resolveAction(state: GameState, campaign: Campaign, o: { ref: ActionRef; actorId: string; requestId?: string; rollId?: string; choice?: MasterChoice }): GameState {
  const roll = state.table.rolls.find((r) => (o.rollId ? r.id === o.rollId : o.requestId !== undefined && r.requestId === o.requestId));
  const input = roll?.result ? { stat: roll.result.stat, rolls: roll.result.rolls, modifier: roll.modifier } : undefined;
  const a = findAction(state, campaign, o.ref);
  const res = performAction(state, campaign, o.ref, o.actorId, a.kind === 'check' ? input : undefined, o.choice);
  const next = finish(state, res, a.label, o.actorId, o.requestId);
  if (roll) next.table.rolls = next.table.rolls.filter((r) => r.id !== roll.id);
  // Una tirada secreta no debe dejar rastro público.
  if (roll?.secret) for (const l of next.log.slice(state.log.length)) if (l.kind === 'tirada') l.private = true;
  return next;
}

/** Da por resuelta una petición libre, con lo que el máster quiera contar. */
export function resolveFree(state: GameState, requestId: string, narration: string, minutes = 0): GameState {
  const q = state.table.requests.find((r) => r.id === requestId);
  if (!q) throw new GameError('Esa petición ya no está.');
  if (q.kind === 'susurro') return dropRequest(state, requestId);
  const text = narration.trim();
  const res = freeAction(state, q.investigatorId, q.text, undefined, minutes);
  // Si acepta lo que proponía la aplicación, cada cual lo dice con su voz.
  const speech = q.suggest && text === stripSpeaker(q.suggest) ? speechOf(q.suggest, state, q.investigatorId) : text ? [{ voice: 'narrador', text }] : [];
  return finish(state, { ...res, text, speech }, q.text, q.investigatorId, requestId);
}

export function clearOutcome(state: GameState): GameState {
  const s = draft(state);
  s.table.outcome = null;
  return s;
}

// -------------------------------------------------------------------- secretos

const DECOYS = [
  'No hay nada para ti. Finge que lees algo importante.',
  'Este mensaje está en blanco. Los demás no lo saben.',
  'Nada… por ahora. Mira a los demás: alguien está leyendo de verdad.',
  'Levanta la vista despacio y no digas nada.',
];

/** Si alguien ha recibido un secreto, el resto recibe un señuelo: todos los móviles vibran a la vez. */
function addDecoys(s: GameState, before: number): void {
  const fresh = s.privateMessages.slice(before);
  if (!s.table.decoys || !fresh.length || fresh.some((m) => m.kind === 'llamada')) return;
  for (const inv of s.investigators) {
    if (fresh.some((m) => m.to === inv.id)) continue;
    const id = nextId(s, 'P');
    s.privateMessages.push({ id, source: 'senuelo', to: inv.id, title: 'Solo para tus ojos', body: DECOYS[s.seq % DECOYS.length]!, kind: 'senuelo', delivered: false, minute: s.clock.minutes });
  }
}

export interface Secret {
  to: string[];
  title?: string;
  body: string;
  art?: string;
  /** Suena el móvil y la voz se oye solo ahí. */
  call?: boolean;
  voice?: string;
}

export function sendSecret(state: GameState, secret: Secret): GameState {
  const body = secret.body.trim().slice(0, 2000);
  if (!body && !secret.art) throw new GameError('Escribe el secreto.');
  if (!secret.to.length) throw new GameError('Elige quién lo recibe.');
  const s = draft(state);
  const before = s.privateMessages.length;
  for (const to of secret.to) {
    findInv(s, to);
    s.privateMessages.push({
      id: nextId(s, 'P'),
      source: 'master',
      to,
      title: secret.title?.trim() || (secret.call ? 'Una llamada' : 'Solo para tus ojos'),
      body,
      kind: secret.call ? 'llamada' : 'nota',
      ...(secret.art ? { art: secret.art } : {}),
      ...(secret.call ? { speech: [{ voice: secret.voice ?? 'voz_telefono', text: body, emotion: 'susurro' }] } : {}),
      delivered: false,
      minute: s.clock.minutes,
    });
  }
  addDecoys(s, before);
  pushLog(s, 'privado', `Secreto para ${secret.to.map((id) => findInv(s, id).name).join(', ')}: ${body}`, true);
  return s;
}

/** Nota de un jugador a otro. El máster puede leerla. */
export function passNote(state: GameState, from: string, to: string, text: string): GameState {
  if (from === to) throw new GameError('Elige a otra persona.');
  const body = clean(text);
  if (!body) throw new GameError('Escribe la nota.');
  const s = draft(state);
  const author = findInv(s, from);
  const target = findInv(s, to);
  s.privateMessages.push({ id: nextId(s, 'P'), source: `jugador:${from}`, to, title: `Una nota de ${author.name}`, body, kind: 'jugador', delivered: false, minute: s.clock.minutes });
  pushLog(s, 'privado', `${author.name} pasa una nota a ${target.name}: ${body}`, true);
  return s;
}

// ------------------------------------------------------------------ comprobación

/** Lo que se puede poner en el tablero tiene que existir. */
export function stageExists(campaign: Campaign, stage: Stage): boolean {
  if (stage.kind === 'documento') return campaign.documents.some((d) => d.id === stage.id);
  if (stage.kind === 'pista') return campaign.clues.some((c) => c.id === stage.id);
  return true;
}

/** Niveles de una pista tal como los conoce el grupo. */
export function clueText(state: GameState, campaign: Campaign, id: string): string[] {
  const clue = getClue(campaign, id);
  const detail = state.evidence[id]?.detail ?? 'base';
  return [clue.levels.base, detail !== 'base' ? clue.levels.detalle : undefined, detail === 'critico' ? clue.levels.critico : undefined].filter((t): t is string => Boolean(t)).map((t) => render(t, state));
}

export function documentContent(state: GameState, campaign: Campaign, id: string) {
  const d = getDocument(campaign, id);
  return {
    id,
    kind: d.kind,
    title: d.title,
    body: d.body.map((p) => render(p, state)),
    list: d.list?.map((p) => render(p, state)),
    footer: d.footer ? render(d.footer, state) : undefined,
  };
}
export type DocumentContent = ReturnType<typeof documentContent>;

/** Investigadores que aún puede elegir un jugador. */
export function freeInvestigators(state: GameState, playerId?: string): string[] {
  return INVESTIGATORS.map((t) => getInvestigatorTemplate(t.id).id).filter((id) => !state.investigators.some((i) => i.id === id && i.playerId !== playerId));
}
