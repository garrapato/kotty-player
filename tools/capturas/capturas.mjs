// Regenera las capturas del manual de usuario (docs/manual/img) con Playwright.
//
//   cd tools/capturas && npm install && npm run instalar-navegador   # una vez
//   npm run capturas                     # todas
//   npm run capturas -- 17-panel-radio   # solo las indicadas
//
// Sirve el repo en un puerto local y abre la app real (index.html) en un
// Chromium sin ventana, a 2×. Nada sale a internet: la radio responde con
// datos fijos (datos-radio.json), así que las capturas salen iguales cada vez.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const OUT = join(ROOT, 'docs/manual/img');
const RADIO = JSON.parse(await readFile(join(HERE, 'datos-radio.json'), 'utf8'));
RADIO.stations.forEach((station, i) => { station.id ??= `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`; });

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
/** Margen alrededor del iPod en las capturas recortadas (px CSS). */
const PLAYER_MARGIN = 20;

// ---- Servidor estático del repo ---------------------------------------------

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css' };

function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    try {
      const file = path === '/' ? 'index.html' : path;
      const body = await readFile(join(ROOT, file));
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404); res.end();
    }
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok(server)));
}

// ---- Radio con datos fijos ----------------------------------------------------

function radioResponse(url) {
  const route = url.pathname.replace(/^\/api\/v1\//, '');
  const limit = Number(url.searchParams.get('limit')) || 50;
  if (route === 'stats') return RADIO.stats;
  if (route in RADIO && route !== 'stations') return { [route]: RADIO[route].slice(0, limit) };
  if (route === 'stations') return { stations: RADIO.stations.slice(0, limit) };
  if (route === 'recommend') return { artist: url.searchParams.get('artist'), stations: RADIO.stations.slice(0, Math.min(limit, 20)) };
  return null;
}

// ---- Página -------------------------------------------------------------------

/**
 * Abre la app con un estado inicial conocido en localStorage.
 * @param {{ viewport?: object, mobile?: boolean, scale?: number, look?: { skin?: string, caseColor?: string } }} [opts]
 */
async function openApp(browser, base, { viewport = DESKTOP, mobile = false, scale = 2, look = {} } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, isMobile: mobile, hasTouch: mobile,
    locale: 'es-MX', colorScheme: 'dark', reducedMotion: 'reduce' });
  await context.addInitScript(({ skin, caseColor }) => {
    localStorage.clear();
    localStorage.setItem('kotty-player.skin.v1', skin);
    localStorage.setItem('kotty-player.case.v1', caseColor);
  }, { skin: look.skin ?? 'photo', caseColor: look.caseColor ?? 'white' });
  // Solo el servidor local; la radio se responde aquí y lo demás se corta.
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === base) return route.continue();
    // Elegir una emisora no recibe respuesta: queda conectando («Buffering…»), sin audio.
    if (url.pathname === '/api/v1/play') return;
    const body = url.pathname.startsWith('/api/v1/') ? radioResponse(url) : null;
    return body ? route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } }) : route.abort();
  });
  const page = await context.newPage();
  await page.goto(`${base}/`);
  await page.locator('kotty-player').waitFor();
  await waitBoot(page);
  // La URL de retorno de Spotify sería la del servidor local: se muestra la pública.
  await page.evaluate(() => { const el = document.getElementById('redirect'); if (el) el.textContent = 'https://player.kotty.ai/'; });
  return page;
}

/** Espera a que termine la pantalla de arranque (2 s). */
async function waitBoot(page) {
  await page.waitForFunction(() => !document.querySelector('kotty-player')?.shadowRoot?.querySelector('.boot'), null, { timeout: 5000 })
    .catch(() => page.waitForTimeout(2200));
  await page.waitForTimeout(150);
}

/** Pulsa teclas en el iPod (↑ ↓ Enter Escape…), como si se usara la rueda. */
async function keys(page, ...sequence) {
  await page.evaluate(() => document.querySelector('kotty-player').focus());
  for (const key of sequence) { await page.keyboard.press(key); await page.waitForTimeout(60); }
  await page.waitForTimeout(250);
}

/** Captura el iPod con un margen alrededor. */
async function shotPlayer(page, name) {
  const box = await page.locator('kotty-player').boundingBox();
  await save(page, name, { x: box.x - PLAYER_MARGIN, y: box.y - PLAYER_MARGIN,
    width: box.width + 2 * PLAYER_MARGIN, height: box.height + 2 * PLAYER_MARGIN });
}

