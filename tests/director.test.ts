/** Director automático: partidas enteras sin nadie dirigiendo. */
import { describe, expect, it, vi } from 'vitest';
import { getInvestigatorTemplate } from '../src/data/investigators';
import { bench, dropFor, pause, proceed, repeatLast, resume, rollFor, setDirector, skipLine, step, WAIT } from '../src/engine/director';
import type { Interpreter } from '../src/engine/director';
import { DIRECTOR_HINTS, DIRECTOR_LINES } from '../src/engine/narrative/director-lines';
import { startIntroduction } from '../src/engine/state/engine';
import { LEAVE_VOTE, READY_VOTE, type GameState } from '../src/engine/state/schema';
import { boardView, playerView } from '../src/engine/table/views';
import type { Move } from '../src/engine/understand/types';
import { Sim } from './director-sim';
import { campaign, newGame, seqRng } from './helpers';

vi.setConfig({ testTimeout: 60_000 });

const IDS = ['shaw', 'pembroke', 'ashcombe'];
const el = (owner: string, action: string) => ({ scope: 'element' as const, owner, action });
const bt = (owner: string, action: string) => ({ scope: 'beat' as const, owner, action });

function intro(): Sim {
  return new Sim(startIntroduction(newGame(IDS), seqRng([0.999])), campaign);
}
/** Ya en el rellano, con la llegada contada. */
function arrived(): Sim {
  const t = intro();
  t.until(() => t.heard.includes(DIRECTOR_LINES.listos));
  for (const id of IDS) t.send(id, { t: 'votar', choice: READY_VOTE });
  t.until(() => t.state.phase === 'juego');
  t.calm();
  return t;
}
/** Dentro del despacho, con la mesa en calma. */
function inside(): Sim {
  const t = arrived();
  t.send('pembroke', { t: 'pedir', ref: bt('llegada', 'portero') });
  t.until(() => t.beat === 'despacho');
  t.calm();
  return t;
}
const saying = (move: Move, label = 'Eso'): Interpreter => () => ({ kind: 'hacer', candidate: { id: 'x', label, move, score: 1 } });

/** Cada uno hace, en su zona, todo lo que le quede por hacer. */
function explore(t: Sim, stop: () => boolean): void {
  for (let i = 0; i < 80 && !stop(); i++) {
    for (const id of t.present) {
      const v = t.view(id);
      if (v.requests.length) continue;
      const near = v.places.filter((p) => p.here).flatMap((p) => p.actions).find((a) => a.enabled && !a.done && !a.asked);
      if (near) {
        t.send(id, { t: 'pedir', ref: near.ref });
        continue;
      }
      const here = v.party.find((p) => p.id === id)?.zone;
      const next = v.zones.filter((z) => z.open && z.id !== here)[i % 4];
      if (v.exploration && next) t.send(id, { t: 'mover', zone: next.id });
    }
    t.run(20);
  }
  expect(stop()).toBe(true);
}

/** El Capítulo I de principio a fin, sin tocar el motor: solo peticiones de los móviles. */
function chapterOne(die: number, open: string, answerPhone: boolean): Sim {
  const t = arrived();
  t.die = die;
  t.send('shaw', { t: 'pedir', ref: bt('llegada', open) });
  t.until(() => t.beat === 'despacho');
  t.calm();
  explore(t, () => t.beat === 'inspector');
  t.calm();
  t.send('pembroke', { t: 'pedir', ref: bt('inspector', 'hablar') });
  t.until(() => t.beat === 'tras_inspector');
  explore(t, () => t.beat === 'foto_cambia');
  t.calm();
  t.send('ashcombe', { t: 'pedir', ref: bt('foto_cambia', 'seguir') });
  t.until(() => t.beat === 'tras_fotografia');
  t.calm();
  for (const id of IDS.slice(0, 2)) t.send(id, { t: 'votar', choice: LEAVE_VOTE });
  t.until(() => t.beat === 'telefono_suena');
  t.calm();
  t.send('ashcombe', { t: 'pedir', ref: bt('telefono_suena', answerPhone ? 'contestar' : 'dejar_sonar') });
  t.until(() => t.beat === 'fin');
  t.calm();
  return t;
}

