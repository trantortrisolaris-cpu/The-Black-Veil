import { describe, expect, it } from 'vitest';
import { parseGmResponse } from '../src/engine/game-master/contract';

const example = {
  scene_title: 'El despacho de Frederick Wren',
  narration: 'La lluvia golpea los cristales...',
  visible_information: ['El reloj está detenido', 'Hay una taza de té sobre el escritorio'],
  suggested_actions: [
    { label: 'Examinar el reloj', type: 'skill_check', skill: 'buscar_examinar', reason: 'Hay algo extraño en el mecanismo' },
    { label: 'Revisar el escritorio', type: 'free_action' },
  ],
  clues_to_reveal: [],
  private_messages: [],
  state_change_proposals: [{ op: 'advance_time', minutes: 5 }],
  gm_notes: 'La nota es una pista esencial. No bloquear su descubrimiento.',
  awaiting_player_input: true,
};

describe('contrato del máster', () => {
  it('acepta una respuesta conforme al diseño', () => {
    const r = parseGmResponse(example);
    expect(r.ok).toBe(true);
  });
  it('rechaza habilidades inventadas y operaciones desconocidas', () => {
    const bad = {
      ...example,
      suggested_actions: [{ label: 'x', type: 'skill_check', skill: 'telepatia', reason: 'y' }],
      state_change_proposals: [{ op: 'kill_investigator', target: 'shaw' }],
    };
    const r = parseGmResponse(bad);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBeGreaterThanOrEqual(2);
  });
});
