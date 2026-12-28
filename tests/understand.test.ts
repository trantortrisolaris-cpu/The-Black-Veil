import { describe, expect, it, vi } from 'vitest';
import { draft } from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { candidates, understand } from '../src/engine/understand';
import { sound, verbOf } from '../src/engine/understand/text';
import { applyPlayerIntent } from '../src/engine/table/intents';
import { campaign, playingGame } from './helpers';
import { CHATTER, CONTROL, CONTROL_2, CONTROL_3, TUNING, type Situation } from './understand.corpus';
import { describeResult, lint, report, show, situation } from './understand.helpers';

const say = (s: GameState | Situation, text: string, alternatives: string[] = [], who = 'shaw') => understand(typeof s === 'string' ? situation(s) : s, campaign, who, text, alternatives);
const did = (s: GameState | Situation, text: string, alternatives?: string[]) => {
  const u = say(s, text, alternatives);
  return u.kind === 'hacer' ? show(u.candidate) : u.kind;
};
// Miles de frases: en una máquina ocupada tardan más de los 5 s de costumbre.
vi.setConfig({ testTimeout: 30_000 });
const ALL: Situation[] = ['llegada', 'entrada', 'escritorio', 'registro', 'inspector', 'final', 'telefono', 'dado', 'dado2', 'susto'];

describe('corpus', () => {
  for (const [name, cases, atLeast] of [['Afinado', TUNING, 0.95], ['Control 1', CONTROL, 0.95], ['Control 2', CONTROL_2, 0.93], ['Control 3', CONTROL_3, 0.8]] as const)
    it(name, () => {
      const r = report(name, cases);
      console.info(r.text);
      if (process.env.VERBOSE) for (const x of r.all) if (x.verdict !== 'acierto') console.info(`${x.verdict} [${x.where}] «${x.phrase}» quería ${x.expected}, dio ${x.got}`);
      expect(r.all.filter((x) => x.verdict === 'grave')).toEqual([]);
      expect(r.count('acierto') / r.all.length).toBeGreaterThanOrEqual(atLeast);
    });

  it('la charla de la mesa no ejecuta nada', () => {
    const bad: string[] = [];
    for (const w of ALL)
      for (const p of CHATTER) {
        const u = say(w, p);
        if (u.kind === 'hacer' && u.candidate.move.do !== 'consulta') bad.push(`${w}: ${p} → ${describeResult(u)}`);
      }
    expect(bad).toEqual([]);
  });

  it('las keywords del Capítulo I llevan a su acción', () => {
    const r = lint(campaign, (id) => id === 'despacho_wren');
    console.info(r.text);
    expect(r.lines).toEqual([]);
  });

  // Para quien escribe contenido: PALABRAS=1 npx vitest run tests/understand.test.ts
  it.runIf(process.env.PALABRAS)('repaso de keywords de toda la campaña', () => {
    const r = lint(campaign);
    console.info([...r.lines, r.text].join('\n'));
  });
});

describe('secretos', () => {
  const PAIRS = [
    ['examino el teléfono', 'examino el trombón'],
    ['miro el marco', 'miro el jarrón'],
    ['abro el cajón', 'abro el piano'],
    ['fuerzo el cajón', 'fuerzo el joyero'],
    ['leo la agenda', 'leo la partitura'],
    ['voy al teléfono', 'voy al trombón'],
    ['me acerco al cajón', 'me acerco al piano'],
  ];
  it('lo oculto se contesta igual que lo que no existe', () => {
    for (const [hidden, absent] of PAIRS) expect(say('entrada', hidden!), hidden).toEqual(say('entrada', absent!));
  });
  it('ninguna respuesta menciona lo que aún no se ha visto', () => {
    for (const w of ['llegada', 'entrada'] as const)
      for (const p of [...TUNING, ...CONTROL, ...CONTROL_2].map((c) => c[1])) {
        const u = say(w, p);
        if (u.kind === 'hacer' && !['accion', 'mover'].includes(u.candidate.move.do)) continue;
        expect(JSON.stringify(u), `${w}: ${p}`).not.toMatch(/teléfono|cajon|cajón|agenda|marco|3:17|\/reverso|\/comparar/i);
      }
  });
  it('una acción con condición sin cumplir no aparece ni se ofrece', () => {
    expect(JSON.stringify(say('inspector', 'comparo la cara del inspector con la foto'))).not.toContain('comparar');
    expect(candidates(situation('inspector'), campaign, 'shaw').map((c) => c.id)).not.toContain('accion:inspector/comparar');
  });
  it('los candidatos son los que ya enseña su móvil', () => {
    const ids = candidates(situation('entrada'), campaign, 'shaw').map((c) => c.id);
    expect(ids).toContain('accion:dobbs/interrogar');
    expect(ids).toContain('mover:chimenea');
    expect(ids.filter((i) => i.startsWith('accion:')).every((i) => /dobbs|puerta/.test(i))).toBe(true);
    const here = candidates(situation('registro'), campaign, 'shaw');
    expect(here.find((c) => c.id === 'accion:chimenea/examinar')?.move).toMatchObject({ goTo: 'chimenea' });
    expect(here.map((c) => c.id)).toContain('mostrar:taza:*');
  });
  it('no se puede enseñar una pista que solo conoce otro', () => {
    const s = draft(situation('registro'));
    s.evidence.taza!.knownBy = ['pembroke'];
    expect(say(s, 'enseño la taza a todos')).toMatchObject({ kind: 'imposible' });
  });
});

