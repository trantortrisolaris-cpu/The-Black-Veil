import { describe, expect, it } from 'vitest';
import {
  actionAvailability,
  assignInvestigator,
  createGame,
  canFinishSelection,
  canLeaveScene,
  chooseReaction,
  finishSelection,
  freeAction,
  GameError,
  leaveScene,
  markSheetSeen,
  performAction,
  recommendedForThree,
  resolveStabilityCheck,
  shareClue,
  startIntroduction,
  statValue,
  validateOperations,
  type ActionRef,
} from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { campaign, newGame, playingGame, seqRng } from './helpers';

const el = (owner: string, action: string): ActionRef => ({ scope: 'element', owner, action });
const bt = (owner: string, action: string): ActionRef => ({ scope: 'beat', owner, action });
const success = { stat: 'buscar_examinar' as const, rolls: [30], modifier: 'normal' as const };

/** Resuelve todas las pruebas de Estabilidad pendientes con un éxito. */
function clearChecks(s: GameState): GameState {
  while (s.pendingChecks.length) s = resolveStabilityCheck(s, s.pendingChecks[0]!.id, [20]).state;
  return s;
}

function openDoor(s: GameState): GameState {
  return performAction(s, campaign, bt('llegada', 'portero'), 'shaw', { stat: 'persuasion', rolls: [40], modifier: 'normal' }).state;
}

describe('selección de investigadores', () => {
  it('no permite que dos jugadores elijan el mismo investigador', () => {
    const s = newGame(['shaw', 'pembroke', 'ashcombe']);
    expect(() => assignInvestigator(s, 'J2', 'shaw')).toThrow(GameError);
  });
  it('permite personalizar nombre y pronombres sin tocar la mecánica', () => {
    let s = newGame(['shaw', 'pembroke', 'ashcombe']);
    s = assignInvestigator(s, 'J1', 'shaw', { name: 'Ellie Shaw', pronouns: 'elle' });
    const inv = s.investigators.find((i) => i.id === 'shaw')!;
    expect(inv.name).toBe('Ellie Shaw');
    expect(inv.pronouns).toBe('elle');
    expect(statValue(s, 'shaw', 'investigacion_policial')).toBe(75);
  });
  it('habilidades no definidas usan el valor base del atributo', () => {
    const s = newGame();
    // Pembroke: Sigilo (agilidad 45) → ⌊45/4⌋ = 11
    expect(statValue(s, 'pembroke', 'sigilo')).toBe(11);
  });
  it('exige al menos 3 jugadores con investigador', () => {
    // Con 3 jugadores, si uno no ha elegido investigador no se puede seguir.
    let s = createGame({ id: 't', tableName: 'Mesa', playerNames: ['A', 'B', 'C'], campaign, now: '2026-01-01T00:00:00Z' });
    s = assignInvestigator(assignInvestigator(s, 'J1', 'shaw'), 'J2', 'pembroke');
    expect(canFinishSelection(s).ok).toBe(false);
    // Y no se puede crear una mesa de menos de 3.
    expect(() => createGame({ id: 't', tableName: 'Mesa', playerNames: ['A', 'B'], campaign, now: '2026-01-01T00:00:00Z' })).toThrow(/entre 3 y 6/);
  });
  it('recomienda perfiles complementarios para 3 jugadores', () => {
    expect(new Set(recommendedForThree()).size).toBe(3);
  });
  it('todos deben ver su ficha privada antes de empezar', () => {
    let s = finishSelection(newGame());
    s = markSheetSeen(s, 'shaw');
    expect(() => startIntroduction(s, seqRng([0.5]))).toThrow(/ficha privada/);
  });
  it('las variables de campaña se adaptan a los investigadores elegidos', () => {
    const s = playingGame(['holloway', 'reed', 'vale']);
    const ids = s.investigators.map((i) => i.id);
    const { noteAuthor, photoA, photoB } = s.campaign.vars;
    expect(ids).toContain(noteAuthor);
    expect(new Set([noteAuthor, photoA, photoB]).size).toBe(3);
  });
});

