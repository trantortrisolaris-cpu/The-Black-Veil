/**
 * Motor de juego: la única autoridad sobre el estado.
 *
 * Todas las funciones son puras respecto a su entrada: reciben un GameState y
 * devuelven uno nuevo (trabajan sobre una copia). Las tiradas llegan como
 * números (dado físico o digital) y el motor calcula el resultado.
 */
import { getInvestigatorTemplate, INVESTIGATORS } from '../../data/investigators';
import { resolveCheck, type CheckResult, type Degree, type Modifier, DEGREE_LABEL, formatD100 } from '../rules/dice';
import { baseSkillValue, isAttributeId, SKILLS, statLabel, type StatId } from '../rules/skills';
import { clamp, stabilityLoss, SUDDEN_LOSS_THRESHOLD, TEMPORARY_REACTIONS, INTENSITY_LABEL } from '../rules/stability';
import {
  actOf,
  getBeat,
  getClue,
  getScene,
  investigatorName,
  render,
  speechOf,
  type Action,
  type Campaign,
  type Element,
  type Scene,
} from '../narrative/campaign';
import type { Condition } from '../narrative/content-schema';
import { NARRATOR, type SpeechSegment } from '../narrative/speech-text';
import { OperationSchema, type Operation, type ParsedOperation } from './operations';
import {
  SCHEMA_VERSION,
  TableSchema,
  type EvidenceEntry,
  type GameState,
  type InvestigatorState,
  type LogEntry,
  type Player,
  type SecretStatus,
  type Settings,
} from './schema';

export class GameError extends Error {}

const DETAIL_RANK = { base: 0, detalle: 1, critico: 2 } as const;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 6;

export function draft(state: GameState): GameState {
  return structuredClone(state);
}

export function nextId(s: GameState, prefix: string): string {
  s.seq += 1;
  return `${prefix}${s.seq}`;
}

export function pushLog(s: GameState, kind: LogEntry['kind'], text: string, isPrivate = false): void {
  s.log.push({ id: nextId(s, 'L'), minute: s.clock.minutes, kind, text, private: isPrivate });
}

// ===========================================================================
// Creación de partida y selección de investigadores
// ===========================================================================

export interface NewGameInput {
  id: string;
  tableName: string;
  /** Jugadores ya sentados (en la edición de mesa se unen después desde su móvil). */
  playerNames?: string[];
  campaign: Campaign;
  now: string;
  settings?: Partial<Settings>;
}

export function createGame(input: NewGameInput): GameState {
  const names = (input.playerNames ?? []).map((n) => n.trim()).filter(Boolean);
  if (names.length > MAX_PLAYERS) throw new GameError(`Caben ${MAX_PLAYERS} jugadores como máximo.`);
  const scene = input.campaign.scenes[0]!;
  const players: Player[] = names.map((name, i) => ({ id: `J${i + 1}`, name }));
  return {
    schemaVersion: SCHEMA_VERSION,
    id: input.id,
    tableName: input.tableName.trim() || 'Mesa sin nombre',
    createdAt: input.now,
    updatedAt: input.now,
    seq: 0,
    phase: 'seleccion',
    settings: { director: 'humano', diceMode: 'fisico', solo: false, hidePrivateInLog: true, sound: true, volume: 0.6, musicVolume: 0.7, ambience: true, ambienceVolume: 0.7, voice: true, voiceSpeed: 1, autoAdvance: true, music: true, ...input.settings },
    players,
    investigators: [],
    campaign: {
      id: input.campaign.id,
      chapter: 1,
      sceneId: scene.id,
      beatId: scene.startBeat,
      scenesVisited: [scene.id],
      visits: [{ scene: scene.id, minute: 0 }],
      news: [],
      sceneStart: { minutes: 0, done: 0 },
      interlude: null,
      ended: null,
      beatsEntered: [],
      flags: {},
      vars: { noteAuthor: '', photoA: '', photoB: '' },
      actionsDone: [],
      eventsFired: [],
    },
    clock: { start: input.campaign.startTime, minutes: 0 },
    evidence: {},
    privateMessages: [],
    pendingChecks: [],
    log: [],
    table: TableSchema.parse({}),
  };
}

export interface Customization {
  name?: string;
  pronouns?: string;
  appearance?: string;
}

/** Asigna (o reasigna) un investigador a un jugador. No revela secretos. */
export function assignInvestigator(state: GameState, playerId: string, templateId: string, custom: Customization = {}): GameState {
  if (state.phase !== 'seleccion') throw new GameError('La selección de investigadores ya ha terminado.');
  if (!state.players.some((p) => p.id === playerId)) throw new GameError('Jugador desconocido.');
  const taken = state.investigators.find((i) => i.id === templateId);
  if (taken && taken.playerId !== playerId) throw new GameError('Ese investigador ya lo ha elegido otro jugador.');
  const t = getInvestigatorTemplate(templateId);
  const s = draft(state);
  s.investigators = s.investigators.filter((i) => i.playerId !== playerId);
  const inv: InvestigatorState = {
    id: t.id,
    playerId,
    name: custom.name?.trim() || t.name,
    pronouns: custom.pronouns?.trim() || t.pronouns,
    appearance: custom.appearance?.trim() || t.appearance,
    hp: t.hp,
    maxHp: t.hp,
    stability: t.stability,
    startStability: t.stability,
    money: t.money,
    items: t.items.map((it) => ({ ...it })),
    conditions: [],
    journal: '',
    secretStatus: 'oculto',
    privateSheetSeen: false,
  };
  s.investigators.push(inv);
  // Mantener el orden de los jugadores.
  const order = s.players.map((p) => p.id);
  s.investigators.sort((a, b) => order.indexOf(a.playerId) - order.indexOf(b.playerId));
  return s;
}