describe('partida completa sin máster', () => {
  const beats = ['llegada', 'despacho', 'inspector', 'tras_inspector', 'foto_cambia', 'tras_fotografia', 'telefono_suena', 'fin'];
  const narrated = (t: Sim) => campaign.scenes[0]!.beats.map((b) => [b.id, t.heard.findIndex((h) => b.narration[0]!.replace(/^@\S+ /, '').startsWith(h.slice(0, 30)))] as const);

  for (const [name, die, open, phone] of [
    ['con éxitos', 5, 'ganzua', true],
    ['con fallos', 90, 'derribar', false],
    ['con pifias', 100, 'ganzua', true],
  ] as const)
    it(`Capítulo I ${name}`, () => {
      const t = chapterOne(die, open, phone);
      expect(t.state.campaign.beatsEntered).toEqual(beats);
      // Cada momento se narra una vez y en su orden.
      const order = narrated(t);
      expect(order.every(([, i]) => i >= 0)).toBe(true);
      expect(order.map(([, i]) => i)).toEqual([...order.map(([, i]) => i)].sort((a, b) => a - b));
      for (const b of campaign.scenes[0]!.beats) expect(t.heard.filter((h) => h === b.narration[0]).length, b.id).toBeLessThanOrEqual(1);
      // Regla de oro: las pistas esenciales, tarde o temprano, las tienen todos los que deben.
      for (const c of campaign.clues.filter((x) => x.type === 'esencial' && JSON.stringify(campaign.scenes[0]).includes(`"${x.id}"`))) expect(t.state.evidence[c.id], c.id).toBeDefined();
      expect(t.state.table.requests).toEqual([]);
      expect(t.state.table.rolls).toEqual([]);
    });

  it('nada privado se oye ni se ve en el tablero en toda la partida', () => {
    const t = chapterOne(90, 'portero', true);
    const out = JSON.stringify([t.heard, t.shown, boardView(t.state, campaign)]);
    for (const m of campaign.privateMessages) expect(out, m.id).not.toContain(m.body.slice(0, 40));
    // La voz del teléfono solo la oye quien descuelga.
    expect(out).not.toContain('La habitación os espera');
    for (const id of IDS) for (const x of [getInvestigatorTemplate(id).secret, getInvestigatorTemplate(id).motivation]) expect(out).not.toContain(x.slice(0, 40));
    for (const c of campaign.clues) for (const x of [c.proves, c.doesNotProve]) expect(out).not.toContain(x.slice(0, 40));
    for (const b of campaign.scenes[0]!.beats) for (const g of b.gm) expect(out).not.toContain(g.slice(0, 40));
  });
});

describe('introducción', () => {
  it('se narra entera y empieza cuando todos los presentes están listos', () => {
    const t = intro();
    t.until(() => t.heard.includes(DIRECTOR_LINES.listos));
    expect(t.heard.slice(0, campaign.introduction.length)).toEqual(campaign.introduction);
    t.run(300);
    expect(t.state.phase).toBe('introduccion');
    t.send('shaw', { t: 'decir', text: 'Ya estamos listos' });
    t.send('pembroke', { t: 'votar', choice: READY_VOTE });
    t.run(5);
    expect(t.state.phase).toBe('introduccion');
    t.present = ['shaw', 'pembroke']; // Ashcombe se queda sin batería
    t.run(5);
    expect(t.state.phase).toBe('introduccion'); // un corte breve no cuenta
    t.run(WAIT.vote / 1000);
    expect(t.state.phase).toBe('juego');
    expect(t.state.table.votes).toEqual({});
  });

  it('la tableta puede empezar sin esperar', () => {
    const t = intro();
    t.run(3);
    t.state = proceed(t.state, campaign, t.ctx());
    t.run(1);
    expect(t.beat).toBe('llegada');
    expect(t.heard.at(-1)).toContain('La escalera huele a cera');
  });
});

