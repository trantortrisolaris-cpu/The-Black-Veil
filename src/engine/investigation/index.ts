/**
 * Fase de investigación: teorías del grupo, mapa y agenda, prensa, cuaderno de
 * conversaciones y «Previamente…». Es puro. Todo lo que sale de aquí es público:
 * solo usa lo que ya sabe toda la mesa. Ver docs/INVESTIGATION.md.
 */
import { actOf, chapterLabel, documentSpeech, formatClock, getScene, investigatorName, render, type Campaign } from '../narrative/campaign';
import { DIRECTOR_LINES } from '../narrative/director-lines';
import { draft, findInv, GameError, minutesUntil, nextId, pushLog } from '../state/engine';
import type { GameState, Theory } from '../state/schema';
import { enqueue, line, markTold, readingTime, say } from '../director/speaker';
import { documentContent, setStage, type DocumentContent } from '../table/table';

export const MAX_THEORIES = 12;
export const MAX_LINKS = 8;

// ------------------------------------------------------------------- teorías
// El juego no dice nunca si una teoría es cierta: solo guarda lo que piensa la mesa.

const everyone = (state: GameState, clue: string): boolean => {
  const e = state.evidence[clue];
  return Boolean(e) && state.investigators.every((i) => e!.knownBy.includes(i.id));
};

function edit(state: GameState, id: string): { s: GameState; t: Theory } {
  const s = draft(state);
  const t = s.table.theories.find((x) => x.id === id);
  if (!t) throw new GameError('Esa teoría ya no está en el tablero.');
  return { s, t };
}

export function propose(state: GameState, me: string, text: string, clues: string[] = []): GameState {
  const body = text.replace(/\s+/g, ' ').trim();
  if (state.phase !== 'juego') throw new GameError('Todavía no hay nada que investigar.');
  if (body.length < 3) throw new GameError('Escribe la teoría.');
  if (state.table.theories.length >= MAX_THEORIES) throw new GameError('No cabe otra teoría. Quitad alguna que ya no os convenza.');
  if (clues.some((c) => !everyone(state, c))) throw new GameError('Solo se pueden clavar pistas que conozca toda la mesa.');
  const s = draft(state);
  s.table.theories.push({ id: nextId(s, 'H'), by: findInv(s, me).id, text: body.slice(0, 240), clues: [...new Set(clues)].slice(0, MAX_LINKS), votes: { [me]: 'creo' }, minute: s.clock.minutes });
  pushLog(s, 'accion', `${investigatorName(s, me)} propone una teoría: «${body}».`);
  return s;
}

/** Une o separa una pista de una teoría. Puede hacerlo cualquiera. */
export function pinClue(state: GameState, id: string, clue: string, on: boolean): GameState {
  const { s, t } = edit(state, id);
  if (!on) t.clues = t.clues.filter((c) => c !== clue);
  else if (!everyone(state, clue)) throw new GameError('Antes, enseña esa pista a toda la mesa.');
  else if (t.clues.length >= MAX_LINKS) throw new GameError('Esa teoría ya tiene demasiados hilos.');
  else if (!t.clues.includes(clue)) t.clues.push(clue);
  return s;
}

export function judge(state: GameState, id: string, me: string, vote: 'creo' | 'dudo' | null): GameState {
  const { s, t } = edit(state, id);
  if (vote) t.votes[me] = vote;
  else delete t.votes[me];
  return s;
}

/** La retira quien la propuso, o cualquiera si nadie la sostiene ya. */
export function discard(state: GameState, id: string, me: string): GameState {
  const { s, t } = edit(state, id);
  if (t.by !== me && Object.values(t.votes).includes('creo')) throw new GameError('Alguien cree todavía en esa teoría.');
  s.table.theories = s.table.theories.filter((x) => x.id !== id);
  return s;
}

