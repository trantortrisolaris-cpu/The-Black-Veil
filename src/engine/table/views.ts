/**
 * Qué ve cada pantalla. Es la frontera de los secretos: todo lo que sale del
 * móvil del máster pasa por aquí, y aquí se decide qué NO sale.
 *
 * - `boardView`: lo público. Nunca incluye notas, motivaciones, tiradas secretas
 *   ni pistas que el máster no haya puesto sobre la mesa.
 * - `playerView`: lo público más lo de ese jugador, y nada de los demás.
 */
import type { Campaign } from '../narrative/campaign';
import { actOf, formatClock } from '../narrative/campaign';
import type { Mood } from '../narrative/content-schema';
import { actionAvailability, actionKey, canLeaveScene, currentBeat, currentScene, sceneExits, visibleElements, type ActionRef, type ExitOption } from '../state/engine';
import { agendaView, mapView, notebookView, theoriesView, when, type AgendaEntry, type NotebookEntry, type PlaceView, type TheoryView } from '../investigation';
import { publicOptions } from '../director/step';
import type { Cue, GameState, InvestigatorState, Reply, RollRequest, TableRequest } from '../state/schema';
import { clueText, documentContent, freeInvestigators, investigatorOf, zoneState, type DocumentContent } from './table';

export type { PlaceView } from '../investigation';

export interface PartyMember {
  id: string;
  playerId: string;
  player: string;
  name: string;
  zone?: string;
  down: boolean;
}

export interface ZoneView {
  id: string;
  label: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  open: boolean;
  explored: boolean;
}

interface Common {
  campaign: string;
  table: string;
  room: string;
  phase: GameState['phase'];
  sceneId: string;
  beatId: string;
  beatTitle: string;
  location: string;
  time: string;
  exploration: boolean;
  party: PartyMember[];
  zones: ZoneView[];
  mood: Mood;
  names: string[];
  director: GameState['settings']['director'];
  act: { id: string; number: number; title: string };
  /** Portada de acto en pantalla: la escena aún no ha empezado. */
  interlude: boolean;
  /** Desenlace alcanzado. */
  ended: { id: string; title: string } | null;
  /** Decisión del grupo: salidas de la escena o, en exploración, darla por terminada. Los votos son públicos. */
  exits: ExitOption[];
  leave: { label: string } | null;
  votes: Record<string, string>;
  /** Investigación común: fecha, plano, agenda, teorías y lo que ha dicho cada personaje. Todo público. */
  date: string;
  map: PlaceView[];
  agenda: AgendaEntry[];
  theories: TheoryView[];
  notebook: NotebookEntry[];
}

export type StageView =
  | { kind: 'plano' }
  | { kind: 'panorama' }
  | { kind: 'teorias' }
  | { kind: 'arte'; art: string; title: string }
  | { kind: 'documento'; doc: DocumentContent }
  | { kind: 'pista'; id: string; name: string; text: string[]; doc?: DocumentContent };

export interface BoardView extends Common {
  role: 'tablero';
  players: { id: string; name: string; investigator?: string }[];
  boardArt?: string;
  pins: { id: string; label: string; x: number; y: number; found: boolean }[];
  stage: StageView;
  cue: Cue | null;
  lastRoll: GameState['table']['lastRoll'];
  sound: Pick<GameState['settings'], 'sound' | 'volume' | 'music' | 'musicVolume' | 'ambience' | 'ambienceVolume' | 'voice' | 'voiceSpeed'>;
  ambience: string[];
  /** Con director automático: a quién se espera y qué se puede hacer. Solo lo que todos pueden saber. */
  auto: { paused: boolean; waiting: { id: string; name: string; for: 'tirada' | 'estabilidad' | 'reaccion' }[]; reading: boolean; /** Ya se ha preguntado qué camino tomar. */ deciding: boolean; hint: string[] } | null;
}

export interface PlayerActionView {
  ref: ActionRef;
  label: string;
  hint?: string;
  enabled: boolean;
  done: boolean;
  reason?: string;
  asked: boolean;
}

export interface PlayerView extends Common {
  role: 'jugador';
  playerId: string | null;
  playerName: string;
  /** Sillas sin móvil, por si este dispositivo sustituye a otro. */
  emptySeats: { id: string; name: string; investigator?: string }[];
  freeInvestigators: string[];
  diceMode: GameState['settings']['diceMode'];
  hasPanorama: boolean;
  me: InvestigatorState | null;
  frozen: boolean;
  places: { id: string; label: string; zone?: string; description: string; here: boolean; x?: number; y?: number; actions: PlayerActionView[] }[];
  beatActions: PlayerActionView[];
  requests: TableRequest[];
  rolls: RollRequest[];
  /** Última respuesta del director, solo para este jugador. */
  reply: Reply | null;
  checks: GameState['pendingChecks'];
  reaction: boolean;
  messages: GameState['privateMessages'];
  clues: { id: string; name: string; location: string; text: string[]; doc?: DocumentContent; shared: boolean; knownBy: string[]; isNew: boolean }[];
  invitation: DocumentContent | null;
}