/** Recomendación para 3 jugadores: un perfil de cada función. */
export function recommendedForThree(): string[] {
  const byRole = (role: string) => INVESTIGATORS.find((i) => i.role === role)!.id;
  return [byRole('investigacion'), byRole('medicina'), byRole('social_ocultismo')];
}

/** Tres, salvo en una mesa en solitario. */
export const minPlayers = (state: GameState): number => (state.settings.solo ? 1 : MIN_PLAYERS);

export function canFinishSelection(state: GameState): { ok: boolean; reason?: string } {
  const min = minPlayers(state);
  if (state.players.length < min) return { ok: false, reason: min === 1 ? 'Únete con otro móvil para empezar.' : `Hacen falta al menos ${min} jugadores.` };
  const missing = state.players.filter((p) => !state.investigators.some((i) => i.playerId === p.id));
  if (missing.length) return { ok: false, reason: `Falta elegir investigador: ${missing.map((p) => p.name).join(', ')}.` };
  return { ok: true };
}

export function markSheetSeen(state: GameState, investigatorId: string): GameState {
  const s = draft(state);
  const inv = findInv(s, investigatorId);
  inv.privateSheetSeen = true;
  return s;
}

/**
 * Pasa a la introducción y fija las variables de campaña adaptadas a los
 * investigadores elegidos: autor de la nota y los dos rostros de la fotografía.
 */
export function startIntroduction(state: GameState, rng: () => number): GameState {
  if (state.phase !== 'seleccion') throw new GameError('La partida ya ha empezado.');
  const check = canFinishSelection(state);
  if (!check.ok) throw new GameError(check.reason);
  const s = draft(state);
  const ids = s.investigators.map((i) => i.id);
  const shuffled = [...ids];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  const pick = (n: number) => shuffled[n % shuffled.length]!;
  s.campaign.vars = { noteAuthor: pick(0), photoA: pick(1), photoB: pick(2) };
  s.phase = 'introduccion';
  s.table.stage = { kind: 'arte', art: 'portada/introduccion', title: '' };
  pushLog(s, 'sistema', `Comienza «${s.tableName}». Investigadores: ${s.investigators.map((i) => i.name).join(', ')}.`);
  return s;
}

export function startPlay(state: GameState, campaign: Campaign): GameState {
  if (state.phase !== 'introduccion') throw new GameError('La partida no está en la introducción.');
  const s = draft(state);
  s.phase = 'juego';
  placeTokens(s, campaign);
  enterBeat(s, campaign, s.campaign.beatId, s.investigators[0]!.id);
  return s;
}

// ===========================================================================
// Consultas
// ===========================================================================

export function findInv(state: GameState, id: string): InvestigatorState {
  const inv = state.investigators.find((i) => i.id === id);
  if (!inv) throw new GameError(`Investigador no presente: ${id}`);
  return inv;
}

/** Valor porcentual de una habilidad, atributo o Estabilidad para un investigador. */
export function statValue(state: GameState, investigatorId: string, stat: StatId): number {
  return investigatorStat(findInv(state, investigatorId), stat);
}

export function investigatorStat(inv: Pick<InvestigatorState, 'id' | 'stability'>, stat: StatId): number {
  if (stat === 'estabilidad') return inv.stability;
  const t = getInvestigatorTemplate(inv.id);
  if (isAttributeId(stat)) return t.attributes[stat] ?? 0;
  const own = t.skills[stat];
  if (own !== undefined) return own;
  const attr = SKILLS[stat].attribute;
  return baseSkillValue(t.attributes[attr] ?? 0);
}

export function evalCondition(cond: Condition | undefined, state: GameState): boolean {
  if (!cond) return true;
  const c = state.campaign;
  if ('all' in cond) return cond.all.every((x) => evalCondition(x, state));
  if ('any' in cond) return cond.any.some((x) => evalCondition(x, state));
  if ('of' in cond) return cond.of.filter((x) => evalCondition(x, state)).length >= cond.atLeast;
  if ('notFlag' in cond) return !c.flags[cond.notFlag];
  if ('flag' in cond) return cond.equals === undefined ? Boolean(c.flags[cond.flag]) : c.flags[cond.flag] === cond.equals;
  if ('clue' in cond) return cond.clue in state.evidence;
  if ('done' in cond) return c.actionsDone.includes(cond.done);
  if ('minutesAtLeast' in cond) return state.clock.minutes - c.sceneStart.minutes >= cond.minutesAtLeast;
  if ('doneCountAtLeast' in cond) return c.actionsDone.length - c.sceneStart.done >= cond.doneCountAtLeast;
  if ('present' in cond) return state.investigators.some((i) => i.id === cond.present);
  return false;
}

