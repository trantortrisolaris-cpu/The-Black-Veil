/**
 * Partida completa con cinco dispositivos a la vez (máster, tablero y tres
 * jugadores) contra un servidor de salas local. Necesita `npm run build` antes y
 * Playwright disponible (`npm i --no-save playwright && npx playwright install chromium`).
 *
 *   npm run e2e                       partida con tableta apaisada y móviles normales
 *   VERTICAL=1 npm run e2e            tableta en vertical y móviles pequeños
 *   PUERTO_SALAS=… PUERTO_WEB=…       si los puertos están ocupados
 *   CAPTURAS=carpeta X2=1 npm run e2e guarda una captura de cada pantalla
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [MQTT, WEB] = [Number(process.env.PUERTO_SALAS ?? 9107), Number(process.env.PUERTO_WEB ?? 4187)];
const S = process.env.CAPTURAS;
if (S) mkdirSync(S, { recursive: true });
const node = (args, env) => spawn(process.execPath, args, { stdio: 'ignore', env: { ...process.env, ...env } });
const servers = [
  node(['scripts/broker.mjs'], { PORT: String(MQTT) }),
  node(['node_modules/vite/bin/vite.js', 'preview', '--port', String(WEB), '--strictPort']),
];
const URL = `http://localhost:${WEB}/?servidor=ws://localhost:${MQTT}`;
for (let i = 0; i < 60; i++) {
  if (
    await fetch(`http://localhost:${WEB}/`).then(
      (r) => r.ok,
      () => false,
    )
  )
    break;
  await new Promise((r) => setTimeout(r, 200));
}
const errors = [],
  all = [],
  T0 = Date.now();
const log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1), ...a);
let code_ = 0,
  b;
try {
  b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const mk = async (name, vp, touch = true) => {
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: process.env.X2 ? 2 : 1, hasTouch: touch, isMobile: touch, locale: 'es-ES' });
    const p = await c.newPage();
    p.setDefaultTimeout(9000);
    p.on('pageerror', (e) => errors.push(name + ': ' + e.message));
    p.on('console', (m) => m.type() === 'error' && errors.push(name + ' consola: ' + m.text()));
    p.on('dialog', (d) => d.accept());
    p.nm = name;
    all.push(p);
    await p.goto(URL);
    return p;
  };
  const PH = process.env.VERTICAL ? { width: 360, height: 640 } : { width: 412, height: 892 };
  const [gm, tab, ...js] = await Promise.all([
    mk('master', PH),
    mk('tablero', process.env.VERTICAL ? { width: 820, height: 1180 } : { width: 1280, height: 800 }),
    mk('ana', PH),
    mk('bea', PH),
    mk('leo', PH),
  ]);
  const shot = (p, n) => (S ? p.screenshot({ path: `${S}/${n}.png` }) : null);
  const btn = (p, n, o = {}) => p.getByRole('button', { name: n, ...o });
  await shot(gm, '01_inicio');
  await btn(gm, /Montar una mesa/).click();
  await btn(gm, /Una persona/).click();
  await btn(gm, /Dados digitales/).click();
  await btn(gm, 'Abrir la sala').click();
  const code = (await gm.locator('.room-code').first().innerText()).replace(/\W/g, '');
  log('sala', code);
  const join = async (p, role, name) => {
    await btn(p, /Unirse a una mesa/).click();
    await p.locator('.code-input').fill(code);
    if (role === 'tablero') await btn(p, /El tablero/).click();
    else await p.getByLabel('Tu nombre').fill(name);
    await btn(p, 'Entrar', { exact: true }).click();
  };
  await Promise.all([join(tab, 'tablero'), join(js[0], 'j', 'Ana'), join(js[1], 'j', 'Bea'), join(js[2], 'j', 'Leo')]);
  log('dentro');
  const who = ['Shaw', 'Pembroke', 'Ashcombe'];
  await shot(js[0], '02_elegir');
  for (const [i, p] of js.entries()) {
    await p.locator('.pick', { hasText: who[i] }).click();
    if (i === 0) await shot(p, '03_ficha_publica');
    await btn(p, 'Ser este investigador').click();
    await p.locator('.pick.mine').waitFor();
  }
  await tab.locator('.arrival').nth(2).waitFor();
  await tab.waitForTimeout(900);
  await shot(tab, '04_sala_tablero');
  await shot(gm, '05_sala_master');
  log('elegidos');
  await btn(tab, /Encender el tablero/).click();
  await btn(gm, 'Empezar la partida').click();
  await btn(gm, 'Narrar en el tablero').click();
  await tab.locator('.caption').waitFor();
  await tab.waitForTimeout(1500);
  await shot(tab, '06_introduccion');
  await js[0].waitForTimeout(300);
  await shot(js[0], '07_carta');
  await btn(gm, /Subir al despacho/).click();
  await gm.waitForTimeout(700);
  await shot(gm, '08_guion');
  await tab.waitForTimeout(2600);
  await shot(tab, '09_llegada');
  // Bea pide abrir hablando con el portero
  await btn(js[1], /Convencer al portero/).click();
  await gm.locator('.request').waitFor();
  await shot(gm, '10_peticion');
  await btn(gm, 'Que tire').click();
  await btn(js[1], 'Tirar los dados').waitFor();
  await shot(js[1], '11_tirada');
  await btn(js[1], 'Tirar los dados').click();
  await tab.locator('.dice-reveal.open').waitFor();
  await shot(tab, '12_dado');
  await shot(js[1], '13_resultado');
  await gm.locator('.preview').waitFor();
  await btn(gm.locator('.request'), /^Éxito$/).click();
  await shot(gm, '14_resolver');
  await btn(gm, 'Que ocurra').click();
  await gm.locator('.card.result').waitFor();
  log('puerta abierta');
  await gm.waitForTimeout(500);
  await btn(gm, 'Plano', { exact: true }).click();
  await tab.waitForTimeout(1000);
  const closeRoll = async (p) => {
    for (const n of ['Cerrar'])
      if (
        await btn(p, n, { exact: true })
          .isVisible()
          .catch(() => false)
      )
        await btn(p, n, { exact: true }).click();
  };
  for (const p of js) await closeRoll(p);
  const go = async (p, z) => {
    await p.locator('.chip', { hasText: z }).first().click();
  };
  await go(js[0], 'El escritorio');
  await go(js[1], 'El archivo');
  await go(js[2], 'La ventana');
  await tab.waitForTimeout(3200);
  await shot(tab, '15_plano');
  await shot(js[0], '16_aqui');
  // arrastrar la ficha de Leo a la chimenea desde el tablero
  const tk = await tab.locator('.token', { hasText: 'Ashcombe' }).boundingBox();
  const mp = await tab.locator('.map').boundingBox();
  await tab.mouse.move(tk.x + tk.width / 2, tk.y + 30);
  await tab.mouse.down();
  await tab.mouse.move(mp.x + mp.width * 0.6, mp.y + mp.height * 0.7, { steps: 8 });
  await tab.mouse.move(mp.x + mp.width * 0.57, mp.y + mp.height * 0.74);
  await tab.mouse.up();
  await js[2]
    .getByText(/La chimenea/)
    .first()
    .waitFor();
  await js[2].locator('.topbar', { hasText: 'La chimenea' }).waitFor();
  log('ficha arrastrada');
  // Ana lee la nota
  await js[0].locator('.place', { hasText: 'La nota' }).locator('summary').click();
  await btn(js[0], /Leer la nota/).click();
  await btn(gm, 'Que ocurra').click();
  for (const p of js) {
    await p.locator('.incoming').waitFor();
  }
  await shot(js[1], '17_sobre');
  const read = async (p, name) => {
    const e = p.locator('.envelope');
    await e.waitFor();
    const bx = await e.boundingBox();
    await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height * 0.6);
    await p.mouse.down();
    await p.waitForTimeout(450);
    if (name) await shot(p, name);
    await p.mouse.up();
    await btn(p, /Guardar silencio/).click();
    await p.waitForTimeout(350);
  };
  await read(js[0], '18_secreto');
  await read(js[1], '19_senuelo');
  await read(js[2]);
  log('secretos leidos');
  // Estabilidades pendientes: cada uno tira
  const stab = async () => {
    for (const p of js)
      for (let k = 0; k < 4; k++) {
        if (await p.locator('.incoming').isVisible()) {
          await read(p);
          continue;
        }
        const r = btn(p, 'Tirar los dados');
        if (!(await r.isVisible())) break;
        await r.click();
        await btn(p, 'Seguir', { exact: true }).click();
        await p.waitForTimeout(250);
        if (await p.getByText('La impresión es fuerte').isVisible()) await p.locator('.sheet .action').first().click();
        await p.waitForTimeout(250);
      }
  };
  await gm.waitForTimeout(400);
  await stab();
  await js[0].locator('.place', { hasText: 'La taza' }).locator('summary').click();
  await js[0].locator('.place', { hasText: 'La taza' }).locator('.action').first().click();
  await gm.locator('.request').waitFor();
  if (await btn(gm.locator('.request'), /^Éxito$/).isVisible()) await btn(gm.locator('.request'), /^Éxito$/).click();
  await btn(gm, 'Que ocurra').click();
  await gm.waitForTimeout(400);
  await stab();
  await btn(js[0], /^Pistas/)
    .last()
    .click();
  await js[0].locator('.clue').first().waitFor();
  await btn(js[0], 'Enseñar…').first().waitFor();
  await shot(js[0], '20_pistas');
  await btn(js[0], 'Enseñar…').first().click();
  await btn(js[0], /Solo a .*Pembroke/).click();
  await btn(js[1], /^. ?Pistas|Pistas/)
    .last()
    .click();
  await js[1].locator('.clue').first().waitFor();
  log('pista enseñada');
  await btn(js[0], /Ficha/).last().click();
  await shot(js[0], '21_ficha');
  await btn(js[0], /Privado/)
    .last()
    .click();
  await shot(js[0], '22_privado');
  // Susurro al máster y tirada secreta
  await js[0].getByLabel('Texto de la nota').fill('Mientras hablan, me guardo la nota en el bolsillo.');
  await btn(js[0], 'Pasar la nota').click();
  await gm.locator('.susurro').waitFor();
  await shot(gm, '23_susurro');
  await btn(gm, 'Entendido').click();
  await btn(gm, /Pistas/)
    .last()
    .click();
  await shot(gm, '24_pistas_master');
  await btn(gm, /Mesa/).last().click();
  await shot(gm, '25_mesa_master');
  await gm.locator('.person-head').first().click();
  await gm.waitForTimeout(400);
  await shot(gm, '26_persona');
  await btn(gm, 'Tiro yo en secreto').click();
  await btn(gm, 'Tirar los dados').click();
  await gm.locator('.degree-word').waitFor();
  await btn(gm, 'Visto').click();
  // Secreto del máster con imagen
  await btn(gm, /Secretos/)
    .last()
    .click();
  await btn(gm, /Ashcombe/)
    .first()
    .click();
  await gm.getByLabel('Texto del secreto').fill('El hombre de la ventana te ha saludado. Nadie más lo ha visto.');
  await shot(gm, '27_secretos');
  await btn(gm, 'Enviar', { exact: true }).click();
  for (const p of js) await read(p);
  log('secreto del master');
  // Recarga del máster y de un jugador en plena partida
  await gm.reload();
  await btn(gm, 'Continuar').click();
  await gm.locator('.lamp.ok').waitFor({ timeout: 15000 });
  await js[1].reload();
  await btn(js[1], /Volver a la mesa/).click();
  await js[1].locator('.topbar').waitFor();
  log('recargas ok');
  // Momentos fuertes
  const jump = async (t) => {
    await btn(gm, /Sala/).last().click();
    await gm.locator('.action', { hasText: t }).click();
  };
  await jump('Un inspector en la puerta');
  await btn(gm, /Guion/).last().click();
  await btn(gm, 'Narrar en el tablero').click();
  await tab.waitForTimeout(2800);
  await shot(tab, '28_inspector');
  await jump('La fotografía');
  for (const [i, p] of js.entries()) await read(p, '29_foto_' + i);
  await stab();
  log('fotografias');
  await tab.waitForTimeout(500);
  await shot(tab, '30_foto_tablero');
  await jump('Bloomsbury 317');
  await btn(js[2], /Aquí/).last().click();
  await btn(js[2], /Descolgar el auricular/).click();
  await btn(gm, /Guion/).last().click();
  await btn(gm, 'Que ocurra').click();
  await js[2].getByText('Tu teléfono está sonando').waitFor();
  await shot(js[2], '31_llamada');
  await btn(js[2], 'Descolgar', { exact: true }).click();
  await js[2].waitForTimeout(700);
  await shot(js[2], '32_al_oido');
  await btn(js[2], 'Colgar', { exact: true }).click();
  await btn(js[2], 'Colgar', { exact: true }).click();
  await stab();
  log('llamada');
  await gm.locator('.event').waitFor();
  await shot(gm, '33_propuesta');
  await btn(gm, 'Que ocurra ahora').click();
  await tab.waitForTimeout(2600);
  await shot(tab, '34_fin');
  if (errors.length) throw new Error('errores en consola:\n' + errors.slice(0, 12).join('\n'));
  log('partida completa, sin errores');
} catch (e) {
  code_ = 1;
  console.error('FALLO', e.message);
  if (S) for (const p of all) await p.screenshot({ path: `${S}/fallo_${p.nm}.png` }).catch(() => 0);
} finally {
  await b?.close();
  servers.forEach((p) => p.kill());
}
process.exit(code_);
