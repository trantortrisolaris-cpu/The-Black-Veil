/** Letras, palabras y conjugaciones: lo que el intérprete necesita saber del español. */
import { IRREGULAR, NAME_ALIASES, NEAR_VERBS, NOUNS, VERBS } from './synonyms';

/** Minúsculas y sin tildes (la ñ se queda), letra por letra: mide lo mismo que el original. */
export function plain(text: string): string {
  let out = '';
  for (const c of text) {
    const l = c.toLowerCase();
    const p = l === 'ñ' ? l : l.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    out += p.length === c.length ? p : c;
  }
  return out;
}

// ------------------------------------------------------------------- nombres

/** Clave de un nombre: sin plural y sin «e» final («llaves» = «llave»). */
export function nounKey(w: string): string {
  let k = w;
  if (k.length > 3 && k.endsWith('s') && !/(is|us)$/.test(k)) k = k.slice(0, -1);
  if (k.length > 3 && k.endsWith('e')) k = k.slice(0, -1);
  if (k.endsWith('c')) k = `${k.slice(0, -1)}z`;
  return k;
}

const GROUPS = new Map<string, number[]>();
NOUNS.forEach((line, i) => {
  for (const w of line.split(' ')) {
    const k = nounKey(w);
    const g = GROUPS.get(k);
    if (g) g.push(i);
    else GROUPS.set(k, [i]);
  }
});

export const isNoun = (key: string): boolean => GROUPS.has(key);

/** «cajoncito» → «cajon», si la palabra sin diminutivo es conocida. */
export function undiminish(w: string, known: (key: string) => boolean): string {
  const m = /^(.{2,}?)(ec|c)?it([oa])s?$/.exec(w);
  if (!m) return w;
  return [m[1]! + m[3]!, m[1]!, `${m[1]!}e`].find((b) => known(nounKey(b))) ?? w;
}

// -------------------------------------------------------------------- verbos

export interface VerbForm {
  /** Infinitivo. */
  lemma: string;
  /** f: conjugado · i: infinitivo · g: gerundio · p: participio */
  type: 'f' | 'i' | 'g' | 'p';
}
const FORMS = new Map<string, VerbForm>();
const SENSE = new Map<string, { sense: string; family: string }>();

const add = (form: string, lemma: string, type: VerbForm['type'] = 'f') => {
  if (!FORMS.has(form)) FORMS.set(form, { lemma, type });
};

/** Último cambio de vocal de la raíz: cerr- → cierr-, cont- → cuent-, ped- → pid-. */
function changeVowel(root: string, change: string): string {
  const from = change === 'ue' ? /[ou](?=[^aeiou]*$)/ : /e(?=[^aeiou]*$)/;
  return root.replace(from, change);
}
/** La consonante final cambia delante de e/i (buscar → busque) o de a/o (coger → cojo). */
function soften(root: string, ar: boolean): string {
  if (ar) return root.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c');
  return root.replace(/([aeio])c$/, '$1zc').replace(/c$/, 'z').replace(/gu$/, 'g').replace(/g$/, 'j');
}

/** Tan cortos o tan raros que la regla daría «de», «se» o «esto»: solo valen sus formas propias. */
const NO_RULE = new Set(['ir', 'ver', 'ser', 'dar', 'oir', 'estar', 'haber']);

function conjugate(inf: string, change?: string): void {
  add(inf, inf, 'i');
  const end = inf.slice(-2);
  const root = inf.slice(0, -2);
  const strong = change ? changeVowel(root, change) : root;
  const ar = end === 'ar';
  const put = (r: string, endings: string, type?: VerbForm['type']) => endings.split(' ').forEach((e) => add(r + e, inf, type));
  if (inf !== 'hacer' && inf !== 'poder' && inf !== 'querer' && inf !== 'saber') put(inf, 'e as a emos eis an ia ias iamos iais ian');
  if (NO_RULE.has(inf)) return;
  if (ar) {
    put(strong, 'o as a an');
    put(root, 'amos ais ad e aste o asteis aron aba abas abamos abais aban');
    put(soften(strong, true), 'e es en');
    put(soften(root, true), 'emos eis e');
    put(root, 'ando', 'g');
    put(root, 'ado ada ados adas', 'p');
  } else {
    put(soften(strong, false), 'o a as an amos');
    put(soften(root, false), 'amos ais');
    put(strong, 'es e en');
    put(root, `${end === 'er' ? 'emos eis ed' : 'imos is id'} i iste io imos isteis ieron ia ias iamos iais ian iera`);
    const vowel = /[aeo]$/.test(root);
    put(root, vowel ? 'yendo' : 'iendo', 'g');
    put(root, 'ido ida idos idas', 'p');
  }
}

for (const [family, sense, list] of VERBS)
  for (const item of list.split(' ')) {
    const [inf, change] = item.split(':') as [string, string | undefined];
    if (!SENSE.has(inf)) SENSE.set(inf, { sense, family });
    // Las formas irregulares mandan sobre las que saldrían de la regla.
    for (const f of IRREGULAR[inf]?.split(' ') ?? []) add(f, inf, /(ido|erto|oto|ito|elto|esto|echo)$/.test(f) && !/^(pido|mido)$/.test(f) ? 'p' : /ndo$/.test(f) ? 'g' : 'f');
    conjugate(inf, change);
  }

/** Un infinitivo que solo usa el contenido («desdoblar», «desmontar») se conjuga como los regulares. */
export function learnVerb(inf: string): void {
  if (!/^[a-zñ]{2,}(ar|er|ir)$/.test(inf) || SENSE.has(inf) || FORMS.has(inf) || isNoun(nounKey(inf))) return;
  SENSE.set(inf, { sense: inf, family: '' });
  conjugate(inf);
}

