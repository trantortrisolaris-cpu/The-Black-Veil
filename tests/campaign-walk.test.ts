/**
 * Partidas simuladas de principio a fin: ninguna combinación de mesa, suerte o
 * manera de jugar puede quedarse atascada, y todos los desenlaces se alcanzan.
 */
import { describe, expect, it } from 'vitest';
import type { ActionRef } from '../src/engine/state/engine';
import {
  actionAvailability,
  assignInvestigator,
  canLeaveScene,
  chooseReaction,
  closeInterlude,
  createGame,
  currentBeat,
  currentScene,
  essentialClues,
  evalCondition,
  findAction,
  leaveScene,
  performAction,
  resolveStabilityCheck,
  sceneExits,
  startIntroduction,
  startPlay,
  takeExit,
  visibleElements,
} from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { launchBeat, moveToken } from '../src/engine/table/table';
import { campaign, playingGame } from './helpers';

const TODOS = ['pembroke', 'shaw', 'holloway', 'reed', 'vale', 'ashcombe'];
const TRIOS = TODOS.flatMap((a, i) => TODOS.slice(i + 1).flatMap((b, j) => TODOS.slice(i + j + 2).map((c) => [a, b, c])));
const FINALES = ['velada', 'olvido', 'trueque', 'huesped', 'lista', 'notario'];

