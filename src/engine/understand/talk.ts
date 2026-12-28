/** Entre jugadores: notas, pistas que se enseñan, y preguntas a la mesa. */
import type { Campaign } from '../narrative/campaign';
import { getClue, investigatorName } from '../narrative/campaign';
import type { GameState } from '../state/schema';
import { parse, parseContent, prepare, type Person } from './parse';
import { EVERYONE, personAt } from './people';
import { nameSim, nounSim, plain } from './text';
import type { Candidate, Understanding } from './types';

const CONNECT =
  /^[\s,:;.«"']*(?:que (?:diga|dice|ponga|pone|se lea|leas?)(?: que)?|diciendo(?:le)?(?: que)?|donde (?:pone|diga|dice|ponga)(?: que)?|con (?:el texto|el mensaje|la frase|el siguiente texto)|en secreto|en privado|en voz baja|al oido|muy bajito|bajito|a escondidas|con disimulo|disimuladamente|sin que (?:nadie|los demas) (?:se enteren?|lo vean?|se den? cuenta)|y le (?:digo|pongo|escribo)(?: que)?|dice|pone|texto|que)(?=$|[\s,:;.])/;

/** Quita «que diga», «diciendo que», los dos puntos… y pone la mayúscula. */
function body(raw: string): string {
  let s = raw;
  for (let m = CONNECT.exec(plain(s)); m && m[0].length; m = CONNECT.exec(plain(s))) s = s.slice(m[0].length);
  s = s.replace(/^[\s,:;.«"'–—-]+/, '').replace(/[\s»"']+$/, '').replace(/\s+/g, ' ');
  return s ? s[0]!.toUpperCase() + s.slice(1) : '';
}

const GIVE = /\b(pas|mand|envi|escrib|entreg|d(?:oy|ar|ale|arle|amos|e)\b|dej|hag|hac|haz|redact|desliz)\w*/;
const PAPER = /\b(una |un |otra |otro |la |esta |este |el )?(notitas?|notas?|mensajitos?|mensajes?|papelitos?|recados?)\b/;
const WHISPER = /\b(susurr\w+|cuchiche\w+|(?:dig|dec|dic|di|cuent|coment)\w*(?= .*\b(?:en secreto|al oido|en privado|en voz baja|a escondidas|bajito)\b)|dile|diles|escrib(?:o|ir|imos|irle|ele)|mandale|enviale|avisa|avisale|adviertele|advierte)\b/;
const SAY = /\b(digo|decir|decirle|decimos|cuento|contarle|comento|comentarle|pido|pedirle|aviso|advierto|recuerdo|propongo|ordeno|sugiero)\b/;

export const noteCandidate = (state: GameState, to: string, text: string): Candidate => ({
  id: `nota:${to}:${text}`,
  label: `Pasar una nota a ${investigatorName(state, to)}: «${text}»`,
  move: { do: 'nota', to, text },
  score: 1,
});

/** «Le paso una nota a Eleanor: no te fíes del inspector». */
export function readNote(state: GameState, people: Person[], who: string, raw: string): Understanding | null {
  const text = raw.normalize('NFC');
  const s = plain(text);
  const paper = PAPER.exec(s);
  const give = GIVE.exec(s);
  const starts = /^\s*(?:una |otra )?(?:nota|mensaje|recado|susurro) (?:para|a) /.test(s);
  const whisper = WHISPER.exec(s);
  const say = SAY.exec(s);
  if (/\b(no|sin|nunca)\b (?:\w+ ){0,2}$/.test(s.slice(0, Math.min(give?.index ?? 1e9, whisper?.index ?? 1e9, say?.index ?? 1e9)))) return null;
  const writes = Boolean(paper && (starts || (give && give.index < paper.index)));
  if (!writes && !whisper && (!say || /\blo (de|del|que)\b/.test(s))) return null;
  const from = starts ? 0 : writes ? Math.min(paper!.index, 1e9) : (whisper ?? say)!.index;

  // Primer «a…» o «para…» seguido de alguien de la mesa.
  let to: { id: string; length: number } | null = null;
  let after = -1;
  let first = -1;
  for (const m of s.slice(from).matchAll(/\b(?:a|al|para|con) (?=[a-zñ])/g)) {
    const at = from + m.index + m[0].length;
    if (first < 0) first = at;
    to = personAt(state, people, s.slice(at));
    if (to) {
      after = at + to.length;
      break;
    }
    if (writes && EVERYONE.test(s.slice(at))) return { kind: 'imposible', reply: 'Una nota va de una mano a otra. Di para quién es: solo una persona.' };
  }
  const definite = writes && /^(la|esta|el|este) /.test(paper![0]);
  if (!to) {
    if (!writes || definite || (!starts && !/\b(una|un|otra|otro) $/.test(s.slice(0, paper!.index + (paper![1]?.length ?? 0))))) return null;
    const names = state.investigators.filter((i) => i.id !== who).map((i) => i.name);
    return { kind: 'imposible', reply: `¿Para quién es la nota? Puede ser para ${names.slice(0, -1).join(', ')} o ${names.at(-1)}.` };
  }
  const said = body(text.slice(after));
  if (definite && said.split(' ').length < 2) return null; // «le paso la nota a Eleanor» es enseñarle la nota
  if (to.id === who) return writes || whisper ? { kind: 'imposible', reply: 'Eso ya lo sabes: la nota sería para ti.' } : null;
  const name = investigatorName(state, to.id);
  // El texto puede ir antes que el nombre: «una nota que diga cuidado a Eleanor».
  let message = said;
  if (!message && writes && first > 0) message = body(text.slice(paper!.index + paper![0].length, after - to.length).replace(/\s(a|al|para)\s+$/i, ''));
  if (!message) {
    if (!writes && !whisper) return null;
    return { kind: 'imposible', reply: `¿Qué debe decir la nota? Dilo todo seguido: «Nota para ${name}: …».` };
  }
  const c = noteCandidate(state, to.id, message);
  // «Le digo a Eleanor que…» puede ser hablar en la mesa: se pregunta antes de escribirlo.
  if (!writes && !whisper) return { kind: 'duda', options: [{ ...c, score: 0.6 }], reply: `Si es para que lo oiga todo el mundo, dilo en voz alta. Si es un secreto, te hago la nota.` };
  return { kind: 'hacer', candidate: c };
}

export const showCandidate = (state: GameState, campaign: Campaign, clue: string, to: string | null, score = 1): Candidate => ({
  id: `mostrar:${clue}:${to ?? '*'}`,
  label: `Enseñar «${getClue(campaign, clue).name}» a ${to ? investigatorName(state, to) : 'todo el grupo'}`,
  move: { do: 'mostrar', clue, to },
  score,
});

const SHOW = /\b(muestr\w+|mostr\w+|enseñ\w+|compart\w+|(?:dej|deje)\w* (?:ver|leer|mirar)|pas(?:o|ar|arle|amos|ale)|entreg\w+|doy|dar|darle|dale|cuent\w+|cont(?:ar|arle|arles|amos)|expli\w+|pongo en comun|poner en comun|digo|decir|decirle|decirles)\b/;
/** Con estos verbos no basta el verbo: hace falta que lo nombrado sea una pista. */
const WEAK_SHOW = /^(pas|entreg|doy|dar|dale|digo|dec|expli)/;

export const known = (state: GameState, who: string): string[] => Object.entries(state.evidence).filter(([, e]) => e.knownBy.includes(who)).map(([id]) => id);

/** «Le enseño la llave a Arthur», «comparto lo de la taza con el grupo». */
export function readShow(state: GameState, campaign: Campaign, people: Person[], who: string, raw: string): Understanding | null {
  const s = plain(raw);
  const verb = SHOW.exec(s);
  if (!verb || /\b(no|sin|nunca)\b(?: \w+){0,2} ?$/.test(s.slice(0, verb.index))) return null;
  const weak = WEAK_SHOW.test(verb[0]);

  let to: string | null | undefined;
  let rest = s.slice(verb.index + verb[0].length);
  for (const m of rest.matchAll(/(?:^|\s)(?:a|al|con|para|entre) (?=[a-zñ])/g)) {
    const at = m.index + m[0].length;
    const p = personAt(state, people, rest.slice(at));
    const all = EVERYONE.exec(rest.slice(at));
    if (!p && !all) continue;
    to = p ? p.id : null;
    rest = `${rest.slice(0, m.index)} ${rest.slice(at + (p ? p.length : all![0].length))}`;
    break;
  }
  const mine = known(state, who);
  const nouns = parse(prepare(rest))
    .flatMap((c) => c.nouns)
    .filter((n) => !/^(pista|prueb|indici|secret)/.test(n.key));
  const ranked = mine
    .map((id) => {
      const words = parseContent(getClue(campaign, id).name).flatMap((c) => c.nouns);
      let sc = 0;
      nouns.forEach((n, i) => {
        words.forEach((w, j) => {
          const sim = Math.max(nounSim(n.key, w.key), /^[a-z]/.test(w.w) && nameSim(n.w, w.w) > 0.85 ? 0.95 : 0);
          sc += sim * (i === 0 ? 0.7 : 0.25) * (j === 0 ? 1 : 0.75);
        });
      });
      return { id, sc: Math.min(1, sc) };
    })
    .filter((x) => x.sc >= 0.45)
    .sort((a, b) => b.sc - a.sc);
  const vague = /\b(lo que (he|hemos|se|sabemos)|todo lo que|mis? pistas?|la pista|las pistas|lo (encontrado|descubierto))\b/.test(rest);

  if (to === undefined) {
    // Sin destinatario conocido puede ser a un personaje: eso lo resuelve el guion.
    if (weak || !ranked.length || /\b(a|al) [a-z]/.test(rest)) return null;
    const id = ranked[0]!.id;
    const others = state.investigators.filter((i) => i.id !== who && !state.evidence[id]!.knownBy.includes(i.id));
    if (!others.length) return { kind: 'imposible', reply: 'Eso ya lo conoce toda la mesa.' };
    return { kind: 'duda', options: [showCandidate(state, campaign, id, null, 0.6), ...others.slice(0, 2).map((i) => showCandidate(state, campaign, id, i.id, 0.5))], reply: '¿A quién se lo enseñas?' };
  }
  if (to === who) return null;
  const fresh = (id: string) => (to === null ? state.investigators.some((i) => !state.evidence[id]!.knownBy.includes(i.id)) : !state.evidence[id]!.knownBy.includes(to!));
  if (!ranked.length) {
    if (vague || (!nouns.length && !weak)) {
      const news = mine.filter(fresh);
      if (!news.length) return { kind: 'imposible', reply: mine.length ? 'No tienes nada que no sepan ya.' : 'Todavía no tienes nada que enseñar.' };
      if (news.length === 1) return { kind: 'hacer', candidate: showCandidate(state, campaign, news[0]!, to) };
      return { kind: 'duda', options: news.slice(-3).map((id) => showCandidate(state, campaign, id, to!, 0.5)), reply: '¿Cuál de tus pistas?' };
    }
    return weak || /^cuent|^cont/.test(verb[0]) ? null : { kind: 'imposible', reply: 'No tienes nada así que enseñar.' };
  }
  const near = ranked.filter((x) => ranked[0]!.sc - x.sc < 0.12 && fresh(x.id));
  if (!fresh(ranked[0]!.id) && !near.length) return { kind: 'imposible', reply: to === null ? 'Eso ya lo conoce toda la mesa.' : `${investigatorName(state, to)} ya lo sabe.` };
  if (near.length > 1) return { kind: 'duda', options: near.slice(0, 3).map((x) => showCandidate(state, campaign, x.id, to!, x.sc)), reply: '¿Cuál de estas pistas?' };
  return { kind: 'hacer', candidate: showCandidate(state, campaign, near[0]?.id ?? ranked[0]!.id, to) };
}

type About = Extract<Candidate['move'], { do: 'consulta' }>['about'];
export const QUESTIONS: Record<About, string> = {
  opciones: '¿Qué puedo hacer?',
  lugar: '¿Dónde estoy?',
  pistas: '¿Qué pistas tengo?',
  estado: '¿Cómo estoy?',
  repetir: 'Repítelo',
  hora: '¿Qué hora es?',
};
const ASKS: [About, RegExp][] = [
  ['repetir', /^(me lo |lo |te |nos lo )?(puedes |podrias |podeis )?(repet\w+|repit\w+)\b|^(que|como) (has|ha|habeis) dicho\b|^(que|como) (decias|dices|dijiste)\b|^(no (te |lo |me |le )?(he )?(oido|entendido|enterado|entiendo|escuchado|oigo)( bien| nada)?)$|^(otra vez|como|que|dilo otra vez|dimelo otra vez|lee eso otra vez|vuelve a (decirlo|leerlo|contarlo).*)$/],
  ['hora', /^(que hora (es|sera|tenemos|son)|que hora es ya|(me )?(dices|dime|puedes decirme|sabes|miro) (que|la) hora( es)?|la hora|hora|que horas son|cuanto tiempo (ha pasado|llevamos|queda).*|miro (la hora|mi reloj( de bolsillo)?))$/],
  ['pistas', /^(cuales son |dime |ver |enseñame |repasa\w* |repaso |veo |miro |leeme )?(que |las |mis |nuestras )?(pistas|pruebas|indicios)( (tengo|tenemos|hay|he encontrado|hemos encontrado|llevo|llevamos))?( hasta ahora| ya)?$|^que (se|sabemos|he descubierto|hemos descubierto|he encontrado|hemos encontrado|he averiguado|hemos averiguado|tenemos|conozco)( hasta (ahora|el momento)| de momento| ya)?$|^que pistas\b/],
  ['estado', /^(como (estoy|me encuentro|me siento|ando|voy|estoy de (salud|vida|estabilidad)))\b.{0,20}$|^(cuanta|que|mi) (salud|vida|estabilidad|cordura)( me queda| tengo| tiene mi personaje)?$|^cuant(a|os|as) (vidas?|puntos|heridas).*$|^(estoy|sigo) (herid[oa]|bien|viv[oa]|mal)$|^(mi estado|mis puntos|mi ficha|que llevo encima|que (objetos )?(tengo|llevo) encima|que llevo)$/],
  ['lugar', /^(donde (estoy|estamos|me encuentro|nos encontramos|esta todo el mundo)|que (sitio|lugar) es este|que (hay|veo|vemos|ves|tengo)( (por )?aqui| cerca| alrededor| a mi alrededor| delante| en (la habitacion|el cuarto|la sala|este sitio|esta habitacion|esta sala))?|como es (este sitio|esta habitacion|la habitacion|el sitio|esto)|describe\w*( (el sitio|el lugar|la habitacion|la sala|la escena|esto|lo que veo|donde estamos))?|(miro|mirar|observo|observar|inspecciono|examino|echo un vistazo|echar un vistazo|doy una vuelta|miramos|echamos un vistazo|recorro con la mirada)( (alrededor|a mi alrededor|la habitacion|el lugar|el sitio|el cuarto|la sala|la estancia|el entorno|por ahi|por aqui|todo|en general|a ver que hay|a los lados))?)$/],
  ['opciones', /^(que (puedo|podemos|podria|podriamos) hacer|que (hago|hacemos)|que (opciones|acciones|cosas) (tengo|tenemos|hay|puedo hacer)|(y )?ahora que( hago| hacemos)?|no se (que|muy bien que|bien que) hacer|(necesito |dame )?(una )?(ayuda|ayudame|pista)|opciones|que se puede hacer|que me (propones|sugieres|recomiendas)|estoy (perdido|perdida|atascado|atascada)|por donde (empiezo|empezamos|sigo|seguimos))( (aqui|ahora|entonces|desde aqui|en este sitio|con esto))*$/],
];

/** Preguntas que se contestan sin que pase nada en la partida. */
export function readAsk(raw: string): About | null {
  const s = plain(raw)
    .replace(/[^a-zñ0-9 ]+/g, ' ')
    .replace(/\b(por favor|porfa|oye|a ver|pues|bueno|eh+|mm+|master|narrador|vale|entonces|yo|es que|exactamente|perdona|perdon|espera|eso|esto ultimo|lo ultimo)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s && /\brepi|\beso\b/.test(plain(raw))) return 'repetir';
  return ASKS.find(([, re]) => re.test(s))?.[0] ?? null;
}

export const askCandidate = (about: About): Candidate => ({ id: `consulta:${about}`, label: QUESTIONS[about], move: { do: 'consulta', about }, score: 1 });
