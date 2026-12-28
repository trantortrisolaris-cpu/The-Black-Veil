/**
 * Huecos de ilustración: dónde puede aparecer una imagen incluida en la app.
 * El id es la ruta dentro de src/assets/art sin extensión.
 */
import { INVESTIGATORS } from '../investigators';
import type { Campaign } from '../../engine/narrative/campaign';

export interface ArtSlot {
  id: string;
  kind: 'portada' | 'escena' | 'momento' | 'elemento' | 'personaje' | 'investigador' | 'documento' | 'tablero' | 'privada';
  /** Formato recomendado. */
  aspect: '3:4' | '4:3' | '1:1' | '360°';
}

export function artSlots(c: Campaign): ArtSlot[] {
  return [
    { id: 'portada/portada', kind: 'portada', aspect: '3:4' },
    { id: 'portada/introduccion', kind: 'portada', aspect: '4:3' },
    // Portada de cada acto a partir del II (la del I es la introducción).
    ...c.acts.filter((a) => a.number > 1).map((a) => ({ id: `actos/${a.id}`, kind: 'portada' as const, aspect: '4:3' as const })),
    ...c.scenes.map((s) => ({ id: `escenas/${s.id}`, kind: 'escena' as const, aspect: '4:3' as const })),
    ...c.scenes.flatMap((s) => (s.panorama ? [{ id: s.panorama.art, kind: 'escena' as const, aspect: '360°' as const }] : [])),
    ...c.scenes.flatMap((s) => (s.board ? [{ id: s.board.art, kind: 'tablero' as const, aspect: '4:3' as const }] : [])),
    ...c.scenes.flatMap((s) => s.beats.map((b) => ({ id: `momentos/${b.id}`, kind: 'momento' as const, aspect: '4:3' as const }))),
    ...c.scenes.flatMap((s) => s.elements.map((e) => ({ id: `elementos/${e.id}`, kind: 'elemento' as const, aspect: '4:3' as const }))),
    ...c.npcs.map((n) => ({ id: `personajes/${n.id}`, kind: 'personaje' as const, aspect: '3:4' as const })),
    ...c.cast.filter((r) => r.id !== 'narrador' && !c.npcs.some((n) => n.id === r.id)).map((r) => ({ id: `personajes/${r.id}`, kind: 'personaje' as const, aspect: '3:4' as const })),
    ...INVESTIGATORS.map((t) => ({ id: `investigadores/${t.id}`, kind: 'investigador' as const, aspect: '3:4' as const })),
    ...c.documents.map((d) => ({ id: `documentos/${d.id}`, kind: 'documento' as const, aspect: '4:3' as const })),
    ...c.privateMessages.flatMap((m) => (m.art ? [{ id: m.art, kind: 'privada' as const, aspect: '4:3' as const }] : [])),
  ];
}
