/** Dados dictados: «cuarenta y siete», «un cien», «doble cero», «un ochenta y un cinco». */
import { SKILLS, statLabel, type StatId } from '../rules/skills';
import { plain } from './text';

const UNITS: Record<string, number> = { cero: 0, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 };
const FIXED: Record<string, number> = {
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100,
};
/** Palabras que acompañan a una tirada sin decir nada más. */
const AROUND = new Set(
  'he me ha han salido sacado saco sale sacar tirado tiro toca un una unos el la los y de en con a dado dados resultado resultados tirada numero numeros es son era pues bueno creo que suerte mala buena justo ay uf bien mal toma vaya otro otra primero segundo mi mis tengo total exactamente porciento por cierto eh ah oh madre mia dios solo ya ahora ni mas menos no perdona perdon digo espera ventaja penalizacion uno dos'.split(' '),
);
const CUE = /\b(he sacado|me ha salido|ha salido|saco un|sale un|he tirado|en (el|los) dados?|la tirada|mi tirada|el resultado|el dado)\b/;

export interface Dice {
  numbers: number[];
  stat?: StatId;
}

/** Números de la frase, o null si no parece una tirada. */
export function readDice(text: string, stats: StatId[], two: boolean): Dice | null {
  let s = ` ${plain(text).replace(/[^a-z0-9ñ ]+/g, ' ')} `.replace(/\s+/g, ' ');
  let stat: StatId | undefined;
  for (const id of stats) {
    const words = plain(id in SKILLS || id ? statLabel(id) : '').replace(/[^a-zñ ]+/g, ' ').split(' ').filter((w) => w.length > 3);
    if (words.some((w) => s.includes(` ${w} `))) {
      stat = id;
      for (const w of words) s = s.replace(` ${w} `, ' ');
      break;
    }
  }
  s = s.replace(/ (doble cero|cero cero|dos ceros|00) /g, ' cien ');
  const t = s.trim().split(' ');
  const numbers: number[] = [];
  let rest = 0;
  for (let i = 0; i < t.length; i++) {
    const w = t[i]!;
    if (/^\d{1,3}$/.test(w)) {
      numbers.push(Number(w) === 0 ? 100 : Number(w));
      continue;
    }
    if (w in FIXED) {
      let n = FIXED[w]!;
      if (n >= 20 && n < 100 && n % 10 === 0) {
        // «cuarenta y siete», «cuarenta siete»; con dos dados «un ochenta y un cinco» son dos números.
        const j = t[i + 1] === 'y' ? i + 2 : i + 1;
        const k = !two && t[j] === 'un' ? j + 1 : j;
        const u = UNITS[t[k] ?? ''];
        if (u && u > 0) {
          n += u;
          i = k;
        }
      }
      numbers.push(n);
      continue;
    }
    if (w === 'cero') {
      const u = UNITS[t[i + 1] ?? ''];
      if (u) i++;
      numbers.push(u || 100);
      continue;
    }
    if (w in UNITS && !(w === 'dos' && /^(dados|numeros)$/.test(t[i + 1] ?? ''))) {
      numbers.push(UNITS[w]!);
      continue;
    }
    if (!AROUND.has(w)) rest++;
  }
  if (!numbers.length || (rest && !(CUE.test(s) && rest < 3))) return null;
  // Decenas y unidades dichas por separado: «40 y 7».
  if (!two && numbers.length === 2 && numbers[0]! % 10 === 0 && numbers[0]! < 100 && numbers[1]! < 10) return { numbers: [numbers[0]! + numbers[1]!], stat };
  return { numbers, stat };
}