function common(state: GameState, campaign: Campaign): Common {
  const scene = currentScene(state, campaign);
  const beat = currentBeat(state, campaign);
  const playing = state.phase === 'juego';
  const act = actOf(campaign, scene.id);
  const exits = sceneExits(state, campaign);
  const ending = state.campaign.ended ? (beat.final ?? { id: state.campaign.ended, title: beat.title }) : null;
  return {
    campaign: campaign.id,
    table: state.tableName,
    room: state.table.room,
    phase: state.phase,
    sceneId: scene.id,
    beatId: beat.id,
    beatTitle: playing ? beat.title : campaign.title,
    location: scene.location,
    time: formatClock(state.clock.start, state.clock.minutes).time,
    exploration: playing && Boolean(beat.exploration),
    party: state.investigators.map((i) => ({
      id: i.id,
      playerId: i.playerId,
      player: state.players.find((p) => p.id === i.playerId)?.name ?? '',
      name: i.name,
      zone: state.table.zones[i.id],
      down: i.hp <= 0,
    })),
    zones: zoneState(state, campaign).map(({ id, label, x, y, rx, ry, open, explored }) => ({ id, label, x, y, rx, ry, open, explored })),
    mood: state.table.mood ?? (playing ? (beat.mood ?? scene.mood) : 'calma'),
    names: state.investigators.map((i) => i.name),
    director: state.settings.director,
    act: { id: act.id, number: act.number, title: act.title },
    interlude: state.campaign.interlude !== null,
    ended: ending,
    exits,
    leave: canLeaveScene(state, campaign) ? { label: scene.leave.label } : null,
    votes: state.table.votes,
    date: when(state, state.clock.minutes).split(' · ')[0]!,
    map: mapView(state, campaign, exits),
    agenda: agendaView(state, campaign),
    theories: theoriesView(state, campaign),
    notebook: notebookView(state, campaign),
  };
}

/** Lo que el tablero cuenta del director automático: nunca sus planes ni qué ha pedido cada uno. */
function autoView(state: GameState, campaign: Campaign): BoardView['auto'] {
  if (state.settings.director !== 'app') return null;
  const d = state.table.director;
  const who = (id: string, what: 'tirada' | 'estabilidad' | 'reaccion') => ({ id, name: state.investigators.find((i) => i.id === id)?.name ?? '', for: what });
  return {
    paused: d.paused,
    waiting: [
      ...state.table.rolls.filter((r) => !r.result && !r.secret).map((r) => who(r.investigatorId, 'tirada')),
      ...state.pendingChecks.map((c) => who(c.investigatorId, 'estabilidad')),
      ...state.table.reactions.map((id) => who(id, 'reaccion')),
    ],
    reading: state.privateMessages.some((m) => !m.delivered),
    deciding: d.told.includes(`decidir:${state.campaign.beatId}`),
    hint: d.hints ? publicOptions(state, campaign) : [],
  };
}

/** El tablero anuncia un momento cuando empieza a contarlo, no antes. */
function announced(state: GameState, campaign: Campaign): { beatId: string; beatTitle: string } | null {
  const id = state.table.director.beat;
  if (state.settings.director !== 'app' || state.phase !== 'juego' || !id) return null;
  const beat = currentScene(state, campaign).beats.find((b) => b.id === id);
  return beat ? { beatId: beat.id, beatTitle: beat.title } : null;
}

function stageView(state: GameState, campaign: Campaign): StageView {
  const st = state.table.stage;
  if (st.kind === 'documento') return { kind: 'documento', doc: documentContent(state, campaign, st.id) };
  if (st.kind === 'pista') {
    const clue = campaign.clues.find((c) => c.id === st.id);
    if (!clue) return { kind: 'plano' };
    return { kind: 'pista', id: clue.id, name: clue.name, text: clueText(state, campaign, clue.id), ...(clue.document ? { doc: documentContent(state, campaign, clue.document) } : {}) };
  }
  return st;
}

