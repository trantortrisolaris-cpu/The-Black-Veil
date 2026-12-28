/** Qué cosas hay al alcance de la palabra y cuánto se parece a cada una lo que se ha dicho. */
import type { Campaign, Element } from '../narrative/campaign';
import { actionAvailability, canLeaveScene, currentBeat, currentScene, evalCondition, sceneExits, visibleElements, type ActionRef } from '../state/engine';
import { LEAVE_VOTE, type GameState } from '../state/schema';
import { zoneState } from '../table/table';
import { parseContent, type Clause, type Verb } from './parse';
import { TITLES, VAGUE_SENSES } from './synonyms';
import { learnVerb, nameSim, nounKey, nounSim, plain, senseOf, verbSim } from './text';
import type { Candidate } from './types';

/** Una forma de pedir algo: «forzar la cerradura» → [forzar] + [cerradura]. */
interface Phrase {
  verbs: Verb[];
  nouns: Word[];
}
interface Word {
  w: string;
  key: string;
  /** Nombre propio: se compara de oído. */
  proper: boolean;
}

export interface Target {
  candidate: Candidate;
  /** Nombres de la cosa sobre la que se actúa. */
  names: Word[];
  /** Su nombre propio en el guion (la etiqueta del elemento). */
  label: Word[];
  phrases: Phrase[];
  /** Las frases del guion tal cual. */
  texts: string[];
  /** Palabras de la descripción visible: ayudan, pero no bastan. */
  loose: Word[];
  /** Si no se puede ahora, qué se contesta. */
  blocked?: string;
  /** Zona a la que hay que ir antes. */
  far: boolean;
  /** Elemento al que pertenece, para agrupar dudas. */
  owner?: string;
  /** Se ha visto, pero este no es el momento. */
  asleep?: boolean;
}

export const lower = (label: string): string => label.replace(/^(El|La|Los|Las|Un|Una|Unos|Unas)\b/, (a) => a.toLowerCase());
/** «El archivo» → «al archivo». */
export const toThe = (label: string): string => `a ${lower(label)}`.replace(/^a el /, 'al ');
const lowerFirst = (s: string) => s[0]!.toLowerCase() + s.slice(1);

const WORDS = new Map<string, Word[]>();
/** Nombres de un texto del contenido. */
function wordsOf(text: string): Word[] {
  let out = WORDS.get(text);
  if (out) return out;
  const proper = new Set((text.match(/(?<=[\p{L}.,] )\p{Lu}[\p{L}]+|^\p{Lu}[\p{L}]+(?= \p{Lu})/gu) ?? []).map(plain));
  out = parseContent(text).flatMap((c) => c.nouns.map((n) => ({ w: n.w, key: n.key, proper: proper.has(n.w) })));
  WORDS.set(text, out);
  return out;
}
const PHRASES = new Map<string, Phrase[]>();
function phrasesOf(text: string): Phrase[] {
  let out = PHRASES.get(text);
  if (out) return out;
  const words = wordsOf(text);
  out = parseContent(text).flatMap((c): Phrase[] => {
    const nouns = c.nouns.map((n) => words.find((x) => x.key === n.key)!);
    // «papel y tinta»: vale con nombrar uno de los dos.
    if (nouns.length === 2 && c.nouns[0]!.role === c.nouns[1]!.role) return nouns.map((n) => ({ verbs: c.verbs, nouns: [n] }));
    return [{ verbs: c.verbs, nouns }];
  });
  PHRASES.set(text, out);
  return out;
}

function wordSim(heard: { w: string; key: string }, word: Word): number {
  if (word.proper || TITLES[word.w]) {
    const s = nameSim(heard.w, word.w);
    if (s >= 0.74) return s >= 0.9 ? 1 : 0.92;
  }
  return nounSim(heard.key, word.key);
}

