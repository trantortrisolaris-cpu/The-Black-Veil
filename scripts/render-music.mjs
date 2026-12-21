/**
 * Graba la música generativa en archivos MP3 que la app reproduce en bucle.
 *
 * La composición (src/services/music.ts) se ejecuta sin conexión en Chromium
 * con un OfflineAudioContext: el resultado es limpio, sin cortes, y en el
 * móvil solo hay que reproducir un archivo.
 *
 * Uso: npm run music:render   (requiere Playwright con Chromium y ffmpeg)
 * Opcional: SECONDS=150 MOODS=calma,horror npm run music:render
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'music');
const SECONDS = Number(process.env.SECONDS ?? 150);
const TAIL = 8; // margen para el fundido del bucle
const MOODS = (process.env.MOODS ?? 'calma,investigacion,tension,horror').split(',');

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Hace falta Playwright con Chromium: npx playwright install chromium');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const server = await createServer({ root, server: { port: 5199, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto('http://localhost:5199/');
  for (const mood of MOODS) {
    const total = SECONDS + TAIL;
    const b64 = await page.evaluate(
      async ({ mood, total }) => {
        const { MusicPiece, makeReverb } = await import('/src/services/music.ts');
        const sr = 44100;
        const ctx = new OfflineAudioContext(2, total * sr, sr);
        const bus = ctx.createGain();
        bus.connect(ctx.destination);
        const rev = makeReverb(ctx);
        rev.connect(bus);
        const piece = new MusicPiece(ctx, bus, rev, mood, false);
        piece.scheduleUntil(total - 4);
        const buf = await ctx.startRendering();
        const L = buf.getChannelData(0);
        const R = buf.getChannelData(1);
        let peak = 0;
        for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
        const norm = peak > 0 ? 0.85 / peak : 1;
        const n = L.length;
        const dv = new DataView(new ArrayBuffer(44 + n * 4));
        const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
        w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt ');
        dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
        dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
        w(36, 'data'); dv.setUint32(40, n * 4, true);
        for (let i = 0; i < n; i++) {
          dv.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i] * norm)) * 32767, true);
          dv.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i] * norm)) * 32767, true);
        }
        const bytes = new Uint8Array(dv.buffer);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return btoa(bin);
      },
      { mood, total },
    );
    const wav = join(outDir, `${mood}.wav`);
    const mp3 = join(outDir, `${mood}.mp3`);
    writeFileSync(wav, Buffer.from(b64, 'base64'));
    // Fundido de entrada corto para que el primer arranque no sea brusco.
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-af', 'afade=t=in:d=2', '-codec:a', 'libmp3lame', '-b:a', '96k', mp3]);
    rmSync(wav);
    console.log(`✔ ${mood}: ${total} s → public/music/${mood}.mp3`);
  }
} finally {
  await browser.close();
  await server.close();
}
