/**
 * Capa de persistencia local (IndexedDB vía idb-keyval).
 *
 * Cada partida se guarda completa y se valida con Zod al cargarla: un guardado
 * corrupto o de una versión incompatible se rechaza en lugar de romper la app.
 */
import { createStore, del, get, keys, set, type UseStore } from 'idb-keyval';
import { GameStateSchema, SCHEMA_VERSION, type GameState } from '../engine/state/schema';

const PREFIX = 'partida:';
let store: UseStore | undefined;

function db(): UseStore {
  store ??= createStore('the-black-veil', 'partidas');
  return store;
}

export interface SaveSummary {
  id: string;
  tableName: string;
  updatedAt: string;
  phase: GameState['phase'];
  investigators: string[];
  minutes: number;
  director: GameState['settings']['director'];
}

export class StorageError extends Error {}

/** Partidas de la versión 1 (un solo móvil): se les añade la mesa. */
function migrate(data: unknown): unknown {
  if (typeof data !== 'object' || data === null || (data as { schemaVersion?: unknown }).schemaVersion !== 1) return data;
  const old = data as Record<string, unknown> & { phase?: string };
  return { ...old, schemaVersion: 2, phase: old.phase === 'fichas' ? 'seleccion' : old.phase, table: {} };
}

export function parseGame(raw: unknown): GameState {
  const data = migrate(raw);
  if (typeof data === 'object' && data !== null && 'schemaVersion' in data && (data as { schemaVersion: unknown }).schemaVersion !== SCHEMA_VERSION) {
    throw new StorageError(`Partida guardada con una versión incompatible (${String((data as { schemaVersion: unknown }).schemaVersion)}).`);
  }
  const parsed = GameStateSchema.safeParse(data);
  if (!parsed.success) throw new StorageError(`Partida dañada: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  return parsed.data;
}

export async function saveGame(state: GameState): Promise<void> {
  const valid = GameStateSchema.parse(state);
  await set(PREFIX + valid.id, valid, db());
}

export async function loadGame(id: string): Promise<GameState> {
  const data = await get(PREFIX + id, db());
  if (data === undefined) throw new StorageError('No existe esa partida.');
  return parseGame(data);
}

export async function deleteGame(id: string): Promise<void> {
  await del(PREFIX + id, db());
}

export async function listSaves(): Promise<SaveSummary[]> {
  const all = (await keys(db())).filter((k): k is string => typeof k === 'string' && k.startsWith(PREFIX));
  const out: SaveSummary[] = [];
  for (const k of all) {
    try {
      const g = parseGame(await get(k, db()));
      out.push({ id: g.id, tableName: g.tableName, updatedAt: g.updatedAt, phase: g.phase, investigators: g.investigators.map((i) => i.name), minutes: g.clock.minutes, director: g.settings.director });
    } catch {
      // Se omiten guardados ilegibles; no deben impedir abrir los demás.
    }
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function exportGame(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

/** Descarga una copia de la partida. */
export function downloadGame(state: GameState): void {
  const url = URL.createObjectURL(new Blob([exportGame(state)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `black-veil-${state.tableName.replace(/\W+/g, '-').toLowerCase()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importGame(json: string): GameState {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new StorageError('El archivo no es JSON válido.');
  }
  return parseGame(data);
}
