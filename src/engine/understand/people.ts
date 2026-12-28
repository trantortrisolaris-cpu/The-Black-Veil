/** A quién se dirige una nota o a quién se le enseña una pista. */
import type { GameState } from '../state/schema';
import type { Person } from './parse';
import { TITLES } from './synonyms';
import { nameSim, plain } from './text';

/** Palabras por las que se conoce a cada investigador: su nombre, su tratamiento y el del jugador. */
export function peopleOf(state: GameState): Person[] {
  return state.investigators.map((i) => {
    const words = plain(i.name).match(/[a-zñ]+/g) ?? [];
    const player = plain(state.players.find((p) => p.id === i.playerId)?.name ?? '').match(/[a-zñ]+/g) ?? [];
    return { id: i.id, names: [...words.filter((w) => !TITLES[w]), ...player.filter((w) => w !== 'jugador')].filter((w) => w.length > 2) };
  });
}

/** Persona nombrada al principio de `text` (ya en minúsculas y sin tildes) y cuántas letras ocupa. */
export function personAt(state: GameState, people: Person[], text: string): { id: string; length: number } | null {
  const words = [...text.matchAll(/[a-zñ]+/g)].slice(0, 4);
  let end = 0;
  let found: string | null = null;
  let title: string | undefined;
  for (const m of words) {
    const w = m[0];
    if (!found && /^(el|la|los|las|mi|señor|señora|señorita|miss|mister|mr|mrs|doctor|doctora|profesor|profesora|lord|lady|amigo|amiga|compañero|compañera)$/.test(w)) {
      title = TITLES[w] ?? title;
      if (TITLES[w]) end = m.index + w.length;
      continue;
    }
    const near = people.map((p) => ({ id: p.id, s: Math.max(0, ...p.names.map((n) => nameSim(w, n))) })).sort((a, b) => b.s - a.s)[0];
    if (near && near.s >= (found ? 0.85 : 0.72) && (!found || near.id === found)) {
      found = near.id;
      end = m.index + w.length;
      continue;
    }
    break;
  }
  if (found) return { id: found, length: end };
  // «al doctor», «al profesor»: vale si solo hay uno en la mesa.
  if (title && !['señor', 'señora'].includes(title)) {
    const those = state.investigators.filter((i) => (plain(i.name).match(/[a-zñ]+/g) ?? []).some((w) => TITLES[w] === title));
    if (those.length === 1) return { id: those[0]!.id, length: end };
  }
  return null;
}

export const EVERYONE = /^(todos|todas|todo el mundo|todo el grupo|el grupo|grupo|los demas|las demas|demas|los otros|la mesa|mis compañeros|compañeros|mis amigos|el resto|resto|ellos)\b/;