export type ActionScope = 'beat' | 'element';
export interface ActionRef {
  scope: ActionScope;
  /** id del momento o del elemento */
  owner: string;
  action: string;
}

export function actionKey(ref: ActionRef): string {
  return `${ref.owner}/${ref.action}`;
}

export function currentScene(state: GameState, campaign: Campaign) {
  return getScene(campaign, state.campaign.sceneId);
}

export function currentBeat(state: GameState, campaign: Campaign) {
  return getBeat(currentScene(state, campaign), state.campaign.beatId);
}

export function findAction(state: GameState, campaign: Campaign, ref: ActionRef): Action {
  const scene = currentScene(state, campaign);
  const list = ref.scope === 'beat' ? getBeat(scene, ref.owner).actions : findElement(scene.elements, ref.owner).actions;
  const a = list.find((x) => x.id === ref.action);
  if (!a) throw new GameError(`Acción desconocida: ${actionKey(ref)}`);
  return a;
}

function findElement(elements: Element[], id: string): Element {
  const e = elements.find((x) => x.id === id);
  if (!e) throw new GameError(`Elemento desconocido: ${id}`);
  return e;
}

export interface Availability {
  visible: boolean;
  enabled: boolean;
  done: boolean;
  reason?: string;
  /** La acción existe, pero el investigador está en otra zona del tablero. */
  far?: boolean;
}

/** Con `actorId`, comprueba además que su ficha esté en la zona del elemento (el máster no lo necesita). */
export function actionAvailability(state: GameState, campaign: Campaign, ref: ActionRef, actorId?: string): Availability {
  const a = findAction(state, campaign, ref);
  const beat = currentBeat(state, campaign);
  const done = state.campaign.actionsDone.includes(actionKey(ref));
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended) return { visible: false, enabled: false, done };
  if (ref.scope === 'beat' && ref.owner !== beat.id) return { visible: false, enabled: false, done };
  if (ref.scope === 'element') {
    if (!beat.exploration) return { visible: false, enabled: false, done };
    const el = findElement(currentScene(state, campaign).elements, ref.owner);
    if (!evalCondition(el.visibleIf, state)) return { visible: false, enabled: false, done };
  }
  if (a.once && done) return { visible: true, enabled: false, done, reason: 'Ya realizada.' };
  if (!evalCondition(a.requires, state)) {
    return a.lockedHint ? { visible: true, enabled: false, done, reason: a.lockedHint } : { visible: false, enabled: false, done };
  }
  if (actorId && ref.scope === 'element') {
    const zone = findElement(currentScene(state, campaign).elements, ref.owner).zone;
    if (zone && state.table.zones[actorId] !== zone) return { visible: true, enabled: false, done, far: true, reason: 'Estás en otra zona. Mueve tu ficha.' };
  }
  return { visible: true, enabled: true, done };
}

export function visibleElements(state: GameState, campaign: Campaign): Element[] {
  if (!currentBeat(state, campaign).exploration) return [];
  return currentScene(state, campaign).elements.filter((e) => evalCondition(e.visibleIf, state));
}

// ===========================================================================
// Operaciones
// ===========================================================================

/** Resuelve una referencia de investigador a ids presentes. */
export function resolveRefs(state: GameState, ref: string, actorId: string): string[] {
  const present = state.investigators.map((i) => i.id);
  const v = state.campaign.vars;
  switch (ref) {
    case '$actor':
      return [actorId];
    case '$noteAuthor':
      return v.noteAuthor ? [v.noteAuthor] : [];
    case '$photoA':
      return v.photoA ? [v.photoA] : [];
    case '$photoB':
      return v.photoB ? [v.photoB] : [];
    case '$all':
      return present;
    case '$others':
      return present.filter((id) => id !== v.photoA && id !== v.photoB);
    default:
      return present.includes(ref) ? [ref] : [];
  }
}

/**
 * Valida operaciones sin aplicarlas. Devuelve la lista de errores (vacía si son válidas).
 * Es la puerta de entrada para propuestas de la IA.
 */
export function validateOperations(state: GameState, campaign: Campaign, ops: unknown[]): string[] {
  const errors: string[] = [];
  const known = new Set(['$actor', '$noteAuthor', '$photoA', '$photoB', '$all', '$others', ...INVESTIGATORS.map((i) => i.id)]);
  const scene = currentScene(state, campaign);
  ops.forEach((raw, i) => {
    const parsed = OperationSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(`#${i}: forma inválida (${parsed.error.issues.map((x) => x.message).join('; ')})`);
      return;
    }
    const op = parsed.data;
    const ref = 'target' in op ? op.target : 'to' in op ? op.to : 'by' in op ? op.by : undefined;
    if (ref !== undefined && !known.has(ref)) errors.push(`#${i}: investigador desconocido «${ref}»`);
    if ((op.op === 'discover_clue' || op.op === 'share_clue') && !campaign.clues.some((c) => c.id === op.clue)) errors.push(`#${i}: pista desconocida «${op.clue}»`);
    if (op.op === 'share_clue' && !(op.clue in state.evidence) && !ops.slice(0, i).some((o) => (o as Operation).op === 'discover_clue')) {
      errors.push(`#${i}: no se puede compartir una pista no descubierta «${op.clue}»`);
    }
    if (op.op === 'private_message' && !campaign.privateMessages.some((m) => m.id === op.message)) errors.push(`#${i}: nota privada desconocida «${op.message}»`);
    if (op.op === 'goto_beat' && !scene.beats.some((b) => b.id === op.beat)) errors.push(`#${i}: momento desconocido «${op.beat}»`);
  });
  return errors;
}

