/** Improvisar: lo que contesta el máster (y los personajes) a lo que no está en el guion. */
import { describe, expect, it } from 'vitest';
import { getCampaign } from '../src/engine/narrative/campaign';
import { splitSpeech } from '../src/engine/narrative/speech-text';
import { assignInvestigator, createGame, draft, startIntroduction, startPlay } from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { handleUtterance, settle } from '../src/engine/director';
import { relay } from '../src/engine/director/utterance';
import { company } from '../src/engine/improv';
import { resolveFree, submitRoll } from '../src/engine/table/table';

const campaign = getCampaign('habitacion17');

function at(scene: string, beat: string, director: 'app' | 'humano' = 'app'): GameState {
  let g = createGame({ id: 'x', tableName: 'x', playerNames: ['Ana', 'Luis', 'Eva'], campaign, now: '2026-01-01T00:00:00Z', settings: { director } });
  ['shaw', 'pembroke', 'ashcombe'].forEach((id, i) => (g = assignInvestigator(g, `J${i + 1}`, id)));
  const s = draft(startPlay(startIntroduction(g, () => 0.5), campaign));
  s.campaign.sceneId = scene;
  s.campaign.beatId = beat;
  s.campaign.interlude = null;
  s.table.director.queue = [];
  const board = campaign.scenes.find((x) => x.id === scene)!.board!;
  for (const i of s.investigators) s.table.zones[i.id] = board.start;
  s.table.explored = board.zones.map((z) => z.id);
  return s;
}
const say = (g: GameState, text: string, who = 'shaw') => handleUtterance(g, campaign, who, text);
const heard = (g: GameState) => g.table.director.queue.at(-1)?.speech.map((x) => x.text).join(' ') ?? '';
const voices = (g: GameState) => g.table.director.queue.at(-1)?.speech.map((x) => x.voice) ?? [];
const topic = (g: GameState) => Object.keys(g.table.director.said).join();