describe('peticiones', () => {
  it('una acción con tirada: dado en su móvil, suspense, resultado narrado y momento nuevo después', () => {
    const t = arrived();
    t.answering = false;
    t.die = 5;
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'ganzua') });
    t.run(1);
    expect(t.view('shaw').rolls[0]).toMatchObject({ stats: ['cerrajeria', 'agilidad'], reason: 'Abrir la cerradura', secret: false });
    expect(boardView(t.state, campaign).auto?.waiting).toEqual([{ id: 'shaw', name: 'Beatrice Shaw', for: 'tirada' }].map((x) => ({ ...x, name: t.state.investigators[0]!.name })));
    t.answer('shaw');
    t.run(2);
    expect(t.state.campaign.actionsDone).toEqual([]); // el dado sigue rodando en el tablero
    t.run(5);
    expect(t.heard.at(-1)).toMatch(/pestillo/);
    expect(t.beat).toBe('llegada'); // el despacho no aparece hasta que se cuenta cómo se abre
    expect(boardView(t.state, campaign).stage.kind).toBe('plano');
    t.until(() => t.beat === 'despacho');
    expect(boardView(t.state, campaign)).toMatchObject({ beatTitle: 'El despacho', stage: { kind: 'arte', art: 'momentos/despacho' } });
    t.calm();
    expect(boardView(t.state, campaign).stage.kind).toBe('plano');
  });

  it('el modificador del guion llega con su motivo', () => {
    const t = inside();
    t.answering = false;
    t.send('shaw', { t: 'mover', zone: 'escritorio' });
    t.send('shaw', { t: 'pedir', ref: el('taza', 'analizar') });
    t.run(1);
    expect(t.view('shaw').rolls[0]).toMatchObject({ modifier: 'ventaja', note: expect.stringContaining('reactivo') });
  });

  it('varios piden a la vez: nada se pierde y se cuenta de uno en uno', () => {
    const t = inside();
    t.send('shaw', { t: 'mover', zone: 'escritorio' });
    t.send('pembroke', { t: 'mover', zone: 'archivo' });
    t.send('ashcombe', { t: 'mover', zone: 'ventana' });
    t.send('shaw', { t: 'pedir', ref: el('nota', 'leer') });
    t.send('pembroke', { t: 'pedir', ref: el('reloj', 'examinar') });
    t.send('pembroke', { t: 'pedir', ref: el('archivo', 'revisar') });
    t.send('ashcombe', { t: 'pedir', ref: el('ventana', 'mirar') });
    t.answering = false;
    t.run(1);
    // Mientras se cuenta lo primero, Pembroke ya puede tirar sus dos dados.
    expect(t.state.table.director.current?.line.id).toMatch(/^resultado/);
    expect(t.view('pembroke').rolls).toHaveLength(2);
    t.answering = true;
    t.calm();
    expect(t.state.campaign.actionsDone).toEqual(expect.arrayContaining(['nota/leer', 'reloj/examinar', 'archivo/revisar', 'ventana/mirar']));
    expect(t.heard.filter((h) => /filamento|No permitáis que la habitación|3:17|expediente|bombín/.test(h)).length).toBeGreaterThanOrEqual(4);
  });

  it('si dos piden lo mismo, el segundo se entera de que ya está hecho', () => {
    const t = inside();
    for (const id of ['shaw', 'ashcombe']) {
      t.send(id, { t: 'mover', zone: 'ventana' });
      t.send(id, { t: 'pedir', ref: el('ventana', 'mirar') });
    }
    t.calm();
    expect(t.state.campaign.actionsDone.filter((a) => a === 'ventana/mirar')).toHaveLength(1);
    expect(t.view('ashcombe').reply?.text).toMatch(/adelantado/);
  });

  it('lo que se comparte con todos se enseña en el tablero; lo demás, no', () => {
    const t = inside();
    t.shown = [];
    t.send('shaw', { t: 'mover', zone: 'escritorio' });
    t.send('shaw', { t: 'pedir', ref: el('taza', 'tocar') });
    t.calm();
    expect(t.shown.join()).not.toContain('"pista"');
    t.send('shaw', { t: 'pedir', ref: el('nota', 'leer') });
    t.calm();
    expect(t.shown.some((s) => s.includes('"id":"nota"'))).toBe(true);
    t.send('shaw', { t: 'mostrar', clue: 'taza', to: null });
    t.run(2);
    expect(boardView(t.state, campaign).stage).toMatchObject({ kind: 'pista', id: 'taza' });
    expect(t.heard.at(-1)).toBe(DIRECTOR_LINES.pista);
    t.calm();
    expect(boardView(t.state, campaign).stage.kind).toBe('plano');
  });
});