async function openPanel(page, tab) {
  await page.click('#connection-toggle');
  if (tab) await page.click(`#${tab}-tab`);
  // Sin foco visible en la pestaña: es una captura, no una navegación con teclado.
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(0, 0);
  await page.waitForTimeout(200);
}

async function shotPanel(page, name) {
  await save(page, name, await page.locator('#connection-panel').boundingBox());
}

/** Guarda la captura cuando dos tomas seguidas salen iguales (todo pintado). */
async function save(page, name, clip) {
  await page.evaluate(() => document.fonts.ready);
  let previous = null;
  for (let i = 0; i < 10; i++) {
    const shot = await page.screenshot({ clip, animations: 'disabled' });
    if (previous?.equals(shot)) break;
    previous = shot;
    await page.waitForTimeout(200);
  }
  await page.screenshot({ path: join(OUT, `${name}.png`), clip, animations: 'disabled' });
  console.log(`  ✓ ${name}.png`);
}

// ---- Spotify simulado ------------------------------------------------------------

/** Dispositivos de ejemplo para Play On y «Reproducir en» (nunca los reales). */
const DEVICES = [
  { id: 'local', name: 'Kotty Player', local: true },
  { id: 'sala', name: 'Bocina de la sala', type: 'bocina', current: true },
  { id: 'laptop', name: 'Laptop de trabajo', type: 'computadora' },
];

/**
 * «Conecta» Spotify sin cuenta: el reproductor recibe un catálogo inventado
 * (datos-spotify.json), el orden de menús y los dispositivos de ejemplo, y un
 * adaptador de reproducción falso que solo cambia su estado (sin audio).
 * El panel se pone como quedaría tras conectar.
 */
async function connectDemo(page, { outside = null } = {}) {
  await page.evaluate(async ({ devices, outside }) => {
    const { store } = await import('/radio-player.js');
    const catalog = await fetch('/tools/capturas/datos-spotify.json').then(res => res.json());
    const songs = new Map(catalog.songs.map(song => [song.id, song]));
    const fields = { isPlaying: false, currentPlaybackTime: 0, currentPlaybackDuration: 0, hasLoadedItem: false,
      shuffleMode: false, repeatMode: 'none', volume: 0.6, currentItemIndex: 0, queuePosition: 0,
      outsideItem: null, isLive: false, liveTitle: null };
    const fake = Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, store(value)]));
    // Siempre a 1:23 de la canción, para que la captura salga igual.
    const playing = seconds => {
      fake.currentPlaybackDuration.set(seconds); fake.currentPlaybackTime.set(83);
      fake.hasLoadedItem.set(true); fake.isPlaying.set(true);
    };
    Object.assign(fake, {
      setCatalog() {}, async setQueue() {}, async clearQueue() {}, dispose() {},
      async changeToQueueItem(id, index) {
        fake.currentItemIndex.set(index); fake.queuePosition.set(index);
        playing((songs.get(id)?.durationInMillis ?? 217_000) / 1000);
      },
      async resume() { fake.isPlaying.set(true); }, async pause() { fake.isPlaying.set(false); },
      async seekToTime() {}, async skipToNextItem() {}, async skipToPreviousItem() {},
      async setShuffle(value) { fake.shuffleMode.set(value); }, async setRepeatMode(value) { fake.repeatMode.set(value); },
      async setVolume(value) { fake.volume.set(value); },
    });
    const kotty = document.querySelector('kotty-player');
    kotty.playback.setSpotify(fake);
    kotty.sortSettings = { playlists: false, artists: false, songs: false };
    kotty.catalog = catalog;
    kotty.devices = devices.map(({ type, ...device }) => device);
    // Fuera de las playlists: suena algo que no está en la cola (sin hasLoadedItem).
    if (outside) {
      fake.outsideItem.set(outside); fake.currentPlaybackDuration.set(217);
      fake.currentPlaybackTime.set(83); fake.isPlaying.set(true);
    }

    // Panel tras conectar: botones de sesión, dispositivo listo y «Reproducir en».
    const $ = id => document.getElementById(id);
    $('login').hidden = true; $('session').hidden = false;
    for (const id of ['load', 'activate']) $(id).disabled = false;
    $('device').textContent = 'Dispositivo listo: Kotty Player';
    $('output').hidden = false;
    $('play-on').replaceChildren(...devices.map(device => new Option(
      device.local ? 'Este Kotty Player (este navegador)' : `${device.name} · ${device.type}`, device.id, false, Boolean(device.current))));
    $('status').textContent = 'Reproduciendo en Bocina de la sala. El Kotty Player lo controla.';
  }, { devices: DEVICES, outside });
  await page.waitForTimeout(200);
}

