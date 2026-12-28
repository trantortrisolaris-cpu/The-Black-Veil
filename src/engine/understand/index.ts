/**
 * Intérprete: convierte lo que un jugador dice a su móvil en algo que el juego
 * sabe hacer. Es puro y determinista; no cambia el estado, solo propone.
 * Cómo funciona y cómo escribir `keywords`: docs/VOICE_ACTIONS.md.
 */
import type { Campaign } from '../narrative/campaign';
import { investigatorName } from '../narrative/campaign';
import { currentBeat, currentScene } from '../state/engine';
import type { GameState } from '../state/schema';
import { diceNeeded } from '../rules/dice';
import type { StatId } from '../rules/skills';
import { readDice } from './dice';
import { enabled, lower, onlyOne, scoreOf, targetsOf, type Target } from './match';
import { parse, prepare, type Clause } from './parse';
import { peopleOf } from './people';
import { ASK_MANY, ASK_ONE, DONE, free, HERE, pick, type Mood } from './replies';
import { askCandidate, known, noteCandidate, QUESTIONS, readAsk, readNote, readShow, showCandidate } from './talk';
import { nounKey, plain } from './text';
import type { Candidate, Understanding } from './types';

export type * from './types';

/** A partir de aquí está claro; entre los dos, se pregunta. */
const CLEAR = 0.74;
const MAYBE = 0.45;
/** Ventaja que debe sacar la primera opción a la segunda. */
const MARGIN = 0.1;

/**
 * Todo lo que este investigador puede hacer ahora de palabra: acciones a la
 * vista (las de otra zona ya pisada llevan `goTo`), sitios a los que ir, votos,
 * pistas que aún puede compartir y preguntas. Las notas y los dados no salen:
 * necesitan que se diga su contenido. `score`: 1 aquí mismo, 0.5 si hay que moverse.
 */
export function candidates(state: GameState, campaign: Campaign, investigatorId: string): Candidate[] {
  const explored = new Set(state.table.explored);
  const zoneOf = new Map(currentScene(state, campaign).elements.map((e) => [e.id, e.zone]));
  const exploring = currentBeat(state, campaign).exploration;
  const list = targetsOf(state, campaign, investigatorId)
    .filter((t) => enabled(t) && !t.asleep)
    .filter((t) => (t.owner ? !zoneOf.get(t.owner) || explored.has(zoneOf.get(t.owner)!) : t.candidate.move.do !== 'mover' || exploring))
    .map((t) => ({ ...t.candidate, score: t.far || t.candidate.move.do === 'mover' ? 0.5 : 1 }));
  const clues = known(state, investigatorId)
    .filter((id) => state.evidence[id]!.knownBy.length < state.investigators.length)
    .map((id) => showCandidate(state, campaign, id, null, 0.5));
  return [...list, ...clues, ...(Object.keys(QUESTIONS) as (keyof typeof QUESTIONS)[]).map((q) => ({ ...askCandidate(q), score: 0.1 }))];
}

/**
 * Recupera una opción por su id (la que el jugador ha tocado tras una duda), si
 * todavía se puede hacer. Sirve para todas: también notas, pistas y dados.
 */
export function candidateById(state: GameState, campaign: Campaign, investigatorId: string, id: string): Candidate | null {
  const [kind, a = '', ...rest] = id.split(':');
  const tail = rest.join(':');
  if (kind === 'consulta') return a in QUESTIONS ? askCandidate(a as keyof typeof QUESTIONS) : null;
  if (kind === 'nota') return state.investigators.some((i) => i.id === a && i.id !== investigatorId) && tail ? noteCandidate(state, a, tail) : null;
  if (kind === 'mostrar') return state.evidence[a]?.knownBy.includes(investigatorId) && (tail === '*' || state.investigators.some((i) => i.id === tail)) ? showCandidate(state, campaign, a, tail === '*' ? null : tail) : null;
  if (kind === 'tirada') {
    const p = pendingRoll(state, investigatorId);
    const [numbers = '', stat] = tail.split(':');
    const rolls = numbers.split(',').map(Number);
    return p && p.id === a && rolls.every((n) => n >= 1 && n <= 100) ? rollCandidate(a, rolls, stat as StatId | undefined) : null;
  }
  const t = targetsOf(state, campaign, investigatorId).find((x) => x.candidate.id === id);
  return t && enabled(t) ? { ...t.candidate, score: 1 } : null;
}