/** Azar reproducible (mulberry32). */
function rngOf(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Mesa {
  quien: string[];
  seed: number;
  /** Suerte: siempre mal, siempre bien o al azar. */
  suerte: 'mal' | 'bien' | 'azar';
  /** Curiosidad: hacer todo antes de marcharse, irse en cuanto se pueda, o según el día. */
  ritmo: 'todo' | 'prisa' | 'azar';
  /** Desenlace que intentará esta mesa si se le ofrece. */
  final?: string;
}

interface Partida {
  s: GameState;
  /** Escenas en el orden en que se han jugado. */
  camino: string[];
  pasos: number;
  /** Salidas abiertas en el momento de decidir el desenlace. */
  ofrecidos: string[];
}

const pasaPagina = (a: ReturnType<typeof findAction>): boolean => [a.result, ...Object.values(a.outcomes ?? {})].some((o) => o?.ops.some((op) => op.op === 'goto_beat'));

function acciones(s: GameState): ActionRef[] {
  const beat = currentBeat(s, campaign);
  const zones = new Map((currentScene(s, campaign).board?.zones ?? []).map((z) => [z.id, z]));
  return [
    ...beat.actions.map((a) => ({ scope: 'beat' as const, owner: beat.id, action: a.id })),
    ...visibleElements(s, campaign)
      .filter((e) => evalCondition(zones.get(e.zone!)?.requires, s))
      .flatMap((e) => e.actions.map((a) => ({ scope: 'element' as const, owner: e.id, action: a.id }))),
  ].filter((r) => actionAvailability(s, campaign, r).enabled);
}

function jugar(m: Mesa): Partida {
  const rng = rngOf(m.seed);
  const pick = <T,>(list: T[]): T => list[Math.floor(rng() * list.length)]!;
  const dado = () => (m.suerte === 'mal' ? 97 : m.suerte === 'bien' ? rng() < 0.5 ? 1 : 4 : Math.floor(rng() * 100) + 1);
  let s = createGame({ id: 'paseo', tableName: 'M', playerNames: m.quien, campaign, now: '2026-01-01T00:00:00Z' });
  m.quien.forEach((id, i) => (s = assignInvestigator(s, `J${i + 1}`, id)));
  s = startPlay(startIntroduction(s, rng), campaign);
  const p: Partida = { s, camino: [s.campaign.sceneId], pasos: 0, ofrecidos: [] };
  const donde = () => `${m.quien.join('+')} #${m.seed} ${m.suerte}/${m.ritmo}: ${s.campaign.sceneId}/${s.campaign.beatId}`;

  for (; !s.campaign.ended; p.pasos++) {
    if (p.pasos > 900) throw new Error(`Partida sin fin — ${donde()}`);
    if (s.pendingChecks.length) {
      s = resolveStabilityCheck(s, s.pendingChecks[0]!.id, [dado()]).state;
      continue;
    }
    if (s.table.reactions.length) {
      s = chooseReaction(s, s.table.reactions[0]!, null);
      continue;
    }
    if (s.campaign.interlude) {
      s = closeInterlude(s, campaign);
      continue;
    }
    if (s.table.suggestions.length) {
      s = launchBeat(s, campaign, s.table.suggestions[0]!);
      continue;
    }
    const salidas = sceneExits(s, campaign).filter((e) => e.enabled);
    if (currentBeat(s, campaign).ending) {
      const quedarse = (m.final === 'huesped' || (!m.final && rng() < 0.4)) && acciones(s).find((r) => r.action === 'pedir_el_pano');
      if (!quedarse) {
        if (!salidas.length) throw new Error(`Sin salida — ${donde()}`);
        const defs = currentScene(s, campaign).exits;
        if (s.campaign.sceneId === 'huesped_dieciocho') p.ofrecidos = salidas.map((e) => String(defs.find((d) => d.id === e.id)!.flag!.value));
        const querida = m.final && salidas.find((e) => defs.find((d) => d.id === e.id)!.flag?.value === m.final);
        s = takeExit(s, campaign, (querida || pick(salidas)).id);
        p.camino.push(s.campaign.sceneId);
        continue;
      }
    }
    // Lo que se puede repetir (cubrirse con el paño) solo cuenta la primera vez.
    const libres = acciones(s).filter((r) => !currentBeat(s, campaign).exploration || findAction(s, campaign, r).once || !s.campaign.actionsDone.includes(`${r.owner}/${r.action}`));
    const irse = canLeaveScene(s, campaign) && (!libres.length || m.ritmo === 'prisa' || (m.ritmo === 'azar' && rng() < 0.12));
    if (irse) {
      const faltan = essentialClues(campaign, currentScene(s, campaign)).map((c) => c.id);
      s = leaveScene(s, campaign, pick(m.quien)).state;
      for (const id of faltan) if (!s.evidence[id]) throw new Error(`Falta la esencial ${id} — ${donde()}`);
      continue;
    }
    // Quien no quiere quedarse bajo el paño, saca la cabeza.
    const lista = libres.filter((r) => (m.final === 'huesped' ? r.action !== 'salir_del_pano' : r.action !== 'quedarse_mirando' || (!m.final && rng() < 0.3)));
    // Ni siquiera hace falta dejar pasar el tiempo: siempre queda algo que hacer o por dónde salir.
    if (!lista.length) throw new Error(`Atasco — ${donde()}`);
    // Quien quiere verlo todo agota la conversación antes de pasar página.
    const quedan = lista.filter((r) => !pasaPagina(findAction(s, campaign, r)));
    const ref = pick(m.ritmo === 'todo' && quedan.length ? quedan : lista);
    const vivos = s.investigators.filter((i) => i.hp > 0).map((i) => i.id);
    if (!vivos.length) throw new Error(`Nadie en pie — ${donde()}`);
    const actor = pick(vivos);
    if (ref.scope === 'element') s = moveToken(s, campaign, actor, currentScene(s, campaign).elements.find((e) => e.id === ref.owner)!.zone!);
    expect(actionAvailability(s, campaign, ref, actor).enabled, `${ref.owner}/${ref.action}`).toBe(true);
    const a = findAction(s, campaign, ref);
    const dice = a.modifierHint ? [dado(), dado()] : [dado()];
    const res = performAction(s, campaign, ref, actor, a.kind === 'check' ? { stat: a.skills![0]!, rolls: dice, modifier: a.modifierHint?.modifier ?? 'normal' } : undefined);
    expect(res.text, `${ref.owner}/${ref.action}`).not.toMatch(/[{}]|undefined/);
    s = res.state;
  }
  p.s = s;
  return p;
}

const comprobar = (p: Partida) => {
  expect(FINALES).toContain(p.s.campaign.ended);
  expect(new Set(p.camino).size, 'ninguna escena se repite').toBe(p.camino.length);
  expect(p.camino, 'ninguna escena se salta').toHaveLength(campaign.scenes.length);
};

describe('la campaña entera', () => {
  const partidas: Partida[] = [];
  const anotar = (m: Mesa) => {
    const p = jugar(m);
    comprobar(p);
    partidas.push(p);
    return p;
  };

  it('los veinte tríos llegan al final con mala suerte, con buena y al azar', () => {
    TRIOS.forEach((quien, i) => {
      for (const [k, suerte] of (['mal', 'bien', 'azar'] as const).entries()) anotar({ quien, seed: i * 10 + k, suerte, ritmo: (['azar', 'todo', 'prisa'] as const)[(i + k) % 3]! });
    });
  }, 120_000);

  it('mesas de cuatro, cinco y seis, con y sin prisa', () => {
    for (let i = 0; i < 18; i++) {
      const quien = i % 3 === 0 ? TODOS : TODOS.filter((_, j) => j !== i % 6 && (i % 3 === 1 || j !== (i + 2) % 6));
      anotar({ quien, seed: 1000 + i, suerte: (['mal', 'bien', 'azar'] as const)[i % 3]!, ritmo: (['todo', 'prisa', 'azar'] as const)[Math.floor(i / 3) % 3]! });
    }
  }, 120_000);

  it('quien investiga a fondo puede elegir cualquier desenlace, aunque falle todas las tiradas', () => {
    for (const [i, final] of FINALES.entries()) {
      for (const quien of [['pembroke', 'shaw', 'holloway'], ['reed', 'vale', 'ashcombe'], TODOS]) {
        const p = anotar({ quien, seed: 2000 + i, suerte: 'mal', ritmo: 'todo', final });
        expect(p.s.campaign.ended, `${quien.join('+')} quería «${final}» y se le ofreció: ${p.ofrecidos.join(', ')}`).toBe(final);
      }
    }
  }, 120_000);

  it('quien va con prisa tiene siempre tres desenlaces, y los otros se ganan', () => {
    const p = [0, 1, 2, 3].map((i) => anotar({ quien: TRIOS[i * 4]!, seed: 3000 + i, suerte: 'mal', ritmo: 'prisa', final: 'velada' }));
    for (const x of p) {
      expect(x.ofrecidos).toEqual(expect.arrayContaining(['velada', 'olvido', 'trueque']));
      expect(x.ofrecidos).not.toContain('lista');
    }
  }, 60_000);

  it('entre todas las partidas se ven todos los desenlaces, momentos, acciones, pistas y notas', () => {
    const vistos = (f: (p: Partida) => Iterable<string>) => new Set(partidas.flatMap((p) => [...f(p)]));
    const faltan = (todos: string[], v: Set<string>) => todos.filter((x) => !v.has(x));
    expect(faltan(FINALES, vistos((p) => [p.s.campaign.ended!]))).toEqual([]);
    expect(faltan(campaign.scenes.flatMap((s) => s.beats.map((b) => b.id)), vistos((p) => p.s.campaign.beatsEntered))).toEqual([]);
    // Reconocer al inspector exige un crítico muy temprano: tiene su propia prueba, abajo.
    const pistas = campaign.clues.map((c) => c.id).filter((id) => id !== 'rostro_inspector');
    expect(faltan(pistas, vistos((p) => Object.keys(p.s.evidence)))).toEqual([]);
    const claves = campaign.scenes.flatMap((s) => [...s.beats, ...s.elements].flatMap((o) => o.actions.map((a) => `${o.id}/${a.id}`)));
    expect(faltan(claves.filter((k) => k !== 'inspector/comparar'), vistos((p) => p.s.campaign.actionsDone))).toEqual([]);
    const notas = vistos((p) => p.s.privateMessages.map((m) => m.title));
    expect(faltan([...new Set(campaign.privateMessages.map((m) => m.title))], notas)).toEqual([]);
  });

  it('quien ve el bigote en la fotografía puede reconocer al inspector', () => {
    let s = playingGame();
    s.campaign.flags.vio_bigote = true;
    s = launchBeat(s, campaign, 'inspector');
    s = performAction(s, campaign, { scope: 'beat', owner: 'inspector', action: 'comparar' }, 'shaw').state;
    expect(s.evidence.rostro_inspector).toBeDefined();
  });

  it('cada investigador recibe al menos cuatro notas suyas a partir del Acto II, si se explora', () => {
    const corte = campaign.privateMessages.findIndex((m) => m.id === 'msg_shaw_consulta');
    const titulos = new Set(campaign.privateMessages.slice(corte).map((m) => m.title));
    const p = anotar({ quien: TODOS, seed: 4000, suerte: 'bien', ritmo: 'todo', final: 'lista' });
    for (const id of TODOS) expect(p.s.privateMessages.filter((m) => m.to === id && titulos.has(m.title)).length, id).toBeGreaterThanOrEqual(4);
  }, 60_000);

  it('nadie se queda fuera de juego por el camino', () => {
    for (const p of partidas) expect(p.s.investigators.every((i) => i.hp > 0)).toBe(true);
  });
});
