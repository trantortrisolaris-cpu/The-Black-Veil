import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { deleteGame, exportGame, importGame, listSaves, loadGame, saveGame, StorageError } from '../src/services/storage';
import { performAction } from '../src/engine/state/engine';
import { campaign, playingGame } from './helpers';

describe('persistencia', () => {
  it('guarda y recupera una partida en curso sin perder estado', async () => {
    let s = playingGame();
    s = performAction(s, campaign, { scope: 'beat', owner: 'llegada', action: 'portero' }, 'shaw', { stat: 'persuasion', rolls: [12], modifier: 'normal' }).state;
    await saveGame(s);
    const loaded = await loadGame(s.id);
    expect(loaded).toEqual(s);
    const saves = await listSaves();
    expect(saves[0]?.tableName).toBe('Mesa de prueba');
    expect(saves[0]?.investigators).toHaveLength(3);
  });

  it('rechaza partidas dañadas o de otra versión', () => {
    const s = playingGame();
    expect(() => importGame('{no es json')).toThrow(StorageError);
    expect(() => importGame(JSON.stringify({ ...s, schemaVersion: 99 }))).toThrow(/versión/);
    expect(() => importGame(JSON.stringify({ ...s, clock: { start: 'x', minutes: -5 } }))).toThrow(/dañada/);
  });

  it('exporta e importa en JSON', () => {
    const s = playingGame();
    expect(importGame(exportGame(s))).toEqual(s);
  });

  it('borra partidas', async () => {
    const s = { ...playingGame(), id: 'borrar' };
    await saveGame(s);
    await deleteGame('borrar');
    await expect(loadGame('borrar')).rejects.toThrow(StorageError);
  });
});
