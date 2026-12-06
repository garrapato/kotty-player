import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScreen, queueOf, restoreSelection, sameQueue, visibleWindow, VISIBLE_ROWS } from '../src/lib/menu.js';
import { loadSettings, saveSettings, normalizeSettings, cycle, DEFAULT_SETTINGS } from '../src/lib/settings.js';
import { createQueueController } from '../src/lib/queue-controller.js';
import { writable } from '../src/lib/store.js';
import { formatTime } from '../src/lib/format.js';

const song = (id, extra = {}) => ({ id, name: `Song ${id}`, artistName: 'A', albumName: 'B',
  durationInMillis: 200000, ...extra });
const catalog = {
  songs: [song('a'), song('b'), song('c')],
  artists: [{ id: 'x', name: 'Artist X', songIds: ['c', 'a'] }],
  playlists: [{ id: 'p', name: 'Mix', songIds: ['b', 'missing', 'c'] }],
};
const state = (extra = {}) => ({ catalog, hasLoadedItem: false, shuffle: false, repeat: 'none',
  settings: { ...DEFAULT_SETTINGS }, ...extra });

test('main menu shows Now Playing only while something is loaded', () => {
  assert.deepEqual(buildScreen({ type: 'main' }, state()).items.map(item => item.label),
    ['Playlists', 'Artists', 'Songs', 'Settings']);
  assert.equal(buildScreen({ type: 'main' }, state({ hasLoadedItem: true })).items.at(-1).label, 'Now Playing');
});

test('song lists keep catalog order, skip unknown ids and form the playback queue', () => {
  const playlist = buildScreen({ type: 'playlist', id: 'p' }, state());
  assert.equal(playlist.title, 'Mix');
  assert.deepEqual(queueOf(playlist), ['b', 'c']);
  assert.deepEqual(queueOf(buildScreen({ type: 'artist', id: 'x' }, state())), ['c', 'a']);
  const artists = buildScreen({ type: 'artists' }, state());
  assert.deepEqual(artists.items.map(item => item.key), ['all', 'x']);
  assert.deepEqual(buildScreen({ type: 'songs' }, state({ catalog: { songs: [], artists: [], playlists: [] } })).items,
    [{ key: 'empty', label: 'No Music', action: 'none' }]);
});

test('settings rows reflect adapter state and device settings', () => {
  const items = buildScreen({ type: 'settings' }, state({ shuffle: true, repeat: 'all',
    settings: { backlight: 5, clicker: false } })).items;
  assert.deepEqual(items.slice(0, 4).map(item => item.value), ['On', 'All', '5 Seconds', 'Off']);
});

test('selection follows the entity when the list is reordered', () => {
  const items = [{ key: 'c' }, { key: 'a' }, { key: 'b' }];
  assert.equal(restoreSelection(items, 'b', 0), 2);
  assert.equal(restoreSelection(items, 'gone', 7), 2, 'unknown key falls back to the clamped row');
  assert.equal(restoreSelection([], null, 3), 0);
});

test('queues match only with the same ids in the same order', () => {
  assert.equal(sameQueue(['a', 'b'], ['a', 'b']), true);
  assert.equal(sameQueue(['a', 'b'], ['b', 'a']), false);
  assert.equal(sameQueue([], []), false);
});

test('the visible window scrolls minimally to keep the selection on screen', () => {
  assert.equal(visibleWindow(0, 3, 20), 0);
  assert.equal(visibleWindow(0, VISIBLE_ROWS, 20), 1);
  assert.equal(visibleWindow(10, 4, 20), 4);
  assert.equal(visibleWindow(18, 19, 20), 20 - VISIBLE_ROWS);
  assert.equal(visibleWindow(5, 2, 3), 0);
});

test('settings persist Always On through JSON and ignore invalid values', () => {
  const memory = new Map();
  const storage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  assert.equal(saveSettings({ backlight: Infinity, clicker: false }, storage), true);
  assert.deepEqual(loadSettings(storage), { backlight: Infinity, clicker: false });
  assert.deepEqual(normalizeSettings({ backlight: 7, clicker: 'yes' }), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings({ getItem() { throw new Error('blocked'); } }), DEFAULT_SETTINGS);
  assert.equal(cycle(['none', 'one', 'all'], 'all'), 'none');
});

test('time format', () => {
  assert.equal(formatTime(7.9), '0:07');
  assert.equal(formatTime(205), '3:25');
  assert.equal(formatTime(-3), '0:00');
  assert.equal(formatTime(NaN), '0:00');
});

function fakeAdapter(log, { delay = 0 } = {}) {
  return {
    isPlaying: writable(false),
    async setQueue(ids) { log.push(['queue', ids.join()]); },
    async changeToQueueItem(id, index) {
      log.push(['start', id, index]);
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      this.isPlaying.set(true);
    },
    async resume() { log.push(['resume']); },
  };
}

test('selections are serialized and a newer one skips the rest of an older one', async () => {
  const log = [];
  const adapter = fakeAdapter(log, { delay: 10 });
  const controller = createQueueController({ onError: error => log.push(['error', error.message]) });
  // Two selections in the same moment: the first never reaches the adapter.
  await Promise.all([controller.play(adapter, ['a', 'b'], 1), controller.play(adapter, ['c', 'd'], 0)]);
  assert.deepEqual(log, [['queue', 'c,d'], ['start', 'c', 0]]);
  log.length = 0;
  // The first already started on the adapter: it finishes before the second begins.
  const first = controller.play(adapter, ['a', 'b'], 1);
  await new Promise(resolve => setImmediate(resolve));
  await Promise.all([first, controller.play(adapter, ['e'], 0)]);
  assert.deepEqual(log, [['queue', 'a,b'], ['start', 'b', 1], ['queue', 'e'], ['start', 'e', 0]]);
  assert.deepEqual(controller.queue, ['e']);
  assert.ok(!log.some(([kind]) => kind === 'error'));
});