describe('situaciones', () => {
  it('zona cerrada, ficha detenida e investigador sin fuerzas', () => {
    expect(say('llegada', 'voy a la chimenea')).toEqual({ kind: 'imposible', reply: 'La puerta está cerrada.' });
    const s = draft(situation('registro'));
    s.table.frozen = true;
    expect(say(s, 'voy a la chimenea').kind).toBe('imposible');
    expect(say(s, 'remuevo las cenizas').kind).toBe('imposible');
    s.table.frozen = false;
    s.investigators.find((i) => i.id === 'shaw')!.hp = 0;
    expect(say(s, 'voy a la chimenea')).toMatchObject({ kind: 'imposible' });
    expect(did(s, 'nota para pembroke ayúdame por favor')).toBe('nota:pembroke|Ayúdame por favor');
  });
  it('nombres cambiados por la mesa y nombre del jugador', () => {
    const s = draft(situation('escritorio'));
    s.investigators.find((i) => i.id === 'ashcombe')!.name = 'Paquita Romero';
    s.players[1]!.name = 'Bea';
    expect(did(s, 'le paso una nota a Paquita mira debajo de la mesa')).toBe('nota:ashcombe|Mira debajo de la mesa');
    expect(did(s, 'nota para bea cuidado')).toBe('nota:pembroke|Cuidado');
    expect(say(s, 'paquita lee la nota').kind).toBe('libre');
  });
  it('«examínalo» se refiere a lo último que dijo', () => {
    const s = draft(situation('registro'));
    s.table.replies.shaw = { n: 1, heard: 'qué es eso del marco', text: '', speech: [], options: [] };
    expect(did(s, 'examínalo')).toBe('accion:marco/examinar');
  });
  it('antes de empezar, en un interludio o al final no se actúa', () => {
    const s = draft(playingGame());
    s.campaign.interlude = 'acto1';
    expect(say(s, 'fuerzo la puerta').kind).toBe('libre');
    expect(candidates(s, campaign, 'shaw').some((c) => c.move.do === 'accion')).toBe(false);
  });
  it('dados: solo si se esperan y son físicos', () => {
    expect(did('dado', 'cuarenta y siete')).toBe('tirada:47');
    const s = draft(situation('dado'));
    s.settings.diceMode = 'digital';
    expect(say(s, 'cuarenta y siete').kind).toBe('libre');
    const u = say('dado', 'cerrajería treinta');
    expect(u.kind === 'hacer' && u.candidate.move).toMatchObject({ do: 'tirada', rolls: [30], stat: 'cerrajeria' });
    expect(did('susto', 'he sacado un tres')).toBe('tirada:3');
  });
  it('salidas de escena: se votan por su nombre', () => {
    const c = structuredClone(campaign);
    const scene = c.scenes[0]!;
    scene.exits = [
      { id: 'yard', label: 'Ir a Scotland Yard', scene: scene.id, minutes: 0, keywords: ['comisaría', 'seguir al inspector'] },
      { id: 'sanatorio', label: 'Visitar el sanatorio de Larkfield', scene: scene.id, minutes: 0, keywords: ['manicomio'] },
      { id: 'casa', label: 'Volver a casa de Wren', scene: scene.id, minutes: 0, requires: { flag: 'nunca' }, lockedHint: 'Nadie sabe dónde vive.', keywords: [] },
    ];
    const s = draft(playingGame());
    s.campaign.beatId = 'fin';
    const vote = (t: string) => {
      const u = understand(s, c, 'shaw', t);
      return u.kind === 'hacer' ? show(u.candidate) : u.kind;
    };
    expect(vote('yo iría a scotland yard')).toBe('votar:yard');
    expect(vote('voto por ir al manicomio')).toBe('votar:sanatorio');
    expect(vote('vamos al sanatorio')).toBe('votar:sanatorio');
    expect(understand(s, c, 'shaw', 'volvemos a casa de wren')).toEqual({ kind: 'imposible', reply: 'Nadie sabe dónde vive.' });
  });
  it('lo que propone lo acepta el motor', () => {
    const s = draft(situation('registro'));
    s.table.seats.movil = 'J1';
    for (const c of candidates(s, campaign, 'shaw')) {
      const m = c.move;
      if (m.do === 'accion') {
        const at = m.goTo ? applyPlayerIntent(s, campaign, 'movil', { t: 'mover', zone: m.goTo }) : s;
        expect(() => applyPlayerIntent(at, campaign, 'movil', { t: 'pedir', ref: m.ref }), c.id).not.toThrow();
      } else if (m.do === 'mover') expect(() => applyPlayerIntent(s, campaign, 'movil', { t: 'mover', zone: m.zone })).not.toThrow();
      else if (m.do === 'mostrar') expect(() => applyPlayerIntent(s, campaign, 'movil', { t: 'mostrar', clue: m.clue, to: m.to })).not.toThrow();
    }
  });
});