/** La mesa mira el tablero de teorías un momento. */
export function showTheories(state: GameState): GameState {
  if (!state.table.theories.length) throw new GameError('Todavía no hay ninguna teoría.');
  if (state.settings.director !== 'app') return setStage(state, { kind: 'teorias' });
  const s = draft(state);
  if (s.table.director.queue.some((l) => l.id === 'teorias')) return s;
  const chars = s.table.theories.reduce((n, t) => n + t.text.length + t.clues.length * 25, 0);
  enqueue(s, line('teorias', { stage: { kind: 'teorias' }, speech: say(DIRECTOR_LINES.teoria), hold: readingTime(chars) }));
  return s;
}

const THEORY = /^\s*(?:(?:apunta|anota|propongo|tengo)\s+(?:una|esta|la)\s+(?:teor[ií]a|hip[oó]tesis)|(?:mi|nuestra|la)\s+(?:teor[ií]a|hip[oó]tesis)\s+es|(?:teor[ií]a|hip[oó]tesis))\s*[:,]?\s*(?:de\s+)?(?:que\s+)?(.{3,})$/i;
/** «Mi teoría es que Wren sigue aquí» → «Wren sigue aquí». */
export function heardTheory(text: string): string | null {
  const t = THEORY.exec(text)?.[1]?.trim();
  return t ? t[0]!.toUpperCase() + t.slice(1) : null;
}

export interface TheoryView {
  id: string;
  by: string;
  text: string;
  clues: { id: string; name: string }[];
  believe: string[];
  doubt: string[];
}

export function theoriesView(state: GameState, campaign: Campaign): TheoryView[] {
  const who = (t: Theory, v: string) => Object.keys(t.votes).filter((id) => t.votes[id] === v);
  return state.table.theories.map((t) => ({
    id: t.id,
    by: t.by,
    text: t.text,
    clues: t.clues.filter((c) => everyone(state, c)).map((c) => ({ id: c, name: campaign.clues.find((x) => x.id === c)?.name ?? '' })),
    believe: who(t, 'creo'),
    doubt: who(t, 'dudo'),
  }));
}

// ------------------------------------------------------------- mapa y agenda

const short = (label: string): string => label.replace(/,? de \d{4}$/, '').replace(/ de [a-z]+$/, '').replace(',', '');
/** «miércoles 18 · 10:00». */
export const when = (state: GameState, minutes: number): string => {
  const c = formatClock(state.clock.start, minutes);
  return `${short(c.dateLabel)} · ${c.time}`;
};

/** Cuándo se llegaría por una salida: hay sitios que obligan a esperar a que abran. */
export function arrival(state: GameState, exit: { minutes: number; arrive?: string }): { minute: number; wait: number } {
  const left = state.clock.minutes + exit.minutes;
  const minute = left + (exit.arrive ? minutesUntil(state.clock.start, left, exit.arrive) : 0);
  return { minute, wait: minute - state.clock.minutes };
}

const hoursOf = (min: number): string => (min < 60 ? `${min} minutos` : min < 120 ? 'una hora' : `${Math.floor(min / 60)} horas`);

export interface PlaceView {
  scene: string;
  name: string;
  area: string;
  x: number;
  y: number;
  side: 'izq' | 'der';
  hours?: string;
  visited: boolean;
  here: boolean;
  /** Salida que lleva allí, si ahora se puede elegir. */
  exit?: string;
  arrives?: string;
  wait?: string;
}

/** El plano de Londres. Donde Londres no llega, no hay plano. Solo salen sitios ya visitados o que se ofrecen ahora. */
export function mapView(state: GameState, campaign: Campaign, exits: { id: string; enabled: boolean }[]): PlaceView[] {
  const here = state.campaign.sceneId;
  if (state.phase !== 'juego' || !campaign.places.some((p) => p.scene === here)) return [];
  const defs = getScene(campaign, here).exits;
  return campaign.places.flatMap((p) => {
    const def = defs.find((e) => e.scene === p.scene && exits.some((x) => x.id === e.id));
    const open = def && exits.some((x) => x.id === def.id && x.enabled);
    const visited = state.campaign.scenesVisited.includes(p.scene);
    if (!visited && !def) return [];
    const at = open ? arrival(state, def) : null;
    return [{ scene: p.scene, name: p.name, area: p.area, x: p.x, y: p.y, side: p.side, ...(p.hours ? { hours: p.hours } : {}), visited, here: p.scene === here, ...(def ? { exit: def.id } : {}), ...(at ? { arrives: when(state, at.minute), wait: hoursOf(at.wait) } : {}) }];
  });
}

