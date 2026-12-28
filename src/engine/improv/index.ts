/**
 * Lo que contesta el máster cuando lo que dice un jugador no está en el guion:
 * los personajes presentes responden por temas y el entorno, por verbos y cosas.
 * Elige entre textos escritos y grabados; nada se inventa sobre la marcha, así
 * que no puede contradecir la historia ni destripar una pista. Es puro: `plan`
 * propone y `carryOut` aplica. Ver docs/VOICE_ACTIONS.md §Improvisar.
 */
import { speechOf, type Campaign } from '../narrative/campaign';
import { stripSpeaker } from '../narrative/speech-text';
import { applyOps, currentBeat, currentScene, draft, evalCondition, findAction, findInv, passTime, pushLog, visibleElements } from '../state/engine';
import type { GameState } from '../state/schema';
import { moveToken, requestFree } from '../table/table';
import { enqueue, line } from '../director/speaker';
import { parse, prepare, type Clause } from '../understand/parse';
import { peopleOf } from '../understand/people';
import { STOP } from '../understand/synonyms';
import { nameSim, nounKey, plain, senseOf, verbOf } from '../understand/text';
import type { Understanding } from '../understand/types';

type Talk = Campaign['talks'][number];
type Improv = Campaign['improv'][number];
type Effect = NonNullable<Improv['result']>;

export interface Plan {
  /** Clave con que se cuenta cuántas veces se ha dicho. */
  key: string;
  /** Con marca de hablante. Vacío si primero hay que tirar. */
  text: string;
  minutes: number;
  ops: Effect['ops'];
  npc?: string;
  /** Pide una tirada antes de contar nada. */
  roll?: string;
  /** Cómo queda la relación con el personaje. */
  mood?: 'ofendido' | 'cordial';
  /** Para su móvil: lo que sí puede hacer aquí. */
  hint?: string;
}

// ------------------------------------------------------------- quién está aquí

/** Personajes con los que se puede hablar ahora mismo. */
export function company(state: GameState, campaign: Campaign): Talk[] {
  if (state.phase !== 'juego' || state.campaign.interlude || state.campaign.ended) return [];
  const beat = currentBeat(state, campaign);
  const seen = beat.exploration ? new Set(visibleElements(state, campaign).map((e) => e.id)) : new Set<string>();
  return campaign.talks.filter((t) =>
    t.where.some((w) => w.scene === state.campaign.sceneId && ((!w.beats && !w.element) || w.beats?.includes(beat.id) || (w.element !== undefined && seen.has(w.element)))),
  );
}

const moodKey = (id: string) => `trato_${id}`;
export const offended = (state: GameState, id: string): boolean => state.campaign.flags[moodKey(id)] === 'ofendido';

// ------------------------------------------------------------------- palabras

interface Said {
  raw: string;
  keys: Set<string>;
  words: string[];
  /** Lo que pide hacer, si pide algo. */
  act: Clause | null;
  senses: Set<string>;
  question: boolean;
}

