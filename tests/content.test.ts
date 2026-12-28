/**
 * Integridad del contenido: referencias válidas y regla de oro
 * («una pista esencial nunca desaparece por fallar una tirada»).
 */
import { describe, expect, it } from 'vitest';
import { INVESTIGATORS } from '../src/data/investigators';
import { getCampaign } from '../src/engine/narrative/campaign';
import { InvestigatorTemplateSchema, type Condition } from '../src/engine/narrative/content-schema';
import { EMOTIONS } from '../src/engine/narrative/prosody';
import { unitsOf } from '../src/engine/narrative/recording';
import { emotionOf, speakerOf, splitSpeech } from '../src/engine/narrative/speech-text';
import type { ParsedOperation } from '../src/engine/state/operations';

const campaign = getCampaign('habitacion17');
const ACT_ONE = 'despacho_wren';

type Outcome = { text: string; ops: ParsedOperation[] };
type Scene = (typeof campaign.scenes)[number];
type Action = Scene['beats'][number]['actions'][number];
const actionsOf = (s: Scene) => [
  ...s.beats.flatMap((b) => b.actions.map((a) => ({ key: `${b.id}/${a.id}`, owner: b.id, a }))),
  ...s.elements.flatMap((e) => e.actions.map((a) => ({ key: `${e.id}/${a.id}`, owner: e.id, a }))),
];
const allActions = campaign.scenes.flatMap(actionsOf);
function outcomesOf(a: Action): Outcome[] {
  if (a.kind === 'free') return a.result ? [a.result] : [];
  const o = a.outcomes!;
  return [o.critico, o.exito, o.fallo, o.pifia].filter((x): x is Outcome => Boolean(x));
}
const opsOf = (s: Scene): ParsedOperation[] => [...s.beats.flatMap((b) => b.onEnter), ...actionsOf(s).flatMap(({ a }) => outcomesOf(a).flatMap((o) => o.ops))];
const allOps = campaign.scenes.flatMap(opsOf);
function conditions(c: Condition | undefined): Condition[] {
  if (!c) return [];
  if ('all' in c) return [c, ...c.all.flatMap(conditions)];
  if ('any' in c) return [c, ...c.any.flatMap(conditions)];
  if ('of' in c) return [c, ...c.of.flatMap(conditions)];
  return [c];
}
const conditionsOf = (s: Scene) => [
  ...actionsOf(s).flatMap(({ a }) => conditions(a.requires)),
  ...s.elements.flatMap((e) => conditions(e.visibleIf)),
  ...(s.board?.zones ?? []).flatMap((z) => conditions(z.requires)),
  ...s.events.flatMap((e) => conditions(e.trigger)),
  ...s.exits.flatMap((e) => conditions(e.requires)),
  ...conditions(s.leave.requires),
];
const allConditions = campaign.scenes.flatMap(conditionsOf);
const duplicates = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);

describe('investigadores pregenerados', () => {
  it('seis fichas válidas con secreto, recuerdo y pregunta', () => {
    expect(INVESTIGATORS).toHaveLength(6);
    for (const inv of INVESTIGATORS) {
      expect(() => InvestigatorTemplateSchema.parse(inv)).not.toThrow();
      expect(inv.secret && inv.incompleteMemory && inv.personalQuestion && inv.motivation).toBeTruthy();
      for (const h of inv.highlighted) expect(inv.skills[h], `${inv.id}.${h}`).toBeDefined();
    }
  });
  it('hay al menos un perfil de cada función para mesas de 3', () => {
    for (const role of ['investigacion', 'medicina', 'social_ocultismo']) expect(INVESTIGATORS.some((i) => i.role === role)).toBe(true);
  });
  it('los vínculos apuntan a investigadores existentes', () => {
    const ids = new Set(INVESTIGATORS.map((i) => i.id));
    for (const inv of INVESTIGATORS) for (const b of inv.bonds) expect(ids.has(b.with), `${inv.id} → ${b.with}`).toBe(true);
  });
});