export interface AgendaEntry {
  when: string;
  text: string;
  kind: 'sitio' | 'prensa';
  minute: number;
  /** El periódico, para releerlo. */
  doc?: DocumentContent;
}

/** Dónde habéis estado y cuándo, y qué trajo la prensa. */
export function agendaView(state: GameState, campaign: Campaign): AgendaEntry[] {
  return [
    ...state.campaign.visits.map((v) => ({ minute: v.minute, kind: 'sitio' as const, text: getScene(campaign, v.scene).title })),
    ...state.campaign.news.map((n) => {
      const doc = documentContent(state, campaign, campaign.news.find((x) => x.id === n.id)!.document);
      return { minute: n.minute, kind: 'prensa' as const, text: doc.title, doc };
    }),
  ]
    .sort((a, b) => a.minute - b.minute)
    .map((e) => ({ ...e, when: when(state, e.minute) }));
}

// ------------------------------------------------------------------- prensa

/** El director enseña y lee el periódico que ha salido mientras tanto. Solo el último: los atrasados van a la agenda. */
export function tellNews(state: GameState, campaign: Campaign): GameState | null {
  const fresh = state.campaign.news.filter((n) => !state.table.director.told.includes(`prensa:${n.id}`));
  const last = fresh.at(-1);
  if (!last) return null;
  const s = draft(state);
  for (const n of fresh) markTold(s, `prensa:${n.id}`);
  const doc = campaign.news.find((x) => x.id === last.id)!.document;
  enqueue(s, line(`prensa:${last.id}`, { stage: { kind: 'documento', id: doc }, speech: documentSpeech(campaign, doc, s), hold: 1500 }));
  return s;
}

// ----------------------------------------------------------------- cuaderno

export interface NotebookEntry {
  id: string;
  name: string;
  /** Lo que ha contado, con el tema por el que se le preguntó. */
  said: { topic: string; lines: string[] }[];
  offended: boolean;
}

/** Lo que cada personaje ha dicho en voz alta al preguntarle: nadie tiene que acordarse de memoria. */
export function notebookView(state: GameState, campaign: Campaign): NotebookEntry[] {
  const out = new Map<string, NotebookEntry>();
  for (const t of campaign.talks) {
    const voice = t.voice ?? t.id;
    const said = t.topics.flatMap((x) => {
      const n = Math.min(state.table.director.said[`${t.id}/${x.id}`] ?? 0, x.say.length);
      return n ? [{ topic: x.keywords[0]!, lines: x.say.slice(0, n).map((l) => render(l, state)) }] : [];
    });
    if (!said.length) continue;
    const e = out.get(voice) ?? { id: voice, name: campaign.cast.find((c) => c.id === voice)?.name ?? '', said: [], offended: false };
    e.said.push(...said);
    e.offended ||= state.campaign.flags[`trato_${t.id}`] === 'ofendido';
    out.set(voice, e);
  }
  return [...out.values()];
}

// ------------------------------------------------------------- previamente…

export interface Chronicle {
  chapter: string;
  when: string;
  story: string[];
  places: string[];
  clues: string[];
  theories: string[];
}

/** Resumen para retomar la partida otro día. Solo lo que sabe toda la mesa. */
export function chronicle(state: GameState, campaign: Campaign): Chronicle {
  const act = actOf(campaign, state.campaign.sceneId);
  return {
    chapter: `${chapterLabel(act.number)}. ${act.title}`,
    when: when(state, state.clock.minutes),
    story: act.recap.map((t) => render(t, state)),
    places: [...new Set(state.campaign.scenesVisited)].slice(-4).map((id) => getScene(campaign, id).title),
    clues: Object.entries(state.evidence).filter(([id]) => everyone(state, id)).sort((a, b) => b[1].minute - a[1].minute).slice(0, 6).map(([id]) => campaign.clues.find((c) => c.id === id)!.name),
    theories: state.table.theories.filter((t) => Object.values(t.votes).includes('creo')).slice(-3).map((t) => t.text),
  };
}