export function boardView(state: GameState, campaign: Campaign): BoardView {
  const scene = currentScene(state, campaign);
  const base = common(state, campaign);
  const explored = new Set(state.table.explored);
  const { sound, volume, music, musicVolume, ambience, ambienceVolume, voice, voiceSpeed } = state.settings;
  return {
    ...base,
    ...announced(state, campaign),
    auto: autoView(state, campaign),
    role: 'tablero',
    players: state.players.map((p) => ({ id: p.id, name: p.name, investigator: investigatorOf(state, p.id)?.id })),
    boardArt: scene.board?.art,
    pins: visibleElements(state, campaign)
      .filter((e) => e.pin && (!e.zone || explored.has(e.zone)))
      .map((e) => ({ id: e.id, label: e.label, x: e.pin!.x, y: e.pin!.y, found: e.actions.some((a) => state.campaign.actionsDone.includes(`${e.id}/${a.id}`)) })),
    stage: stageView(state, campaign),
    cue: state.table.cue,
    lastRoll: state.table.lastRoll,
    sound: { sound, volume, music, musicVolume, ambience, ambienceVolume, voice, voiceSpeed },
    ambience: base.phase === 'juego' ? scene.ambience : ['lluvia', 'reloj'],
  };
}

export function playerView(state: GameState, campaign: Campaign, device: string): PlayerView {
  const scene = currentScene(state, campaign);
  const beat = currentBeat(state, campaign);
  const playerId = state.table.seats[device] ?? null;
  const me = playerId ? (investigatorOf(state, playerId) ?? null) : null;
  const seated = new Set(Object.values(state.table.seats));
  const mine = <T extends { investigatorId: string }>(list: T[]) => (me ? list.filter((x) => x.investigatorId === me.id) : []);
  const requests = mine(state.table.requests);
  const zone = me ? state.table.zones[me.id] : undefined;

  const actionView = (ref: ActionRef, a: { label: string; hint?: string }): PlayerActionView | null => {
    if (!me) return null;
    const av = actionAvailability(state, campaign, ref, me.id);
    if (!av.visible) return null;
    return { ref, label: a.label, hint: a.hint, enabled: av.enabled && me.hp > 0, done: av.done, reason: av.reason, asked: requests.some((r) => r.ref && actionKey(r.ref) === actionKey(ref)) };
  };
  const real = (x: PlayerActionView | null): x is PlayerActionView => x !== null;

  return {
    ...common(state, campaign),
    role: 'jugador',
    playerId,
    playerName: state.players.find((p) => p.id === playerId)?.name ?? '',
    emptySeats: playerId ? [] : state.players.filter((p) => !seated.has(p.id) || state.phase !== 'seleccion').map((p) => ({ id: p.id, name: p.name, investigator: investigatorOf(state, p.id)?.name })),
    freeInvestigators: state.phase === 'seleccion' ? freeInvestigators(state, playerId ?? undefined) : [],
    diceMode: state.settings.diceMode,
    hasPanorama: Boolean(scene.panorama) && state.phase === 'juego' && Boolean(beat.exploration) && zone !== undefined && zone !== scene.board?.start,
    me,
    frozen: state.table.frozen,
    places: me
      ? visibleElements(state, campaign)
          .filter((e) => !e.zone || state.table.explored.includes(e.zone))
          .map((e) => ({
            id: e.id,
            label: e.label,
            zone: e.zone,
            description: e.description,
            here: !e.zone || e.zone === zone,
            x: e.view?.x,
            y: e.view?.y,
            actions: e.actions.map((a) => actionView({ scope: 'element', owner: e.id, action: a.id }, a)).filter(real),
          }))
      : [],
    beatActions: me && state.phase === 'juego' ? beat.actions.map((a) => actionView({ scope: 'beat', owner: beat.id, action: a.id }, a)).filter(real) : [],
    requests,
    rolls: mine(state.table.rolls).filter((r) => !r.secret),
    reply: me ? (state.table.replies[me.id] ?? null) : null,
    checks: mine(state.pendingChecks),
    reaction: Boolean(me && state.table.reactions.includes(me.id)),
    messages: me ? state.privateMessages.filter((m) => m.to === me.id).map(({ source: _s, ...m }) => ({ ...m, source: '' })) : [],
    clues: me
      ? Object.entries(state.evidence)
          .filter(([, e]) => e.knownBy.includes(me.id))
          .sort((a, b) => b[1].minute - a[1].minute)
          .map(([id, e]) => {
            const clue = campaign.clues.find((c) => c.id === id)!;
            return {
              id,
              name: clue.name,
              location: clue.location,
              text: clueText(state, campaign, id),
              ...(clue.document ? { doc: documentContent(state, campaign, clue.document) } : {}),
              shared: e.status === 'compartida' || e.knownBy.length >= state.investigators.length,
              knownBy: e.knownBy,
              isNew: e.discoveredBy === me.id,
            };
          })
      : [],
    invitation: me && state.phase !== 'seleccion' ? documentContent(state, campaign, campaign.invitationDocument) : null,
  };
}
export type AnyView = BoardView | PlayerView;