// Menú principal con Spotify: Playlists, Artists, Songs, Radio, Settings (+ Now Playing).
const TO_SETTINGS = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter'];
// Playlists › «Para el Camino» › tercera canción.
const PLAY_THIRD = ['Enter', 'Enter', 'ArrowDown', 'ArrowDown', 'Enter'];

// ---- Capturas -------------------------------------------------------------------

/** Cada captura recibe (browser, base) y abre lo que necesita. */
const SHOTS = {
  async '00-app-completa'(browser, base) {
    const page = await openApp(browser, base, { look: { skin: 'drawn', caseColor: 'blue' } });
    await connectDemo(page);
    await openPanel(page, 'player');
    await save(page, '00-app-completa');
    await page.context().close();
  },
  async '01-inicio'(browser, base) {
    const page = await openApp(browser, base);
    await save(page, '01-inicio');
    await page.context().close();
  },
  async '02-panel-conectar'(browser, base) {
    const page = await openApp(browser, base);
    await openPanel(page, 'spotify');
    await shotPanel(page, '02-panel-conectar');
    await page.context().close();
  },
  async '03-panel-conectado'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    await openPanel(page, 'spotify');
    await shotPanel(page, '03-panel-conectado');
    await page.context().close();
  },
  async '04-aspecto-realista'(browser, base) {
    const page = await openApp(browser, base);
    await shotPlayer(page, '04-aspecto-realista');
    await page.context().close();
  },
  async '05-aspecto-sintetico'(browser, base) {
    const page = await openApp(browser, base, { look: { skin: 'drawn' } });
    await shotPlayer(page, '05-aspecto-sintetico');
    await page.context().close();
  },
  async '06-playlists'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    await keys(page, 'Enter');
    await shotPlayer(page, '06-playlists');
    await page.context().close();
  },
  async '07-menu-settings'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    await keys(page, ...TO_SETTINGS);
    await shotPlayer(page, '07-menu-settings');
    await page.context().close();
  },
  async '08-sort-order'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    // Settings: Shuffle, Repeat, Backlight, Clicker, Play On, Style, Sort Order…
    await keys(page, ...TO_SETTINGS, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter');
    await shotPlayer(page, '08-sort-order');
    await page.context().close();
  },
  async '09-play-on'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    await keys(page, ...TO_SETTINGS, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter');
    await shotPlayer(page, '09-play-on');
    await page.context().close();
  },
  async '10-now-playing'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    await keys(page, ...PLAY_THIRD);
    await shotPlayer(page, '10-now-playing');
    await page.context().close();
  },
  async '11-fuera-de-playlists'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page, { outside: { name: 'Canción Prestada', artistName: 'Las Hermanas Lumbre', albumName: 'Visitas' } });
    await keys(page, 'End', 'Enter');
    await shotPlayer(page, '11-fuera-de-playlists');
    await page.context().close();
  },
  async '20-aspecto-sintetico-naranja'(browser, base) {
    // Personalizar el aspecto: el sintético en color, para que contraste con el realista.
    const page = await openApp(browser, base, { look: { skin: 'drawn', caseColor: 'orange' } });
    await shotPlayer(page, '20-aspecto-sintetico-naranja');
    await page.context().close();
  },
  async '12-panel-settings'(browser, base) {
    const page = await openApp(browser, base, { look: { skin: 'drawn', caseColor: 'blue' } });
    await openPanel(page, 'player');
    await shotPanel(page, '12-panel-settings');
    await page.context().close();
  },
  async '13-colores'(browser, base) {
    // Los siete colores en fila, cada uno en su propio iPod. A 1×: la fila ya mide unos 2100 px.
    const page = await openApp(browser, base, { viewport: { width: 2200, height: 560 }, scale: 1, look: { skin: 'drawn' } });
    await page.evaluate(async () => {
      const main = document.getElementById('player');
      main.style.cssText = 'display:flex;gap:20px;padding:20px;min-height:0;justify-content:flex-start;align-items:flex-start';
      const first = main.querySelector('kotty-player');
      first.caseColor = 'white';
      for (const color of ['red', 'blue', 'orange', 'yellow', 'green', 'steel']) {
        const kotty = document.createElement('kotty-player');
        kotty.bootDuration = 0;
        Object.assign(kotty, { skin: 'drawn', caseColor: color, catalog: first.catalog, radio: first.radio });
        main.append(kotty);
      }
      document.querySelector('.page-toolbar').hidden = true;
    });
    await page.waitForTimeout(400);
    const boxes = await page.locator('kotty-player').evaluateAll(els => els.map(el => el.getBoundingClientRect().toJSON()));
    const last = boxes.at(-1);
    await save(page, '13-colores', { x: 0, y: 0, width: last.right + PLAYER_MARGIN / 2, height: last.bottom + PLAYER_MARGIN / 2 });
    await page.context().close();
  },
  async '14-movil'(browser, base) {
    const page = await openApp(browser, base, { viewport: PHONE, mobile: true, look: { skin: 'drawn', caseColor: 'green' } });
    await save(page, '14-movil');
    await page.context().close();
  },
  async '15-arranque'(browser, base) {
    const page = await openApp(browser, base);
    // Un iPod nuevo, con un arranque largo, en lugar del que ya arrancó.
    await page.evaluate(() => {
      const old = document.querySelector('kotty-player');
      const kotty = document.createElement('kotty-player');
      kotty.bootDuration = 60_000;
      Object.assign(kotty, { skin: old.skin, caseColor: old.caseColor, catalog: old.catalog });
      old.replaceWith(kotty);
    });
    await page.waitForTimeout(300);
    await shotPlayer(page, '15-arranque');
    await page.context().close();
  },
  async '16-volumen'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    // En Now Playing la rueda (↑ ↓) cambia el volumen y muestra su barra.
    await keys(page, ...PLAY_THIRD, 'ArrowDown');
    await shotPlayer(page, '16-volumen');
    await page.context().close();
  },
  async '17-panel-radio'(browser, base) {
    const page = await openApp(browser, base);
    await openPanel(page, 'radio');
    await shotPanel(page, '17-panel-radio');
    await page.context().close();
  },
  async '18-menu-radio'(browser, base) {
    const page = await openApp(browser, base);
    // Menú principal sin Spotify: Playlists, Artists, Songs, Radio, Settings.
    await keys(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'ArrowDown');
    await shotPlayer(page, '18-menu-radio');
    await page.context().close();
  },
  async '19-radio-artists'(browser, base) {
    const page = await openApp(browser, base);
    await keys(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter');
    await shotPlayer(page, '19-radio-artists');
    await page.context().close();
  },
  async '22-about'(browser, base) {
    const page = await openApp(browser, base);
    await connectDemo(page);
    // En el sitio la versión sale de VERSION.txt; aquí, una de ejemplo. Los totales
    // de la radio vienen de datos-radio.json (stats).
    await page.evaluate(() => { document.querySelector('kotty-player').version = '1a2b3c4'; });
    await keys(page, ...TO_SETTINGS, 'End', 'Enter');
    await shotPlayer(page, '22-about');
    await page.context().close();
  },
  async '21-radio-buffering'(browser, base) {
    const page = await openApp(browser, base);
    // Radio › Top Stations › primera emisora: mientras conecta, Now Playing dice «Buffering…».
    await keys(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter');
    await page.waitForTimeout(300);
    await keys(page, 'Enter');
    await page.waitForTimeout(300);
    await shotPlayer(page, '21-radio-buffering');
    await page.context().close();
  },
};

// ---- Main -----------------------------------------------------------------------

const wanted = process.argv.slice(2);
const unknown = wanted.filter(name => !(name in SHOTS));
if (unknown.length) {
  console.error(`Capturas desconocidas: ${unknown.join(', ')}\nDisponibles: ${Object.keys(SHOTS).join(', ')}`);
  process.exit(1);
}
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
console.log(`Capturas en ${OUT}`);
try {
  for (const name of wanted.length ? wanted : Object.keys(SHOTS)) await SHOTS[name](browser, base);
} finally {
  await browser.close();
  server.close();
}
