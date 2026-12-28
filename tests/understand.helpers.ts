/** Situaciones de la partida y corrección del corpus del intérprete. */
import { draft, enterBeat, discover, leaveScene } from '../src/engine/state/engine';
import type { GameState } from '../src/engine/state/schema';
import { callRoll } from '../src/engine/table/table';
import type { Campaign } from '../src/engine/narrative/campaign';
import { understand } from '../src/engine/understand';
import { enabled, targetsOf } from '../src/engine/understand/match';
import type { Candidate, Understanding } from '../src/engine/understand/types';
import { campaign, playingGame } from './helpers';
import type { Case, Situation } from './understand.corpus';

const ALL_ZONES = ['rellano', 'escritorio', 'archivo', 'chimenea', 'ventana'];
const place = (s: GameState, zone: string, explored: string[]) => {
  s.table.zones.shaw = zone;
  s.table.explored = explored;
};
function office(): GameState {
  const s = draft(playingGame());
  s.campaign.flags.puerta_abierta = 'ganzua';
  enterBeat(s, campaign, 'despacho', 'shaw');
  return s;
}
function searched(): GameState {
  const s = office();
  place(s, 'escritorio', ALL_ZONES);
  s.campaign.actionsDone.push('nota/leer', 'fotografia/mirar', 'reloj/examinar');
  s.campaign.flags.llave_cajon = true;
  for (const id of ['nota', 'fotografia']) {
    discover(s, campaign, id, 'base', 'shaw');
    s.evidence[id]!.knownBy = ['shaw', 'pembroke', 'ashcombe'];
    s.evidence[id]!.status = 'compartida';
  }
  for (const id of ['taza', 'reloj', 'llave_ashcombe']) discover(s, campaign, id, 'base', 'shaw');
  return s;
}

const BUILD: Record<Situation, () => GameState> = {
  llegada: () => playingGame(),
  entrada: office,
  escritorio: () => {
    const s = office();
    place(s, 'escritorio', ['rellano', 'escritorio']);
    return s;
  },
  registro: searched,
  inspector: () => {
    const s = searched();
    enterBeat(s, campaign, 'inspector', 'shaw');
    return s;
  },
  final: () => {
    const s = searched();
    enterBeat(s, campaign, 'tras_inspector', 'shaw');
    return s;
  },
  telefono: () => {
    const s = searched();
    enterBeat(s, campaign, 'tras_inspector', 'shaw');
    return leaveScene(s, campaign, 'shaw').state;
  },
  dado: () => callRoll(office(), { investigatorId: 'shaw', stats: ['cerrajeria', 'agilidad'], reason: 'Forzar el cajón' }),
  dado2: () => callRoll(office(), { investigatorId: 'shaw', stats: ['medicina'], modifier: 'ventaja', reason: 'Analizar el contenido' }),
  susto: () => {
    const s = office();
    s.pendingChecks.push({ id: 'C99', investigatorId: 'shaw', intensity: 'leve', reason: 'Verse en una fotografía' });
    return s;
  },
};
const cache = new Map<Situation, GameState>();
export function situation(id: Situation): GameState {
  if (!cache.has(id)) cache.set(id, BUILD[id]());
  return cache.get(id)!;
}

/** Un movimiento, escrito como en el corpus. */
export function show(c: Candidate): string {
  const m = c.move;
  switch (m.do) {
    case 'accion':
      return `accion:${m.ref.owner}/${m.ref.action}${m.goTo ? `@${m.goTo}` : ''}`;
    case 'mover':
      return `mover:${m.zone}`;
    case 'votar':
      return `votar:${m.choice}`;
    case 'nota':
      return `nota:${m.to}|${m.text}`;
    case 'mostrar':
      return `mostrar:${m.clue}>${m.to ?? 'todos'}`;
    case 'tirada':
      return `tirada:${m.rolls.join(',')}`;
    case 'consulta':
      return `consulta:${m.about}`;
  }
}
export function describeResult(u: Understanding): string {
  if (u.kind === 'hacer') return `${show(u.candidate)} (${u.candidate.score.toFixed(2)})`;
  if (u.kind === 'duda') return `duda[${u.options.map((o) => `${show(o)} ${o.score.toFixed(2)}`).join(', ')}] ${u.reply}`;
  return `${u.kind}: ${u.reply}`;
}