/** Valida y aplica operaciones sobre un borrador (mutable). */
export function applyOps(s: GameState, campaign: Campaign, ops: Operation[], actorId: string): void {
  const errors = validateOperations(s, campaign, ops);
  if (errors.length) throw new GameError(`Operaciones inválidas: ${errors.join(' | ')}`);
  for (const raw of ops) applyOne(s, campaign, OperationSchema.parse(raw), actorId);
}

function applyOne(s: GameState, campaign: Campaign, op: ParsedOperation, actorId: string): void {
  switch (op.op) {
    case 'advance_time':
      s.clock.minutes += op.minutes;
      return;
    case 'set_flag':
      s.campaign.flags[op.key] = op.value;
      return;
    case 'log':
      pushLog(s, op.kind, render(op.text, s, actorId));
      return;
    case 'goto_beat':
      enterBeat(s, campaign, op.beat, actorId);
      return;
    case 'discover_clue': {
      const by = resolveRefs(s, op.by, actorId)[0] ?? actorId;
      discover(s, campaign, op.clue, op.detail, by);
      return;
    }
    case 'share_clue': {
      const e = s.evidence[op.clue];
      if (!e) return;
      e.knownBy = s.investigators.map((i) => i.id);
      e.status = 'compartida';
      return;
    }
    case 'private_message': {
      const def = campaign.privateMessages.find((m) => m.id === op.message)!;
      for (const to of resolveRefs(s, op.to, actorId)) {
        if (s.privateMessages.some((m) => m.source === def.id && m.to === to)) continue;
        s.privateMessages.push({
          id: nextId(s, 'P'),
          source: def.id,
          to,
          title: render(def.title, s, to),
          body: render(def.body, s, to),
          delivered: false,
          kind: 'nota',
          ...(def.art ? { art: def.art } : {}),
          minute: s.clock.minutes,
        });
        pushLog(s, 'privado', `Hay una nota privada para ${investigatorName(s, to)}.`, true);
      }
      return;
    }
    case 'adjust': {
      for (const id of resolveRefs(s, op.target, actorId)) {
        const inv = findInv(s, id);
        if (op.stat === 'hp') inv.hp = clamp(inv.hp + op.delta, 0, inv.maxHp);
        if (op.stat === 'stability') inv.stability = clamp(inv.stability + op.delta, 0, 99);
        if (op.stat === 'money') inv.money = Math.max(0, inv.money + op.delta);
        const label = op.stat === 'hp' ? 'Salud' : op.stat === 'stability' ? 'Estabilidad' : 'Dinero';
        const sign = op.delta >= 0 ? `+${op.delta}` : `${op.delta}`;
        pushLog(s, 'sistema', `${inv.name}: ${label} ${sign}${op.reason ? ` (${op.reason})` : ''}.`);
      }
      return;
    }
    case 'stability_check':
      for (const id of resolveRefs(s, op.target, actorId)) {
        s.pendingChecks.push({ id: nextId(s, 'C'), investigatorId: id, intensity: op.intensity, reason: render(op.reason, s, id) });
      }
      return;
    case 'add_item':
      for (const id of resolveRefs(s, op.target, actorId)) {
        const inv = findInv(s, id);
        inv.items.push({ id: nextId(s, 'I'), name: op.item, ...(op.note ? { note: op.note } : {}) });
        pushLog(s, 'sistema', `${inv.name} obtiene: ${op.item}.`);
      }
      return;
    case 'set_secret_status':
      for (const id of resolveRefs(s, op.target, actorId)) findInv(s, id).secretStatus = op.status;
      return;
  }
}

export function discover(s: GameState, campaign: Campaign, clueId: string, detail: keyof typeof DETAIL_RANK, by: string): void {
  const clue = getClue(campaign, clueId);
  const existing = s.evidence[clueId];
  if (!existing) {
    const entry: EvidenceEntry = {
      status: detail === 'base' ? 'descubierta' : 'analizada',
      detail,
      knownBy: [by],
      discoveredBy: by,
      minute: s.clock.minutes,
    };
    s.evidence[clueId] = entry;
    pushLog(s, 'pista', `Nueva pista: ${clue.name}.`);
    return;
  }
  if (!existing.knownBy.includes(by)) existing.knownBy.push(by);
  if (DETAIL_RANK[detail] > DETAIL_RANK[existing.detail]) {
    existing.detail = detail;
    if (existing.status === 'descubierta') existing.status = 'analizada';
    pushLog(s, 'pista', `Pista ampliada: ${clue.name}.`);
  }
}

