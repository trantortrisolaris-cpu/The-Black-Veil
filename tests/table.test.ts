/** La mesa: máster humano, peticiones, tiradas, secretos y lo que ve cada pantalla. */
import { describe, expect, it } from 'vitest';
import { getInvestigatorTemplate } from '../src/data/investigators';
import { createGame, essentialClues, GameError, leaveScene } from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { GameStateSchema } from '../src/engine/state/schema';
import { applyBoardIntent, applyPlayerIntent } from '../src/engine/table/intents';
import { callRoll, launchBeat, moveToken, playCue, resolveAction, resolveFree, sendSecret, setStage, sitDown, submitRoll, takeSeat } from '../src/engine/table/table';
import { boardView, playerView } from '../src/engine/table/views';
import { campaign, playingGame } from './helpers';

const IDS = ['shaw', 'pembroke', 'ashcombe'];
const DEV = { shaw: 'd1', pembroke: 'd2', ashcombe: 'd3' } as const;

function table(ids = IDS): GameState {
  const s = playingGame(ids);
  return { ...s, table: { ...s.table, seats: Object.fromEntries(ids.map((_, i) => [`d${i + 1}`, `J${i + 1}`])) } };
}
function inOffice(): GameState {
  const s = resolveAction(table(), campaign, { ref: { scope: 'beat', owner: 'llegada', action: 'portero' }, actorId: 'shaw', choice: { degree: 'exito' } });
  return moveToken(s, campaign, 'shaw', 'escritorio');
}
const say = (s: GameState, dev: string, i: unknown) => applyPlayerIntent(s, campaign, dev, i);

describe('sentarse a la mesa', () => {
  const empty = createGame({ id: 'x', tableName: 'Mesa', campaign, now: '2026-01-01T00:00:00Z' });

  it('cada móvil tiene su silla y su investigador', () => {
    let s = sitDown(empty, 'a', 'Ana');
    s = sitDown(s, 'b', 'Bea');
    s = say(s, 'a', { t: 'elegir', template: 'shaw' });
    expect(() => say(s, 'b', { t: 'elegir', template: 'shaw' })).toThrow(GameError);
    expect(playerView(s, campaign, 'b').freeInvestigators).not.toContain('shaw');
    expect(playerView(s, campaign, 'a').me?.id).toBe('shaw');
    expect(s.players.map((p) => p.name)).toEqual(['Ana', 'Bea']);
  });

  it('la mesa admite seis jugadores', () => {
    let s = empty;
    for (let i = 0; i < 6; i++) s = sitDown(s, `d${i}`, `J${i}`);
    expect(() => sitDown(s, 'otro', 'Más')).toThrow('completa');
  });

  it('otro móvil puede heredar una silla', () => {
    const s = takeSeat(table(), 'nuevo', 'J1');
    expect(playerView(s, campaign, 'nuevo').me?.id).toBe('shaw');
    expect(playerView(s, campaign, 'd1').me).toBeNull();
  });
});

describe('tablero', () => {
  it('no se entra en el despacho con la puerta cerrada', () => {
    const s = table();
    expect(() => say(s, 'd1', { t: 'mover', zone: 'escritorio' })).toThrow('cerrada');
    expect(moveToken(s, campaign, 'shaw', 'escritorio', true).table.zones.shaw).toBe('escritorio');
  });

  it('las zonas se descubren al pisarlas y con ellas sus objetos', () => {
    let s = inOffice();
    expect(boardView(s, campaign).pins.map((p) => p.id)).toContain('nota');
    expect(boardView(s, campaign).pins.map((p) => p.id)).not.toContain('ventana');
    s = applyBoardIntent(s, campaign, { t: 'mover_ficha', investigator: 'pembroke', zone: 'ventana' });
    expect(boardView(s, campaign).pins.map((p) => p.id)).toContain('ventana');
  });

  it('solo se examina lo que está cerca', () => {
    const s = inOffice();
    const ref = { scope: 'element', owner: 'nota', action: 'leer' };
    expect(() => say(s, 'd2', { t: 'pedir', ref })).toThrow('otra zona');
    expect(say(s, 'd1', { t: 'pedir', ref }).table.requests).toHaveLength(1);
  });

  it('el máster puede detener las fichas', () => {
    const s = inOffice();
    expect(() => say({ ...s, table: { ...s.table, frozen: true } }, 'd1', { t: 'mover', zone: 'ventana' })).toThrow('detenido');
  });
});