// ---------------------------------------------------------------------- dados

const rollCandidate = (id: string, rolls: number[], stat?: StatId): Candidate => ({
  id: `tirada:${id}:${rolls.join(',')}${stat ? `:${stat}` : ''}`,
  label: `Mi tirada: ${rolls.join(' y ')}`,
  move: { do: 'tirada', roll: id, rolls, ...(stat ? { stat } : {}) },
  score: 1,
});

/** Tirada que espera el móvil: la que ha pedido el director o una prueba de Estabilidad. */
function pendingRoll(state: GameState, who: string): { id: string; stats: StatId[]; dice: 1 | 2 } | null {
  if (state.settings.diceMode !== 'fisico') return null;
  const r = state.table.rolls.find((x) => x.investigatorId === who && !x.secret && !x.result);
  if (r) return { id: r.id, stats: r.stats, dice: diceNeeded(r.modifier) };
  const c = state.pendingChecks.find((x) => x.investigatorId === who);
  return c ? { id: c.id, stats: ['estabilidad'], dice: 1 } : null;
}

function readRoll(state: GameState, who: string, text: string): Understanding | null {
  const p = pendingRoll(state, who);
  const dice = readDice(text, p?.stats ?? [], p?.dice === 2);
  if (!dice) return null;
  if (!p) return state.settings.diceMode === 'fisico' ? { kind: 'libre', reply: 'Nadie te ha pedido una tirada. Guarda la suerte para luego.' } : { kind: 'libre', reply: 'En esta mesa los dados ruedan en la pantalla.' };
  if (dice.numbers.some((n) => n > 100)) return { kind: 'imposible', reply: 'El dado va del uno al cien. Dime otra vez qué ha salido.' };
  const stat = p.stats.length > 1 ? dice.stat : undefined;
  if (dice.numbers.length === p.dice) return { kind: 'hacer', candidate: rollCandidate(p.id, dice.numbers, stat) };
  if (p.dice === 2) return { kind: 'imposible', reply: 'Esta vez son dos dados. Dime los dos números, uno detrás de otro.' };
  return { kind: 'duda', options: dice.numbers.slice(0, 3).map((n) => ({ ...rollCandidate(p.id, [n], stat), score: 0.5 })), reply: '¿Qué número vale?' };
}

// ------------------------------------------------------------------- acciones

interface Reading {
  result: Understanding;
  score: number;
}

/** Cosas públicas de alrededor que se pueden sugerir sin destripar nada. */
function around(state: GameState, campaign: Campaign, who: string): { near?: string[]; now?: string[] } {
  const here = candidates(state, campaign, who).filter((c) => c.score === 1 && c.move.do === 'accion');
  if (!currentBeat(state, campaign).exploration) return { now: here.map((c) => c.label) };
  const owners = new Set(here.map((c) => (c.move.do === 'accion' ? c.move.ref.owner : '')));
  return { near: currentScene(state, campaign).elements.filter((e) => owners.has(e.id)).map((e) => lower(e.label)) };
}

/** Preguntas de verdad («por qué…», «qué pasa si…»): no piden hacer nada. */
const WONDER = /^(por que (?!no )|quien|quienes|cuando|cuanto|cuanta|cuantos|cuantas|como (?!no )|que (pasa|pasaria|ocurre|ocurriria|significa|sabe|sabemos|quiere decir|tiene que ver|relacion)\b|a quien|de quien|sabes|sabemos|no se si|me pregunto|dudo|a que )/;
/** «Qué hay en…», «hay algo en…», «por qué no miramos…», «quizá…»: se propone, no se hace. */
const HINT = /^(que hay|que dice|que pone|que tiene|que es|hay |donde (esta|estan)|cual |por que no |como no |y si )|\b(quiza|quizas|tal vez|a lo mejor|igual deberiamos|no estaria mal|algun dia)\b/;

