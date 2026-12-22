/** Las ilustraciones incluidas deben llamarse como un hueco conocido (si no, nunca se verían). */
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { artSlots } from '../src/data/art/slots';
import { getCampaign } from '../src/engine/narrative/campaign';

const ROOT = join(__dirname, '..', 'src', 'assets', 'art');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('ilustraciones', () => {
  const slots = new Set(artSlots(getCampaign('habitacion17')).map((s) => s.id));

  it('los huecos no se repiten', () => {
    expect(slots.size).toBe(artSlots(getCampaign('habitacion17')).length);
  });

  it('cada imagen corresponde a un hueco', () => {
    const images = walk(ROOT).filter((f) => /\.(webp|png|jpe?g|avif)$/i.test(f));
    for (const f of images) {
      const id = relative(ROOT, f).replace(/\\/g, '/').replace(/\.[a-z]+$/i, '');
      expect(slots.has(id), `ilustración sin hueco: ${id} (ver docs/ART_LIST.md)`).toBe(true);
    }
  });

  it('todos los huecos del Capítulo I tienen su ilustración', () => {
    const present = new Set(walk(ROOT).map((f) => relative(ROOT, f).replace(/\\/g, '/').replace(/\.[a-z]+$/i, '')));
    expect([...slots].filter((id) => !present.has(id))).toEqual([]);
  });

  it('en las escenas con panorámica, cada elemento tiene su sitio en ella', () => {
    for (const s of getCampaign('habitacion17').scenes.filter((x) => x.panorama)) for (const e of s.elements) expect(e.view, e.id).toBeDefined();
  });

  it('ninguna imagen pesa más de 600 KB', () => {
    for (const f of walk(ROOT).filter((x) => !x.endsWith('.gitkeep'))) expect(statSync(f).size, f).toBeLessThan(600 * 1024);
  });
});