describe('petición → tirada → resolución', () => {
  const ref = { scope: 'element' as const, owner: 'taza', action: 'analizar' };
  function asked() {
    const s = say(inOffice(), 'd1', { t: 'pedir', ref });
    return { s, q: s.table.requests[0]! };
  }

  it('el jugador tira en su móvil y el máster aplica el guion', () => {
    const { s, q } = asked();
    let n = callRoll(s, { investigatorId: 'shaw', stats: ['medicina'], reason: 'Analizar', requestId: q.id });
    const roll = playerView(n, campaign, 'd1').rolls[0]!;
    expect(playerView(n, campaign, 'd2').rolls).toEqual([]);
    expect(() => say(n, 'd2', { t: 'tirar', roll: roll.id, stat: 'medicina', rolls: [5] })).toThrow('no es tuya');
    n = say(n, 'd1', { t: 'tirar', roll: roll.id, stat: 'medicina', rolls: [99] });
    expect(boardView(n, campaign).lastRoll).toMatchObject({ investigatorId: 'shaw', kept: 99 });
    n = resolveAction(n, campaign, { ref, actorId: 'shaw', requestId: q.id });
    expect(n.table.requests).toEqual([]);
    expect(n.table.rolls).toEqual([]);
    expect(n.evidence.taza?.knownBy).toEqual(['shaw']);
    expect(n.table.outcome?.text).toBeTruthy();
  });

  it('el máster puede cambiar el resultado y descartar consecuencias', () => {
    const { s, q } = asked();
    let n = callRoll(s, { investigatorId: 'shaw', stats: ['medicina'], reason: 'Analizar', requestId: q.id });
    n = submitRoll(n, n.table.rolls[0]!.id, 'medicina', [99]);
    const good = resolveAction(n, campaign, { ref, actorId: 'shaw', requestId: q.id, choice: { degree: 'critico' } });
    expect(good.evidence.taza?.detail).toBe('critico');
    const none = resolveAction(n, campaign, { ref, actorId: 'shaw', requestId: q.id, choice: { degree: 'critico', skip: [0, 1, 2, 3] } });
    expect(none.evidence.taza).toBeUndefined();
  });

  it('una tirada secreta no se ve en ninguna otra pantalla', () => {
    const { s, q } = asked();
    let n = callRoll(s, { investigatorId: 'shaw', stats: ['medicina'], reason: 'Analizar', requestId: q.id, secret: true });
    expect(playerView(n, campaign, 'd1').rolls).toEqual([]);
    n = submitRoll(n, n.table.rolls[0]!.id, 'medicina', [42]);
    expect(boardView(n, campaign).lastRoll).toBeNull();
    n = resolveAction(n, campaign, { ref, actorId: 'shaw', requestId: q.id });
    expect(n.log.filter((l) => l.kind === 'tirada' && !l.private)).toEqual([]);
  });

  it('las acciones libres las resuelve el máster con sus palabras', () => {
    const s = say(inOffice(), 'd1', { t: 'libre', text: 'Huelo la cortina' });
    const n = resolveFree(s, s.table.requests[0]!.id, 'Huele a hollín.', 5);
    expect(n.table.outcome?.text).toBe('Huele a hollín.');
    expect(n.clock.minutes).toBe(s.clock.minutes + 5);
  });

  it('los sucesos se proponen al máster en vez de saltar solos', () => {
    let s = inOffice();
    s = { ...s, clock: { ...s.clock, minutes: 500 }, campaign: { ...s.campaign, actionsDone: Array.from({ length: 12 }, (_, i) => `x/${i}`) } };
    const n = resolveAction(s, campaign, { ref: { scope: 'element', owner: 'nota', action: 'leer' }, actorId: 'shaw' });
    expect(n.campaign.beatId).toBe('despacho');
    expect(n.table.suggestions).toContain('inspector');
    expect(launchBeat(n, campaign, 'inspector').campaign.beatId).toBe('inspector');
  });
});

