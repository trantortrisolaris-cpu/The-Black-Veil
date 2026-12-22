/** Exporta las frases que narra el máster, para el estudio de grabación (render.py). */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { getCampaign, DEFAULT_CAMPAIGN_ID } = await vite.ssrLoadModule('/src/engine/narrative/campaign.ts');
const { allUnits } = await vite.ssrLoadModule('/src/engine/narrative/recording.ts');
const { INVESTIGATORS } = await vite.ssrLoadModule('/src/data/investigators/index.ts');
const { DEGREE_LABEL } = await vite.ssrLoadModule('/src/engine/rules/dice.ts');
const lines = allUnits(getCampaign(DEFAULT_CAMPAIGN_ID), INVESTIGATORS.map((i) => i.name), Object.values(DEGREE_LABEL));
const out = process.argv[2] ?? 'scripts/voice/lines.json';
writeFileSync(out, JSON.stringify(lines, null, 1));
const chars = lines.reduce((n, l) => n + l.text.length, 0);
console.log(`${lines.length} frases, ${chars} caracteres, unos ${Math.round(chars / 14 / 60)} min → ${out}`);
await vite.close();