function readActions(state: GameState, campaign: Campaign, who: string, text: string, targets: Target[]): Reading {
  const vocabulary = new Set(targets.flatMap((t) => [...t.names, ...t.phrases.flatMap((p) => p.nouns)].map((n) => n.key)));
  const others = peopleOf(state).filter((p) => p.id !== who);
  const me = others.length === state.investigators.length ? [] : peopleOf(state).filter((p) => p.id === who);
  const raw = plain(text).replace(/[^a-zñ0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const bare = raw.replace(/^((y|pues|a ver|oye|master|narrador|bueno|eh+|pero|vale) )+/, '');
  const together = /\by yo\b|\byo y\b|\bnosotros\b/.test(raw);
  // El propio nombre no es una cosa: «Eleanor abre la puerta» soy yo.
  let prepared = prepare(text);
  for (const n of me.flatMap((p) => p.names)) prepared = prepared.replace(new RegExp(`(^| )${n}(?= )`), '$1');
  if (/^(que hay|que tiene|que es|donde (esta|estan)|hay (algo|alguien|un|una)) /.test(bare)) prepared = `mirar ${prepared}`;
  if (/^que (dice|pone) /.test(bare)) prepared = `leer ${prepared}`;
  const clauses = parse(prepared, (k) => vocabulary.has(k), together ? [] : others);

  const say = (mood: Mood, other?: string): Reading => ({ result: { kind: 'libre', reply: free(state, mood, { ...around(state, campaign, who), other }) }, score: 0 });
  if (WONDER.test(bare)) return say('pregunta');
  const hint = HINT.test(bare);

  let mood: Mood = 'nada';
  let other: string | undefined;
  const readings: Reading[] = [];
  let topic: Clause['nouns'] = heardBefore(state, who, vocabulary);
  for (const c of clauses) {
    if (c.inert) {
      if (readings.length) continue;
      mood = c.inert === 'otro' ? 'otro' : c.inert === 'condicion' ? 'condicion' : mood;
      other = c.other ? investigatorName(state, c.other) : other;
      if (c.inert === 'condicion') break;
      continue;
    }
    const own = c.nouns.length > 0;
    if (!own && c.verbs.length && (c.pronoun || c !== clauses[0]) && topic.length) c.nouns = topic.map((n) => ({ ...n, role: 0.9 }));
    const r = decide(state, c, targets);
    if (own) topic = c.nouns;
    if (r) readings.push(r);
    else if (!readings.length) {
      const neg = c.verbs.length > 0 && c.verbs.every((v) => v.neg);
      if (neg) mood = 'negado';
      else if (c.nouns.some((n) => n.thing && n.role >= 0.75 && !vocabulary.has(n.key))) mood = 'busca';
    }
  }
  if (!readings.length) return say(targets.length ? mood : 'fuera', other);

  const move = readings.find((r) => r.result.kind === 'hacer');
  let chosen = move ?? readings.find((r) => r.result.kind === 'duda') ?? readings[0]!;
  // «Me acerco a la chimenea y miro las cenizas»: una sola cosa, con su paseo.
  if (move?.result.kind === 'hacer' && move.result.candidate.move.do === 'mover') {
    const zone = move.result.candidate.move.zone;
    const then = readings.slice(readings.indexOf(move) + 1).find((r) => r.result.kind === 'hacer');
    if (then?.result.kind === 'hacer' && then.result.candidate.move.do === 'accion' && then.result.candidate.move.goTo === zone) chosen = then;
  }
  if (hint && chosen.result.kind === 'hacer') return { result: { kind: 'duda', options: [chosen.result.candidate], reply: pick(state, ASK_ONE) }, score: chosen.score };
  return chosen;
}

/** De qué se hablaba en la frase anterior de este jugador: «examínalo». */
function heardBefore(state: GameState, who: string, vocabulary: Set<string>): Clause['nouns'] {
  const before = state.table.replies[who]?.heard;
  if (!before) return [];
  return parse(prepare(before), (k) => vocabulary.has(k)).flatMap((c) => c.nouns).filter((n) => vocabulary.has(nounKey(n.w))).slice(0, 1);
}

/** Qué se quiere hacer con una cláusula. `null` si nada encaja. */
function decide(state: GameState, c: Clause, targets: Target[]): Reading | null {
  const ranked = targets
    .map((t) => ({ t, s: scoreOf(c, t) }))
    .filter((x) => x.s >= MAYBE)
    .sort((a, b) => b.s - a.s);
  const only = onlyOne(c, targets);
  if (only) {
    const x = ranked.find((r) => r.t === only);
    if (x) x.s = Math.max(x.s, 0.85);
    else ranked.unshift({ t: only, s: 0.85 });
    ranked.sort((a, b) => b.s - a.s);
  }
  const top = ranked[0];
  if (!top) return null;
  const as = (x: { t: Target; s: number }): Candidate => ({ ...x.t.candidate, score: Math.min(1, x.s) });
  const reply = (t: Target) => (t.blocked === '$hecho' ? pick(state, DONE) : t.blocked === '$aqui' ? pick(state, HERE) : t.blocked!);
  const can = ranked.filter((x) => enabled(x.t));

  if (!enabled(top.t)) {
    if (top.s < 0.6 && !can.length) return null;
    // No se puede, pero hay algo muy parecido que sí.
    const close = can.filter((x) => top.s - x.s < 0.24 && (x.t.owner === top.t.owner || top.s - x.s < MARGIN)).slice(0, 3);
    if (close.length && top.t.blocked !== '$aqui') return { result: { kind: 'duda', options: close.map(as), reply: `${reply(top.t)} ¿Quizá esto?` }, score: close[0]!.s };
    if (top.s < 0.6) return null;
    return { result: { kind: 'imposible', reply: reply(top.t) }, score: top.s };
  }
  const second = can[1];
  if (top.s >= CLEAR && (!second || top.s - second.s >= MARGIN)) return { result: { kind: 'hacer', candidate: as(top) }, score: top.s };
  const options = can.filter((x) => top.s - x.s < 0.25).slice(0, 3);
  return { result: { kind: 'duda', options: options.map(as), reply: pick(state, options.length > 1 ? ASK_MANY : ASK_ONE) }, score: top.s };
}

// ----------------------------------------------------------------------- todo

function read(state: GameState, campaign: Campaign, who: string, text: string, targets: Target[]): Reading {
  if (!/[\p{L}\p{N}]/u.test(text)) return { result: { kind: 'libre', reply: free(state, 'vacio') }, score: 0 };
  const roll = readRoll(state, who, text);
  if (roll) return { result: roll, score: 1 };
  const ask = readAsk(text);
  if (ask) return { result: { kind: 'hacer', candidate: askCandidate(ask) }, score: 1 };
  if (state.phase === 'juego' || state.phase === 'introduccion') {
    const people = peopleOf(state);
    const talk = readNote(state, people, who, text) ?? readShow(state, campaign, people, who, text);
    if (talk) return { result: talk, score: talk.kind === 'hacer' ? 1 : talk.kind === 'duda' ? 0.6 : 0.8 };
  }
  return readActions(state, campaign, who, text, targets);
}

const NEGATIVE = /(^| )(no|ni|nunca|tampoco|sin)( |$)/;

/** Qué ha querido decir un jugador. `alternatives`: otras transcripciones del mismo audio. */
export function understand(state: GameState, campaign: Campaign, investigatorId: string, text: string, alternatives: string[] = []): Understanding {
  const targets = targetsOf(state, campaign, investigatorId);
  const first = read(state, campaign, investigatorId, text, targets);
  const more = [...new Set(alternatives.map((a) => a.trim()))].filter((a) => a && a !== text.trim()).slice(0, 5);
  if (!more.length) return first.result;

  // Si una versión niega y otra no, no se arriesga: se pregunta.
  const negative = NEGATIVE.test(plain(text));
  if (first.result.kind === 'hacer') {
    const move = first.result.candidate.move.do;
    const doubt = (move === 'accion' || move === 'votar' || move === 'mover') && more.some((a) => NEGATIVE.test(plain(a)) !== negative);
    return doubt ? { kind: 'duda', options: [first.result.candidate], reply: pick(state, ASK_ONE) } : first.result;
  }
  if (first.result.kind === 'imposible') return first.result;
  if (negative) return first.result;
  // La primera no se entiende bien: quizá otra transcripción acierte.
  const better = more
    .filter((a) => !NEGATIVE.test(plain(a)))
    .map((a) => read(state, campaign, investigatorId, a, targets))
    .filter((r) => r.result.kind !== 'libre' && r.score > first.score)
    .sort((a, b) => b.score - a.score)[0];
  if (!better) return first.result;
  if (better.result.kind === 'hacer' && better.score < 0.85) return { kind: 'duda', options: [better.result.candidate], reply: pick(state, ASK_ONE) };
  return better.result;
}