/** Todas las fichas en la entrada de la escena, con el resto del plano en niebla. */
function placeTokens(s: GameState, campaign: Campaign): void {
  const board = currentScene(s, campaign).board;
  s.table.zones = board ? Object.fromEntries(s.investigators.map((i) => [i.id, board.start])) : {};
  s.table.explored = board ? [board.start] : [];
}

export function enterBeat(s: GameState, campaign: Campaign, beatId: string, actorId: string): void {
  const beat = getBeat(currentScene(s, campaign), beatId);
  s.campaign.beatId = beat.id;
  // El tablero enseña el momento nuevo; el máster vuelve al plano cuando quiera.
  s.table.stage = { kind: 'arte', art: `momentos/${beat.id}`, title: beat.title };
  s.table.mood = null;
  // Lo que se estuviera narrando pertenece al momento anterior.
  if (s.table.cue?.speech.length) s.table.cue = { n: s.table.cue.n + 1, speech: [], sting: 'ninguno', caption: true };
  if (s.campaign.beatsEntered.includes(beat.id)) return;
  s.campaign.beatsEntered.push(beat.id);
  if (beat.final) s.campaign.ended = beat.final.id;
  s.table.suggestions = s.table.suggestions.filter((b) => b !== beat.id);
  applyOps(s, campaign, beat.onEnter, actorId);
}

// ===========================================================================
// Acciones de la mesa
// ===========================================================================

export interface RollInput {
  stat: StatId;
  rolls: number[];
  modifier: Modifier;
}

export interface ActionResult {
  state: GameState;
  text: string;
  /** El mismo texto dividido por voces, para narrarlo. */
  speech: SpeechSegment[];
  check?: CheckResult & { stat: StatId; statLabel: string };
  /** true si la acción ha provocado un suceso que cambia la escena. */
  sceneChanged: boolean;
  /** El resultado se oye solo en el móvil de quien actuó. */
  call?: boolean;
}

/** Elige el resultado del contenido para un grado (crítico→éxito, pifia→fallo si faltan). */
function outcomeFor(a: Action, degree: Degree) {
  const o = a.outcomes!;
  if (degree === 'critico') return o.critico ?? o.exito;
  if (degree === 'pifia') return o.pifia ?? o.fallo;
  return degree === 'exito' ? o.exito : o.fallo;
}

export interface MasterChoice {
  /** Grado que decide el máster (cambia el de la tirada o la sustituye). */
  degree?: Degree;
  /** Consecuencias del guion que el máster descarta (índices de `ops`). */
  skip?: number[];
  /** Director automático: el momento siguiente espera a que se narre el resultado (`director.next`). */
  defer?: boolean;
}

/** Resultado que corresponde a una acción (y a un grado, si lleva tirada). */
export function plannedOutcome(a: Action, degree?: Degree) {
  return a.kind === 'check' ? outcomeFor(a, degree ?? 'exito') : (a.result ?? { text: '', ops: [] });
}

export function performAction(state: GameState, campaign: Campaign, ref: ActionRef, actorId: string, roll?: RollInput, choice: MasterChoice = {}): ActionResult {
  const av = actionAvailability(state, campaign, ref);
  if (!av.enabled) throw new GameError(av.reason ?? 'Esa acción no está disponible ahora.');
  const a = findAction(state, campaign, ref);
  const s = draft(state);
  const actor = findInv(s, actorId);
  if (actor.hp <= 0) throw new GameError(`${actor.name} está incapacitado y necesita ayuda.`);
  const beatBefore = s.campaign.beatId;
  const kept = <T,>(ops: T[]) => ops.filter((_, i) => !choice.skip?.includes(i));

  let text = '';
  let speech: SpeechSegment[] = [];
  let check: ActionResult['check'];
  let call = false;
  let deferred = false;
  /** Deja para después el cambio de momento que pide un resultado. */
  const postpone = (ops: ParsedOperation[]) => {
    for (const o of ops) {
      if (o.op !== 'goto_beat') continue;
      if (choice.defer) s.table.director.next = o.beat;
      else if (!s.table.suggestions.includes(o.beat)) s.table.suggestions.push(o.beat);
      deferred = true;
    }
    return ops.filter((o) => o.op !== 'goto_beat');
  };
  /** Aplica un resultado; si es una llamada, la oye solo el actor y el momento siguiente queda propuesto. */
  const resolve = (outcome: { text: string; ops: ParsedOperation[]; call?: boolean }) => {
    text = render(outcome.text, s, actorId);
    speech = speechOf(outcome.text, s, actorId);
    call = Boolean(outcome.call);
    let ops = kept(outcome.ops);
    if (call) {
      pushLog(s, 'privado', `Solo ${actor.name} lo oye: ${text}`, true);
      s.privateMessages.push({ id: nextId(s, 'P'), source: `llamada:${actionKey(ref)}`, to: actorId, title: 'Una llamada', body: text, speech, kind: 'llamada', delivered: false, minute: s.clock.minutes });
    } else if (text) pushLog(s, 'narracion', text);
    if (call || choice.defer) ops = postpone(ops);
    applyOps(s, campaign, ops, actorId);
  };
  s.clock.minutes += a.time;
  s.campaign.actionsDone.push(actionKey(ref));

  if (a.kind === 'check') {
    if (!roll && !choice.degree) throw new GameError('Esta acción necesita una tirada.');
    if (roll && a.skills && !a.skills.includes(roll.stat)) {
      // El jugador puede argumentar un enfoque alternativo: se acepta, pero queda registrado.
      pushLog(s, 'sistema', `Enfoque alternativo aceptado por la mesa: ${statLabel(roll.stat)}.`);
    }
    if (roll) {
      const value = statValue(s, actorId, roll.stat);
      const result = resolveCheck(value, roll.rolls, roll.modifier);
      check = { ...result, stat: roll.stat, statLabel: statLabel(roll.stat) };
      pushLog(s, 'tirada', `${actor.name} — ${a.label}: ${statLabel(roll.stat)} ${value}, sale ${formatD100(result.kept)} → ${DEGREE_LABEL[result.degree]}.`);
    } else pushLog(s, 'accion', `${actor.name} — ${a.label}.`);
    const degree = choice.degree ?? check!.degree;
    if (check && degree !== check.degree) pushLog(s, 'sistema', `El máster lo resuelve como ${DEGREE_LABEL[degree].toLowerCase()}.`, true);
    resolve(outcomeFor(a, degree));
  } else {
    pushLog(s, 'accion', `${actor.name} — ${a.label}.`);
    resolve(a.result ?? { text: '', ops: [] });
  }

  if (!(choice.defer && deferred)) checkEvents(s, campaign);
  s.updatedAt = new Date().toISOString();
  return { state: s, text, speech, check, sceneChanged: s.campaign.beatId !== beatBefore, call };
}