describe('secretos', () => {
  it('todos los móviles vibran, pero solo uno recibe algo', () => {
    const s = sendSecret(table(), { to: ['pembroke'], body: 'El inspector te ha guiñado un ojo.' });
    expect(playerView(s, campaign, 'd2').messages.at(-1)).toMatchObject({ kind: 'nota', body: 'El inspector te ha guiñado un ojo.' });
    for (const d of ['d1', 'd3']) expect(playerView(s, campaign, d).messages.at(-1)?.kind).toBe('senuelo');
    const plain = sendSecret({ ...table(), table: { ...table().table, decoys: false } }, { to: ['pembroke'], body: 'x' });
    expect(playerView(plain, campaign, 'd1').messages).toEqual([]);
  });

  it('cada móvil muestra una fotografía distinta', () => {
    let s = inOffice();
    s = launchBeat(s, campaign, 'foto_cambia');
    const arts = IDS.map((id) => playerView(s, campaign, DEV[id as keyof typeof DEV]).messages.at(-1)?.art);
    expect(new Set(arts).size).toBe(3);
  });

  it('la voz del teléfono solo suena en el móvil de quien descuelga', () => {
    let s = launchBeat(inOffice(), campaign, 'telefono_suena');
    s = resolveAction(s, campaign, { ref: { scope: 'beat', owner: 'telefono_suena', action: 'contestar' }, actorId: 'pembroke' });
    const call = playerView(s, campaign, 'd2').messages.find((m) => m.kind === 'llamada');
    expect(call?.speech?.length).toBeGreaterThan(0);
    expect(JSON.stringify([boardView(s, campaign), playerView(s, campaign, 'd1')])).not.toContain('La habitación os espera');
    expect(s.campaign.beatId).toBe('telefono_suena');
    expect(s.table.suggestions).toContain('fin');
  });

  it('una pista se enseña a una sola persona o a todos', () => {
    let s = resolveAction(inOffice(), campaign, { ref: { scope: 'element', owner: 'taza', action: 'tocar' }, actorId: 'shaw' });
    expect(() => say(s, 'd2', { t: 'mostrar', clue: 'taza', to: null })).toThrow('No conoces');
    s = say(s, 'd1', { t: 'mostrar', clue: 'taza', to: 'ashcombe' });
    expect(playerView(s, campaign, 'd3').clues.map((c) => c.id)).toContain('taza');
    expect(playerView(s, campaign, 'd2').clues).toEqual([]);
    s = say(s, 'd3', { t: 'mostrar', clue: 'taza', to: null });
    expect(playerView(s, campaign, 'd2').clues.map((c) => c.id)).toEqual(['taza']);
  });
});