/**
 * acierto: a la primera · duda: pregunta y la opción buena está entre las que ofrece (o pregunta de más, sin hacer nada) ·
 * nada: no lo entiende, pero no hace nada · grave: hace algo que no se ha pedido.
 */
export type Verdict = 'acierto' | 'duda' | 'nada' | 'grave';
export function judge([where, phrase, expected]: Case): { verdict: Verdict; got: string; phrase: string; where: string; expected: string } {
  const u = understand(situation(where), campaign, 'shaw', phrase);
  const wants = expected.split(' || ');
  const wanted = wants.filter((w) => w.includes(':'));
  let verdict: Verdict;
  if (u.kind === 'hacer') verdict = wanted.includes(show(u.candidate)) ? 'acierto' : 'grave';
  else if (wants.includes(u.kind)) verdict = 'acierto';
  else if (wants.includes('libre') && u.kind === 'imposible') verdict = 'acierto';
  else if (u.kind === 'duda') verdict = wanted.length === 0 || u.options.some((o) => wanted.includes(show(o))) ? 'duda' : 'nada';
  else verdict = 'nada';
  return { verdict, got: describeResult(u), phrase, where, expected };
}

export function report(name: string, cases: Case[]) {
  const all = cases.map(judge);
  const count = (v: Verdict) => all.filter((r) => r.verdict === v).length;
  const pct = (v: Verdict) => `${count(v)} (${((100 * count(v)) / all.length).toFixed(1)} %)`;
  const text = `${name}: ${all.length} frases · aciertos a la primera ${pct('acierto')} · dudas ${pct('duda')} · no entendidas ${pct('nada')} · acciones equivocadas ${pct('grave')}`;
  return { all, count, text };
}

/**
 * Repaso de las `keywords` del contenido: cada etiqueta y cada palabra clave,
 * dicha tal cual con todo a la vista, debe llevar a su acción o a una duda que la incluya.
 */
export function lint(c: Campaign, only: (sceneId: string) => boolean = () => true) {
  const lines: string[] = [];
  const n = { total: 0, bien: 0, duda: 0, mal: 0, otra: 0 };
  for (const scene of c.scenes.filter((s) => only(s.id)))
    for (const beat of scene.beats) {
      const s = draft(playingGame());
      Object.assign(s.campaign, { sceneId: scene.id, beatId: beat.id, beatsEntered: scene.beats.map((b) => b.id) });
      s.table.explored = scene.board?.zones.map((z) => z.id) ?? [];
      s.table.zones = { shaw: scene.board?.start ?? '' };
      const every: { id: string; texts: string[]; zone?: string }[] = [
        ...beat.actions.map((a) => ({ id: `accion:${beat.id}/${a.id}`, texts: [a.label, ...a.keywords] })),
        ...(beat.exploration ? scene.elements.flatMap((e) => e.actions.map((a) => ({ id: `accion:${e.id}/${a.id}`, zone: e.zone, texts: [a.label, ...a.keywords] }))) : []),
      ];
      for (const { id, texts, zone } of every) {
        if (zone) s.table.zones.shaw = zone;
        if (![...targetsOf(s, c, 'shaw')].some((t) => t.candidate.id === id && enabled(t))) continue;
        for (const text of texts) {
          const u = understand(s, c, 'shaw', text);
          n.total++;
          if (u.kind === 'hacer' && u.candidate.id === id) n.bien++;
          else if (u.kind === 'duda' && u.options.some((o) => o.id === id)) n.duda++;
          else {
            n[u.kind === 'hacer' ? 'otra' : 'mal']++;
            lines.push(`${u.kind === 'hacer' ? 'OTRA' : 'NO'} · ${scene.id} · ${id} · «${text}» → ${describeResult(u)}`);
          }
        }
      }
    }
  return { lines, n, text: `${n.total} formas de pedirlo: ${n.bien} claras, ${n.duda} con duda, ${n.mal} sin entender, ${n.otra} llevan a otra cosa` };
}