describe('otras transcripciones del mismo audio', () => {
  it('ayudan cuando la primera no se entiende', () => {
    expect(say('escritorio', 'león la gota').kind).toBe('libre');
    expect(did('escritorio', 'león la gota', ['leo la nota', 'león la nota'])).toBe('accion:nota/leer');
  });
  it('si una niega y otra no, se pregunta', () => {
    expect(did('escritorio', 'toco la taza', ['no toco la taza'])).toBe('duda');
    expect(did('escritorio', 'no toco la taza', ['toco la taza'])).toBe('libre');
  });
});

describe('piezas', () => {
  it('conjuga', () => {
    for (const [w, inf] of [['fuerzo', 'forzar'], ['ábrelo', 'abrir'], ['examinándola', 'examinar'], ['busquemos', 'buscar'], ['cojo', 'coger'], ['convenzo', 'convencer'], ['siguiendo', 'seguir'], ['descuelguen', 'descolgar'], ['remuevo', 'remover'], ['enséñaselo', 'enseñar'], ['oiría', 'oir']])
      expect(verbOf(w!.normalize('NFD').replace(/[\u0300-\u0302]/g, '').normalize('NFC'))?.lemma, w).toBe(inf);
  });
  it('oye los nombres ingleses a la española', () => {
    expect(sound('hargreaves')).toBe(sound('jargrives'));
    expect(sound('ashcombe')).toBe(sound('ascom'));
  });
  it('es determinista, no toca el estado y varía las respuestas', () => {
    const s = situation('escritorio');
    const before = JSON.stringify(s);
    expect(say(s, 'canto una canción')).toEqual(say(s, 'canto una canción'));
    expect(JSON.stringify(s)).toBe(before);
    const replies = new Set(Array.from({ length: 6 }, (_, i) => JSON.stringify(say({ ...s, seq: s.seq + i }, 'canto una canción'))));
    expect(replies.size).toBeGreaterThan(3);
  });
  it('aguanta cualquier cosa', () => {
    for (const t of ['', '   ', '¿?', '…', 'a', 'ñ'.repeat(600), 'y y y y y', 'no '.repeat(200), '((((', '\u0000', '🔥🔥', '$1 $2 .*', 'le paso una nota a', 'nota para', 'enseño'])
      expect(() => say('registro', t), t).not.toThrow();
  });
  it('responde en menos de 20 ms', () => {
    const all = [...TUNING, ...CONTROL, ...CONTROL_2];
    all.forEach((c) => say(c[0], c[1]));
    const t0 = performance.now();
    for (const c of all) say(c[0], c[1], ['otra cosa', 'miro el reloj', 'no lo sé']);
    const each = (performance.now() - t0) / all.length;
    console.info(`media por frase con tres alternativas: ${each.toFixed(2)} ms`);
    expect(each).toBeLessThan(20);
  });
});