describe('fronteras: nada secreto sale del móvil del máster', () => {
  /** Partida con de todo: notas, tiradas secretas, diarios y susurros. */
  function busy(): GameState {
    let s = inOffice();
    s = resolveAction(s, campaign, { ref: { scope: 'element', owner: 'nota', action: 'leer' }, actorId: 'shaw' });
    s = sendSecret(s, { to: ['pembroke'], body: 'SECRETO-MASTER' });
    s = say(s, 'd2', { t: 'diario', text: 'DIARIO-PEMBROKE' });
    s = say(s, 'd2', { t: 'susurro', text: 'SUSURRO-PEMBROKE' });
    s = say(s, 'd2', { t: 'nota', to: 'ashcombe', text: 'NOTA-A-ASHCOMBE' });
    s = callRoll(s, { investigatorId: 'pembroke', stats: ['buscar_examinar'], reason: 'TIRADA-SECRETA', secret: true });
    return GameStateSchema.parse(s);
  }
  const PRIVATE = ['SECRETO-MASTER', 'DIARIO-PEMBROKE', 'SUSURRO-PEMBROKE', 'NOTA-A-ASHCOMBE', 'TIRADA-SECRETA'];

  it('el tablero no recibe nada privado', () => {
    const json = JSON.stringify(boardView(busy(), campaign));
    for (const p of PRIVATE) expect(json).not.toContain(p);
    for (const id of IDS) for (const t of [getInvestigatorTemplate(id).secret, getInvestigatorTemplate(id).motivation]) expect(json).not.toContain(t);
    for (const m of campaign.privateMessages) expect(json).not.toContain(m.body.slice(0, 40));
    for (const c of campaign.clues) expect(json).not.toContain(c.proves);
  });

  it('un jugador no recibe nada de los demás', () => {
    const json = JSON.stringify(playerView(busy(), campaign, 'd1'));
    for (const p of PRIVATE) expect(json).not.toContain(p);
    expect(JSON.stringify(playerView(busy(), campaign, 'd3'))).toContain('NOTA-A-ASHCOMBE');
    for (const c of campaign.clues) expect(json).not.toContain(c.proves);
  });

  it('un móvil sin silla solo ve lo público', () => {
    const v = playerView(busy(), campaign, 'desconocido');
    for (const p of PRIVATE) expect(JSON.stringify(v)).not.toContain(p);
    expect(v.me).toBeNull();
    expect(v.clues).toEqual([]);
    expect(() => say(busy(), 'desconocido', { t: 'mover', zone: 'ventana' })).toThrow('siéntate');
  });

  it('rechaza intenciones mal formadas', () => {
    for (const bad of [null, {}, { t: 'dar_dinero' }, { t: 'tirar', roll: 'x', stat: 'medicina', rolls: [0] }, { t: 'pedir', ref: { scope: 'element', owner: 'nada', action: 'x' } }])
      expect(() => say(busy(), 'd1', bad)).toThrow();
    expect(() => applyBoardIntent(busy(), campaign, { t: 'diario', text: 'x' })).toThrow();
  });
});

describe('máster', () => {
  it('proyecta lo que quiere y el tablero no enseña el nivel que falta', () => {
    let s = resolveAction(inOffice(), campaign, { ref: { scope: 'element', owner: 'taza', action: 'tocar' }, actorId: 'shaw' });
    s = setStage(s, { kind: 'pista', id: 'taza' });
    const st = boardView(s, campaign).stage;
    expect(st.kind === 'pista' && st.text).toHaveLength(1);
  });

  it('cada orden de sonido se numera para sonar una sola vez', () => {
    const s = playCue(playCue(table(), { sting: 'golpe' }), { speech: [{ voice: 'narrador', text: 'Hola' }] });
    expect(s.table.cue).toMatchObject({ n: 2, sting: 'ninguno' });
  });

  it('cerrar la escena entrega las pistas esenciales que faltan', () => {
    let s = launchBeat(inOffice(), campaign, 'tras_inspector');
    s = leaveScene(s, campaign, 'shaw').state;
    for (const c of essentialClues(campaign, campaign.scenes[0]!)) expect(s.evidence[c.id]?.knownBy).toHaveLength(3);
  });
});

describe('contenido del tablero', () => {
  const scene = campaign.scenes[0]!;
  it('todo elemento tiene zona y sitio en el plano', () => {
    const zones = new Set(scene.board!.zones.map((z) => z.id));
    expect(zones.has(scene.board!.start)).toBe(true);
    for (const e of scene.elements) {
      expect(zones.has(e.zone ?? ''), e.id).toBe(true);
      expect(e.pin, e.id).toBeDefined();
    }
  });
  it('el máster tiene consejos en cada momento', () => {
    for (const b of scene.beats) expect(b.gm.length, b.id).toBeGreaterThan(0);
  });
});
