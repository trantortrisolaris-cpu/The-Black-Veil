/**
 * Partida completa sin máster: una tableta que dirige sola y tres móviles, contra
 * un servidor de salas local. Necesita `npm run build` antes y Playwright.
 *
 *   npm run e2e:tableta                       tableta apaisada
 *   VERTICAL=1 npm run e2e:tableta            tableta en vertical y móviles pequeños
 *   CAPTURAS=carpeta X2=1 npm run e2e:tableta guarda capturas
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [MQTT, WEB] = [Number(process.env.PUERTO_SALAS ?? 9207), Number(process.env.PUERTO_WEB ?? 4287)];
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
const T0 = Date.now();
const log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1), ...a);
const errors = [];
const all = [];
let exit = 0;
let b;
try {
  b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const PH = process.env.VERTICAL ? { width: 360, height: 640 } : { width: 412, height: 892 };
  const mk = async (name, viewport) => {
    const c = await b.newContext({ viewport, deviceScaleFactor: process.env.X2 ? 2 : 1, hasTouch: true, isMobile: true, locale: 'es-ES' });
    const p = await c.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    p.on('console', (m) => m.type() === 'error' && errors.push(`${name} consola: ${m.text()}`));
    p.on('dialog', (d) => d.accept());
    p.nm = name;
    all.push(p);
    await p.goto(URL);
    return p;
  };
  const [tab, ana, bea, leo] = await Promise.all([mk('tableta', process.env.VERTICAL ? { width: 820, height: 1180 } : { width: 1280, height: 800 }), mk('ana', PH), mk('bea', PH), mk('leo', PH)]);
  const phones = [ana, bea, leo];
  const shot = (p, n) => (S ? p.screenshot({ path: `${S}/${n}.png` }) : null);
  const btn = (p, name, o = {}) => p.getByRole('button', { name, ...o });
  const visible = (l) => l.first().isVisible().catch(() => false);
  const fail = (m) => {
    throw new Error(m);
  };

  // ------------------------------------------------------------ secretos
  const secrets = new Set();
  let letters = 0;
  const check = async () => {
    const text = await tab.evaluate(() => document.body.innerText).catch(() => '');
    for (const s of secrets) if (text.includes(s)) fail(`la tableta enseña un secreto: ${s}`);
  };

  // ------------------------------------------------------------ sala
  await btn(tab, /Montar una mesa/).click();
  await shot(tab, '01_montar');
  await btn(tab, /Dados digitales/).click();
  await btn(tab, 'Abrir la sala').click();
  const code = (await tab.locator('.room-code').first().innerText()).replace(/\W/g, '');
  log('sala', code);
  await Promise.all(
    [[ana, 'Ana'], [bea, 'Bea'], [leo, 'Leo']].map(async ([p, name]) => {
      await btn(p, /Unirse a una mesa/).click();
      await p.locator('.code-input').fill(code);
      await p.getByLabel('Tu nombre').fill(name);
      await btn(p, 'Entrar', { exact: true }).click();
    }),
  );
  for (const [i, p] of phones.entries()) {
    await p.locator('.pick', { hasText: ['Shaw', 'Pembroke', 'Ashcombe'][i] }).click();
    if (i === 2) {
      if (!(await btn(tab, 'Empezar la partida').isDisabled())) fail('se puede empezar sin que todos hayan elegido');
      await shot(tab, '02_sala_faltan');
    }
    await btn(p, 'Ser este investigador').click();
    await p.locator('.pick.mine').waitFor();
  }
  await tab.locator('.arrival .portrait-img').nth(2).waitFor();
  await shot(tab, '03_sala_lista');

  // ------------------------------------------------------------ introducción
  await btn(tab, 'Empezar la partida').click();
  const caption = tab.locator('.caption p');
  await caption.waitFor();
  const first = await caption.innerText();
  await tab.waitForFunction((t) => { const c = document.querySelector('.caption p')?.textContent; return c && c !== t; }, first, { timeout: 30000 });
  log('narra sola y pasa de párrafo al acabar de sonar');
  await shot(tab, '04_introduccion');
  await shot(ana, '05_carta');
  const skip = btn(tab, 'Saltar la narración');
  const hush = async () => {
    for (let i = 0; i < 40; i++) {
      if (!(await skip.isEnabled().catch(() => false))) {
        await pause(700);
        if (!(await skip.isEnabled().catch(() => false))) return;
      }
      await skip.click({ timeout: 2000 }).catch(() => 0);
      await pause(150);
    }
  };
  await hush();
  for (const p of phones) {
    await btn(p, 'Ya me he presentado').click();
    // Lo que esa persona no debe ver en la tableta: su secreto.
    await btn(p, /Privado/).last().click();
    secrets.add((await p.locator('.card.secret p').innerText()).slice(0, 60));
    await btn(p, /Aquí/).last().click();
  }
  await btn(ana, /Convencer al portero/).waitFor();
  await caption.waitFor();
  log('la partida empieza sola');
  await pause(2500);
  await shot(tab, '06_llegada');

  // ------------------------------------------------------------ controles
  await btn(tab, 'Pausa').click();
  await tab.getByRole('heading', { name: 'En pausa' }).waitFor();
  await btn(tab, 'Seguir', { exact: true }).click();
  await caption.waitFor();
  await btn(tab, 'Ajustes de la mesa').click();
  await pause(400);
  await shot(tab, '07_ajustes');
  await check();
  await btn(tab, 'Cerrar', { exact: true }).click();
  await hush();

  // ------------------------------------------------------------ una acción con tirada
  await btn(bea, /Convencer al portero/).click();
  await btn(bea, 'Tirar los dados').waitFor();
  await shot(bea, '08_tirada');
  await tab.locator('.prompt', { hasText: 'Tira' }).waitFor();
  await shot(tab, '09_esperando');
  await btn(bea, 'Tirar los dados').click();
  await tab.locator('.dice-reveal.open').waitFor();
  await shot(tab, '10_dado');
  await tab.getByText('El despacho', { exact: true }).first().waitFor({ timeout: 90000 });
  log('despacho');

  // ------------------------------------------------------------ recarga de la tableta a mitad de narración
  await caption.waitFor();
  await pause(600);
  const saying = await caption.innerText();
  await tab.reload();
  await btn(tab, 'Continuar', { exact: true }).click();
  await btn(tab, 'Continuar la partida').waitFor();
  await shot(tab, '11_reabrir');
  await btn(tab, 'Continuar la partida').click();
  await caption.waitFor();
  const again = await caption.innerText();
  if (again !== saying) fail(`tras recargar no retoma el párrafo: «${saying.slice(0, 40)}» → «${again.slice(0, 40)}»`);
  log('recargada: retoma el mismo párrafo');
  await hush();
  await pause(1500);

  // ------------------------------------------------------------ los móviles hacen su vida
  const letter = async (p, name) => {
    const e = p.locator('.envelope');
    const bx = await e.boundingBox();
    if (!bx) return;
    await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height * 0.6);
    await p.mouse.down();
    await pause(350);
    const body = await p.locator('.letter p').innerText().catch(() => '');
    if (body) secrets.add(body.slice(0, 60));
    if (name) await shot(p, name);
    await p.mouse.up();
    await btn(p, /Guardar silencio/).click();
    letters++;
    await pause(250);
  };
  /** Atiende lo que el móvil esté pidiendo. */
  const attend = async (p) => {
    for (let k = 0; k < 8; k++) {
      if (await visible(p.locator('.call'))) {
        if (await visible(btn(p, 'Descolgar', { exact: true }))) {
          await shot(p, '20_llamada');
          await btn(p, 'Descolgar', { exact: true }).click();
          await pause(500);
        }
        await btn(p, 'Colgar', { exact: true }).click().catch(() => 0);
        const heard = await p.locator('.call .heard').innerText({ timeout: 1500 }).catch(() => '');
        if (heard) secrets.add(heard.slice(0, 60));
        if (await visible(btn(p, 'Colgar', { exact: true }))) await btn(p, 'Colgar', { exact: true }).click();
      } else if (await visible(p.locator('.envelope'))) await letter(p, `sobre_${p.nm}`);
      else if (await visible(btn(p, 'Tirar los dados'))) {
        await btn(p, 'Tirar los dados').click().catch(() => 0);
        await pause(2400);
      } else if (await visible(btn(p, 'Seguir', { exact: true }))) await btn(p, 'Seguir', { exact: true }).click();
      else if (await visible(p.getByText('La impresión es fuerte'))) await p.locator('.sheet .action').first().click();
      else if (await visible(p.locator('.sheet .btn', { hasText: /^Cerrar$/ }))) await p.locator('.sheet .btn', { hasText: /^Cerrar$/ }).click();
      else return;
      await pause(250);
    }
  };
  const go = (p, zone) => p.locator('.chip', { hasText: zone }).first().click();
  const act = async (p, place, action) => {
    const d = p.locator('.place', { hasText: place }).first();
    if (!(await d.evaluate((e) => e.open))) await d.locator('summary').click();
    await d.locator('.action', { hasText: action }).click();
  };

  // Los tres a la vez, cada uno en un sitio
  await go(ana, 'El escritorio');
  await go(bea, 'El archivo');
  await go(leo, 'La ventana');
  // Ana la última: su nota manda sobres a todos los móviles.
  await act(leo, 'La ventana', /Asomarse/);
  await act(ana, 'La nota', /Leer la nota/);
  await shot(ana, '12_en_marcha');
  for (let i = 0; i < 90 && letters < 3; i++) {
    for (const p of phones) await attend(p);
    await pause(500);
  }
  if (letters < 3) fail('los sobres no han llegado');
  await shot(tab, '13_mesa');
  await check();
  log('acciones simultáneas y sobres');
  await hush();

  // Una pista propia, al centro de la mesa
  for (const p of phones) await attend(p);
  await act(ana, 'La taza', /Tocar/);
  await pause(1500);
  for (const p of phones) await attend(p);
  await btn(ana, /Pistas/).last().click();
  await btn(ana, 'Enseñar…').first().waitFor({ timeout: 40000 });
  await btn(ana, 'Enseñar…').first().click();
  await shot(ana, '14_ensenar');
  await btn(ana, 'A toda la mesa').click();
  await tab.locator('.doc-stage').waitFor();
  await shot(tab, '15_pista');
  await btn(ana, /Aquí/).last().click();
  log('pista en el tablero');

  // Fuera del guion: contesta el tablero, en voz alta, y a quien habló se lo deja escrito.
  await hush();
  for (const p of phones) await attend(p);
  await btn(bea, 'Escribirlo en vez de hablar').click();
  await bea.getByLabel('Escribe qué haces').fill('bailo un vals');
  await bea.keyboard.press('Enter');
  await tab.locator('.caption p', { hasText: 'Unos pasos de baile' }).waitFor({ timeout: 40000 });
  await bea.getByText('Unos pasos de baile').first().waitFor();
  await shot(tab, '15_improvisado');
  log('responde a lo improvisado');

  // Alguien se va: la mesa no se para, y puede volver
  await leo.goto('about:blank');
  await btn(tab, 'Ajustes de la mesa').click();
  await tab.locator('.seat-row', { hasText: 'Leo' }).getByText('sin conexión').waitFor({ timeout: 30000 });
  await tab.locator('.seat-row', { hasText: 'Leo' }).getByRole('button', { name: 'Se ausenta' }).click();
  await btn(tab, 'Cerrar', { exact: true }).click();
  log('Leo ausente');

  // ------------------------------------------------------------ hasta el final, tocando lo que haya
  const title = () => tab.locator('.plate strong').innerText();
  const tried = new Map(phones.map((p) => [p, new Set()]));
  let last = '';
  const turn = async (p, i) => {
    await attend(p);
    if (await visible(p.locator('.asked'))) return;
    if (await visible(p.getByText('¿Qué camino tomáis?'))) return; // se vota al final, a propósito
    const beat = p.locator('main > .action-list .action:not(.done):not([disabled])');
    const phone = btn(p, /Descolgar el auricular/);
    if (await visible(phone)) return void (await phone.click({ timeout: 2500 }).catch(() => 0));
    if (await visible(beat)) return void (await beat.last().click({ timeout: 2500 }).catch(() => 0));
    for (const d of await p.locator('.place').all()) {
      const name = await d.locator('summary b').innerText().catch(() => '');
      if (!name || tried.get(p).has(name)) continue;
      if (!(await d.evaluate((e) => e.open).catch(() => true))) await d.locator('summary').click({ timeout: 2500 }).catch(() => 0);
      const a = d.locator('.action:not(.done):not([disabled])').first();
      if (await visible(a)) return void (await a.click({ timeout: 2500 }).catch(() => 0));
      tried.get(p).add(name);
    }
    // En la última exploración, proponer terminar en cuanto aquí no quede nada.
    const leave = p.locator('main > .btn.block[aria-pressed=false]');
    if (last === 'Lo que queda por ver' && (await visible(leave))) return void (await leave.first().click({ timeout: 2500 }).catch(() => 0));
    const zones = await p.locator('main .chip:not(.on):not([disabled])').all();
    if (zones.length) await zones[i % zones.length].click({ timeout: 2500 }).catch(() => 0);
  };
  let back = false;
  const limit = Date.now() + 9 * 60000;
  for (let i = 0; ; i++) {
    if (Date.now() > limit) fail(`la partida no llega al final (se queda en «${last}»)`);
    for (const p of back ? phones : [ana, bea]) await turn(p, i);
    await check();
    await skip.click({ timeout: 300 }).catch(() => 0);
    const t = await title().catch(() => last);
    if (t !== last) {
      log('momento:', (last = t));
      await pause(1200);
      await shot(tab, `16_${i}_${t.replace(/\W+/g, '_')}`);
      if (!back && /inspector/i.test(t)) {
        await leo.goto(URL);
        await btn(leo, /Volver a la mesa/).click();
        await leo.locator('.topbar').waitFor();
        await btn(tab, 'Ajustes de la mesa').click();
        await tab.locator('.seat-row', { hasText: 'Leo' }).getByRole('button', { name: 'Ha vuelto' }).click();
        await btn(tab, 'Cerrar', { exact: true }).click();
        back = true;
        log('Leo ha vuelto');
      }
    }
    if (t === 'Hatton Row, a medianoche') break;
  }
  for (const p of phones) await attend(p);
  await pause(2500);
  await shot(tab, '17_final');
  await shot(ana, '18_final_movil');
  await check();
  // ------------------------------------------------------------ del Capítulo I al II
  const until = async (what, ok, act = async () => {}) => {
    for (const end = Date.now() + 120_000; !(await ok().catch(() => false)); ) {
      if (Date.now() > end) fail(`no llega: ${what}`);
      await skip.click({ timeout: 300 }).catch(() => 0);
      await act();
      await pause(300);
    }
  };
  await until('la votación', () => visible(tab.locator('.decision .paths')));
  await shot(tab, '21_votacion');
  await shot(bea, '22_votacion_movil');
  // Ana lo pide con sus palabras; los demás, con el botón.
  await btn(ana, /Escribirlo/).click();
  await ana.getByLabel('Escribe qué haces').fill('vamos al club');
  await ana.keyboard.press('Enter');
  await until('el voto de Ana', async () => (await tab.locator('.path', { hasText: 'San Bartolomé' }).locator('.voters > *').count()) === 1);
  await until('la portada del Capítulo II', () => visible(tab.locator('.act-cover')), async () => {
    for (const p of [bea, leo]) {
      const b = p.locator('.action[aria-pressed=false]', { hasText: 'San Bartolomé' });
      if (await visible(b)) await b.click({ timeout: 2500 }).catch(() => 0);
    }
  });
  await pause(1500);
  await shot(tab, '23_capitulo_II');
  await until('el club', async () => (await title()) === 'Una puerta sin placa');
  await pause(1200);
  await shot(tab, '24_club');
  await until('la exploración del club', async () => (await title()) === 'Alfombras gruesas', async () => {
    for (const p of phones) await turn(p, 0);
  });
  await hush();
  await pause(1500);
  await shot(tab, '25_club_plano');
  await shot(leo, '26_club_movil');
  await check();
  if (secrets.size < 5) fail(`solo se han visto ${secrets.size} secretos: la comprobación no vale`);
  if (errors.length) fail('errores en consola:\n' + errors.slice(0, 12).join('\n'));
  log(`Capítulo I completo y entrada en el II sin máster, sin errores; ${secrets.size} secretos, ninguno en la tableta`);
} catch (e) {
  exit = 1;
  console.error('FALLO', e.message);
  if (errors.length) console.error(errors.slice(0, 8).join('\n'));
  if (S) for (const p of all) await p.screenshot({ path: `${S}/fallo_${p.nm}.png` }).catch(() => 0);
} finally {
  await b?.close();
  servers.forEach((p) => p.kill());
}
process.exit(exit);
