/** Paso entre escenas y actos, con una campaña mínima de dos actos. */
import { describe, expect, it } from 'vitest';
import { ROOM_17 } from '../src/data/campaigns/room17';
import { WREN_OFFICE } from '../src/data/campaigns/room17/scene-wren-office';
import { formatClock, type Campaign } from '../src/engine/narrative/campaign';
import { CampaignDefSchema } from '../src/engine/narrative/content-schema';
import { assignInvestigator, canLeaveScene, closeInterlude, createGame, evalCondition, leaveScene, sceneExits, startIntroduction, startPlay, takeExit } from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { boardView } from '../src/engine/table/views';

const board = { art: 'tablero/x', start: 'entrada', zones: [{ id: 'entrada', label: 'Entrada', x: 50, y: 50, rx: 10, ry: 10 }] };
const free = (id: string, clue?: string) => ({ id, label: id, kind: 'free' as const, result: { text: 'x', ops: clue ? [{ op: 'discover_clue' as const, clue }] : [] } });
const campaign: Campaign = CampaignDefSchema.parse({
  ...ROOM_17,
  acts: [
    { id: 'a1', number: 1, title: 'Uno', opening: [], scenes: ['s1'] },
    { id: 'a2', number: 2, title: 'Dos', opening: ['Días después.'], scenes: ['s2'] },
  ],
  scenes: [
    {
      ...WREN_OFFICE,
      id: 's1',
      board,
      startBeat: 'b1',
      beats: [
        { id: 'b1', title: 'B1', narration: ['x'], exploration: true, actions: [free('mirar', 'nota')] },
        { id: 'b1fin', title: 'Fin', narration: ['x'], ending: true },
      ],
      elements: [],
      events: [],
      leave: { label: 'Irse', requires: { all: [] }, beat: 'b1fin', essentialRecoveryText: 'Mientras salís…' },
      exits: [
        { id: 'tren', label: 'Tomar el tren', scene: 's2', minutes: 1440 },
        { id: 'cerrada', label: 'Volver', scene: 's2', requires: { flag: 'nunca' }, lockedHint: 'No hay vuelta.' },
        { id: 'oculta', label: 'Oculta', scene: 's2', requires: { flag: 'nunca' } },
      ],
    },
    {
      ...WREN_OFFICE,
      id: 's2',
      board,
      startBeat: 'b2',
      beats: [{ id: 'b2', title: 'B2', narration: ['x'], ending: true, final: { id: 'f', title: 'Desenlace' } }],
      elements: [],
      events: [],
      exits: [],
      leave: { label: 'Irse', requires: { all: [] }, beat: 'b2', essentialRecoveryText: 'x' },
    },
  ],
});

function playing(): GameState {
  let s = createGame({ id: 'g', tableName: 'M', playerNames: ['A', 'B', 'C'], campaign, now: '2026-01-01T00:00:00Z' });
  ['pembroke', 'shaw', 'holloway'].forEach((t, i) => (s = assignInvestigator(s, `J${i + 1}`, t)));
  return startPlay(startIntroduction(s, () => 0.5), campaign);
}

describe('escenas y actos', () => {
  it('al cerrar la escena solo se recuperan sus pistas esenciales', () => {
    const s = playing();
    expect(sceneExits(s, campaign)).toEqual([]);
    expect(canLeaveScene(s, campaign)).toBe(true);
    const r = leaveScene(s, campaign, 'shaw').state;
    expect(Object.keys(r.evidence)).toEqual(['nota']);
  });

  it('las salidas cerradas se ven con su motivo y las ocultas no', () => {
    const s = leaveScene(playing(), campaign, 'shaw').state;
    expect(sceneExits(s, campaign).map((e) => [e.id, e.enabled])).toEqual([['tren', true], ['cerrada', false]]);
    expect(() => takeExit(s, campaign, 'cerrada')).toThrow('No hay vuelta.');
    expect(() => takeExit(s, campaign, 'oculta')).toThrow();
  });

  it('«al menos n de» cuenta condiciones cumplidas', () => {
    const s = playing();
    s.campaign.flags = { a: true, b: true };
    const of = [{ flag: 'a' }, { flag: 'b' }, { flag: 'c' }];
    expect(evalCondition({ atLeast: 2, of }, s)).toBe(true);
    expect(evalCondition({ atLeast: 3, of }, s)).toBe(false);
  });

  it('una salida con hora de llegada pone el reloj en esa hora', () => {
    const c = structuredClone(campaign);
    c.scenes[0]!.exits[0]!.minutes = 0;
    c.scenes[0]!.exits[0]!.arrive = '03:17';
    const s = leaveScene(playing(), c, 'shaw').state;
    expect(formatClock(s.clock.start, takeExit(s, c, 'tren').clock.minutes)).toMatchObject({ time: '03:17', dayOffset: 1 });
  });

  it('una salida puede dejar puesto un flag', () => {
    const c = structuredClone(campaign);
    c.scenes[0]!.exits[0]!.flag = { key: 'decision', value: 'cerrar' };
    expect(takeExit(leaveScene(playing(), c, 'shaw').state, c, 'tren').campaign.flags.decision).toBe('cerrar');
  });

  it('pasar de acto enseña su portada; la escena empieza al cerrarla', () => {
    let s = takeExit(leaveScene(playing(), campaign, 'shaw').state, campaign, 'tren');
    expect(s.campaign).toMatchObject({ sceneId: 's2', chapter: 2, interlude: 'a2', ended: null, scenesVisited: ['s1', 's2'] });
    expect(s.table.zones).toEqual({ pembroke: 'entrada', shaw: 'entrada', holloway: 'entrada' });
    expect(s.campaign.beatsEntered).not.toContain('b2');
    expect(evalCondition({ minutesAtLeast: 1 }, s)).toBe(false);
    expect(boardView(s, campaign)).toMatchObject({ interlude: true, act: { number: 2, title: 'Dos' }, ended: null });
    s = closeInterlude(s, campaign);
    expect(s.campaign).toMatchObject({ interlude: null, beatId: 'b2', ended: 'f' });
    expect(boardView(s, campaign).ended).toEqual({ id: 'f', title: 'Desenlace' });
  });
});
