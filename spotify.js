// First: move preferences saved under the old iPod keys (see storage-migration.js).
import './storage-migration.js';
import { readSkin, readCaseColor, showPanel } from './connection-panel.js?v=outside-track-1';
import './kotty-player.js?v=radio-1';
import { readSortSettings, sortCatalog } from './sort-settings.js?v=sort-order-1';
import { authorize, finishAuthorization, accessToken, api, pages, clientId, signedIn, hasScope, forget, redirectUri } from './spotify-auth.js?v=outside-track-1';
import { playbackAdapter, loadSdk, describeInitializationError } from './spotify-player.js?v=outside-track-1';
import { ownedPlaylists, loadLibrary, loadLikedSongs, mergeCatalogs } from './spotify-library.js';
import { createRadioApi, createRadioMenu, radioApiBase } from './radio.js?v=radio-1';
import { createRadioPlayer, combinePlayback } from './radio-player.js?v=radio-1';
import { readRadioSettings } from './radio-settings.js';
const CACHE_KEY = 'kotty-player.spotify.catalog.v3';
const DEVICE_NAME = 'Kotty Player';
// Earlier name of this page's device: its stale registrations are hidden too.
const LEGACY_DEVICE_NAMES = ['iPod Classic · Spotify'];
let catalogCache, sourceCatalog;
let sortSettings = readSortSettings();
const $ = id => document.getElementById(id);
let player, adapter, playlists = [], deviceId, kotty, generation = 0;
// Internet radio (music.kotty.ai): works without Spotify. The iPod gets one
// adapter that routes radio queues to the radio player and the rest to Spotify.
const EMPTY_CATALOG = { songs: [], artists: [], playlists: [] };
const radioApi = createRadioApi(radioApiBase());
const radioPlayer = createRadioPlayer({ api: radioApi, onError: error => radioStatus(error.message) });
const playback = combinePlayback(radioPlayer);
const radioMenu = createRadioMenu({ api: radioApi, settings: readRadioSettings(), publish: radio => { if (kotty) kotty.radio = radio; },
  onError: error => radioStatus(error.message) });