function read(state: GameState, who: string, text: string): Said {
  const raw = ` ${plain(text).replace(/[^a-zñ0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const words = raw.trim().split(' ');
  const others = peopleOf(state).filter((p) => p.id !== who);
  const clauses = parse(prepare(text), () => false, others);
  // «Si canto…»: todavía no lo hace.
  const act = clauses.some((c) => c.inert === 'condicion') ? null : clauses.find((c) => !c.inert && c.verbs.some((v) => !v.neg)) ?? clauses.find((c) => !c.inert && c.odd && !c.verbs.length) ?? null;
  const senses = new Set((act?.verbs ?? []).filter((v) => !v.neg).flatMap((v) => { const s = senseOf(v.lemma); return s ? [s.sense, s.family].filter(Boolean) : []; }));
  const question = /[¿?]/.test(text) || /^ ((y|pues|oiga|perdone|disculpe|a ver) )*(quien|que|como|cuando|donde|por que|cual|cuanto|cuantos|sabe|conoce|ha visto|tiene|puede|le importa)\b/.test(raw);
  return { raw, words, keys: new Set(words.filter((w) => !STOP.has(w)).flatMap(forms)), act, senses, question };
}

/** Formas de una palabra que valen como la misma: «avisado» y «avisó», «copa» y «copas». */
const forms = (w: string): string[] => { const v = verbOf(w); return v ? [nounKey(w), v.lemma] : [nounKey(w)]; };

/** Cuánto encaja una expresión del contenido: número de palabras que cuentan, o 0. */
function match(said: Said, phrase: string): number {
  const p = plain(phrase).replace(/[^a-zñ0-9 ]+/g, ' ').trim();
  if (said.raw.includes(` ${p} `)) return p.split(' ').length + 0.5;
  const content = p.split(' ').filter((w) => !STOP.has(w));
  if (!content.length) return 0;
  // Nombre propio: vale de oído.
  if (/^\p{Lu}/u.test(phrase) && content.length === 1) return said.words.some((w) => w.length > 3 && nameSim(w, content[0]!) >= 0.8) ? 1 : 0;
  return content.every((w) => forms(w).some((f) => said.keys.has(f))) ? content.length : 0;
}
const best = (said: Said, phrases: string[]): number => Math.max(0, ...phrases.map((p) => match(said, p)));

// --------------------------------------------------------------- conversación

const SORRY = /\b(perdon|perdone|perdona|perdonad|disculpe|disculpa|disculpas|lo siento|lo sentimos|disculparme|disculpo|pedir perdon)\b/;
const INSULT = /\b(idiota|imbecil|estupido|estupida|mentiroso|mentirosa|inutil|payaso|cretino|cobarde|canalla|maldito|maldita|bruja|viejo loco|callese|largo de aqui|sinvergüenza|sinverguenza|gilipollas|cabron|cabrona|puta|mierda)\b/;
const HELLO = /\b(hola|buenas|buenos dias|buenas tardes|buenas noches|saludo|saludos|encantado|encantada|me presento|mucho gusto)\b/;
const THANKS = /\b(gracias|agradezco|agradecemos|muy amable)\b/;
const BYE = /\b(adios|hasta luego|hasta pronto|me despido|nos despedimos|hasta la vista)\b/;
const ADDRESS = /\b(no (me |le |les |os )?(lo )?(creo|cree|creemos)|usted|ustedes|digame|diganos|cuenteme|cuentenos|expliqueme|oiga|escucheme|sabe|conoce|señor|señora|sargento|inspector|doctor|enfermera|milady)\b/;

const variant = (state: GameState, key: string, lines: string[]): string => lines[(state.table.director.said[key] ?? 0) % lines.length]!;

function converse(state: GameState, campaign: Campaign, me: string, said: Said, u: Understanding): Plan | null {
  const here = company(state, campaign);
  if (!here.length) return null;
  // «Le digo a Shaw que…»: eso va para otro jugador.
  const one = (w: string): Said => ({ ...said, raw: ` ${w} `, words: [w], keys: new Set(STOP.has(w) ? [] : forms(w)) });
  // «Le pregunto a Samuel por Quill»: habla con quien se nombra primero.
  const first = (t: Talk) => { const i = said.words.findIndex((w) => best(one(w), t.keywords) > 0); return i < 0 ? Infinity : i; };
  const named = here.map((t) => ({ t, s: best(said, t.keywords), i: first(t) })).sort((a, b) => Number(b.s > 0) - Number(a.s > 0) || (a.i === b.i ? b.s - a.s : a.i - b.i))[0]!;
  const speaking = ['hablar', 'mentir'].some((f) => said.senses.has(f));
  // «¿Nos va a arrestar?» no es una amenaza: es una pregunta.
  const hostile = (!said.question && (said.senses.has('atacar') || said.senses.has('amenazar'))) || INSULT.test(said.raw);
  const manners = SORRY.test(said.raw) || HELLO.test(said.raw) || THANKS.test(said.raw) || BYE.test(said.raw);
  const toOther = !named.s && peopleOf(state).some((p) => p.id !== me && p.names.some((n) => said.words.includes(n)));
  if (toOther) return null;
  const spoken = speaking || said.question || manners || INSULT.test(said.raw) || ADDRESS.test(said.raw);
  if (!named.s && !spoken) return null;

  const zones = new Map(currentScene(state, campaign).elements.map((e) => [e.id, e.zone]));
  const near = here.filter((t) => t.where.some((w) => w.scene === state.campaign.sceneId && w.element && zones.get(w.element) === state.table.zones[me]));
  const topicsOf = (t: Talk) =>
    t.topics
      .filter((x) => (!x.scenes || x.scenes.includes(state.campaign.sceneId)) && evalCondition(x.requires, state))
      .map((x) => ({ t: x, s: best(said, x.keywords) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);
  // Sin nombrar a nadie contesta quien sepa del tema; si no, con quien ya se hablaba o el más cercano.
  const order = [...here].sort((a, b) => rank(b) - rank(a));
  function rank(t: Talk): number {
    return (topicsOf(t)[0]?.s ?? 0) * 2 + (t.id === state.table.director.talking[me] ? 1.5 : 0) + (near.includes(t) ? 1 : 0);
  }
  const npc = named.s ? named.t : order[0]!;
  const key = (k: string) => `${npc.id}/${k}`;
  const speak = (k: string, lines: string[], o: Partial<Plan> = {}): Plan => ({ key: key(k), text: variant(state, key(k), lines), minutes: 1, ops: [], npc: npc.id, ...o });

  const topic = topicsOf(npc)[0]?.t;
  if (INSULT.test(said.raw)) return speak('ofendido', npc.offended, { mood: 'ofendido', minutes: 2 });

  // El guion manda, salvo que se pregunte por algo que esa acción no trata.
  if (u.kind === 'hacer') {
    const m = u.candidate.move;
    if (m.do !== 'accion' && m.do !== 'mover') return null;
    if (!topic || !(speaking || said.question)) return null;
    const about = m.do === 'accion' ? findAction(state, campaign, m.ref) : null;
    const covered = plain([u.candidate.label, ...(about?.keywords ?? [])].join(' ')).split(/[^a-zñ]+/).map(nounKey);
    if (topic.keywords.some((k) => plain(k).split(' ').some((w) => !STOP.has(w) && covered.includes(nounKey(w)) && said.keys.has(nounKey(w))))) return null;
    if (m.do === 'accion' && u.candidate.score >= 0.95) return null;
  }
  const giving = !!named.s && (said.senses.has('dar') || /\b(ofrezco|ofrecemos|ofrecerle|invito|invitamos)\b/.test(said.raw));
  if (u.kind === 'duda' && !topic && !hostile && !giving && !(named.s && said.question)) return null;
  if (u.kind === 'imposible' && !spoken) return null;

  if (SORRY.test(said.raw) && offended(state, npc.id)) return speak('calma', npc.calm, { mood: 'cordial' });
  if (hostile) return speak('amenaza', npc.threat, { mood: 'ofendido', minutes: 2 });
  if (offended(state, npc.id) && spoken) return speak('ofendido', npc.offended);
  // Señalar o mirar a alguien no es hablarle.
  if (named.s && !spoken && !topic) return said.senses.has('percibir') || !said.act ? speak('aspecto', npc.look) : null;
  if (topic) {
    const n = state.table.director.said[key(topic.id)] ?? 0;
    return n >= topic.say.length ? { ...speak('repite', npc.again), key: key('repite') } : { key: key(topic.id), text: topic.say[n]!, minutes: 2, ops: n ? [] : topic.ops, npc: npc.id };
  }
  if (giving || THANKS.test(said.raw)) return speak('gracias', npc.thanks);
  if (BYE.test(said.raw)) return speak('adios', npc.bye);
  // «Hablo con el sargento», sin decir de qué: saluda.
  const about = said.words.filter((w) => !STOP.has(w) && !verbOf(w) && !best(one(w), npc.keywords));
  if (HELLO.test(said.raw) || (speaking && !said.question && !about.length)) return speak('saludo', npc.greet);
  return speak('nada', npc.unknown);
}

// ------------------------------------------------------------------- entorno

/** «¿Qué hay en el techo?», «¿se oye algo?»: se contesta mirando. */
const LOOK = /^ ((y|pues|a ver|oye) )*(que (hay|se ve|veo|vemos)|hay (algo|alguien)|como (es|esta))\b/;

function surroundings(state: GameState, campaign: Campaign, said: Said, least = 0, does = false): Plan | null {
  const looking = LOOK.test(said.raw);
  if (!said.act && !looking && !does) return null;
  const senses = looking ? new Set([...said.senses, 'percibir', 'mirar']) : said.senses;
  const crowd = company(state, campaign).length > 0;
  const objects = said.act?.nouns.filter((n) => n.thing).length ?? 0;
  const ranked = campaign.improv
    .filter((d) => (!d.scenes || d.scenes.includes(state.campaign.sceneId)) && (d.company === undefined || d.company === crowd))
    .map((d) => {
      // Sin verbo reconocido («estornudo») solo valen las que van por palabras.
      if (!said.act && !looking && d.on.length) return { d, s: 0 };
      const verb = d.on.some((x) => senses.has(x));
      const thing = best(said, d.keywords);
      if (d.keywords.length ? !thing || thing < least : !verb || least) return { d, s: 0 };
      // La cosa está, pero se hace con ella algo inesperado: se cuenta si nada encaja mejor.
      if (d.on.length && !verb) return { d, s: d.scenes ? (thing >= 2 ? thing * 4 : 1.5) : 0 };
      // Mirar, tocar o coger algo que nadie ha descrito: mejor «no lo ves» que cambiar de tema.
      if (!d.keywords.length && objects && ['percibir', 'tocar', 'quitar'].some((f) => senses.has(f))) return { d, s: 0 };
      return { d, s: thing * 4 + (verb ? 2 : 0) + (d.scenes ? 1 : 0) + (d.company === undefined ? 0 : 0.5) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  const d = ranked[0]?.d;
  if (!d) return null;
  if (d.check) return { key: d.id, text: '', minutes: 0, ops: [], roll: d.id };
  return effect(state, d.id, d.result!);
}

const effect = (state: GameState, key: string, e: Effect): Plan => ({ key, text: variant(state, key, e.say), minutes: e.minutes, ops: (state.table.director.said[key] ?? 0) ? e.ops.filter((o) => o.op !== 'adjust' || o.stat !== 'stability') : e.ops });

/** Qué contestar a algo que el guion no contempla. `null`: que conteste el intérprete. */
export function plan(state: GameState, campaign: Campaign, me: string, text: string, u: Understanding): Plan | null {
  if (state.phase !== 'juego' || findInv(state, me).hp <= 0) return null;
  const said = read(state, me, text);
  const talk = converse(state, campaign, me, said, u);
  if (talk) return talk;
  if (u.kind === 'duda') return surroundings(state, campaign, said, 2);
  if (u.kind !== 'libre') return null;
  return surroundings(state, campaign, said, 0, u.hint !== undefined && !said.question && !/ (no|nunca|ni|sin) /.test(said.raw)) ?? anything(state, campaign, said, u.hint);
}

/** Último recurso: nadie previó esto, pero la mesa no se queda en silencio. */
function anything(state: GameState, campaign: Campaign, said: Said, hint: string | undefined): Plan | null {
  if (hint === undefined) return null;
  const seeking = said.act?.nouns.some((n) => n.thing) && ['percibir', 'quitar', 'abrir', 'coger', 'escuchar', 'girar'].some((f) => said.senses.has(f));
  const id = !said.act ? (said.question ? 'sin_respuesta' : '') : seeking ? 'no_esta' : 'cualquiera';
  const d = campaign.improv.find((x) => x.id === id)?.result;
  return d ? { ...effect(state, id, d), hint } : null;
}

/** Resultado de una acción improvisada una vez tirado el dado. */
export function rolled(state: GameState, campaign: Campaign, id: string, success: boolean): Plan | null {
  const c = campaign.improv.find((d) => d.id === id)?.check;
  return c ? effect(state, `${id}:${success ? 'exito' : 'fallo'}`, success ? c.exito : c.fallo) : null;
}

/** Aplica las consecuencias y lo cuenta en voz alta en el tablero. */
export function carryOut(state: GameState, campaign: Campaign, me: string, heard: string, p: Plan): GameState {
  if (p.roll) {
    const s = draft(requestFree(state, me, heard));
    s.table.requests.at(-1)!.improv = p.roll;
    return s;
  }
  let from = state;
  const spot = p.npc && campaign.talks.find((t) => t.id === p.npc)!.where.find((w) => w.scene === state.campaign.sceneId && w.element)?.element;
  const zone = spot ? currentScene(state, campaign).elements.find((e) => e.id === spot)?.zone : undefined;
  if (zone && currentBeat(state, campaign).exploration && zone !== state.table.zones[me]) {
    try {
      from = moveToken(state, campaign, me, zone);
    } catch {
      // Desde donde está también se le oye.
    }
  }
  const s = draft(from);
  pushLog(s, 'accion', `${findInv(s, me).name}: «${heard}».`);
  pushLog(s, 'narracion', stripSpeaker(p.text));
  applyOps(s, campaign, p.ops, me);
  const d = s.table.director;
  d.said[p.key] = (d.said[p.key] ?? 0) + 1;
  if (p.npc) d.talking[me] = p.npc;
  if (p.npc && p.mood) s.campaign.flags[moodKey(p.npc)] = p.mood;
  s.seq += 1;
  enqueue(s, line(`improvisado:${s.seq}`, { speech: speechOf(p.text, s, me) }));
  return p.minutes ? passTime(s, campaign, p.minutes) : s;
}