describe('lo que dicen los jugadores', () => {
  const T: [scene: string, beat: string, text: string, expected: string][] = [
    ['despacho_wren', 'inspector', '¿Quién le ha avisado, inspector?', 'hargreaves/aviso'],
    ['despacho_wren', 'inspector', 'le pregunto a Hargreaves por Frederick Wren', 'hargreaves/wren'],
    ['despacho_wren', 'inspector', 'Buenas noches, inspector', 'hargreaves/saludo'],
    ['despacho_wren', 'inspector', 'le digo al inspector que es un mentiroso', 'hargreaves/ofendido'],
    ['despacho_wren', 'inspector', 'le doy un puñetazo a Hargreaves', 'hargreaves/amenaza'],
    ['despacho_wren', 'inspector', 'huelo el aire', 'despacho_wren/oler'],
    ['despacho_wren', 'despacho', 'miro el techo', 'despacho_wren/techo'],
    ['despacho_wren', 'despacho', '¿qué hay debajo de la alfombra?', 'despacho_wren/suelo'],
    ['despacho_wren', 'despacho', 'me siento en la silla', 'despacho_wren/silla'],
    ['despacho_wren', 'despacho', 'canto una canción', 'cantar'],
    ['despacho_wren', 'despacho', 'bailo un vals', 'bailar'],
    ['despacho_wren', 'despacho', 'me como el pastel', 'comer'],
    ['despacho_wren', 'despacho', 'abro el armario', 'no_esta'],
    ['despacho_wren', 'despacho', 'tiro la taza por la ventana', 'lanzar'],
    ['despacho_wren', 'inspector', '¿nos va a arrestar?', 'hargreaves/detener'],
    ['despacho_wren', 'inspector', 'le ofrezco un té al inspector', 'hargreaves/gracias'],
    ['tren_nocturno', 'en_marcha', 'intento parar el tren', 'cualquiera'],
    ['casos_especiales', 'archivo_yard', 'estornudo', 'estornudar'],
    ['despacho_wren', 'despacho', 'rezo un padrenuestro', 'rezar'],
    ['despacho_wren', 'despacho', 'espero un rato', 'esperar'],
    ['despacho_wren', 'despacho', 'le pregunto a Dobbs por su bufanda', 'dobbs/quien'],
    ['despacho_wren', 'despacho', 'le doy unas monedas al portero', 'dobbs/dinero'],
    ['casos_especiales', 'archivo_yard', 'sargento, ¿me da una galleta?', 'tibbs/galletas'],
    ['casos_especiales', 'archivo_yard', 'hablo con el sargento', 'tibbs/saludo'],
    ['tren_nocturno', 'en_marcha', '¿De qué murió usted?', 'marlowe/muerte'],
    ['tren_nocturno', 'en_marcha', 'le pregunto al revisor cuánto falta para llegar', 'noakes/destino'],
    ['tren_nocturno', 'en_marcha', 'tiro del freno de emergencia', 'tren_nocturno/freno'],
    ['caseta_bell', 'dentro_caseta', '¿nos conoce de algo?', 'bell/nosotros'],
    ['caseta_bell', 'dentro_caseta', 'me caliento en la estufa', 'caseta_bell/estufa'],
    ['san_bartolome', 'margaret_recibe', 'Lady Margaret, ¿por qué lleva ese velo?', 'lady_margaret/velo'],
    ['habitacion_17', 'tras_wren', '¿cómo se sale de aquí?', 'wren/salir'],
    ['habitacion_17', 'tras_wren', 'doctor, ¿cómo se llama?', 'crowe_17/nombre'],
    ['huesped_dieciocho', 'cesped', 'le pregunto al chico cuándo sale el tren', 'bell_joven/joven'],
  ];
  it.each(T)('%s/%s: «%s»', (scene, beat, text, expected) => {
    const s = say(at(scene, beat), text);
    expect(topic(s)).toBe(expected);
    expect(heard(s)).not.toBe('');
    // Lo ve escrito en su móvil, pero quien habla es el tablero.
    expect(s.table.replies.shaw!.text).not.toBe('');
    expect(s.table.replies.shaw!.speech).toEqual([]);
  });

  it('el guion sigue mandando', () => {
    const s = say(at('despacho_wren', 'inspector'), 'hablo con el inspector');
    expect(s.table.requests[0]?.ref?.action).toBe('hablar');
    expect(topic(s)).toBe('');
  });
  it('lo negado y lo dirigido a otro jugador no provoca nada', () => {
    for (const t of ['no canto', 'no estornudo', 'no abro el armario', 'si estornudo, me oirán', 'le digo a Pembroke que se calle', 'si canto, me oirán']) expect(topic(say(at('despacho_wren', 'despacho'), t)), t).toBe('');
  });
});