/** Lo que cualquiera de la mesa ha oído ya en esta escena, y los sitios que se ven en el plano. */
function publicWords(state: GameState, campaign: Campaign): Set<string> {
  const scene = currentScene(state, campaign);
  const texts = scene.beats.filter((b) => state.campaign.beatsEntered.includes(b.id)).flatMap((b) => [b.title, ...b.narration]);
  for (const z of zoneState(state, campaign)) if (z.open) texts.push(z.label);
  return new Set(texts.flatMap((t) => plain(t).match(/[a-zñ]+/g) ?? []).map(nounKey));
}

/** ¿Sabe el jugador que esto está ahí? O ha pisado su zona, o se ha contado en voz alta. */
export function isKnown(state: GameState, el: Element, heard: Set<string>): boolean {
  if (!evalCondition(el.visibleIf, state)) return false;
  if (!el.zone || state.table.explored.includes(el.zone)) return true;
  return [el.label, ...el.keywords].some((k) => {
    const ph = phrasesOf(k)[0];
    return ph && !ph.verbs.length && ph.nouns.length === 1 && heard.has(ph.nouns[0]!.key);
  });
}

const DOWN = 'Las fuerzas no te responden. Necesitas que alguien te ayude.';
const FROZEN = 'Ahora mismo nadie se mueve de donde está.';
const NOT_NOW = 'Ahora no. Lo que tienes delante no espera.';

const LEARNT = new WeakSet<Campaign>();
/** Los verbos que el contenido usa y el vocabulario general no conoce. */
function learn(campaign: Campaign): void {
  if (LEARNT.has(campaign)) return;
  LEARNT.add(campaign);
  for (const s of campaign.scenes) {
    const actions = [...s.beats.flatMap((b) => b.actions), ...s.elements.flatMap((e) => e.actions)];
    const texts = [...actions, ...s.exits].flatMap((a) => [a.label, ...a.keywords]).concat(s.leave.label, s.board?.zones.flatMap((z) => z.keywords) ?? []);
    for (const t of texts) learnVerb(plain(t).replace(/^no /, '').split(' ')[0]!);
  }
}

