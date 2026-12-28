/**
 * De una frase hablada a cláusulas: qué verbos lleva, sobre qué recae y si en
 * realidad es una negación, una condición, algo ya pasado o cosa de otra persona.
 */
import { FILLERS, IDIOMS, STOP, TITLES } from './synonyms';
import { isNoun, nameSim, nounKey, plain, senseOf, undiminish, verbOf, type VerbForm } from './text';

export interface Verb {
  lemma: string;
  neg: boolean;
  type: VerbForm['type'];
  /** Peso: 1 el principal; menos los que dependen de otro («convencer… de que abra»). */
  weight: number;
}
export interface Noun {
  w: string;
  key: string;
  /** 1 = objeto principal; menos cuanto más de pasada se nombra. */
  role: number;
  /** «en el cajón», «entre los papeles»: es donde pasa. */
  place?: boolean;
  /** Se nombró con artículo, preposición o tras un verbo: es una cosa, no un adverbio suelto. */
  thing: boolean;
}
export interface Clause {
  verbs: Verb[];
  nouns: Noun[];
  /** Lleva un verbo que no conocemos: lo nombrado orienta, pero hay que preguntar. */
  odd: boolean;
  /** Lleva «lo», «la»…: el objeto se dijo antes. */
  pronoun: boolean;
  /** No pide nada: condición, pasado o acción de otro investigador. */
  inert?: 'condicion' | 'pasado' | 'otro' | 'aplazado';
  /** Investigador que haría la acción, si no es quien habla. */
  other?: string;
}
export interface Person {
  id: string;
  /** Palabras de su nombre, sin tildes. */
  names: string[];
}

const SOFT = new Set(['y', 'e', 'luego', 'despues', 'entonces', 'pero', 'sino', 'mientras', 'ademas', ',']);
const NEG = new Set(['no', 'ni', 'nunca', 'jamas', 'tampoco']);
const STRONG_DET = new Set('el un una unos unas al del mi mis su sus tu tus nuestro nuestra este esta estos estas ese esa esos esas aquel aquella cada otro otra algun alguna'.split(' '));
const WEAK_DET = new Set(['la', 'los', 'las']);
const PREP = new Set('a al de del con en por sobre bajo contra desde hacia hasta para entre tras dentro fuera detras debajo junto encima delante'.split(' '));
const PLACE = new Set(['en', 'entre', 'dentro', 'por', 'sobre', 'bajo', 'detras', 'debajo']);
const NOUN_FIRST = new Set('nota marco copia sello cuadro vela carta llamada firma marca'.split(' '));

/** Matizan a otro nombre («detrás del marco», «dentro del cajón»): solos no son nada. */
const PLACES = new Set(['detras', 'dentro', 'debajo', 'fuera']);

/** Texto limpio: sin tildes ni muletillas y con los giros hechos cambiados por su verbo. */
export function prepare(text: string): string {
  let s = ` ${plain(text.replace(/(^|[^\p{L}])sí(?=$|[^\p{L}])/giu, '$1 '))} `.replace(/[^\p{L}\p{N}\s]+/gu, ' , ').replace(/\s+/g, ' ');
  s = s.replace(FILLERS, ' ').replace(/\s+/g, ' ');
  for (const [re, to] of IDIOMS) s = s.replace(re, to).replace(/\s+/g, ' ');
  // «té» sin tilde es un pronombre.
  s = s.replace(/\b(el|del|al|un|su|mi|este|ese|de) te\b/g, '$1 infusion');
  return s.replace(/\bbajo (?=(a|al|por|hasta|las) )/g, 'bajar ').trim();
}

const PARSED = new Map<string, Clause[]>();
/** Como `parse`, para textos del contenido (siempre los mismos). */
export function parseContent(text: string): Clause[] {
  let c = PARSED.get(text);
  if (!c) PARSED.set(text, (c = parse(prepare(text))));
  return c;
}

