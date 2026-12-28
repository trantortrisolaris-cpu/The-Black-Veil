/** Teorías, mapa, agenda, prensa, cuaderno y «Previamente…». */
import { describe, expect, it } from 'vitest';
import { settle } from '../src/engine/director';
import { handleUtterance } from '../src/engine/director/utterance';
import { arrival, chronicle, discard, heardTheory, judge, mapView, pinClue, propose, when } from '../src/engine/investigation';
import { discover, draft, essentialClues, leaveScene, sceneExits, shareClue, takeExit } from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { applyPlayerIntent } from '../src/engine/table/intents';
import { boardView, playerView } from '../src/engine/table/views';
import { campaign, playingGame } from './helpers';

const scene = (id: string) => campaign.scenes.find((s) => s.id === id)!;
function ending(id: string, minutes = 0): GameState {
  const s = draft(playingGame());
  const sc = scene(id);
  s.campaign.sceneId = id;
  s.campaign.beatId = sc.beats.find((b) => b.ending)!.id;
  s.clock.minutes = minutes;
  return s;
}
const withClue = (s: GameState, clue: string, by = 'shaw') => {
  const d = draft(s);
  discover(d, campaign, clue, 'base', by);
  return d;
};
const clue = campaign.clues[0]!.id;

describe('teorías', () => {
  it('se proponen, se juzgan y solo las quita quien puede', () => {
    let s = propose(playingGame(), 'shaw', '  Wren   escribió la nota ');
    const id = s.table.theories[0]!.id;
    expect(s.table.theories[0]!.text).toBe('Wren escribió la nota');
    s = judge(s, id, 'pembroke', 'dudo');
    expect(boardView(s, campaign).theories[0]).toMatchObject({ believe: ['shaw'], doubt: ['pembroke'] });
    expect(() => discard(s, id, 'pembroke')).toThrow(/cree todavía/);
    expect(discard(judge(s, id, 'shaw', null), id, 'pembroke').table.theories).toEqual([]);
    expect(discard(s, id, 'shaw').table.theories).toEqual([]);
  });
  it('no se puede clavar una pista que no conozca toda la mesa', () => {
    let s = withClue(propose(playingGame(), 'shaw', 'Algo raro'), clue);
    const id = s.table.theories[0]!.id;
    expect(() => pinClue(s, id, clue, true)).toThrow(/toda la mesa/);
    expect(() => propose(s, 'shaw', 'Otra', [clue])).toThrow(/toda la mesa/);
    s = pinClue(shareClue(s, clue), id, clue, true);
    expect(boardView(s, campaign).theories[0]!.clues.map((c) => c.id)).toEqual([clue]);
    expect(pinClue(s, id, clue, false).table.theories[0]!.clues).toEqual([]);
  });
  it.each([
    ['Mi teoría es que Wren sigue aquí', 'Wren sigue aquí'],
    ['apunta una teoría: Dobbs miente', 'Dobbs miente'],
    ['Tengo una hipótesis, el reloj está parado a propósito', 'El reloj está parado a propósito'],
    ['creo que voy a abrir la puerta', null],
    ['abro el cajón', null],
  ])('«%s»', (said, t) => expect(heardTheory(said)).toBe(t));
  it('dicha al móvil, se clava y la mesa la ve', () => {
    let s = draft(playingGame());
    s.settings.director = 'app';
    s = handleUtterance(s, campaign, 'shaw', 'Mi teoría es que Dobbs miente');
    expect(s.table.theories[0]!.text).toBe('Dobbs miente');
    expect(s.table.director.queue.at(-1)!.stage).toEqual({ kind: 'teorias' });
  });
  it('llegan desde el móvil validadas', () => {
    const s = draft(playingGame());
    s.table.seats = { d: 'J1' };
    const n = applyPlayerIntent(s, campaign, 'd', { t: 'teoria', text: 'Una idea' });
    expect(playerView(n, campaign, 'd').theories).toHaveLength(1);
    expect(() => applyPlayerIntent(s, campaign, 'd', { t: 'teoria', text: 'x'.repeat(300) })).toThrow();
  });
});