describe('escena del despacho de Wren', () => {
  it('empieza en la llegada y la puerta se abre por cualquier vía, incluso fallando', () => {
    const s = playingGame();
    expect(s.campaign.beatId).toBe('llegada');
    const failed = performAction(s, campaign, bt('llegada', 'derribar'), 'shaw', { stat: 'atletismo', rolls: [90], modifier: 'normal' });
    expect(failed.check?.degree).toBe('fallo');
    expect(failed.state.campaign.beatId).toBe('despacho');
    expect(failed.state.investigators.find((i) => i.id === 'shaw')!.hp).toBe(12);
    expect(failed.state.campaign.flags.ruido).toBe(true);
  });

  it('leer la nota descubre la pista esencial y envía la nota privada al autor', () => {
    let s = openDoor(playingGame());
    const r = performAction(s, campaign, el('nota', 'leer'), 'pembroke');
    s = r.state;
    expect(r.text).toContain('Eleanor Shaw'); // noteAuthor = shaw
    expect(s.evidence.nota?.status).toBe('compartida');
    const msg = s.privateMessages.find((m) => m.source === 'msg_letra');
    expect(msg?.to).toBe('shaw');
    expect(msg?.delivered).toBe(false);
    // El registro común no contiene el contenido privado.
    expect(s.log.some((l) => l.text.includes('Es tu letra'))).toBe(false);
  });

  it('las notas privadas solo llegan a investigadores presentes', () => {
    let s = openDoor(playingGame(['shaw', 'pembroke', 'reed']));
    s = performAction(s, campaign, el('reloj', 'examinar'), 'shaw', success).state;
    expect(s.privateMessages.some((m) => m.source === 'msg_ashcombe_llave')).toBe(false);
    expect(s.campaign.flags.llave_cajon).toBe(true);
  });

  it('una tirada fallida no impide obtener una pista esencial', () => {
    let s = openDoor(playingGame());
    const r = performAction(s, campaign, el('reloj', 'examinar'), 'shaw', { ...success, rolls: [99] });
    expect(r.check?.degree).toBe('fallo');
    s = r.state;
    expect(s.evidence.reloj).toBeDefined();
    expect(s.evidence.reloj?.detail).toBe('base');
    expect(s.campaign.flags.llave_cajon).toBe(true);
  });

  it('el crítico revela más detalle y la pista se amplía, no se duplica', () => {
    let s = openDoor(playingGame());
    s = performAction(s, campaign, el('nota', 'leer'), 'shaw').state;
    s = performAction(s, campaign, el('nota', 'analizar'), 'shaw', { stat: 'investigacion_policial', rolls: [3], modifier: 'normal' }).state;
    expect(s.evidence.nota?.detail).toBe('critico');
  });

  it('las acciones con requisito están bloqueadas hasta cumplirlo', () => {
    const s = openDoor(playingGame());
    const av = actionAvailability(s, campaign, el('nota', 'analizar'));
    expect(av.enabled).toBe(false);
    expect(av.reason).toMatch(/leerla/);
    expect(() => performAction(s, campaign, el('nota', 'analizar'), 'shaw', success)).toThrow(GameError);
  });

  it('una acción de una sola vez no se repite', () => {
    let s = openDoor(playingGame());
    s = performAction(s, campaign, el('nota', 'leer'), 'shaw').state;
    expect(() => performAction(s, campaign, el('nota', 'leer'), 'shaw')).toThrow(GameError);
  });

  it('el motor calcula el grado, no quien llama', () => {
    const s = openDoor(playingGame());
    // Pembroke tiene Buscar/Examinar 50: un 55 es fallo.
    const r = performAction(s, campaign, el('escritorio', 'registrar'), 'pembroke', { stat: 'buscar_examinar', rolls: [55], modifier: 'normal' });
    expect(r.check?.skill).toBe(50);
    expect(r.check?.degree).toBe('fallo');
  });

  it('ver la fotografía exige pruebas de Estabilidad a los retratados, que bloquean acciones hasta resolverse', () => {
    let s = openDoor(playingGame());
    s = performAction(s, campaign, el('fotografia', 'mirar'), 'shaw').state;
    expect(s.pendingChecks.map((c) => c.investigatorId).sort()).toEqual(['ashcombe', 'pembroke']);
    expect(actionAvailability(s, campaign, el('reloj', 'examinar')).enabled).toBe(false);
    const res = resolveStabilityCheck(s, s.pendingChecks[0]!.id, [100]);
    expect(res.check.degree).toBe('pifia');
    expect(res.loss).toBe(3);
    expect(res.suggestReaction).toBe(false);
    s = clearChecks(res.state);
    expect(actionAvailability(s, campaign, el('reloj', 'examinar')).enabled).toBe(true);
  });

  it('una pérdida brusca propone una reacción que elige el jugador', () => {
    let s = openDoor(playingGame());
    s = performAction(s, campaign, el('nota', 'leer'), 'shaw').state;
    s = { ...s, pendingChecks: [{ id: 'X1', investigatorId: 'shaw', intensity: 'moderada', reason: 'prueba' }] };
    const r = resolveStabilityCheck(s, 'X1', [95]);
    expect(r.loss).toBe(4);
    expect(r.suggestReaction).toBe(true);
    const after = chooseReaction(r.state, 'shaw', 'temblor');
    expect(after.investigators.find((i) => i.id === 'shaw')!.conditions).toContain('Temblor');
  });

  it('el inspector llega tras varias acciones y la escena vuelve a la exploración', () => {
    let s = openDoor(playingGame());
    const sequence: ActionRef[] = [el('nota', 'leer'), el('reloj', 'examinar'), el('taza', 'tocar'), el('ventana', 'mirar'), el('chimenea', 'examinar'), el('telefono', 'examinar')];
    for (const ref of sequence) {
      if (s.campaign.beatId !== 'despacho') break;
      s = clearChecks(performAction(s, campaign, ref, 'shaw', success).state);
    }
    expect(s.campaign.beatId).toBe('inspector');
    expect(s.campaign.eventsFired).toContain('llega_inspector');
    expect(canLeaveScene(s, campaign)).toBe(false);
    s = performAction(s, campaign, bt('inspector', 'hablar'), 'shaw', { stat: 'investigacion_policial', rolls: [40], modifier: 'normal' }).state;
    expect(s.campaign.beatId).toBe('tras_inspector');
    expect(s.investigators.find((i) => i.id === 'shaw')!.items.some((it) => it.name.includes('Hargreaves'))).toBe(true);
    expect(canLeaveScene(s, campaign)).toBe(true);
  });

  it('al terminar la escena se garantizan las pistas esenciales y suena el teléfono', () => {
    let s = openDoor(playingGame());
    s = performAction(s, campaign, el('nota', 'leer'), 'shaw').state;
    s = { ...s, campaign: { ...s.campaign, beatId: 'tras_inspector', flags: { ...s.campaign.flags, inspector_se_fue: true } } };
    const r = leaveScene(s, campaign, 'pembroke');
    const essentials = campaign.clues.filter((c) => c.type === 'esencial').map((c) => c.id);
    for (const id of essentials) expect(r.state.evidence[id], id).toBeDefined();
    expect(r.text).toContain('La fotografía de los diecisiete');
    expect(r.state.campaign.beatId).toBe('telefono_suena');
    const end = performAction(r.state, campaign, bt('telefono_suena', 'contestar'), 'pembroke');
    expect(end.state.campaign.beatId).toBe('fin');
    expect(end.state.pendingChecks[0]?.intensity).toBe('moderada');
    expect(end.state.privateMessages.some((m) => m.source === 'msg_voz' && m.to === 'shaw')).toBe(true);
  });

  it('la fotografía muestra versiones distintas a cada investigador', () => {
    let s = openDoor(playingGame(['shaw', 'pembroke', 'ashcombe', 'reed']));
    s = clearChecks(performAction(s, campaign, el('fotografia', 'mirar'), 'reed').state);
    s = { ...s, campaign: { ...s.campaign, beatId: 'tras_inspector', flags: { ...s.campaign.flags, inspector_se_fue: true } } };
    s = performAction(s, campaign, el('fotografia', 'volver'), 'reed').state;
    expect(s.campaign.beatId).toBe('foto_cambia');
    const bySource = (src: string) => s.privateMessages.filter((m) => m.source === src).map((m) => m.to).sort();
    expect(bySource('msg_foto_a')).toEqual(['pembroke']);
    expect(bySource('msg_foto_b')).toEqual(['ashcombe']);
    expect(bySource('msg_foto_otros')).toEqual(['reed', 'shaw']);
    expect(s.pendingChecks).toHaveLength(4);
  });
});