export function parse(prepared: string, known: (key: string) => boolean = () => false, others: Person[] = []): Clause[] {
  const t = prepared.split(' ').filter(Boolean);
  let hints: string[] = [];
  /** Los matices van detrás de los nombres. */
  const close = () => {
    // «Busco su nombre en los expedientes»: lo que cuenta es dónde se busca.
    const where = c?.nouns.findIndex((n) => n.place) ?? -1;
    if (where > 0 && c.verbs.some((v) => v.weight === 1 && senseOf(v.lemma)?.sense === 'registrar')) {
      const [n] = c.nouns.splice(where, 1);
      for (const x of c.nouns) Object.assign(x, { role: Math.min(x.role, 0.45), thing: false });
      c.nouns.unshift({ ...n!, role: 1 });
    }
    for (const w of hints) c.nouns.push({ w, key: w.startsWith('~') ? w : nounKey(w), role: 0.5, thing: false });
    hints = [];
  };
  const nounish = (w: string) => known(nounKey(w)) || isNoun(nounKey(w));
  const out: Clause[] = [];
  let c!: Clause, neg = false, sinceNeg = false, sub = false, modal = false, prep = '', det: '' | 'strong' | 'weak' = '', conj = false;
  const open = (inert?: Clause['inert']) => {
    close();
    c = { verbs: [], nouns: [], pronoun: false, odd: false, ...(inert ? { inert } : {}) };
    out.push(c);
    sub = modal = conj = false;
    prep = det = '';
    neg = sinceNeg;
    sinceNeg = false;
  };
  open();
  const main = () => c.verbs.some((v) => v.weight === 1 && senseOf(v.lemma)?.sense !== 'usar');
  /** ¿Hay un verbo de aquí al siguiente corte? */
  const verbAhead = (from: number) => {
    for (let j = from; j < t.length && !SOFT.has(t[j]!); j++) {
      const v = verbOf(t[j]!);
      if (v && !STOP.has(t[j]!) && v.type !== 'p' && !STRONG_DET.has(t[j - 1]!) && !(nounish(t[j]!) && (WEAK_DET.has(t[j - 1]!) || PREP.has(t[j - 1]!)))) return true;
    }
    return false;
  };

  for (let i = 0; i < t.length; i++) {
    const w = t[i]!;
    const next = t[i + 1] ?? '';
    if (SOFT.has(w) && !(w === 'despues' && next === 'de')) {
      if ((c.verbs.length || c.nouns.length || c.inert) && verbAhead(i + 1)) open();
      else conj = c.nouns.length > 0;
      if (w === 'pero' || w === 'sino') neg = false;
      continue;
    }
    // «Que nadie toque nada».
    if (NEG.has(w) || (w === 'nadie' && !main())) {
      neg = sinceNeg = true;
      continue;
    }
    // «sin tocar nada», «antes de irnos», «en vez de llamar»: eso no es lo que se hace.
    if ((w === 'sin' && verbOf(next)?.type === 'i') || (['antes', 'despues', 'vez', 'lugar'].includes(w) && next === 'de' && verbOf(t[i + 2] ?? '')?.type === 'i')) {
      open('aplazado');
      continue;
    }
    if (w === 'si' || w === 'cuando' || w === 'aunque' || w === 'mientras') {
      if (next === ',') continue;
      if (main()) sub = true;
      else c.inert ??= 'condicion';
      continue;
    }
    if (w === 'porque' || w === 'quien' || w === 'quienes') {
      sub = true;
      continue;
    }
    if (w === 'que') {
      if (main()) sub = true;
      continue;
    }
    const v = STOP.has(w) ? null : verbOf(w);
    if (w === 'para') {
      const going = c.verbs.some((x) => senseOf(x.lemma)?.family === 'ir' && !x.neg);
      if (next === 'que') sub = true;
      else if (going && verbOf(next)?.type === 'i') open();
    }
    if (STRONG_DET.has(w)) det = 'strong';
    if (WEAK_DET.has(w)) {
      det = 'weak';
      const n = verbOf(next);
      if (n && n.type !== 'p' && !nounish(next)) c.pronoun = true;
      continue;
    }
    if (w === 'lo' || w === 'le' || w === 'les') {
      if (w === 'lo') c.pronoun = true;
      continue;
    }
    if (PREP.has(w)) {
      if (PLACES.has(w)) hints.push(w);
      prep = w;
      continue;
    }
    if (det === 'strong' && STRONG_DET.has(w)) continue;
    if (/^\d+$/.test(w) || w.length < 2) continue;

    const other = others.find((p) => p.names.some((n) => nameSim(w, n) >= 0.9));
    if (other) {
      if (!main() && !['a', 'al', 'con', 'de', 'del', 'para'].includes(prep)) {
        c.inert = 'otro';
        c.other = other.id;
      }
      prep = det = '';
      continue;
    }

    const asNoun = !v || (det === 'strong' && (nounish(w) || v.type !== 'i')) || (nounish(w) && main() && v.type === 'f' && !c.pronoun) || (det === 'weak' && nounish(w)) || (nounish(w) && ((prep !== '' && prep !== 'a') || NOUN_FIRST.has(w)));
    if (v && !asNoun) {
      const s = senseOf(v.lemma)!;
      if (v.clitic) c.pronoun = true;
      if (v.type === 'p') {
        det = '';
        if (c.nouns.length) hints.push(`~${v.lemma}`); // «restos quemados»
        continue;
      }
      if (s.sense === 'ser') {
        if (v.lemma === 'haber' && !main() && next && verbOf(next)?.type === 'p' && !/decidido|pensado/.test(next)) c.inert ??= 'pasado';
        if (/^(estaba|habia|era)/.test(w) && !main()) c.inert ??= 'pasado';
        prep = det = '';
        continue;
      }
      const after = verbOf(t[i + 2] ?? '');
      const aux =
        s.sense === '@modal' ||
        (['ir', 'volver', 'probar', 'poner', 'pasar', 'atrever'].includes(v.lemma) && next === 'a' && after?.type === 'i') ||
        (['seguir', 'continuar', 'ir', 'andar'].includes(v.lemma) && verbOf(next)?.type === 'g');
      if (['dejar', 'evitar', 'parar', 'pasar', 'acabar', 'terminar'].includes(v.lemma) && next === 'de' && after?.type === 'i') {
        neg = sinceNeg = v.lemma !== 'acabar' && v.lemma !== 'terminar' ? !neg : true;
        continue;
      }
      if (aux) {
        if (main() && !sub && v.type === 'f' && s.sense === '@modal') open();
        modal = true;
        prep = det = '';
        continue;
      }
      const light = s.sense === 'usar';
      const going = c.verbs.some((x) => senseOf(x.lemma)?.family === 'ir');
      // Dos verbos conjugados seguidos sin nexo: el dictado se come las comas.
      if (main() && !sub && !light && (v.type === 'f' ? !modal : going && v.type === 'i' && (prep === 'a' || prep === 'para'))) open();
      c.verbs.push({ lemma: v.lemma, type: v.type, neg, weight: main() ? 0.6 : 1 });
      if (sub) c.verbs[c.verbs.length - 1]!.weight = 0.5;
      sinceNeg = false;
      modal = false;
      prep = det = '';
      conj = false;
      continue;
    }
    // Lo demás es un nombre o no cuenta.
    if (STOP.has(w) && !v) {
      if (!STRONG_DET.has(w)) det = '';
      continue;
    }
    if (TITLES[w] && (!nounish(w) || (w !== 'inspector' && next && !STOP.has(next) && !SOFT.has(next) && !verbOf(next)))) {
      det = 'strong';
      continue;
    }
    if (/mente$/.test(w)) continue;
    if (!v && !nounish(w) && !det && !prep && !c.nouns.length && !main() && !conj && (i === 0 || STOP.has(t[i - 1]!) || SOFT.has(t[i - 1]!)) && next && (STRONG_DET.has(next) || WEAK_DET.has(next) || PREP.has(next))) {
      c.odd = true;
      continue;
    }
    const base = undiminish(w, (k) => known(k) || isNoun(k));
    const n = c.nouns.length;
    let role = n === 0 ? 1 : conj ? c.nouns[n - 1]!.role : prep === 'de' || prep === 'del' ? 0.85 : prep === 'a' || prep === 'al' ? 0.9 : prep === '' ? 0.75 : 0.6;
    if (n === 0 && prep === 'con' && !main()) role = 0.9;
    if (sub) role *= n === 0 ? 0.8 : 0.6;
    c.nouns.push({ w: base, key: nounKey(base), role, ...(PLACE.has(prep) ? { place: true } : {}), thing: det !== '' || prep !== '' || nounish(base) || (main() && n === 0) });
    prep = det = '';
  }
  close();
  // Un trozo sin verbo antes de otro con verbo es su objeto: «la foto, la miro».
  for (let i = 0; i + 1 < out.length; i++) {
    const [a, b] = [out[i]!, out[i + 1]!];
    if (!a.verbs.length && !a.inert && a.nouns.length && !b.nouns.length) {
      b.nouns = a.nouns;
      out.splice(i--, 1);
    }
  }
  return out.filter((x) => x.verbs.length || x.nouns.length || x.inert);
}