describe('mapa y agenda', () => {
  it('dice cuándo se llegaría y cuánto hay que esperar', () => {
    const s = ending('despacho_wren', 80); // martes, 23:00
    const map = mapView(s, campaign, sceneExits(s, campaign));
    expect(map.find((p) => p.scene === 'casos_especiales')).toMatchObject({ arrives: 'miércoles 18 · 10:00', wait: '11 horas' });
    expect(map.find((p) => p.here)!.scene).toBe('despacho_wren');
    // De lo que todavía nadie ha oído hablar, nada.
    expect(map.some((p) => p.scene === 'caseta_bell' || p.scene === 'tren_nocturno')).toBe(false);
  });
  it('lo anunciado es lo que ocurre', () => {
    const s = ending('despacho_wren', 80);
    for (const e of sceneExits(s, campaign).filter((x) => x.enabled)) {
      const def = scene('despacho_wren').exits.find((x) => x.id === e.id)!;
      expect(takeExit(s, campaign, e.id).clock.minutes).toBe(arrival(s, def).minute);
    }
  });
  it('fuera de Londres no hay plano', () => expect(mapView(ending('ashcombe_hollow'), campaign, [])).toEqual([]));
  it('la prensa sale cada mañana, una vez, y se lee antes que el momento', () => {
    const s = takeExit(ending('despacho_wren', 80), campaign, 'wren_a_yard');
    expect(s.campaign.news.map((n) => n.id)).toEqual(['prensa_miercoles']);
    expect(when(s, s.campaign.news[0]!.minute)).toBe('miércoles 18 · 06:00');
    expect(boardView(s, campaign).agenda.map((e) => e.kind)).toEqual(['sitio', 'prensa', 'sitio']);
    s.settings.director = 'app';
    s.campaign.interlude = null;
    const n = settle(s, campaign, { now: 1, spoken: 0, present: ['shaw'], rng: () => 0.5 });
    expect(n.table.stage).toEqual({ kind: 'documento', id: 'doc_prensa_miercoles' });
  });
  it('los sitios y la prensa existen', () => {
    for (const p of campaign.places) expect(campaign.scenes.some((x) => x.id === p.scene), p.scene).toBe(true);
    for (const n of campaign.news) expect(campaign.documents.some((d) => d.id === n.document), n.id).toBe(true);
    // Todo destino de una votación en Londres está en el plano.
    for (const p of campaign.places) for (const e of scene(p.scene).exits) if (scene(p.scene).exits.length > 1) expect(campaign.places.some((x) => x.scene === e.scene), e.id).toBe(true);
  });
});

describe('memoria', () => {
  it('lo que cuenta un personaje queda en el cuaderno, sin lo que aún no ha dicho', () => {
    const t = campaign.talks.find((x) => x.topics.some((y) => y.say.length > 1))!;
    const topic = t.topics.find((y) => y.say.length > 1)!;
    const s = draft(playingGame());
    expect(boardView(s, campaign).notebook).toEqual([]);
    s.table.director.said[`${t.id}/${topic.id}`] = 1;
    expect(boardView(s, campaign).notebook[0]!.said[0]!.lines).toHaveLength(1);
  });
  it('«Previamente…» no cuenta lo que solo sabe uno', () => {
    const s = withClue(playingGame(), clue);
    expect(chronicle(s, campaign).clues).toEqual([]);
    expect(chronicle(shareClue(s, clue), campaign).clues).toHaveLength(1);
  });
});

it('al recuperar una pista esencial llegan también sus notas privadas', () => {
  const sc = campaign.scenes.find((x) => essentialClues(campaign, x).some((c) => [...x.elements.flatMap((e) => e.actions), ...x.beats.flatMap((b) => b.actions)].some((a) => [a.result, a.outcomes?.exito].some((o) => o?.ops.some((p) => p.op === 'discover_clue' && p.clue === c.id) && o.ops.some((p) => p.op === 'private_message')))));
  expect(sc).toBeDefined();
  const s = draft(playingGame());
  s.campaign.sceneId = sc!.id;
  s.campaign.beatId = sc!.beats.find((b) => b.exploration)!.id;
  s.clock.minutes = 5000;
  s.campaign.actionsDone = Array.from({ length: 40 }, (_, i) => `x/${i}`);
  // Todo lo que pide la escena para poder cerrarla, salvo las pistas.
  s.campaign.sceneStart = { minutes: 0, done: 0 };
  const flags = JSON.stringify(sc!.leave).match(/"flag":"([^"]+)"/g) ?? [];
  for (const f of flags) s.campaign.flags[f.slice(8, -1)] = true;
  const r = leaveScene(s, campaign, 'shaw');
  expect(r.state.privateMessages.length).toBeGreaterThan(0);
});