describe('desconexiones y esperas', () => {
  it('quien se va a mitad de una tirada no para la mesa', () => {
    const t = inside();
    t.send('shaw', { t: 'mover', zone: 'escritorio' });
    t.send('shaw', { t: 'pedir', ref: el('escritorio', 'registrar') });
    t.present = ['pembroke', 'ashcombe'];
    t.send('ashcombe', { t: 'mover', zone: 'ventana' });
    t.send('ashcombe', { t: 'pedir', ref: el('ventana', 'mirar') });
    t.run(15);
    expect(t.state.campaign.actionsDone).toContain('ventana/mirar');
    t.run(WAIT.request / 1000);
    expect(t.state.table.requests).toEqual([]);
    expect(t.view('shaw').reply?.text).toMatch(/volver a pedirlo/);
    t.present = [...IDS];
    t.send('shaw', { t: 'pedir', ref: el('escritorio', 'registrar') });
    t.calm();
    expect(t.state.campaign.actionsDone).toContain('escritorio/registrar');
  });

  it('las pruebas de Estabilidad se esperan, y si el móvil no está las tira el director', () => {
    const t = inside();
    t.answering = false;
    t.state = { ...t.state, table: { ...t.state.table, suggestions: ['inspector'] }, pendingChecks: [{ id: 'C1', investigatorId: 'shaw', intensity: 'leve', reason: 'x' }] };
    t.run(60);
    expect(t.beat).toBe('despacho');
    t.present = ['pembroke', 'ashcombe'];
    t.run(WAIT.check.gone / 1000 + 2);
    expect(t.state.pendingChecks).toEqual([]);
    expect(t.beat).toBe('inspector');
  });

  it('desde la tableta se puede tirar por alguien, retirar su acción o darlo por ausente', () => {
    const t = arrived();
    t.answering = false;
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'ganzua') });
    t.run(1);
    const rolled = rollFor(t.state, 'shaw', () => 0.1);
    expect(rolled.table.rolls[0]?.result?.kept).toBe(11);
    t.state = dropFor(t.state, 'shaw');
    expect(t.state.table.requests).toEqual([]);
    t.state = bench(t.state, 'shaw', true);
    t.run(1);
    expect(Object.keys(t.state.table.director.away)).toEqual(['shaw']);
    t.state = bench(t.state, 'shaw', false);
    t.run(1);
    expect(t.state.table.director.away).toEqual({});
  });

  it('un sobre sin abrir retrasa el suceso, pero no lo impide', () => {
    const t = inside();
    t.answering = false;
    t.state = { ...t.state, table: { ...t.state.table, suggestions: ['inspector'] }, privateMessages: t.state.privateMessages.map((m) => ({ ...m, delivered: true })) };
    t.state.privateMessages.push({ id: 'P1', source: 'x', to: 'shaw', title: 'x', body: 'x', delivered: false, kind: 'nota', minute: 0 });
    t.run(10);
    expect(t.beat).toBe('despacho');
    t.run(WAIT.note.here / 1000);
    expect(t.beat).toBe('inspector');
  });
});

describe('recarga y controles', () => {
  it('al recargar a mitad de una narración se retoma en ese párrafo y sigue', () => {
    const t = arrived();
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'portero') });
    t.until(() => t.heard.at(-1)?.startsWith('El despacho es pequeño') ?? false);
    const before = t.heard.length;
    t.reload();
    expect(t.heard[before]).toContain('El despacho es pequeño');
    t.calm();
    expect(t.heard.slice(before).join()).toContain('pestillo echado');
    expect(t.heard.filter((h) => h === 'No hay nadie.')).toHaveLength(1);
  });

  it('recargar con el dado en el aire, con un momento por llegar o con pruebas pendientes no pierde nada', () => {
    const t = arrived();
    t.answering = false;
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'ganzua') });
    t.run(1);
    t.reload();
    expect(t.view('shaw').rolls).toHaveLength(1); // la hora fuera no cuenta como espera
    t.answer('shaw');
    t.until(() => t.state.table.director.next === 'despacho');
    t.reload();
    t.until(() => t.beat === 'despacho');
    t.state = { ...t.state, pendingChecks: [{ id: 'C1', investigatorId: 'shaw', intensity: 'leve', reason: 'x' }] };
    t.reload();
    t.run(20);
    expect(t.state.pendingChecks).toHaveLength(1);
  });

  it('pausa, repetir y saltar', () => {
    const t = arrived();
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'llamar') });
    t.run(1);
    const line = t.heard.at(-1)!;
    t.state = pause(t.state);
    t.run(60);
    expect(step(t.state, campaign, t.ctx())).toBeNull();
    expect(t.heard.at(-1)).toBe(line);
    t.state = resume(t.state, t.now);
    t.run(1);
    expect(t.heard.filter((h) => h === line)).toHaveLength(2);
    t.calm();
    t.state = repeatLast(t.state);
    t.run(1);
    expect(t.heard.filter((h) => h === line)).toHaveLength(3);
    t.state = skipLine(t.state);
    expect(t.state.table.director.current).toBeNull();
    expect(t.state.table.cue?.speech).toEqual([]);
    t.calm();
  });

  it('si el reproductor no avisa nunca, la partida no se queda muda para siempre', () => {
    const t = arrived();
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'llamar') });
    t.run(1);
    for (let i = 0; i < 120; i++) {
      t.now += 1000;
      t.state = step(t.state, campaign, { ...t.ctx(), spoken: 0 }) ?? t.state;
    }
    expect(t.state.table.director.current).toBeNull();
  });
});