function status(message, error = false) {
  $('status').textContent = message;
  $('status').toggleAttribute('data-error', error);
}
// Radio errors go to the panel's Radio tab.
function radioStatus(message) {
  $('radio-status').textContent = message;
  $('radio-status').toggleAttribute('data-error', true);
}
async function attempt(action) {
  try { await action(); } catch (error) { status(error.message || 'No se pudo completar la operación.', true); }
}
function stop() {
  generation++;
  // The iPod stays (with Radio); only the Spotify library and adapter go.
  sourceCatalog = null;
  playback.setSpotify(null);
  if (kotty) { kotty.catalog = EMPTY_CATALOG; kotty.sortSettings = null; kotty.devices = null; }
  adapter?.dispose(); adapter = null;
  player?.disconnect(); player = null; deviceId = null;
  $('load').disabled = true; $('activate').disabled = true;
  $('device').textContent = ''; $('spotify-link').hidden = true;
  $('output').hidden = true; $('play-on').replaceChildren(); knownDevices = [];
}
function showSession(value) { $('session').hidden = !value; $('login').hidden = value; }
// The iPod is mounted once, at start-up: Radio works before (and without)
// connecting Spotify. Loading the library only replaces its catalog.
function ensurePlayer() {
  if (kotty) return kotty;
  kotty = document.createElement('kotty-player');
  kotty.skin = readSkin();
  kotty.caseColor = readCaseColor();
  kotty.catalog = EMPTY_CATALOG;
  kotty.playback = playback;
  kotty.radio = radioMenu.state;
  // The hint goes; the GitHub link stays on the iPod's case (index.html).
  $('player-hint').replaceWith(kotty);
  $('repo-link').hidden = false;
  showVersion();
  // About shows the size of the radio directory; without the radio server it just leaves them out.
  radioApi.stats().then(stats => { kotty.radioStats = stats; }, () => {});
  return kotty;
}
// The deployed commit (VERSION.txt, written by build_bundle.py) for About and
// the panel. Not there when serving the repo locally: both stay without it.
async function showVersion() {
  let text = '';
  try {
    const response = await fetch('./VERSION.txt', { cache: 'no-cache' });
    if (response.ok) text = await response.text();
  } catch { return; }
  const commit = /^Base commit: ([0-9a-f]{7,40})$/m.exec(text)?.[1];
  if (!commit) return;
  const built = /^Built at: (\d{4}-\d{2}-\d{2})/m.exec(text)?.[1];
  kotty.version = commit.slice(0, 7);
  const link = Object.assign(document.createElement('a'), {
    href: `https://github.com/garrapato/kotty-player/commit/${commit}`, target: '_blank', rel: 'noopener', textContent: commit.slice(0, 7) });
  const date = built ? new Date(`${built}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  $('about-version').append(` Versión desplegada: `, link, date ? `, del ${date}.` : '.');
}
function mount(catalog) {
  sourceCatalog = catalog;
  ensurePlayer();
  kotty.sortSettings = sortSettings;
  kotty.catalog = sortCatalog(catalog, sortSettings);
  kotty.devices = knownDevices.length ? knownDevices : [];
  showDevices();
}
document.addEventListener('player-radio-open', ({ detail }) => radioMenu.open(detail));
// Radio tab of the panel: size and order of every radio list. Cancelling the
// event tells the panel the iPod already shows the change.
document.addEventListener('player:radio-settings-change', event => {
  radioMenu.configure(event.detail);
  event.preventDefault();
});
// iOS only lets an <audio> element start later if it played once within a gesture.
for (const type of ['pointerdown', 'keydown']) {
  document.addEventListener(type, () => radioPlayer.unlock(), { capture: true, passive: true });
}
document.addEventListener('player:sort-change', event => {
  sortSettings = event.detail;
  if (!kotty || !sourceCatalog) return;
  // Only the menu data changes: the component keeps its screen, selection,
  // player and active queue.
  kotty.catalog = sortCatalog(sourceCatalog, sortSettings);
  kotty.sortSettings = sortSettings;
  event.preventDefault(); // Acknowledge the update before the panel reports success.
});
async function connectPlayer(version) {
  const Spotify = await loadSdk();
  if (version !== generation) return;
  player = new Spotify.Player({ name: DEVICE_NAME, volume: .5,
    getOAuthToken: callback => accessToken().then(callback).catch(error => status(error.message, true)) });
  for (const name of ['authentication_error', 'account_error', 'playback_error']) {
    player.addListener(name, ({ message }) => status(`Spotify: ${message}`, true));
  }
  player.addListener('autoplay_failed', () => status('El navegador bloqueó el audio. Pulsa Activar audio y vuelve a pulsar Play.', true));
  player.addListener('not_ready', () => {
    deviceId = null; $('load').disabled = true; $('activate').disabled = true;
    status('El dispositivo de Spotify se desconectó. Recarga para reconectar.', true);
  });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Spotify no registró el dispositivo. Revisa Premium y permisos del navegador.')), 25000);
    player.addListener('ready', ({ device_id }) => {
      clearTimeout(timeout);
      if (version !== generation) { resolve(); return; }
      deviceId = device_id;
      $('device').textContent = `Dispositivo listo: ${DEVICE_NAME}`;
      $('activate').disabled = false; resolve();
    });
    // Both signals can fire for the same failure; the first one settles the promise.
    // Without DRM the SDK only says "Failed to initialize player", so explain it.
    const fail = message => { clearTimeout(timeout); describeInitializationError(message).then(text => reject(new Error(text))); };
    player.addListener('initialization_error', ({ message }) => fail(message));
    player.connect().then(connected => {
      if (!connected) fail('no se pudo conectar el reproductor.');
    }).catch(error => { clearTimeout(timeout); reject(error); });
  });
  adapter = playbackAdapter(player, deviceId, api, message => status(message, true),
    { name: DEVICE_NAME, staleNames: LEGACY_DEVICE_NAMES, onDevice: device => { showDevices(); status(`La reproducción pasó a ${device.name}.`); } });
  playback.setSpotify(adapter);
  $('output').hidden = false;
  showDevices();
}
// ---- Reproducir en (Spotify Connect) -----------------------------------------
const DEVICE_TYPES = { Computer: 'computadora', Smartphone: 'móvil', Speaker: 'bocina', TV: 'TV',
  Tablet: 'tablet', AVR: 'receptor', CastAudio: 'Cast', Automobile: 'auto', GameConsole: 'consola' };
const deviceLabel = device => device.local ? 'Este Kotty Player (este navegador)'
  : `${device.name}${DEVICE_TYPES[device.type] ? ` · ${DEVICE_TYPES[device.type]}` : ''}${device.restricted ? ' (no se puede controlar)' : ''}`;
let knownDevices = [];
async function showDevices() {
  if (!adapter) return;
  try { knownDevices = await adapter.devices(); } catch { return; }
  const current = adapter.currentDevice();
  // A device that just took over may not be listed yet.
  if (!knownDevices.some(device => device.id === current)) knownDevices.push({ id: current, name: 'Otro dispositivo', current: true });
  $('play-on').replaceChildren(...knownDevices.map(device => {
    const option = new Option(deviceLabel(device), device.id, false, device.id === current);
    option.disabled = device.restricted && device.id !== current;
    return option;
  }));
  // The same list in the iPod's Settings › Play On.
  if (kotty) kotty.devices = knownDevices.map(device => ({ ...device, current: device.id === current }));
}
// Chosen in the panel or in the iPod's Settings › Play On.
function playOn(id) {
  const device = knownDevices.find(item => item.id === id);
  if (!device) return;
  // Back to this page: unlock audio within the user's gesture (iOS).
  if (device.local) player?.activateElement().catch(() => {});
  attempt(async () => {
    status(`Pasando la reproducción a ${device.local ? 'este Kotty Player' : device.name}…`);
    try { await adapter.setDevice(device.id, { supportsVolume: device.supportsVolume }); }
    finally { showDevices(); }
    status(device.local ? 'Reproduciendo en este Kotty Player.' : `Reproduciendo en ${device.name}. El Kotty Player lo controla.`);
  });
}
$('play-on').addEventListener('change', () => playOn($('play-on').value));
document.addEventListener('player-setting-change', ({ detail }) => { if (detail.setting === 'device') playOn(detail.value); });
document.addEventListener('player-devices-open', () => showDevices());
$('find-devices').addEventListener('click', () => attempt(showDevices));
$('connection-panel').addEventListener('toggle', event => { if (event.newState === 'open') showDevices(); });
async function refreshLibrary(force = false) {
  const version = ++generation;
  const cancelled = () => version !== generation;
  let loaded = false;
  $('load').disabled = true;
  $('progress').hidden = false;
  $('progress').removeAttribute('value');
  try {
    status('Buscando tus playlists…');
    const profile = await api('me');
    if (cancelled()) return;
    const owner = profile.id || profile.account_id;
    if (!owner) throw new Error('Spotify no devolvió un identificador de usuario.');
    if (!catalogCache) {
      try { catalogCache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch { catalogCache = null; }
    }
    let result;
    if (!force && catalogCache?.owner === owner) {
      result = catalogCache.result;
    } else {
      playlists = ownedPlaylists(await pages('me/playlists?limit=50'), profile);
      if (cancelled()) return;
      result = await loadLibrary(playlists, api, ({ index, total, name, items }) => {
        if (cancelled()) return;
        $('progress').max = Math.max(1, total); $('progress').value = index;
        status(`Cargando playlists ${Math.min(index + 1, total)} de ${total}: ${name} (${items} elementos leídos).`);
      }, cancelled);
      if (!result || cancelled()) return;
      if (hasScope('user-library-read')) {
        try {
          const liked = await loadLikedSongs(api, count => {
            if (!cancelled()) {
              $('progress').removeAttribute('value');
              status(`Cargando Tus Me Gusta: ${count} canciones leídas…`);
            }
          }, cancelled);
          if (!liked || cancelled()) return;
          result.catalog = mergeCatalogs([liked, result.catalog]);
        } catch (error) {
          if (error.status !== 403) throw error;
          result.failures.push({ name: 'Tus Me Gusta (Spotify denegó el acceso a la biblioteca)', status: 403 });
        }
      } else {
        result.failures.push({ name: 'Tus Me Gusta: pulsa Desconectar y vuelve a Conectar Spotify para autorizar la biblioteca', status: 403 });
      }
      // A partial result remains usable, but should be retried instead of cached.
      if (!result.failures.length) {
        catalogCache = { owner, result };
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(catalogCache)); }
        catch { status('El catálogo es demasiado grande para guardarlo en la pestaña; se mantiene en memoria.'); }
      }
    }
    if (cancelled()) return;
    if (!result.catalog.playlists.length) {
      status('No se encontraron playlists propias accesibles. Crea una en Spotify y pulsa Actualizar mis playlists.');
      return;
    }
    // A Spotify queue from the previous library is cleared; the radio keeps playing.
    if (playback.active === adapter) await playback.clearQueue();
    if (cancelled()) return;
    mount(result.catalog);
    const { catalog, failures } = result;
    const skipped = failures.length ? ` No se pudieron leer: ${failures.map(item => item.name).join(', ')}.` : '';
    status(`${catalog.playlists.length} playlists y ${catalog.songs.length} canciones o episodios únicos disponibles en el Kotty Player.${skipped}`, Boolean(failures.length));
    loaded = true;
  } finally {
    if (!cancelled()) {
      // Finished: the bar stays, full, next to the summary. Otherwise it goes away.
      if (loaded) { $('progress').max = 1; $('progress').value = 1; } else $('progress').hidden = true;
      $('load').disabled = !deviceId;
    }
  }
}
// At start-up, music may already be playing on another device (the phone,
// the computer, an Echo). The iPod takes it over: it follows that device and
// shows the track in Now Playing, without restarting it.
async function detectPlayback() {
  const data = await adapter?.currentPlayback();
  const uri = data?.item?.uri, device = data?.device;
  // Nothing playing, or a stale registration of an earlier iPod tab.
  if (!uri || !device?.id || device.id === deviceId || device.name === DEVICE_NAME || LEGACY_DEVICE_NAMES.includes(device.name) || !kotty) return;
  const catalog = kotty.catalog;
  const contextId = data.context?.uri?.startsWith('spotify:playlist:') ? data.context.uri.split(':')[2] : null;
  const playlist = catalog.playlists.find(item => item.id === contextId && item.songIds.includes(uri));
  const known = playlist || catalog.songs.some(song => song.id === uri);
  // The track's playlist, or Songs when it is in the library but not from one of its playlists.
  const ids = playlist ? playlist.songIds : known ? catalog.songs.map(song => song.id) : [];
  await playback.useSpotify();
  kotty.adoptQueue(ids);
  await adapter.adopt(ids, device);
  showDevices();
  const state = data.is_playing ? 'Suena' : 'En pausa';
  status(known
    ? `${state} «${data.item.name}» en ${device.name}. El Kotty Player lo controla; está en Now Playing.`
    : `${state} «${data.item.name}» en ${device.name}. No está en tus playlists; el Kotty Player la muestra en Now Playing y controla ese dispositivo.`);
}
async function start() {
  showSession(true);
  const version = ++generation;
  status('Conectando el reproductor de Spotify…');
  await connectPlayer(version);
  if (version !== generation) return;
  await refreshLibrary();
  // refreshLibrary() starts its own generation; the mounted iPod shows it finished.
  if (kotty && sourceCatalog) await detectPlayback();
}
$('redirect').textContent = redirectUri();
$('client-id').value = clientId();
$('login').addEventListener('submit', event => {
  event.preventDefault();
  attempt(async () => {
    $('connect').disabled = true;
    try { await authorize($('client-id').value.trim()); } finally { $('connect').disabled = false; }
  });
});
$('disconnect').addEventListener('click', () => {
  stop(); forget(); playlists = []; catalogCache = null; sessionStorage.removeItem(CACHE_KEY);
  $('progress').hidden = true;
  showSession(false); status('Sesión eliminada de esta pestaña. La radio sigue disponible en el Kotty Player.');
});
$('activate').addEventListener('click', () => {
  // Must run in the synchronous user gesture path on iOS.
  attempt(() => player.activateElement().then(() => status('Audio activado. Selecciona una canción y pulsa Play en el Kotty Player.')));
});
$('load').addEventListener('click', () => {
  player?.activateElement().catch(error => status(error.message, true));
  attempt(() => refreshLibrary(true));
});
window.addEventListener('pagehide', () => { playback.dispose(); adapter?.dispose(); player?.disconnect(); });
ensurePlayer();
await attempt(async () => {
  // Back from Spotify (authorized or not): open the panel on its tab, to show
  // the playlists loading or the reason it failed.
  const query = new URLSearchParams(location.search);
  if (query.has('code') || query.has('error')) showPanel('spotify-tab');
  await finishAuthorization();
  if (signedIn()) {
    try { await start(); } catch (error) {
      if (deviceId) { $('load').disabled = false; $('progress').hidden = true; }
      else { stop(); showSession(false); }
      throw error;
    }
  }
});