/** Tras cada acción en exploración, los sucesos que tocan se proponen al máster, que los lanza cuando quiera. */
function checkEvents(s: GameState, campaign: Campaign): void {
  if (!currentBeat(s, campaign).exploration) return;
  for (const ev of currentScene(s, campaign).events) {
    if (s.campaign.eventsFired.includes(ev.id)) continue;
    if (!evalCondition(ev.trigger, s)) continue;
    s.campaign.eventsFired.push(ev.id);
    s.table.suggestions.push(ev.beat);
    return; // un suceso por acción
  }
}

/** El tiempo pasa sin que nadie haga nada: puede bastar para que ocurra un suceso. */
export function passTime(state: GameState, campaign: Campaign, minutes: number): GameState {
  const s = draft(state);
  s.clock.minutes += minutes;
  checkEvents(s, campaign);
  return s;
}

/** Acción libre declarada por la mesa (sin contenido guionizado). Solo registra. */
export function freeAction(state: GameState, actorId: string, description: string, roll?: RollInput, minutes = 5): ActionResult {
  if (state.phase !== 'juego') throw new GameError('La partida no ha empezado.');
  const s = draft(state);
  const actor = findInv(s, actorId);
  s.clock.minutes += minutes;
  let check: ActionResult['check'];
  const desc = description.trim() || 'Acción libre';
  if (roll) {
    const value = statValue(s, actorId, roll.stat);
    const r = resolveCheck(value, roll.rolls, roll.modifier);
    check = { ...r, stat: roll.stat, statLabel: statLabel(roll.stat) };
    pushLog(s, 'tirada', `${actor.name} — ${desc}: ${statLabel(roll.stat)} ${value}, sale ${formatD100(r.kept)} → ${DEGREE_LABEL[r.degree]}.`);
  } else {
    pushLog(s, 'accion', `${actor.name} — ${desc}.`);
  }
  return { state: s, text: '', speech: [], check, sceneChanged: false };
}

// ===========================================================================
// Estabilidad
// ===========================================================================

export interface StabilityResult {
  state: GameState;
  check: CheckResult;
  loss: number;
  suggestReaction: boolean;
}

export function resolveStabilityCheck(state: GameState, checkId: string, rolls: number[], modifier: Modifier = 'normal'): StabilityResult {
  const pending = state.pendingChecks.find((c) => c.id === checkId);
  if (!pending) throw new GameError('Esa prueba ya no está pendiente.');
  const s = draft(state);
  const inv = findInv(s, pending.investigatorId);
  const check = resolveCheck(inv.stability, rolls, modifier);
  const loss = stabilityLoss(pending.intensity, check.degree);
  inv.stability = clamp(inv.stability - loss, 0, 99);
  s.pendingChecks = s.pendingChecks.filter((c) => c.id !== checkId);
  pushLog(
    s,
    'tirada',
    `${inv.name} — Estabilidad (${INTENSITY_LABEL[pending.intensity].toLowerCase()}): sale ${formatD100(check.kept)} → ${DEGREE_LABEL[check.degree]}. ${loss ? `Pierde ${loss} de Estabilidad.` : 'No pierde Estabilidad.'}`,
  );
  const suggestReaction = loss >= SUDDEN_LOSS_THRESHOLD;
  if (suggestReaction && !s.table.reactions.includes(inv.id)) s.table.reactions.push(inv.id);
  return { state: s, check, loss, suggestReaction };
}