describe('validación de operaciones (puerta para la IA)', () => {
  it('rechaza operaciones mal formadas o con referencias inexistentes', () => {
    const s = playingGame();
    const errors = validateOperations(s, campaign, [
      { op: 'discover_clue', clue: 'no_existe' },
      { op: 'adjust', target: 'moriarty', stat: 'hp', delta: -3 },
      { op: 'teleport' },
      { op: 'goto_beat', beat: 'cripta' },
    ]);
    expect(errors).toHaveLength(4);
  });
  it('acepta operaciones válidas', () => {
    const s = playingGame();
    expect(validateOperations(s, campaign, [{ op: 'advance_time', minutes: 10 }, { op: 'discover_clue', clue: 'nota' }, { op: 'share_clue', clue: 'nota' }])).toEqual([]);
  });
});

describe('otras acciones de mesa', () => {
  it('acción libre con tirada queda registrada y consume tiempo', () => {
    const s = openDoor(playingGame());
    const r = freeAction(s, 'pembroke', 'Tomar el pulso a Mr. Dobbs', { stat: 'medicina', rolls: [10], modifier: 'normal' });
    expect(r.check?.degree).toBe('critico');
    expect(r.state.clock.minutes).toBe(s.clock.minutes + 5);
    expect(r.state.log.at(-1)?.text).toMatch(/Tomar el pulso/);
  });
  it('compartir una pista la hace conocida por todos', () => {
    let s = openDoor(playingGame());
    s = performAction(s, campaign, el('taza', 'tocar'), 'pembroke').state;
    expect(s.evidence.taza?.knownBy).toEqual(['pembroke']);
    s = shareClue(s, 'taza');
    expect(s.evidence.taza?.knownBy.sort()).toEqual(['ashcombe', 'pembroke', 'shaw']);
  });
});

describe('ajustes al crear la partida', () => {
  it('dados físicos por defecto, digitales si se eligen al empezar', () => {
    const base = { id: 'x', tableName: 'Mesa', playerNames: ['A', 'B', 'C'], campaign, now: '2026-01-01T00:00:00Z' };
    expect(createGame(base).settings.diceMode).toBe('fisico');
    expect(createGame({ ...base, settings: { diceMode: 'digital' } }).settings.diceMode).toBe('digital');
    expect(() => createGame({ ...base, playerNames: ['A', 'B'] })).toThrow();
  });
});
