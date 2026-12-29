/**
 * Mesa en solitario: un móvil dirige y otro juega. Comprueba que se puede
 * empezar con una persona, que la narración es la grabada y que el tablero
 * contesta a una acción del guion y a un personaje. Necesita `npm run build`.
 *
 *   npm run e2e:solo            CAPTURAS=carpeta npm run e2e:solo guarda capturas
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [MQTT, WEB] = [9307, 4387];
const S = process.env.CAPTURAS;
if (S) mkdirSync(S, { recursive: true });
const node = (args, env) => spawn(process.execPath, args, { stdio: 'ignore', env: { ...process.env, ...env } });
const servers = [node(['scripts/broker.mjs'], { PORT: String(MQTT) }), node(['node_modules/vite/bin/vite.js', 'preview', '--port', String(WEB), '--strictPort'])];
const URL = `http://localhost:${WEB}/?servidor=ws://localhost:${MQTT}`;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 150; i++) {
  if (await fetch(`http://localhost:${WEB}/`).then((r) => r.ok, () => false)) break;
  await pause(200);
}
const errors = [];
const voices = new Set();
let exit = 0;
let b;
try {
  b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const mk = async (name) => {
    const p = await (await b.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'es-ES' })).newPage();
    p.setDefaultTimeout(20000);
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    p.on('console', (m) => m.type() === 'error' && errors.push(`${name} consola: ${m.text()}`));
    p.on('response', (r) => /\/voice\/.+\.mp3/.test(r.url()) && r.ok() && voices.add(r.url()));
    await p.goto(URL);
    return p;
  };
  const [gm, me] = [await mk('máster'), await mk('jugador')];
  const btn = (p, name, o = {}) => p.getByRole('button', { name, ...o });
  const shot = (p, n) => (S ? p.screenshot({ path: `${S}/${n}.png` }) : null);

  await btn(gm, /Montar una mesa/).click();
  await btn(gm, /En solitario/).click();
  await btn(gm, /Dados digitales/).click();
  await shot(gm, 'solo_1_montar');
  await btn(gm, 'Abrir la sala').click();
  const code = (await gm.locator('.room-code').first().innerText()).replace(/\W/g, '');
  if (await btn(gm, 'Empezar la partida').isEnabled()) throw new Error('deja empezar sin jugadores');
  await btn(me, /Unirse a una mesa/).click();
  await me.locator('.code-input').fill(code);
  await me.getByLabel('Tu nombre').fill('Ana');
  await btn(me, 'Entrar', { exact: true }).click();
  await btn(me, /Shaw/).first().click();
  await me.locator('.sheet .btn.primary, .btn.primary').last().click();
  await gm.locator('.arrival', { hasText: 'Ana' }).waitFor();
  await shot(gm, 'solo_2_sala');
  await btn(gm, 'Empezar la partida').click();
  await btn(me, 'Ya me he presentado').click({ timeout: 60000 }).catch(() => 0);
  console.log('empieza con una persona');

  // Se salta lo que se esté contando hasta poder hablar.
  const skip = btn(gm, /Pasar|Saltar|Siguiente/).last();
  const write = btn(me, 'Escribirlo en vez de hablar');
  const until = async (ok, what) => {
    for (let i = 0; i < 120; i++) {
      if (await ok().catch(() => false)) return;
      await skip.click({ timeout: 400 }).catch(() => 0);
      if (await me.locator('.envelope').isVisible().catch(() => false)) await btn(me, /Guardar silencio/).click({ timeout: 500 }).catch(() => 0);
      await pause(300);
    }
    throw new Error(`no llega: ${what}`);
  };
  const say = async (text, answer) => {
    if (await write.isVisible().catch(() => false)) await write.click();
    await me.getByLabel('Escribe qué haces').fill(text);
    await me.keyboard.press('Enter');
    await gm.locator('.caption p', { hasText: answer }).waitFor({ timeout: 60000 });
    console.log(`«${text}» → ${await gm.locator('.caption p').innerText()}`);
  };
  await until(() => write.isVisible(), 'el turno del jugador');
  await until(async () => !(await skip.isEnabled()), 'el silencio');
  await say('bailo un vals', 'Unos pasos de baile');
  await until(async () => !(await skip.isEnabled()), 'el silencio');
  await say('Dobbs, ¿tiene usted miedo?', /frío/);
  await pause(900);
  await shot(gm, 'solo_3_dobbs');
  await shot(me, 'solo_4_jugador');
  // Investigar: la teoría dicha al móvil se clava en el tablero.
  await until(async () => !(await skip.isEnabled()), 'el silencio');
  if (await write.isVisible().catch(() => false)) await write.click();
  await me.getByLabel('Escribe qué haces').fill('Mi teoría es que Dobbs miente');
  await me.keyboard.press('Enter');
  await gm.locator('.cork article', { hasText: 'Dobbs miente' }).waitFor();
  await pause(900);
  await shot(gm, 'solo_5_teorias');
  await me.getByRole('button', { name: /Pistas/ }).last().click();
  await me.getByRole('tab', { name: /Teorías \(1\)/ }).click();
  await btn(me, 'Lo dudo').click();
  await me.locator('.theory', { hasText: 'Lo dudan: Tú' }).waitFor();
  await me.getByRole('tab', { name: 'Agenda' }).click();
  await me.locator('.agenda li', { hasText: 'El despacho de Frederick Wren' }).waitFor();
  await me.locator('.london .here').waitFor();
  await me.locator('details', { hasText: 'Dobbs' }).waitFor();
  await shot(me, 'solo_6_agenda');
  console.log('teoría clavada, plano, agenda y cuaderno');

  // Al reabrir la mesa se cuenta por dónde iba.
  await pause(1200);
  await gm.reload();
  await btn(gm, 'Continuar', { exact: true }).first().click();
  await gm.locator('.previously', { hasText: 'Habéis estado en' }).waitFor();
  await shot(gm, 'solo_7_previamente');
  await btn(gm, 'Continuar la partida').click();
  console.log('mesa reabierta');
  if (!voices.size) throw new Error('no ha sonado ninguna grabación');
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`bien: ${voices.size} grabaciones cargadas, sin errores`);
} catch (e) {
  exit = 1;
  console.log('FALLO', e.message, errors);
  if (b && S) for (const [i, c] of b.contexts().entries()) await c.pages()[0].screenshot({ path: `${S}/fallo_${i}.png` }).catch(() => 0);
} finally {
  await b?.close();
  servers.forEach((s) => s.kill());
}
process.exit(exit);