/** Todo lo que se puede pedir de palabra, se pueda hacer ahora o no. Lo que el jugador no puede saber no está. */
export function targetsOf(state: GameState, campaign: Campaign, who: string): Target[] {
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended) return [];
  const me = state.investigators.find((i) => i.id === who);
  if (!me) return [];
  learn(campaign);
  const scene = currentScene(state, campaign);
  const beat = currentBeat(state, campaign);
  const zones = zoneState(state, campaign);
  const mine = state.table.zones[who];
  const heard = publicWords(state, campaign);
  const down = me.hp <= 0 ? DOWN : undefined;
  const out: Target[] = [];

  const action = (ref: ActionRef, a: (typeof beat.actions)[number], el?: Element, asleep = false) => {
    const av = actionAvailability(state, campaign, ref, who);
    if (!av.visible && !asleep) return;
    const zone = el?.zone && el.zone !== mine ? zones.find((z) => z.id === el.zone) : undefined;
    const named = !el || wordsOf(a.label).some((x) => wordsOf(el.label).some((y) => nounSim(x.key, y.key) > 0.8)) ? a.label : `${a.label} (${lower(el.label)})`;
    let blocked = down ?? (asleep ? NOT_NOW : undefined);
    if (!blocked && !av.enabled && !av.far) blocked = av.done && av.reason === 'Ya realizada.' ? '$hecho' : (av.reason ?? NOT_NOW);
    if (!blocked && zone) blocked = !zone.open ? (zone.lockedHint ?? 'No se puede pasar.') : state.table.frozen ? FROZEN : undefined;
    out.push({
      candidate: {
        id: `accion:${ref.owner}/${ref.action}`,
        label: zone ? `Ir ${toThe(zone.label)} y ${lowerFirst(named)}` : named,
        move: { do: 'accion', ref, ...(zone ? { goTo: zone.id } : {}) },
        score: 0,
      },
      label: el ? wordsOf(el.label) : [],
      names: [...(el ? [el.label, ...el.keywords] : []), ...a.keywords].flatMap((k) => phrasesOf(k).filter((p) => !p.verbs.length && p.nouns.length === 1).flatMap((p) => p.nouns)),
      texts: [a.label, ...a.keywords],
      phrases: [a.label, ...a.keywords, ...(el?.keywords ?? []).filter((k) => phrasesOf(k).some((p) => p.nouns.length > 1))].flatMap(phrasesOf),
      loose: [a.hint ?? '', el && (!el.zone || state.table.explored.includes(el.zone)) ? el.description : ''].filter(Boolean).flatMap(wordsOf),
      far: Boolean(zone),
      ...(blocked ? { blocked } : {}),
      ...(el ? { owner: el.id } : {}),
      ...(asleep ? { asleep } : {}),
    });
  };

  for (const a of beat.actions) action({ scope: 'beat', owner: beat.id, action: a.id }, a);
  // Fuera de la exploración, lo ya visto sigue ahí, pero no es el momento.
  const seen = beat.exploration ? visibleElements(state, campaign) : scene.beats.some((b) => b.exploration && state.campaign.beatsEntered.includes(b.id)) ? scene.elements : [];
  const known = seen.filter((e) => isKnown(state, e, heard));
  for (const el of known)
    for (const a of el.actions) {
      if (!beat.exploration && a.requires && !evalCondition(a.requires, state) && !a.lockedHint) continue;
      action({ scope: 'element', owner: el.id, action: a.id }, a, el, !beat.exploration);
    }

  for (const z of zones) {
    const here = z.id === mine;
    const blocked = down ?? (here ? '$aqui' : !z.open ? (z.lockedHint ?? 'No se puede pasar.') : state.table.frozen ? FROZEN : undefined);
    out.push({
      candidate: { id: `mover:${z.id}`, label: `Ir ${toThe(z.label)}`, move: { do: 'mover', zone: z.id }, score: 0 },
      label: wordsOf(z.label),
      names: [z.label, ...z.keywords, ...known.filter((e) => e.zone === z.id).map((e) => e.label)].flatMap(wordsOf),
      texts: [],
      phrases: z.keywords.flatMap(phrasesOf).filter((p) => p.verbs.length),
      loose: [],
      far: false,
      ...(blocked ? { blocked } : {}),
    });
  }

  for (const e of sceneExits(state, campaign)) {
    const def = scene.exits.find((x) => x.id === e.id)!;
    out.push({
      candidate: { id: `votar:${e.id}`, label: e.label, move: { do: 'votar', choice: e.id }, score: 0 },
      // Adónde lleva: «ir», «volver», «visitar» y lo nombrado sin verbo.
      names: [e.label, ...def.keywords].flatMap(phrasesOf).filter((p) => !p.verbs.length || p.verbs.some((v) => goes(v))).flatMap((p) => p.nouns),
      label: [],
      texts: [e.label, ...def.keywords],
      phrases: [e.label, ...def.keywords].flatMap(phrasesOf),
      loose: e.hint ? wordsOf(e.hint) : [],
      far: false,
      ...(e.enabled ? {} : { blocked: e.reason ?? 'Por ahí no se puede.' }),
    });
  }
  if (beat.exploration) {
    const can = canLeaveScene(state, campaign);
    out.push({
      candidate: { id: `votar:${LEAVE_VOTE}`, label: scene.leave.label, move: { do: 'votar', choice: LEAVE_VOTE }, score: 0 },
      names: [],
      label: [],
      texts: [scene.leave.label],
      phrases: [scene.leave.label, 'marchar', 'terminar', 'acabar aquí', 'terminar la escena', 'terminar la investigación', 'abandonar'].flatMap(phrasesOf),
      loose: [],
      far: false,
      ...(can ? {} : { blocked: state.pendingChecks.length ? 'Todavía no: antes tenéis que recuperar el aliento.' : 'Todavía no. Algo os dice que no es momento de marcharse.' }),
    });
  }
  return out;
}