/** El jugador elige (o rechaza) una reacción temporal propuesta. */
export function chooseReaction(state: GameState, investigatorId: string, reactionId: string | null): GameState {
  const s = draft(state);
  const inv = findInv(s, investigatorId);
  s.table.reactions = s.table.reactions.filter((id) => id !== investigatorId);
  if (reactionId) {
    const r = TEMPORARY_REACTIONS.find((x) => x.id === reactionId);
    if (!r) throw new GameError('Reacción desconocida.');
    inv.conditions.push(r.label);
    pushLog(s, 'sistema', `${inv.name} reacciona: ${r.label}.`);
  }
  return s;
}

export function clearCondition(state: GameState, investigatorId: string, label: string): GameState {
  const s = draft(state);
  const inv = findInv(s, investigatorId);
  inv.conditions = inv.conditions.filter((c) => c !== label);
  return s;
}

// ===========================================================================
// Pistas, secretos, notas privadas y diario
// ===========================================================================

/** Enseña una pista a todo el grupo o, con `to`, solo a algunas personas. */
export function shareClue(state: GameState, clueId: string, to?: string[]): GameState {
  const e = state.evidence[clueId];
  if (!e) throw new GameError('Esa pista no se ha descubierto.');
  const s = draft(state);
  if (to) {
    const known = s.evidence[clueId]!.knownBy;
    for (const id of to) if (!known.includes(findInv(s, id).id)) known.push(id);
    if (known.length < s.investigators.length) {
      pushLog(s, 'pista', `Una pista pasa de mano en mano: ${to.map((id) => investigatorName(s, id)).join(', ')}.`, true);
      return s;
    }
  }
  s.evidence[clueId]!.knownBy = s.investigators.map((i) => i.id);
  s.evidence[clueId]!.status = 'compartida';
  pushLog(s, 'pista', 'Se comparte una pista con todo el grupo.');
  return s;
}

export function markPrivateDelivered(state: GameState, messageId: string): GameState {
  const s = draft(state);
  const m = s.privateMessages.find((x) => x.id === messageId);
  if (!m) throw new GameError('Nota privada desconocida.');
  m.delivered = true;
  return s;
}

export function setSecretStatus(state: GameState, investigatorId: string, status: SecretStatus): GameState {
  const s = draft(state);
  findInv(s, investigatorId).secretStatus = status;
  return s;
}

export function setJournal(state: GameState, investigatorId: string, journal: string): GameState {
  const s = draft(state);
  findInv(s, investigatorId).journal = journal;
  return s;
}

export function updateSettings(state: GameState, patch: Partial<Settings>): GameState {
  const s = draft(state);
  s.settings = { ...s.settings, ...patch };
  return s;
}

// ===========================================================================
// Cierre de escena
// ===========================================================================

/** Pistas esenciales que se pueden encontrar en una escena. */
export function essentialClues(campaign: Campaign, scene: Scene) {
  const actions = [...scene.beats.flatMap((b) => b.actions), ...scene.elements.flatMap((e) => e.actions)];
  const ops = [
    ...scene.beats.flatMap((b) => b.onEnter),
    ...actions.flatMap((a) => [a.result, ...Object.values(a.outcomes ?? {})].flatMap((o) => o?.ops ?? [])),
  ];
  const here = new Set(ops.flatMap((o) => (o.op === 'discover_clue' ? [o.clue] : [])));
  return campaign.clues.filter((c) => c.type === 'esencial' && here.has(c.id));
}

export function canLeaveScene(state: GameState, campaign: Campaign): boolean {
  const scene = currentScene(state, campaign);
  return state.phase === 'juego' && !state.campaign.interlude && currentBeat(state, campaign).exploration && !state.pendingChecks.length && evalCondition(scene.leave.requires, state);
}

/**
 * Da por terminada la exploración. Regla de oro: las pistas esenciales que no
 * se hayan encontrado se descubren ahora a nivel básico, para no bloquear la historia.
 */
/** Notas privadas que acompañan al hallazgo de una pista en el guion (las de la primera acción que la da). */
function notesWith(scene: Scene, clue: string): Operation[] {
  const actions = [...scene.beats.flatMap((b) => b.actions), ...scene.elements.flatMap((e) => e.actions)];
  for (const a of actions)
    for (const o of [a.result, a.outcomes?.exito, a.outcomes?.critico, a.outcomes?.fallo])
      if (o?.ops.some((x) => x.op === 'discover_clue' && x.clue === clue)) return o.ops.filter((x) => x.op === 'private_message');
  return [];
}

export function leaveScene(state: GameState, campaign: Campaign, actorId: string): ActionResult {
  if (!canLeaveScene(state, campaign)) throw new GameError('Todavía no podéis dar la escena por terminada.');
  const s = draft(state);
  const scene = currentScene(s, campaign);
  const missing = essentialClues(campaign, scene).filter((c) => !(c.id in s.evidence));
  let text = '';
  let speech: SpeechSegment[] = [];
  if (missing.length) {
    const intro = render(scene.leave.essentialRecoveryText, s, actorId);
    speech = [intro, ...missing.map((c) => `${c.name}.`)].map((t) => ({ voice: NARRATOR, text: t }));
    text = `${intro} ${missing.map((c) => c.name).join(', ')}.`;
    pushLog(s, 'narracion', text);
    for (const c of missing) {
      discover(s, campaign, c.id, 'base', actorId);
      s.evidence[c.id]!.knownBy = s.investigators.map((i) => i.id);
      s.evidence[c.id]!.status = 'compartida';
      // Quien la habría encontrado por su cuenta recibía además algo solo para sus ojos.
      applyOps(s, campaign, notesWith(scene, c.id), actorId);
    }
  }
  s.table.votes = {};
  enterBeat(s, campaign, scene.leave.beat, actorId);
  return { state: s, text, speech, sceneChanged: true };
}