describe('referencias del contenido', () => {
  const clueIds = new Set(campaign.clues.map((c) => c.id));
  const msgIds = new Set(campaign.privateMessages.map((m) => m.id));
  const docIds = new Set(campaign.documents.map((d) => d.id));
  const actionKeys = new Set(allActions.map((x) => x.key));
  const people = new Set(INVESTIGATORS.map((i) => i.id));
  const refs = new Set(['$actor', '$noteAuthor', '$photoA', '$photoB', '$all', '$others', ...people]);

  it('los ids no se repiten en toda la campaña', () => {
    // Momentos y elementos comparten espacio: forman la clave «dueño/acción» y el nombre de su ilustración.
    expect(duplicates(campaign.scenes.flatMap((s) => [...s.beats.map((b) => b.id), ...s.elements.map((e) => e.id)]))).toEqual([]);
    expect(duplicates(allActions.map((x) => x.key))).toEqual([]);
    for (const list of [campaign.scenes, campaign.clues, campaign.documents, campaign.privateMessages, campaign.npcs, campaign.cast, campaign.acts, campaign.scenes.flatMap((s) => s.exits), campaign.scenes.flatMap((s) => s.events)]) {
      expect(duplicates(list.map((x) => x.id))).toEqual([]);
    }
  });

  it('pistas, notas privadas, momentos y destinatarios existen', () => {
    for (const scene of campaign.scenes) {
      const beatIds = new Set(scene.beats.map((b) => b.id));
      for (const op of opsOf(scene)) {
        if (op.op === 'discover_clue' || op.op === 'share_clue') expect(clueIds.has(op.clue), op.clue).toBe(true);
        if (op.op === 'private_message') {
          expect(msgIds.has(op.message), op.message).toBe(true);
          expect(refs.has(op.to), op.to).toBe(true);
        }
        if (op.op === 'goto_beat') expect(beatIds.has(op.beat), `${scene.id}: ${op.beat}`).toBe(true);
        if ('target' in op) expect(refs.has(op.target), op.target).toBe(true);
      }
      for (const ev of scene.events) expect(beatIds.has(ev.beat), ev.beat).toBe(true);
      expect(beatIds.has(scene.leave.beat), scene.leave.beat).toBe(true);
      expect(beatIds.has(scene.startBeat), scene.startBeat).toBe(true);
    }
  });

  it('los documentos referenciados existen y todos se usan', () => {
    const used = new Set([campaign.invitationDocument, ...campaign.news.map((n) => n.document), ...campaign.clues.flatMap((c) => (c.document ? [c.document] : []))]);
    for (const d of used) expect(docIds.has(d), d).toBe(true);
    expect([...docIds].filter((d) => !used.has(d))).toEqual([]);
  });

  it('las condiciones usan acciones existentes y flags que algo establece', () => {
    const set = [...allOps.flatMap((o) => (o.op === 'set_flag' ? [o] : [])), ...campaign.scenes.flatMap((s) => s.exits.flatMap((e) => (e.flag ? [e.flag] : [])))];
    const flagsSet = new Set(set.map((f) => f.key));
    const values = new Set(set.map((f) => `${f.key}=${f.value}`));
    for (const c of allConditions) {
      if ('done' in c) expect(actionKeys.has(c.done), c.done).toBe(true);
      if ('flag' in c) expect(c.equals === undefined ? flagsSet.has(c.flag) : values.has(`${c.flag}=${c.equals}`), c.flag).toBe(true);
      if ('notFlag' in c) expect(flagsSet.has(c.notFlag), c.notFlag).toBe(true);
      if ('clue' in c) expect(clueIds.has(c.clue), c.clue).toBe(true);
      if ('present' in c) expect(people.has(c.present), c.present).toBe(true);
      if ('of' in c) expect(c.of.length, 'atLeast').toBeGreaterThanOrEqual(c.atLeast);
    }
  });

  it('todas las notas privadas y pistas se usan', () => {
    const usedMsgs = new Set(allOps.flatMap((o) => (o.op === 'private_message' ? [o.message] : [])));
    for (const m of msgIds) expect(usedMsgs.has(m), m).toBe(true);
    const usedClues = new Set(allOps.flatMap((o) => (o.op === 'discover_clue' ? [o.clue] : [])));
    for (const c of clueIds) expect(usedClues.has(c), c).toBe(true);
  });

  it('quien habla está en el reparto y con una emoción conocida', () => {
    const cast = new Set(campaign.cast.map((v) => v.id));
    const texts = [...campaign.scenes.flatMap((s) => s.beats.flatMap((b) => b.narration)), ...allActions.flatMap(({ a }) => outcomesOf(a).map((o) => o.text)), ...campaign.acts.flatMap((a) => [...a.opening, ...a.recap])];
    for (const t of texts) {
      const speaker = speakerOf(t);
      if (t.startsWith('@')) expect(speaker && cast.has(speaker), t).toBe(true);
      const emotion = emotionOf(t);
      if (emotion) expect(emotion in EMOTIONS, t).toBe(true);
    }
    for (const d of campaign.documents) if (d.reader) expect(cast.has(d.reader), d.reader).toBe(true);
  });
});

