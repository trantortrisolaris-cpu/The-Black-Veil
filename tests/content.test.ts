/**
 * Integridad del contenido: referencias válidas y regla de oro
 * («una pista esencial nunca desaparece por fallar una tirada»).
 */
import { describe, expect, it } from 'vitest';
import { INVESTIGATORS } from '../src/data/investigators';
import { getCampaign } from '../src/engine/narrative/campaign';
import { InvestigatorTemplateSchema, type Condition } from '../src/engine/narrative/content-schema';
import type { ParsedOperation } from '../src/engine/state/operations';

const campaign = getCampaign('habitacion17');
const scene = campaign.scenes[0]!;

type Outcome = { text: string; ops: ParsedOperation[] };
const allActions = [
  ...scene.beats.flatMap((b) => b.actions.map((a) => ({ key: `${b.id}/${a.id}`, a }))),
  ...scene.elements.flatMap((e) => e.actions.map((a) => ({ key: `${e.id}/${a.id}`, a }))),
];
function outcomesOf(a: (typeof allActions)[number]['a']): Outcome[] {
  if (a.kind === 'free') return a.result ? [a.result] : [];
  const o = a.outcomes!;
  return [o.critico, o.exito, o.fallo, o.pifia].filter((x): x is Outcome => Boolean(x));
}
const allOps: ParsedOperation[] = [
  ...scene.beats.flatMap((b) => b.onEnter),
  ...allActions.flatMap(({ a }) => outcomesOf(a).flatMap((o) => o.ops)),
];
function conditions(c: Condition | undefined): Condition[] {
  if (!c) return [];
  if ('all' in c) return [c, ...c.all.flatMap(conditions)];
  if ('any' in c) return [c, ...c.any.flatMap(conditions)];
  return [c];
}
const allConditions = [
  ...allActions.flatMap(({ a }) => conditions(a.requires)),
  ...scene.elements.flatMap((e) => conditions(e.visibleIf)),
  ...scene.events.flatMap((e) => conditions(e.trigger)),
  ...conditions(scene.leave.requires),
];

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
  const beatIds = new Set(scene.beats.map((b) => b.id));
  const docIds = new Set(campaign.documents.map((d) => d.id));
  const actionKeys = new Set(allActions.map((x) => x.key));
  const refs = new Set(['$actor', '$noteAuthor', '$photoA', '$photoB', '$all', '$others', ...INVESTIGATORS.map((i) => i.id)]);

  it('pistas, notas privadas, momentos y destinatarios existen', () => {
    for (const op of allOps) {
      if (op.op === 'discover_clue' || op.op === 'share_clue') expect(clueIds.has(op.clue), op.clue).toBe(true);
      if (op.op === 'private_message') {
        expect(msgIds.has(op.message), op.message).toBe(true);
        expect(refs.has(op.to), op.to).toBe(true);
      }
      if (op.op === 'goto_beat') expect(beatIds.has(op.beat), op.beat).toBe(true);
      if ('target' in op) expect(refs.has(op.target), op.target).toBe(true);
    }
    for (const ev of scene.events) expect(beatIds.has(ev.beat)).toBe(true);
    expect(beatIds.has(scene.leave.beat)).toBe(true);
    expect(beatIds.has(scene.startBeat)).toBe(true);
  });

  it('los documentos referenciados existen', () => {
    expect(docIds.has(campaign.invitationDocument)).toBe(true);
    for (const c of campaign.clues) if (c.document) expect(docIds.has(c.document), c.document).toBe(true);
  });

  it('las condiciones usan acciones existentes y flags que algo establece', () => {
    const flagsSet = new Set(allOps.filter((o) => o.op === 'set_flag').map((o) => (o as { key: string }).key));
    for (const c of allConditions) {
      if ('done' in c) expect(actionKeys.has(c.done), c.done).toBe(true);
      if ('flag' in c) expect(flagsSet.has(c.flag), c.flag).toBe(true);
      if ('notFlag' in c) expect(flagsSet.has(c.notFlag), c.notFlag).toBe(true);
      if ('clue' in c) expect(clueIds.has(c.clue), c.clue).toBe(true);
    }
  });

  it('todas las notas privadas y pistas se usan', () => {
    const usedMsgs = new Set(allOps.filter((o) => o.op === 'private_message').map((o) => (o as { message: string }).message));
    for (const m of msgIds) expect(usedMsgs.has(m), m).toBe(true);
    const usedClues = new Set(allOps.filter((o) => o.op === 'discover_clue').map((o) => (o as { clue: string }).clue));
    for (const c of clueIds) expect(usedClues.has(c), c).toBe(true);
  });
});

describe('regla de oro', () => {
  it('cada pista esencial se obtiene por una acción sin depender del éxito', () => {
    const essentials = campaign.clues.filter((c) => c.type === 'esencial');
    expect(essentials.length).toBeGreaterThanOrEqual(5);
    for (const clue of essentials) {
      const guaranteed = allActions.some(({ a }) => {
        const outs = outcomesOf(a);
        return outs.length > 0 && outs.every((o) => o.ops.some((op) => op.op === 'discover_clue' && op.clue === clue.id));
      });
      expect(guaranteed, `pista esencial «${clue.id}» depende de una tirada`).toBe(true);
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
