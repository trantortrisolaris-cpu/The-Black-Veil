/**
 * La campaña que haya, de principio a fin, dirigida sola: tres jugadores que
 * tocan todo lo que ven y votan. Comprueba que ninguna escena deja la mesa parada.
 */
import { expect, it } from 'vitest';
import { startIntroduction } from '../src/engine/state/engine';
import { LEAVE_VOTE, READY_VOTE } from '../src/engine/state/schema';
import { Sim } from './director-sim';
import { campaign, newGame, seqRng } from './helpers';

/** Azar reproducible para las decisiones de los jugadores. */
function dice(seed: number): (n: number) => number {
  let s = seed;
  return (n) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * n);
  };
}

function play(seed: number, die: number, ids: string[]): Sim {
  const pick = dice(seed);
  const t = new Sim(startIntroduction(newGame(ids), seqRng([0.999])), campaign);
  t.die = die;
  t.run(5);
  for (const id of t.present) t.send(id, { t: 'votar', choice: READY_VOTE });
  let quiet = 0;
  for (let round = 0; round < 1500; round++) {
    const c = t.state.campaign;
    const v0 = t.view('shaw');
    const over = c.ended || (currentEnds(t) && !campaign.scenes.find((s) => s.id === c.sceneId)!.exits.length);
    if (over && !t.state.table.director.current && !t.state.table.director.queue.length) return t;
    const before = JSON.stringify([c.beatId, c.sceneId, c.actionsDone.length]);
    for (const id of t.present) {
      const v = t.view(id);
      if (v.interlude || v.ended || v.requests.length) continue;
      const open = v.exits.filter((e) => e.enabled);
      if (open.length > 1) {
        if (!v.votes[id]) t.send(id, { t: 'votar', choice: open[pick(open.length)]!.id });
        continue;
      }
      const todo = [...v.beatActions, ...v.places.filter((p) => p.here).flatMap((p) => p.actions)].filter((a) => a.enabled && !a.done && !a.asked);
      if (todo.length) {
        t.send(id, { t: 'pedir', ref: todo[pick(todo.length)]!.ref });
        continue;
      }
      const here = v.party.find((p) => p.id === id)?.zone;
      const zones = v.zones.filter((z) => z.open && z.id !== here);
      if (v.exploration && zones.length) t.send(id, { t: 'mover', zone: zones[pick(zones.length)]!.id });
      if (quiet > 5 && v.leave && v.votes[id] !== LEAVE_VOTE) t.send(id, { t: 'votar', choice: LEAVE_VOTE });
    }
    t.run(12);
    quiet = JSON.stringify([t.state.campaign.beatId, t.state.campaign.sceneId, t.state.campaign.actionsDone.length]) === before ? quiet + 1 : 0;
    if (quiet > 120) throw new Error(`La mesa se ha parado en ${c.sceneId}/${c.beatId} (${v0.beatTitle})`);
  }
  throw new Error('La partida no acaba');
}
const currentEnds = (t: Sim): boolean => campaign.scenes.find((s) => s.id === t.state.campaign.sceneId)!.beats.find((b) => b.id === t.state.campaign.beatId)!.ending ?? false;

for (const [name, seed, die, ids] of [
  ['con suerte', 7, 5, ['shaw', 'pembroke', 'ashcombe']],
  ['sin suerte', 23, 95, ['shaw', 'pembroke', 'ashcombe']],
  ['en solitario', 7, 5, ['shaw']],
  ['en solitario y sin suerte', 23, 95, ['shaw']],
] as const)
  it(`la campaña acaba sin que nadie dirija, ${name}`, () => {
    const t = play(seed, die, [...ids]);
    // Cada momento por el que se ha pasado se ha contado, y una sola vez.
    const beats = campaign.scenes.flatMap((s) => s.beats);
    for (const id of t.state.campaign.beatsEntered) {
      const b = beats.find((x) => x.id === id)!;
      if (/^[^@{«—]+$/.test(b.narration[0] ?? '{')) expect(t.heard.filter((h) => h === b.narration[0]).length, id).toBe(1);
    }
    // Ningún secreto por el altavoz ni en el tablero.
    const out = JSON.stringify([t.heard, t.shown]);
    for (const m of campaign.privateMessages) expect(out, m.id).not.toContain(m.body.slice(0, 40));
  }, 400_000);
