/** Decisiones del grupo, portadas de acto y desenlace, con una campaña mínima. */
import { describe, expect, it, vi } from 'vitest';
import { ROOM_17 } from '../src/data/campaigns/room17';
import { WREN_OFFICE } from '../src/data/campaigns/room17/scene-wren-office';
import { proceed, recap, settle } from '../src/engine/director';
import type { Campaign } from '../src/engine/narrative/campaign';
import { CampaignDefSchema } from '../src/engine/narrative/content-schema';
import { DIRECTOR_LINES } from '../src/engine/narrative/director-lines';
import { assignInvestigator, createGame, startIntroduction, startPlay } from '../src/engine/state/engine';
import { LEAVE_VOTE } from '../src/engine/state/schema';
import { boardView } from '../src/engine/table/views';
import { Sim } from './director-sim';

vi.setConfig({ testTimeout: 60_000 });

const board = { art: 'tablero/x', start: 'entrada', zones: [{ id: 'entrada', label: 'Entrada', x: 50, y: 50, rx: 10, ry: 10 }] };
const free = (id: string, clue?: string) => ({ id, label: id, kind: 'free' as const, result: { text: `Haces ${id}.`, ops: clue ? [{ op: 'discover_clue' as const, clue }] : [] } });
const leave = { label: 'Irse', requires: { all: [] }, essentialRecoveryText: 'Mientras salís, algo asoma:' };
const base = { ...WREN_OFFICE, elements: [], events: [], exits: [] };
const campaign: Campaign = CampaignDefSchema.parse({
  ...ROOM_17,
  acts: [
    { id: 'a1', number: 1, title: 'Uno', opening: [], scenes: ['s1', 's1b'] },
    { id: 'a2', number: 2, title: 'Dos', opening: ['Días después.', 'Nieva.'], recap: ['Anteriormente.'], scenes: ['s2'] },
  ],
  scenes: [
    {
      ...base,
      id: 's1',
      board,
      startBeat: 'b1',
      beats: [
        { id: 'b1', title: 'B1', narration: ['Empieza uno.'], exploration: true, actions: [free('mirar', 'nota'), free('otra')] },
        { id: 'b1fin', title: 'Fin de uno', narration: ['Acaba uno.'], ending: true },
      ],
      leave: { ...leave, beat: 'b1fin' },
      exits: [
        { id: 'tren', label: 'Tomar el tren', scene: 's2', minutes: 1440 },
        { id: 'puerto', label: 'Ir al puerto', scene: 's1b' },
        { id: 'cerrada', label: 'Volver', scene: 's2', requires: { flag: 'nunca' }, lockedHint: 'No hay vuelta.' },
      ],
    },
    {
      ...base,
      id: 's1b',
      board: undefined, // un lugar sin plano
      startBeat: 'p',
      beats: [
        { id: 'p', title: 'Puerto', narration: ['Huele a brea.'], exploration: true, actions: [free('esperar')] },
        { id: 'pfin', title: 'Zarpar', narration: ['Zarpáis.'], ending: true },
      ],
      leave: { ...leave, beat: 'pfin' },
      exits: [{ id: 'barco', label: 'Embarcar', scene: 's2' }],
    },
    { ...base, id: 's2', board, startBeat: 'b2', beats: [{ id: 'b2', title: 'B2', narration: ['Todo termina.'], ending: true, final: { id: 'f', title: 'Desenlace' } }], leave: { ...leave, beat: 'b2' } },
  ],
});

const FOUR = ['pembroke', 'shaw', 'holloway', 'vale'];
function table(ids = FOUR): Sim {
  let s = createGame({ id: 'g', tableName: 'M', playerNames: ids, campaign, now: '2026-01-01T00:00:00Z' });
  ids.forEach((t, i) => (s = assignInvestigator(s, `J${i + 1}`, t)));
  const t = new Sim(startPlay(startIntroduction(s, () => 0.5), campaign), campaign);
  t.calm();
  return t;
}
const vote = (t: Sim, votes: Record<string, string>) => Object.entries(votes).forEach(([id, choice]) => t.send(id, { t: 'votar', choice }));
/** En el cierre de la primera escena, con las salidas ya anunciadas. */
function crossroads(ids = FOUR): Sim {
  const t = table(ids);
  vote(t, Object.fromEntries(ids.map((id) => [id, LEAVE_VOTE])));
  t.until(() => t.heard.includes(DIRECTOR_LINES.decidir));
  t.calm();
  return t;
}

describe('terminar la escena', () => {
  it('hace falta más de la mitad de los presentes', () => {
    const t = table();
    vote(t, { pembroke: LEAVE_VOTE, shaw: LEAVE_VOTE });
    t.run(120);
    expect(t.beat).toBe('b1');
    expect(boardView(t.state, campaign).votes).toEqual({ pembroke: LEAVE_VOTE, shaw: LEAVE_VOTE });
    vote(t, { vale: LEAVE_VOTE });
    t.run(2);
    expect(t.beat).toBe('b1fin');
    expect(t.state.table.votes).toEqual({});
    // Lo que faltaba por encontrar se cuenta antes que el momento nuevo.
    t.calm();
    const [a, b] = ['Mientras salís, algo asoma:', 'Acaba uno.'].map((x) => t.heard.indexOf(x));
    expect(a).toBeGreaterThan(-1);
    expect(b).toBeGreaterThan(a!);
    expect(t.state.evidence.nota?.knownBy).toHaveLength(4);
  });

  it('quien no está no cuenta, y un voto se puede retirar', () => {
    const t = table();
    vote(t, { pembroke: LEAVE_VOTE, shaw: LEAVE_VOTE });
    t.send('shaw', { t: 'votar', choice: null });
    t.present = ['pembroke', 'shaw', 'holloway'];
    t.run(3);
    expect(t.beat).toBe('b1');
    vote(t, { shaw: LEAVE_VOTE });
    t.run(20);
    expect(t.beat).toBe('b1fin');
  });
});