/** ¿La frase es, palabra por palabra, una de las del guion (con poco más alrededor)? */
export function literal(said: string, t: Target): boolean {
  return t.texts.some((x) => {
    const k = plain(x).replace(/[^a-zñ0-9]+/g, ' ').trim();
    const at = ` ${said} `.indexOf(` ${k} `);
    return at >= 0 && k.includes(' ') && k.length >= said.length * 0.7 && !/\b(no|ni|nunca|sin|si|que)\b/.test(said.replace(k, ' '));
  });
}

export const enabled = (t: Target): boolean => !t.blocked;

const goes = (v: Verb): boolean => senseOf(v.lemma)?.family === 'ir' || v.lemma === 'visitar';

/** Mejor parecido de una palabra oída con una lista. */
const best = (n: { w: string; key: string }, list: Word[]): number => {
  let m = 0;
  for (const x of list) m = Math.max(m, wordSim(n, x));
  return m;
};

/** 0–1: cuánto se parece una cláusula a una cosa que se puede hacer. */
export function scoreOf(clause: Clause, t: Target): number {
  // «La foto, a ver quién sale»: sin verbo principal solo cuenta lo nombrado.
  const c = clause.verbs.some((v) => v.weight === 1) ? clause : { ...clause, verbs: [] };
  const isMove = t.candidate.move.do === 'mover';
  const verbs = c.verbs.filter((v) => senseOf(v.lemma)?.sense !== 'usar');
  // ¿De qué se habla? El objeto principal pesa más que lo nombrado de pasada.
  let name = 0;
  for (const n of c.nouns) name = Math.max(name, best(n, t.names) * Math.max(n.role, n === c.nouns[0] ? 0.9 : 0));
  let loose = 0;
  for (const n of c.nouns) loose = Math.max(loose, best(n, t.loose) * n.role * 0.6);

  if (isMove) {
    const going = Math.max(0, ...verbs.filter((v) => !v.neg && v.weight === 1).map((v) => (senseOf(v.lemma)?.family === 'ir' ? v.weight : 0)));
    const phrase = Math.max(0, ...t.phrases.map((p) => phraseScore(c, verbs, p, 0, t)));
    if (!name) return phrase * (c.nouns.some((n) => n.thing && n.role >= 0.75 && best(n, t.phrases.flatMap((p) => p.nouns)) < 0.6) ? 0.55 : 1);
    if (going) return Math.max(phrase, 0.5 * name + 0.5 * going);
    return Math.max(phrase, verbs.length || t.blocked === '$aqui' ? 0.12 : 0.55 * name);
  }

  let s = 0;
  for (const p of t.phrases) s = Math.max(s, phraseScore(c, verbs, p, Math.max(name, loose), t));
  if (!verbs.length && name) s = Math.max(s, 0.6 * name);
  // Una salida: «vamos al sanatorio».
  if (t.candidate.move.do === 'votar' && name && verbs.some((v) => !v.neg && v.weight === 1 && goes(v))) s = Math.max(s, 0.5 * name + 0.5);
  if (verbs.length && s < 0.45 && name) s = Math.max(s, 0.15 * name);

  // Si lo primero que se nombra no tiene que ver con esto, seguramente se habla de otra cosa.
  const head = c.nouns.find((n) => n.thing && n.role >= 0.75);
  if (head) {
    const explained = Math.max(best(head, t.names), best(head, t.phrases.flatMap((p) => p.nouns)), best(head, t.loose));
    if (explained < 0.6) s *= name || loose ? 0.76 : 0.55;
  }
  // Cada cosa más que se nombra y no viene a cuento resta un poco.
  for (const n of c.nouns) if (n !== head && n.role >= 0.5 && Math.max(best(n, t.names), best(n, t.phrases.flatMap((p) => p.nouns)), best(n, t.loose)) < 0.6) s *= 0.92;
  if (c.odd) s = Math.min(s, 0.6);
  if (t.asleep) s *= 0.92;
  if (t.blocked) s *= 0.96;
  if (t.far) s *= 0.98;
  return s;
}