test('the controller resumes only when the adapter did not start by itself', async () => {
  const log = [];
  const adapter = { ...fakeAdapter(log), async changeToQueueItem(id, index) { log.push(['start', id, index]); } };
  adapter.isPlaying = writable(false);
  await createQueueController().play(adapter, ['a'], 0);
  assert.deepEqual(log.at(-1), ['resume']);
});

test('settings show Style, Color only on the drawn style, and Sort Order only when the page sorts', () => {
  const keys = extra => buildScreen({ type: 'settings' }, state(extra)).items.map(item => item.key);
  assert.ok(keys({}).includes('style'));
  assert.ok(!keys({}).includes('color'));
  assert.ok(!keys({}).includes('sort'));
  const drawn = buildScreen({ type: 'settings' }, state({ look: { skin: 'drawn', caseColor: 'blue' },
    sort: { playlists: true, artists: false, songs: false } })).items;
  assert.equal(drawn.find(item => item.key === 'style').value, 'Synthetic');
  assert.equal(drawn.find(item => item.key === 'color').value, 'Blue');
  assert.ok(drawn.some(item => item.key === 'sort'));
});

test('sort order screen shows each list as Original or A–Z', () => {
  const items = buildScreen({ type: 'sort' }, state({ sort: { playlists: true, artists: false, songs: true } })).items;
  assert.deepEqual(items.map(item => [item.label, item.value, item.sortKey]),
    [['Playlists', 'A–Z', 'playlists'], ['Artists', 'Original', 'artists'], ['Songs', 'A–Z', 'songs']]);
});

test('Play On appears only with a device list and checks the device that plays', () => {
  const keys = extra => buildScreen({ type: 'settings' }, state(extra)).items.map(item => item.key);
  assert.ok(!keys({}).includes('devices'));
  assert.ok(keys({ devices: [] }).includes('devices'));
  const items = buildScreen({ type: 'devices' }, state({ devices: [
    { id: 'page', name: 'Kotty Player', local: true, current: false },
    { id: 'echo', name: 'Echo Pop', current: true },
    { id: 'tv', name: 'TV', restricted: true }] })).items;
  assert.deepEqual(items.map(item => [item.label, item.check, item.action]),
    [['This Kotty Player', false, 'setting'], ['Echo Pop', true, 'setting'], ['TV', false, 'none']]);
  assert.equal(buildScreen({ type: 'devices' }, state({ devices: [] })).items[0].label, 'No Devices');
});

test('Radio appears after Songs only when the page provides radio data', () => {
  const labels = extra => buildScreen({ type: 'main' }, state(extra)).items.map(item => item.label);
  assert.ok(!labels({}).includes('Radio'));
  assert.deepEqual(labels({ radio: {} }), ['Playlists', 'Artists', 'Songs', 'Radio', 'Settings']);
  const radio = buildScreen({ type: 'radio' }, state({ radio: {} }));
  assert.deepEqual(radio.items.map(item => [item.label, item.route.type, item.route.id]), [
    ['Genres', 'radio-list', 'genres'], ['Countries', 'radio-list', 'countries'], ['Languages', 'radio-list', 'languages'],
    ['Artists', 'radio-list', 'artists'], ['Top Stations', 'radio-stations', 'top'], ['Shuffle Stations', 'radio-stations', 'random']]);
});

test('radio lists show Loading…, errors, entries and playable stations', () => {
  const screen = (route, radio) => buildScreen(route, state({ radio }));
  assert.deepEqual(screen({ type: 'radio-list', id: 'genres' }, {}).items,
    [{ key: 'loading', label: 'Loading…', action: 'none' }]);
  assert.equal(screen({ type: 'radio-list', id: 'countries' }, { countries: { error: 'Unavailable' } }).items[0].label, 'Unavailable');
  const genres = screen({ type: 'radio-list', id: 'genres' }, { genres: [{ id: 'genre:jazz', name: 'Jazz' }] });
  assert.equal(genres.title, 'Genres');
  assert.deepEqual(genres.items[0].route, { type: 'radio-stations', id: 'genre:jazz', title: 'Jazz' });
  const stations = screen({ type: 'radio-stations', id: 'genre:jazz', title: 'Jazz' }, {
    stations: { 'genre:jazz': [{ id: 'radio:1', name: 'Jazz FM' }, { id: 'radio:2', name: 'TSF Jazz' }] } });
  assert.equal(stations.title, 'Jazz');
  assert.deepEqual(queueOf(stations), ['radio:1', 'radio:2']);
  assert.equal(screen({ type: 'radio-stations', id: 'top' }, { stations: { top: [] } }).items[0].label, 'No Stations');
  const artists = screen({ type: 'radio-list', id: 'artists' }, { artists: [{ id: 'artist:Soda Stereo', name: 'Soda Stereo' }] });
  assert.equal(artists.title, 'Artists');
  assert.deepEqual(artists.items[0].route, { type: 'radio-stations', id: 'artist:Soda Stereo', title: 'Soda Stereo' });
});