describe('tras recargar', () => {
  it('el primero en volver no decide por los demás', () => {
    const t = table();
    vote(t, { shaw: LEAVE_VOTE });
    t.present = [];
    t.reload();
    t.present = ['shaw'];
    t.run(8);
    t.present = [...FOUR];
    t.run(30);
    expect(t.beat).toBe('b1');
  });
});

describe('elegir camino', () => {
  it('no se vota lo cerrado ni lo que no existe', () => {
    const t = crossroads();
    expect(() => t.send('shaw', { t: 'votar', choice: 'cerrada' })).toThrow('No hay vuelta.');
    expect(() => t.send('shaw', { t: 'votar', choice: 'nada' })).toThrow();
    expect(() => t.send('shaw', { t: 'votar', choice: LEAVE_VOTE })).toThrow();
    expect(boardView(t.state, campaign).auto?.deciding).toBe(true);
    t.run(300);
    expect(t.beat).toBe('b1fin'); // sin votos no decide nadie por ellos
  });

  it('gana la mayoría, y se pasa de acto con su portada', () => {
    const t = crossroads();
    vote(t, { pembroke: 'puerto', shaw: 'tren', holloway: 'tren' });
    t.run(5);
    expect(t.beat).toBe('b1fin'); // falta uno y podría empatar
    vote(t, { vale: 'tren' });
    t.until(() => t.state.campaign.sceneId === 's2');
    expect(t.heard.at(-1)).toBe(DIRECTOR_LINES.decidido);
    expect(boardView(t.state, campaign)).toMatchObject({ interlude: true, act: { number: 2 }, stage: { kind: 'arte', art: 'actos/a2' } });
    expect(t.view('shaw').exits).toEqual([]);
    t.until(() => t.heard.at(-1) === 'Todo termina.');
    expect(t.heard.slice(-3)).toEqual(['Días después.', 'Nieva.', 'Todo termina.']);
    t.run(600);
    expect(t.heard.at(-1)).toBe('Todo termina.');
    expect(boardView(t.state, campaign)).toMatchObject({ interlude: false, ended: { title: 'Desenlace' }, stage: { kind: 'arte' } });
  });

  it('en empate se hace lo que se propuso primero, y se dice', () => {
    const t = crossroads();
    vote(t, { shaw: 'puerto', pembroke: 'tren', holloway: 'tren', vale: 'puerto' });
    t.until(() => t.state.campaign.sceneId === 's1b');
    expect(t.heard).toContain(DIRECTOR_LINES.empate);
  });

  it('cambiar de voto pierde el turno', () => {
    const t = crossroads();
    vote(t, { shaw: 'puerto' });
    vote(t, { pembroke: 'tren' });
    vote(t, { shaw: 'tren' });
    vote(t, { shaw: 'puerto', holloway: 'puerto', vale: 'tren' });
    t.until(() => t.state.campaign.sceneId === 's2');
  });

  it('con la mitad de los votos se espera un rato a los demás; la tableta puede cerrarla antes', () => {
    const t = crossroads();
    expect(() => proceed(t.state, campaign, t.ctx())).toThrow('Todavía no ha votado nadie');
    vote(t, { shaw: 'puerto', pembroke: 'puerto' });
    t.run(30);
    expect(t.beat).toBe('b1fin');
    const now = proceed(t.state, campaign, t.ctx());
    expect(now.table.director.exit).toBe('puerto');
    t.until(() => t.state.campaign.sceneId === 's1b', 60);
  });

  it('recargar con la votación a medias o ya decidida la conserva', () => {
    const t = crossroads(FOUR.slice(0, 3));
    vote(t, { shaw: 'puerto', pembroke: 'tren' });
    t.reload();
    t.run(2);
    expect(t.beat).toBe('b1fin');
    vote(t, { holloway: 'tren' });
    t.run(1);
    t.reload();
    t.until(() => t.state.campaign.sceneId === 's2');
    t.reload(); // en plena portada
    t.until(() => t.state.campaign.ended === 'f');
  });

  it('con una sola salida se sigue sin votar, y un lugar sin plano enseña su ilustración', () => {
    const t = crossroads();
    vote(t, Object.fromEntries(FOUR.map((id) => [id, 'puerto'])));
    t.until(() => t.beat === 'p');
    t.calm();
    expect(boardView(t.state, campaign).stage).toMatchObject({ kind: 'arte', art: 'momentos/p' });
    vote(t, Object.fromEntries(FOUR.map((id) => [id, LEAVE_VOTE])));
    t.until(() => t.heard.at(-1) === 'Zarpáis.');
    t.until(() => t.state.campaign.interlude === 'a2', 60);
    expect(t.heard.filter((h) => h === DIRECTOR_LINES.decidir)).toHaveLength(1);
  });

  it('la tableta puede saltarse la portada y contar lo anterior', () => {
    const t = crossroads();
    vote(t, Object.fromEntries(FOUR.map((id) => [id, 'tren'])));
    t.until(() => t.state.campaign.interlude === 'a2');
    t.state = settle(recap(t.state, campaign), campaign, t.ctx());
    t.until(() => t.heard.includes('Anteriormente.'));
    t.state = proceed(t.state, campaign, t.ctx());
    expect(t.state.campaign).toMatchObject({ interlude: null, beatId: 'b2' });
  });
});