describe('actos, escenas y salidas', () => {
  it('cada escena está en un solo acto y los actos van numerados y con portada', () => {
    expect(campaign.acts.flatMap((a) => a.scenes).sort()).toEqual(campaign.scenes.map((s) => s.id).sort());
    expect(campaign.acts.map((a) => a.number)).toEqual(campaign.acts.map((_, i) => i + 1));
    for (const a of campaign.acts.slice(1)) {
      expect(a.opening.length, a.id).toBeGreaterThan(0);
      expect(a.recap.length, a.id).toBeGreaterThan(0);
    }
  });

  it('toda escena se cierra con una salida o con un desenlace', () => {
    const ids = new Set(campaign.scenes.map((s) => s.id));
    for (const s of campaign.scenes) {
      for (const e of s.exits) expect(ids.has(e.scene), `${s.id} → ${e.scene}`).toBe(true);
      const closes = s.beats.some((b) => b.ending) && s.exits.length > 0;
      expect(closes || s.beats.some((b) => b.final), s.id).toBe(true);
    }
  });

  it('se puede llegar a todas las escenas desde la primera', () => {
    const seen = new Set([campaign.scenes[0]!.id]);
    for (const id of seen) for (const e of campaign.scenes.find((s) => s.id === id)!.exits) seen.add(e.scene);
    expect(campaign.scenes.map((s) => s.id).filter((id) => !seen.has(id))).toEqual([]);
  });

  it('ningún momento deja a la mesa sin nada que hacer', () => {
    for (const s of campaign.scenes) for (const b of s.beats) expect(b.exploration || b.ending || Boolean(b.final) || b.actions.length > 0, b.id).toBe(true);
  });
});

describe('tablero', () => {
  const inside = (z: { x: number; y: number; rx: number; ry: number }, x: number, y: number, k = 1) => ((x - z.x) / (z.rx * k)) ** 2 + ((y - z.y) / (z.ry * k)) ** 2 <= 1;

  it('cada elemento está en una zona de su plano, y el pin cae dentro', () => {
    for (const s of campaign.scenes) {
      const zones = new Map(s.board!.zones.map((z) => [z.id, z]));
      expect(duplicates([...zones.keys()])).toEqual([]);
      expect(zones.has(s.board!.start), s.id).toBe(true);
      expect(zones.get(s.board!.start)!.requires, `${s.id}: la zona inicial está cerrada`).toBeUndefined();
      for (const e of s.elements) {
        const z = zones.get(e.zone ?? '');
        expect(z && e.pin, `${s.id}/${e.id}`).toBeTruthy();
        expect(inside(z!, e.pin!.x, e.pin!.y, 1.05), `${s.id}/${e.id}: pin fuera de ${z!.id}`).toBe(true);
      }
      for (const z of zones.values()) if (z.requires) expect(z.lockedHint, `${s.id}/${z.id}`).toBeTruthy();
    }
  });

  it('las zonas caben en el plano y no se solapan (salvo en el despacho de Wren)', () => {
    for (const s of campaign.scenes.filter((x) => x.id !== ACT_ONE && x.id !== 'despacho_vispera')) {
      const zones = s.board!.zones;
      for (const z of zones) expect(z.x - z.rx >= 0 && z.x + z.rx <= 100 && z.y - z.ry >= 0 && z.y + z.ry <= 100, `${s.id}/${z.id}`).toBe(true);
      for (const a of zones) {
        for (let t = 0; t < 360; t += 10) {
          const x = a.x + a.rx * Math.cos((t * Math.PI) / 180);
          const y = a.y + a.ry * Math.sin((t * Math.PI) / 180);
          for (const b of zones) if (a !== b) expect(inside(b, x, y), `${s.id}: ${a.id} pisa ${b.id}`).toBe(false);
        }
      }
    }
  });
});

describe('texto para voz y para oído', () => {
  it('acciones, elementos, zonas y salidas tienen de 3 a 8 formas de decirse', () => {
    for (const s of campaign.scenes) {
      for (const e of s.exits) expect(e.keywords.length >= 3 && e.keywords.length <= 8, e.id).toBe(true);
      if (s.id === ACT_ONE) continue; // el Acto I es anterior a las palabras clave
      for (const x of [...s.board!.zones, ...s.elements, ...actionsOf(s).map(({ key, a }) => ({ ...a, id: key }))]) {
        expect(x.keywords.length >= 3 && x.keywords.length <= 8, `${s.id}: ${x.id} (${x.keywords.length})`).toBe(true);
        expect(duplicates(x.keywords), x.id).toEqual([]);
      }
    }
  });

  it('nunca hay dos marcadores de nombre en la misma frase grabada', () => {
    const mark = /\{(?:actor|noteAuthor|photoA|photoB)\}/g;
    for (const s of campaign.scenes.filter((x) => x.id !== ACT_ONE)) {
      const texts = [...s.beats.flatMap((b) => b.narration), ...actionsOf(s).flatMap(({ a }) => outcomesOf(a).map((o) => o.text))];
      for (const t of texts) for (const u of splitSpeech(t).flatMap(unitsOf)) expect((u.text.match(mark) ?? []).length, u.text).toBeLessThanOrEqual(1);
    }
  });
});