function phraseScore(c: Clause, verbs: Verb[], p: Phrase, name: number, t: Target): number {
  // Lo que se nombra en la frase del guion, y cuánto de eso se ha dicho.
  let cover = 0;
  if (p.nouns.length) {
    let sum = 0;
    let all = 0;
    p.nouns.forEach((x, i) => {
      const weight = i === 0 ? 1 : 0.6;
      let m = 0;
      for (const n of c.nouns) m = Math.max(m, wordSim(n, x) * Math.max(n.role, 0.85));
      sum += weight * m;
      all += weight;
    });
    cover = sum / all;
  }
  // «Examinar el mecanismo» se pide también «examino el reloj»; pero si la frase ya
  // nombra la cosa («mirar detrás del marco»), lo que falta es lo que la distingue.
  const complete = p.nouns.some((x) => t.label.some((y) => x.key === y.key || nounSim(x.key, y.key) > 0.8));
  const noun = p.nouns.length ? (complete ? cover : Math.max(cover, 0.6 * name + 0.4 * cover)) : c.nouns.length ? name : 0;
  if (!p.verbs.length) return verbs.length ? (cover > 0.8 && c.verbs.length > verbs.length ? 0.85 * cover : 0.5 * cover) : (c.verbs.length ? 0.82 : 0.66) * cover;
  // Solo se nombra la cosa («la cerradura»): orienta, no decide.
  const light = (v: Verb) => senseOf(v.lemma)?.sense === 'usar';
  if (c.verbs.every(light) && !(c.verbs.length && p.verbs.some(light))) return Math.max(0.55 * cover, 0.2 * noun);
  let sum = 0;
  let all = 0;
  for (const x of p.verbs) {
    let m = 0;
    for (const v of c.verbs) if (v.neg === x.neg) m = Math.max(m, verbSim(v.lemma, x.lemma) * (v.weight === 1 ? 1 : 0.7));
    sum += m * x.weight;
    all += x.weight;
  }
  let verb = sum / all;
  // Lo principal que se hace no está en la frase del guion: «le convenzo de que nos deje».
  const lead = verbs.find((v) => v.weight === 1);
  if (lead && !p.verbs.some((x) => verbSim(x.lemma, lead.lemma) > 0.35)) verb *= 0.6;
  if (verb < 0.35) return 0.2 * noun;
  // Sin objeto («escucho», «contesto»): el verbo solo no basta si la frase del guion lleva objeto.
  // Y con un pronombre suelto («examinarla») no se cruza la habitación: no se sabe de qué se habla.
  if (!c.nouns.length) return p.nouns.length ? 0.66 * verb : (t.far && c.pronoun ? 0.6 : 0.88) * verb;
  return 0.5 * verb + 0.5 * noun;
}

/** Un solo candidato posible aquí con ese verbo («contesto», «escucho») se da por entendido. */
export function onlyOne(c: Clause, list: Target[]): Target | undefined {
  const v = c.verbs.find((x) => x.weight === 1);
  if (!v || v.type === 'g' || c.nouns.length || c.verbs.length > 1 || VAGUE_SENSES.has(senseOf(v.lemma)?.sense ?? '')) return undefined;
  const hits = list.filter((t) => enabled(t) && !t.far && t.phrases.some((p) => p.verbs.length === 1 && p.verbs[0]!.neg === v.neg && verbSim(p.verbs[0]!.lemma, v.lemma) > 0.9));
  return hits.length === 1 ? hits[0] : undefined;
}