describe('silencio en la mesa', () => {
  it('tres indicaciones como mucho, distintas, y solo con cosas a la vista', () => {
    const t = arrived();
    t.run(1500);
    const hints = t.heard.filter((h) => (DIRECTOR_HINTS as readonly string[]).includes(h));
    expect(hints).toEqual([...DIRECTOR_HINTS]);
    expect(boardView(t.state, campaign).auto?.hint).toEqual(['Llamar y escuchar', 'Abrir la cerradura', 'Forzar la puerta', 'Convencer al portero']);
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'llamar') });
    t.calm();
    expect(boardView(t.state, campaign).auto?.hint).toEqual([]);
  });

  it('si no queda nada que hacer, el tiempo de la historia avanza hasta el siguiente suceso', () => {
    const t = inside();
    const all = campaign.scenes[0]!.elements.flatMap((e) => e.actions.map((a) => `${e.id}/${a.id}`));
    t.state = { ...t.state, campaign: { ...t.state.campaign, actionsDone: all, sceneStart: { minutes: t.state.clock.minutes, done: all.length } } };
    t.until(() => t.beat === 'inspector', 400);
  });
});

describe('de viva voz', () => {
  const heardBy = (t: Sim, id: string) => t.view(id).reply;

  it('una acción lejana mueve la ficha y se hace', () => {
    const t = inside();
    t.interpret = saying({ do: 'accion', ref: el('ventana', 'mirar'), goTo: 'ventana' }, 'Asomarse a la calle');
    t.send('shaw', { t: 'decir', text: 'me asomo a la ventana' });
    expect(t.state.table.zones.shaw).toBe('ventana');
    expect(heardBy(t, 'shaw')).toMatchObject({ heard: 'me asomo a la ventana', text: 'Asomarse a la calle.', options: [] });
    t.calm();
    expect(t.state.campaign.actionsDone).toContain('ventana/mirar');
  });

  it('si no se puede, se lo dice solo a esa persona', () => {
    const t = arrived();
    t.interpret = saying({ do: 'mover', zone: 'ventana' });
    t.send('shaw', { t: 'decir', text: 'voy a la ventana' });
    expect(heardBy(t, 'shaw')?.text).toBe('La puerta está cerrada.');
    expect(heardBy(t, 'pembroke')).toBeNull();
    expect(JSON.stringify(boardView(t.state, campaign))).not.toContain('voy a la ventana');
  });

  it('una duda se contesta eligiendo, y la opción sobrevive a una recarga', () => {
    const t = inside();
    t.interpret = () => ({ kind: 'duda', reply: '¿Qué quieres mirar?', options: [
      { id: 'a', label: 'La ventana', move: { do: 'mover', zone: 'ventana' }, score: 0.5 },
      { id: 'b', label: 'La chimenea', move: { do: 'mover', zone: 'chimenea' }, score: 0.5 },
    ] });
    t.send('shaw', { t: 'decir', text: 'voy allí' });
    expect(heardBy(t, 'shaw')?.options).toEqual([{ id: 'a', label: 'La ventana' }, { id: 'b', label: 'La chimenea' }]);
    expect(() => t.send('pembroke', { t: 'escoger', option: 'b' })).toThrow();
    t.reload();
    t.send('shaw', { t: 'escoger', option: 'b' });
    expect(t.state.table.zones.shaw).toBe('chimenea');
    expect(heardBy(t, 'shaw')?.options).toEqual([]);
    expect(() => t.send('shaw', { t: 'escoger', option: 'b' })).toThrow();
  });

  it('las consultas salen de la vista de quien pregunta', () => {
    const t = inside();
    t.send('shaw', { t: 'mover', zone: 'escritorio' });
    t.send('shaw', { t: 'pedir', ref: el('taza', 'tocar') });
    t.calm();
    const ask = (id: string, about: 'opciones' | 'lugar' | 'pistas' | 'estado' | 'repetir' | 'hora') => {
      t.interpret = saying({ do: 'consulta', about });
      t.send(id, { t: 'decir', text: '¿?' });
      return heardBy(t, id)!;
    };
    expect(ask('shaw', 'pistas').text).toContain('taza');
    expect(ask('shaw', 'pistas').speech).toEqual([]); // no se dice en alto lo que solo sabe él
    expect(ask('pembroke', 'pistas').text).not.toContain('taza');
    expect(ask('shaw', 'lugar').text).toContain('El escritorio');
    expect(ask('shaw', 'opciones').text).toContain('Leer la nota');
    expect(ask('pembroke', 'opciones').text).not.toContain('Leer la nota');
    expect(ask('shaw', 'hora').text).toMatch(/\d\d:\d\d/);
    expect(ask('shaw', 'estado').text).toContain('Salud');
    expect(ask('pembroke', 'repetir').text).toContain('Está caliente');
  });

  it('un dado dictado vale con la mejor habilidad, y con ventaja hacen falta dos', () => {
    const t = inside();
    t.answering = false;
    t.send('pembroke', { t: 'mover', zone: 'escritorio' });
    t.send('pembroke', { t: 'pedir', ref: el('taza', 'analizar') });
    t.run(1);
    const roll = t.view('pembroke').rolls[0]!.id;
    t.interpret = saying({ do: 'tirada', roll, rolls: [40] });
    t.send('pembroke', { t: 'decir', text: 'he sacado un cuarenta' });
    expect(heardBy(t, 'pembroke')?.text).toMatch(/dos/);
    t.interpret = saying({ do: 'tirada', roll, rolls: [40, 12] });
    t.send('pembroke', { t: 'decir', text: 'cuarenta y doce' });
    expect(t.view('pembroke').rolls[0]?.result).toMatchObject({ stat: 'medicina', kept: 12 });
  });

  it('un susurro queda entre los dos', () => {
    const t = inside();
    t.send('shaw', { t: 'susurro', text: 'ME-GUARDO-LA-CARTA' });
    expect(t.state.table.requests).toEqual([]);
    expect(heardBy(t, 'shaw')?.text).toBeTruthy();
    expect(JSON.stringify([boardView(t.state, campaign), t.view('pembroke')])).not.toContain('ME-GUARDO');
  });

  it('con máster humano le llega como petición, enlazada si está clara', () => {
    const t = inside();
    t.state = setDirector(t.state, 'humano', t.now);
    t.send('shaw', { t: 'decir', text: 'huelo la cortina' });
    expect(t.state.table.requests[0]).toMatchObject({ kind: 'libre', text: 'huelo la cortina' });
    t.interpret = saying({ do: 'accion', ref: el('ventana', 'mirar'), goTo: 'ventana' });
    t.send('shaw', { t: 'decir', text: 'me asomo' });
    expect(t.state.table.requests[1]).toMatchObject({ kind: 'accion', ref: el('ventana', 'mirar'), text: 'me asomo' });
    expect(t.state.table.zones.shaw).toBe('rellano');
    expect(step(t.state, campaign, t.ctx())).toBeNull();
  });
});

describe('cambiar de director', () => {
  it('ida y vuelta sin repetir lo contado ni perder lo que venía', () => {
    const t = arrived();
    t.send('shaw', { t: 'pedir', ref: bt('llegada', 'portero') });
    t.until(() => t.state.table.director.next === 'despacho');
    const human: GameState = setDirector(t.state, 'humano', t.now);
    expect(human.table.suggestions).toEqual(['despacho']);
    expect(human.table.director).toMatchObject({ next: null, current: null, queue: [] });
    t.state = setDirector(human, 'app', t.now);
    const n = t.heard.length;
    t.until(() => t.beat === 'despacho');
    t.calm();
    expect(t.heard.slice(n).join()).not.toContain('La escalera huele');
    expect(t.heard.slice(n)).toContain('No hay nadie.');
  });

  it('la vista del jugador no enseña la memoria del director', () => {
    const t = inside();
    expect(JSON.stringify([playerView(t.state, campaign, t.device('shaw')), boardView(t.state, campaign)])).not.toMatch(/"(queue|choices|told|waits|benched)"/);
  });
});