const CLITIC = /(me|te|se|nos|os|lo|la|le|los|las|les)$/;
/** Palabras que parecen un verbo y no lo son. */
const NOT_VERBS = new Set('consulta fijo fija para vale sala vela escuela tela suela ala hola pero sobre entre como llama casa cara nada vino era sale media tabla vela cuenta copa traje puesto lado vista pista cama saco meta mesa modo solo parte medico calle uno una cable falta noche muestra pena lima corte cera'.split(' '));
/** …salvo que lleven delante o detrás algo que las delate; ver `verbOf`. */
const HOMOGRAPHS = new Set('sale llama saco cuenta falta calle parte muestra meta corte'.split(' '));

/** Verbo de una palabra, con o sin pronombres pegados («ábrelo», «examinándola»). */
export function verbOf(w: string): (VerbForm & { clitic?: boolean; homograph?: boolean }) | null {
  if (NOT_VERBS.has(w) && !HOMOGRAPHS.has(w)) return null;
  const f = FORMS.get(w);
  if (f) return HOMOGRAPHS.has(w) ? { ...f, homograph: true } : f;
  let r = w;
  for (let i = 0; i < 2 && CLITIC.test(r); i++) {
    r = r.replace(CLITIC, '');
    const g = FORMS.get(r) ?? FORMS.get(`${r}s`) ?? FORMS.get(r.replace(/([aei])$/, '$1d'));
    if (g && (r.length > 2 || /^(di|da|ve|id)$/.test(r)) && !isNoun(nounKey(w))) return { ...g, clitic: /[oaei]s?$/.test(w) && !/(me|te|se|os)$/.test(w) };
  }
  return null;
}
export const senseOf = (lemma: string) => SENSE.get(lemma);

const NEAR = new Map(NEAR_VERBS.flatMap(([a, b, n]) => [[`${a}|${b}`, n] as const, [`${b}|${a}`, n] as const]));

/** Parecido de dos verbos (0–1). */
export function verbSim(a: string, b: string): number {
  if (a === b) return 1;
  const [x, y] = [SENSE.get(a), SENSE.get(b)];
  if (!x || !y) return 0;
  if (x.sense === y.sense) return 0.93;
  return Math.max(NEAR.get(`${x.sense}|${y.sense}`) ?? 0, x.family && x.family === y.family ? 0.62 : 0);
}

// ------------------------------------------------------------------- parecido

/** Distancia de edición con tope. */
function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length]!;
}
export function closeness(a: string, b: string): number {
  const n = Math.max(a.length, b.length);
  if (!n || Math.abs(a.length - b.length) > n * 0.4) return 0;
  return 1 - distance(a, b) / n;
}

const SOUNDS = new Map<string, string>();
/** Cómo suena una palabra (española o inglesa) dicha por un hispanohablante. */
export function sound(w: string): string {
  let s = SOUNDS.get(w);
  if (s !== undefined) return s;
  s = w
    .replace(/^wr/, 'r')
    .replace(/ph/g, 'f')
    .replace(/sh|ch/g, 's')
    .replace(/[ao]w$/, 'o')
    .replace(/ou?$/, 'o')
    .replace(/ay|ey/g, 'ei')
    .replace(/ea|ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/w/g, 'u')
    .replace(/^[hj]/, '')
    .replace(/h/g, '')
    .replace(/qu|ck|k|q/g, 'k')
    .replace(/c(?=[ei])|z/g, 's')
    .replace(/c/g, 'k')
    .replace(/v/g, 'b')
    .replace(/n(?=[bp])/g, 'm')
    .replace(/y/g, 'i')
    .replace(/ll/g, 'l')
    .replace(/(.)\1/g, '$1');
  if (s.length > 3) s = s.replace(/e(s?)$/, '$1').replace(/mb$/, 'm');
  SOUNDS.set(w, s);
  return s;
}

/** Parecido de una palabra oída con un nombre propio (0–1). */
export function nameSim(heard: string, name: string): number {
  if (heard === name || NAME_ALIASES[name]?.includes(heard)) return 1;
  if (heard.length < 3) return 0;
  const [a, b] = [sound(heard), sound(name)];
  if (a === b) return 0.97;
  if (Math.min(a.length, b.length) < 3) return 0;
  return Math.max(closeness(a, b), closeness(heard, name));
}

const NOUN_SIMS = new Map<string, number>();
/** Parecido de dos nombres comunes por su clave (0–1). */
export function nounSim(a: string, b: string): number {
  if (a === b) return 1;
  const id = `${a}|${b}`;
  let s = NOUN_SIMS.get(id);
  if (s !== undefined) return s;
  const [x, y] = [GROUPS.get(a), GROUPS.get(b)];
  if (x && y) s = x.some((g) => y.includes(g)) ? 0.88 : 0;
  // Una palabra que sí existe no es una errata de otra: «cara» no es «carta».
  else if (Math.min(a.length, b.length) < 5) s = sound(a) === sound(b) && Math.min(a.length, b.length) > 2 ? 0.9 : 0;
  else {
    const c = Math.max(closeness(a, b), closeness(sound(a), sound(b)));
    s = c >= 0.8 ? c * 0.95 : 0;
  }
  if (NOUN_SIMS.size > 20000) NOUN_SIMS.clear();
  NOUN_SIMS.set(id, s);
  return s;
}