describe('consecuencias', () => {
  it('un personaje ofendido se cierra hasta que alguien se disculpa', () => {
    let g = say(at('casos_especiales', 'archivo_yard'), 'amenazo al sargento');
    expect(voices(g)).toContain('tibbs');
    g = say(g, '¿tiene más galletas, sargento?', 'pembroke');
    expect(Object.keys(g.table.director.said)).toContain('tibbs/ofendido');
    g = say(g, 'lo siento mucho, sargento');
    g = say(g, '¿tiene más galletas, sargento?', 'pembroke');
    expect(Object.keys(g.table.director.said)).toContain('tibbs/galletas');
  });
  it('no repite lo mismo: la segunda vez añade algo y luego se lo hace notar', () => {
    let g = at('despacho_wren', 'inspector');
    const said: string[] = [];
    for (let i = 0; i < 3; i++) said.push(heard((g = say(g, 'pregunto a Hargreaves por Wren'))));
    expect(new Set(said).size).toBe(3);
  });
  it('lo improvisado lleva su tiempo', () => {
    const g = at('despacho_wren', 'despacho');
    expect(say(g, 'espero un rato').clock.minutes).toBe(g.clock.minutes + 10);
  });
  it.each([[1, 'romper:exito', 0], [99, 'romper:fallo', -1]])('romper algo pide una tirada (sale %i)', (roll, key, hp) => {
    const ctx = { now: 1, spoken: 0, present: ['shaw', 'pembroke', 'ashcombe'], rng: () => 0.5 };
    let g = say(at('despacho_wren', 'despacho'), 'rompo la silla');
    g.table.director.told.push('momento:despacho');
    g = settle(g, campaign, ctx);
    const r = g.table.rolls[0]!;
    expect(r.reason).toBe('Romperlo por la fuerza');
    g = submitRoll(g, r.id, r.stats[0]!, [roll]);
    g = settle(settle(g, campaign, ctx), campaign, { ...ctx, now: 60_000 });
    expect(Object.keys(g.table.director.said)).toEqual([key]);
    expect(g.table.requests).toEqual([]);
    const me = g.investigators.find((i) => i.id === 'shaw')!;
    expect(me.hp - me.maxHp).toBe(hp);
  });
  it('con máster humano se le propone la respuesta y, si la acepta, la dice el personaje', () => {
    const g = relay(at('casos_especiales', 'archivo_yard', 'humano'), campaign, 'shaw', 'sargento, ¿me da una galleta?', []);
    const q = g.table.requests[0]!;
    expect(q.suggest).toContain('@tibbs');
    const s = resolveFree(g, q.id, 'Las hace mi mujer.');
    expect(s.table.outcome!.speech[0]!.voice).toBe('narrador');
    const same = resolveFree(g, q.id, q.suggest!.replace(/^@\S+ /, ''));
    expect(same.table.outcome!.speech[0]!.voice).toBe('tibbs');
  });
});

describe('contenido', () => {
  const scenes = new Map(campaign.scenes.map((s) => [s.id, s]));
  const voicesOf = new Set(campaign.cast.map((c) => c.id));
  it('cada personaje está donde dice y habla con una voz del reparto', () => {
    for (const t of campaign.talks) {
      expect(voicesOf.has(t.voice ?? t.id), t.id).toBe(true);
      for (const w of t.where) {
        const s = scenes.get(w.scene)!;
        for (const b of w.beats ?? []) expect(s.beats.some((x) => x.id === b), `${t.id}: ${b}`).toBe(true);
        if (w.element) expect(s.elements.some((x) => x.id === w.element), `${t.id}: ${w.element}`).toBe(true);
      }
      const lines = [t.look, t.greet, t.thanks, t.bye, t.unknown, t.again, t.threat, t.offended, t.calm, ...t.topics.map((x) => x.say)].flat();
      for (const l of lines) for (const seg of splitSpeech(l)) expect(voicesOf.has(seg.voice), l).toBe(true);
    }
  });
  it('improvisar nunca da pistas ni cambia de momento', () => {
    const ops = [...campaign.talks.flatMap((t) => t.topics.flatMap((x) => x.ops)), ...campaign.improv.flatMap((d) => [d.result, d.check?.exito, d.check?.fallo].flatMap((r) => r?.ops ?? []))];
    expect(new Set(ops.map((o) => o.op))).toEqual(new Set(['set_flag', 'adjust']));
  });
  it('preguntando por cada tema se llega a él', () => {
    const lost: string[] = [];
    for (const t of campaign.talks)
      for (const x of t.topics) {
        const w = t.where.find((y) => !x.scenes || x.scenes.includes(y.scene))!;
        const scene = scenes.get(w.scene)!;
        const g = [w.beats?.[0], ...scene.beats.map((b) => b.id)].filter(Boolean).map((b) => at(w.scene, b!)).find((s) => company(s, campaign).some((c) => c.id === t.id));
        if (!g) lost.push(`${t.id} no aparece en ${w.scene}`);
        else if (!x.keywords.some((k) => topic(say(g, `le pregunto a ${t.keywords[0]} por ${k}`)) === `${t.id}/${x.id}`)) lost.push(`${t.id}/${x.id}`);
      }
    expect(lost).toEqual([]);
  });
});