// ===========================================================================
// Paso de una escena a otra y de un acto a otro
// ===========================================================================

export interface ExitOption {
  id: string;
  label: string;
  hint?: string;
  enabled: boolean;
  reason?: string;
}

/** Salidas que se ofrecen ahora: solo en el momento de cierre de la escena. */
export function sceneExits(state: GameState, campaign: Campaign): ExitOption[] {
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended || !currentBeat(state, campaign).ending) return [];
  return currentScene(state, campaign).exits.flatMap((e) => {
    const enabled = evalCondition(e.requires, state);
    if (!enabled && !e.lockedHint) return [];
    return [{ id: e.id, label: e.label, enabled, ...(e.hint ? { hint: e.hint } : {}), ...(enabled ? {} : { reason: e.lockedHint! }) }];
  });
}

/** Minutos que faltan para la próxima vez que el reloj de juego marque esa hora. */
export function minutesUntil(start: string, minutes: number, hhmm: string): number {
  const at = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const now = (at(start.slice(11, 16)) + minutes) % 1440;
  return (at(hhmm) - now + 1440) % 1440;
}

/** Prensa que ha salido mientras se viajaba o se esperaba. */
function publishNews(s: GameState, campaign: Campaign): void {
  const start = Number(s.clock.start.slice(11, 13)) * 60 + Number(s.clock.start.slice(14, 16));
  for (const n of campaign.news) {
    const minute = n.day * 1440 + Number(n.at.slice(0, 2)) * 60 + Number(n.at.slice(3, 5)) - start;
    if (minute > s.clock.minutes || s.campaign.news.some((x) => x.id === n.id)) continue;
    s.campaign.news.push({ id: n.id, minute });
    pushLog(s, 'evento', `Prensa: ${campaign.documents.find((d) => d.id === n.document)!.title}.`);
  }
}

/** Toma una salida. Si la escena es de otro acto, queda abierta su portada (`interlude`). */
export function takeExit(state: GameState, campaign: Campaign, exitId: string): GameState {
  const option = sceneExits(state, campaign).find((e) => e.id === exitId);
  if (!option) throw new GameError('Ahora no se puede ir por ahí.');
  if (!option.enabled) throw new GameError(option.reason ?? 'Ese camino está cerrado.');
  if (state.pendingChecks.length) throw new GameError('Antes hay que resolver las pruebas de Estabilidad.');
  const exit = currentScene(state, campaign).exits.find((e) => e.id === exitId)!;
  const s = draft(state);
  const before = actOf(campaign, s.campaign.sceneId);
  const scene = getScene(campaign, exit.scene);
  const act = actOf(campaign, scene.id);
  s.clock.minutes += exit.minutes;
  if (exit.arrive) s.clock.minutes += minutesUntil(s.clock.start, s.clock.minutes, exit.arrive);
  if (exit.flag) s.campaign.flags[exit.flag.key] = exit.flag.value;
  s.campaign.visits.push({ scene: scene.id, minute: s.clock.minutes });
  if (campaign.places.some((p) => p.scene === scene.id)) publishNews(s, campaign);
  s.campaign.sceneId = scene.id;
  s.campaign.beatId = scene.startBeat;
  if (!s.campaign.scenesVisited.includes(scene.id)) s.campaign.scenesVisited.push(scene.id);
  s.campaign.sceneStart = { minutes: s.clock.minutes, done: s.campaign.actionsDone.length };
  s.campaign.chapter = act.number;
  // Nada de la escena anterior sigue en la mesa.
  Object.assign(s.table, { requests: [], rolls: [], suggestions: [], votes: {}, replies: {}, outcome: null, mood: null, frozen: false });
  Object.assign(s.table.director, { queue: [], current: null, next: null, exit: null, beat: null, choices: {}, waits: {}, hints: 0 });
  placeTokens(s, campaign);
  if (act.id !== before.id) {
    s.campaign.interlude = act.id;
    s.table.stage = { kind: 'arte', art: `actos/${act.id}`, title: act.title };
    if (s.table.cue?.speech.length) s.table.cue = { n: s.table.cue.n + 1, speech: [], sting: 'ninguno', caption: true };
    pushLog(s, 'evento', `Capítulo ${act.number}: ${act.title}.`);
  } else enterBeat(s, campaign, scene.startBeat, s.investigators[0]!.id);
  s.updatedAt = new Date().toISOString();
  return s;
}

/** Cierra la portada del acto y empieza la escena. */
export function closeInterlude(state: GameState, campaign: Campaign): GameState {
  if (!state.campaign.interlude) throw new GameError('No hay ningún acto por abrir.');
  const s = draft(state);
  s.campaign.interlude = null;
  enterBeat(s, campaign, s.campaign.beatId, s.investigators[0]!.id);
  return s;
}