describe('regla de oro', () => {
  const guarantees = (a: Action, test: (op: ParsedOperation) => boolean) => {
    const outs = outcomesOf(a);
    return outs.length > 0 && outs.every((o) => o.ops.some(test));
  };

  /** ¿Se puede cumplir esta condición sin depender de una tirada? */
  function safe(c: Condition | undefined, scene: Scene, seen: Set<string> = new Set()): boolean {
    if (!c) return true;
    if ('all' in c) return c.all.every((x) => safe(x, scene, seen));
    if ('any' in c) return c.any.some((x) => safe(x, scene, seen));
    if ('of' in c) return c.of.filter((x) => safe(x, scene, seen)).length >= c.atLeast;
    if ('minutesAtLeast' in c || 'doneCountAtLeast' in c || 'notFlag' in c) return true;
    if ('present' in c) return false;
    const key = JSON.stringify(c);
    if (seen.has(key)) return false;
    const next = new Set(seen).add(key);
    if ('done' in c) return actionsOf(scene).some((x) => x.key === c.done && open(x.owner, x.a, scene, next));
    const gives = (op: ParsedOperation) => ('flag' in c ? op.op === 'set_flag' && op.key === c.flag : op.op === 'discover_clue' && op.clue === c.clue);
    if (scene.beats.some((b) => b.onEnter.some(gives))) return true;
    if (actionsOf(scene).some((x) => guarantees(x.a, gives) && open(x.owner, x.a, scene, next))) return true;
    // Un momento cuyas salidas conceden todas lo mismo también lo garantiza (p. ej. entrar en un sitio).
    return scene.beats.some((b) => {
      const ways = b.actions.filter((a) => outcomesOf(a).some((o) => o.ops.some((op) => op.op === 'goto_beat')));
      return ways.length > 0 && ways.every((a) => guarantees(a, gives));
    });
  }
  function open(owner: string, a: Action, scene: Scene, seen: Set<string> = new Set()): boolean {
    const el = scene.elements.find((e) => e.id === owner);
    const zone = el && scene.board?.zones.find((z) => z.id === el.zone);
    return safe(a.requires, scene, seen) && safe(el?.visibleIf, scene, seen) && safe(zone?.requires, scene, seen);
  }

  it('cada pista esencial se obtiene por una acción abierta y sin depender del éxito', () => {
    const essentials = campaign.clues.filter((c) => c.type === 'esencial');
    expect(essentials.length).toBeGreaterThanOrEqual(5);
    for (const clue of essentials) {
      const guaranteed = campaign.scenes.some((s) => actionsOf(s).some(({ owner, a }) => guarantees(a, (op) => op.op === 'discover_clue' && op.clue === clue.id) && open(owner, a, s)));
      expect(guaranteed, `pista esencial «${clue.id}» depende de una tirada o está bloqueada`).toBe(true);
    }
  });

  it('lo esencial está al alcance antes de cerrar la escena, no en el cierre', () => {
    // `leaveScene` entrega las esenciales que falten: una esencial del momento de cierre se adelantaría.
    for (const s of campaign.scenes) {
      const late = new Set(s.beats.filter((b) => b.id === s.leave.beat || b.ending || b.final).map((b) => b.id));
      for (const { key, owner, a } of actionsOf(s).filter((x) => late.has(x.owner))) {
        for (const o of outcomesOf(a)) for (const op of o.ops) if (op.op === 'discover_clue') expect(campaign.clues.find((c) => c.id === op.clue)!.type, `${key} (${owner})`).not.toBe('esencial');
      }
    }
  });

  it('las acciones con tirada tienen resultado de éxito y de fallo', () => {
    for (const { key, a } of allActions) {
      if (a.kind === 'check') {
        expect(a.skills?.length, key).toBeGreaterThan(0);
        expect(a.outcomes?.exito && a.outcomes?.fallo, key).toBeTruthy();
      } else {
        expect(a.result, key).toBeTruthy();
      }
    }
  });
});
