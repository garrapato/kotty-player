import test from 'node:test';
import assert from 'node:assert/strict';
import { createRadioApi, createRadioMenu, stationRequest, toFacetEntries, toStationRows, arrangeRows, radioApiBase, DEFAULT_RADIO_API } from '../radio.js';
import { normalizeRadioSettings, readRadioSettings, saveRadioSettings } from '../radio-settings.js';
import { createRadioPlayer, combinePlayback, isRadioQueue, store } from '../radio-player.js';

const tick = () => new Promise(resolve => setImmediate(resolve));

// <audio> double: records src changes and fires the events a browser would.
function fakeAudio({ failPlay = false } = {}) {
  const listeners = {};
  const audio = {
    volume: 1, attrs: {}, played: [],
    addEventListener: (name, fn) => { (listeners[name] ??= new Set()).add(fn); },
    removeEventListener: (name, fn) => listeners[name]?.delete(fn),
    emit: name => listeners[name]?.forEach(fn => fn()),
    get src() { return this.attrs.src; },
    set src(value) { this.attrs.src = value; },
    getAttribute(name) { return this.attrs[name] ?? null; },
    removeAttribute(name) { delete this.attrs[name]; },
    load() {},
    pause() { if (this.playing) { this.playing = false; this.emit('pause'); } },
    async play() {
      if (failPlay) throw Object.assign(new Error('blocked'), { name: 'NotAllowedError' });
      this.played.push(this.attrs.src); this.playing = true; this.emit('playing');
    },
  };
  return audio;
}

function fakeApi() {
  let n = 0;
  const calls = [];
  return {
    calls,
    async play(id) { calls.push(['play', id]); n++; return { sessionId: `s${n}`, token: `t${n}`, listenUrl: `https://radio.test/listen/s${n}?token=t${n}` }; },
    async status(session) { calls.push(['status', session.sessionId]); return { title: 'Soda Stereo - Persiana Americana' }; },
    async stop(session) { calls.push(['stop', session.sessionId]); return { stopped: true }; },
  };
}

// Manual timers: run intervals/timeouts on demand.
function fakeTimers() {
  let id = 0;
  const tasks = new Map();
  return {
    setInterval: (fn, ms) => { tasks.set(++id, { fn, ms, repeat: true }); return id; },
    setTimeout: (fn, ms) => { tasks.set(++id, { fn, ms, repeat: false }); return id; },
    clearInterval: key => tasks.delete(key),
    clearTimeout: key => tasks.delete(key),
    run(ms) { for (const [key, task] of [...tasks]) if (task.ms === ms) { task.fn(); if (!task.repeat) tasks.delete(key); } },
  };
}

test('station list keys map to API requests with the chosen size', () => {
  assert.deepEqual(stationRequest('top'), { path: 'stations', query: { order: 'clickcount', limit: '50' } });
  assert.deepEqual(stationRequest('random', 25), { path: 'stations', query: { order: 'random', limit: '25' } });
  assert.deepEqual(stationRequest('genre:rock en español', 100), { path: 'stations', query: { tag: 'rock en español', order: 'clickcount', limit: '100' } });
  assert.deepEqual(stationRequest('country:AR').query, { countryCode: 'AR', order: 'clickcount', limit: '50' });
  assert.deepEqual(stationRequest('language:spanish').query, { language: 'spanish', order: 'clickcount', limit: '50' });
  assert.deepEqual(stationRequest('artist:Soda Stereo', 25), { path: 'recommend', query: { artist: 'Soda Stereo', limit: '25' } });
  assert.throws(() => stationRequest('nope:x'));
});

test('radio settings: one size and one order, validated and stored', () => {
  assert.deepEqual(normalizeRadioSettings(null), { limit: 50, order: 'original' });
  assert.deepEqual(normalizeRadioSettings({ limit: 100, order: 'alphabetical' }), { limit: 100, order: 'alphabetical' });
  assert.deepEqual(normalizeRadioSettings({ limit: 7, order: 'loud' }), { limit: 50, order: 'original' });
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  assert.equal(saveRadioSettings({ limit: 25, order: 'alphabetical' }, storage), true);
  assert.deepEqual(readRadioSettings(storage), { limit: 25, order: 'alphabetical' });
  assert.equal(saveRadioSettings({}, { setItem() { throw new Error('blocked'); } }), false);
});

test('rows are cut to the size, then sorted A–Z if asked; Shuffle keeps its order', () => {
  const rows = [{ name: 'Zeta' }, { name: 'alfa' }, { name: 'Beta' }];
  assert.deepEqual(arrangeRows(rows, { limit: 2, order: 'original' }), [{ name: 'Zeta' }, { name: 'alfa' }]);
  assert.deepEqual(arrangeRows(rows, { limit: 2, order: 'alphabetical' }), [{ name: 'alfa' }, { name: 'Zeta' }]);
  assert.deepEqual(arrangeRows(rows, { limit: 3, order: 'alphabetical' }, { sortable: false }), rows);
  assert.equal(arrangeRows(null, { limit: 2, order: 'alphabetical' }), null);
  assert.deepEqual(arrangeRows({ error: 'Unavailable' }, { limit: 2 }), { error: 'Unavailable' });
  assert.equal(rows[0].name, 'Zeta', 'the loaded list is not changed');
});

test('facets keep the server order, small ones are dropped; stations become iPod rows', () => {
  assert.deepEqual(toFacetEntries('genres', [{ name: 'rock', stations: 900 }, { name: 'ambient', stations: 400 }, { name: 'tiny', stations: 2 }]),
    [{ id: 'genre:rock', name: 'Rock' }, { id: 'genre:ambient', name: 'Ambient' }]);
  assert.deepEqual(toFacetEntries('countries', [{ name: 'México', code: 'MX', stations: 800 }, { name: 'Argentina', code: 'AR', stations: 500 }, { name: 'Nowhere', code: '', stations: 99 }]),
    [{ id: 'country:MX', name: 'México' }, { id: 'country:AR', name: 'Argentina' }]);
  assert.deepEqual(toFacetEntries('artists', [{ name: 'Soda Stereo', country: 'AR', genres: ['rock'] }]),
    [{ id: 'artist:Soda Stereo', name: 'Soda Stereo' }]);
  assert.deepEqual(toStationRows([{ id: 'u1', name: 'Rock FM', country: 'Argentina', tags: ['rock', 'pop'] }, { id: 'u2', name: 'X', tags: [] }]),
    [{ id: 'radio:u1', name: 'Rock FM', detail: 'Argentina · Rock' }, { id: 'radio:u2', name: 'X', detail: '' }]);
});

test('API base: localStorage override, then the deployment meta, then the default', () => {
  const page = content => ({ querySelector: () => (content === undefined ? null : { content }) });
  assert.equal(radioApiBase({ getItem: () => null }, page()), DEFAULT_RADIO_API);
  assert.equal(radioApiBase({ getItem: () => null }, page('')), DEFAULT_RADIO_API, 'empty meta: default');
  assert.equal(radioApiBase({ getItem: () => null }, page('https://radio.example.com/')), 'https://radio.example.com');
  assert.equal(radioApiBase({ getItem: () => 'http://127.0.0.1:8787/' }, page('https://radio.example.com')), 'http://127.0.0.1:8787');
  assert.equal(radioApiBase({ getItem: () => { throw new Error('blocked'); } }, page()), DEFAULT_RADIO_API);
});

test('API client: requests, bearer token for sessions, readable errors', async () => {
  const seen = [];
  const fetch = async (url, init) => {
    seen.push({ url, method: init.method, auth: init.headers.authorization, body: init.body });
    if (url.endsWith('/play')) return new Response(JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'x' } }), { status: 429 });
    if (url.includes('/tags')) return Response.json({ tags: [{ name: 'jazz', stations: 50 }] });
    if (url.endsWith('/stats')) return Response.json({ stations: 67095, countries: 234, languages: 628, tags: 12130 });
    return Response.json({ stations: [] });
  };
  const api = createRadioApi('https://radio.test', { fetch });
  assert.deepEqual(await api.facet('genres'), [{ name: 'jazz', stations: 50 }]);
  assert.equal(seen[0].url, 'https://radio.test/api/v1/tags?limit=150');
  await api.stations('country:AR');
  assert.equal(seen[1].url, 'https://radio.test/api/v1/stations?countryCode=AR&order=clickcount&limit=50');
  await api.stations('artist:Charly García', 100);
  assert.equal(seen.at(-1).url, 'https://radio.test/api/v1/recommend?artist=Charly+Garc%C3%ADa&limit=100');
  seen.pop();
  await assert.rejects(api.play('u1'), { code: 'RATE_LIMITED', message: /espera un momento/ });
  assert.equal(seen[2].body, '{"id":"u1"}');
  await api.status({ sessionId: 's1', token: 'tok' });
  assert.equal(seen[3].auth, 'Bearer tok');
  assert.deepEqual(await api.stats(), { stations: 67095, countries: 234, languages: 628, tags: 12130 });
  assert.equal(seen.at(-1).url, 'https://radio.test/api/v1/stats');
  const offline = createRadioApi('https://radio.test', { fetch: async () => { throw new TypeError('fail'); } });
  await assert.rejects(offline.facet('genres'), { code: 'NETWORK' });
});

test('radio menu loads on demand, keeps lists, reloads Shuffle Stations and reports errors', async () => {
  const published = [];
  let shuffles = 0;
  const api = {
    facet: async () => [{ name: 'jazz', stations: 300 }],
    stations: async key => key === 'random' ? [{ id: `r${++shuffles}`, name: 'Random', tags: [] }] : [{ id: 'u1', name: 'Jazz FM', tags: ['jazz'] }],
  };
  const errors = [];
  const menu = createRadioMenu({ api, publish: radio => published.push(radio), onError: error => errors.push(error) });
  await menu.open({ type: 'radio-list', id: 'genres' });
  assert.equal(published[0].genres, null, 'Loading… first');
  assert.deepEqual(published.at(-1).genres, [{ id: 'genre:jazz', name: 'Jazz' }]);
  const count = published.length;
  await menu.open({ type: 'radio-list', id: 'genres' });
  assert.equal(published.length, count, 'loaded lists are not fetched again');
  await menu.open({ type: 'radio-stations', id: 'genre:jazz' });
  assert.deepEqual(published.at(-1).stations['genre:jazz'], [{ id: 'radio:u1', name: 'Jazz FM', detail: 'Jazz' }]);
  await menu.open({ type: 'radio-stations', id: 'random' });
  await menu.open({ type: 'radio-stations', id: 'random' });
  assert.equal(published.at(-1).stations.random[0].id, 'radio:r2');

  api.facet = async () => { throw Object.assign(new Error('down'), { code: 'NETWORK' }); };
  await menu.open({ type: 'radio-list', id: 'countries' });
  assert.deepEqual(published.at(-1).countries, { error: 'No Connection' });
  assert.equal(errors.length, 1);
});

test('radio player: a selection starts a session and streams it; next stops the previous session', async () => {
  const api = fakeApi(), audio = fakeAudio(), timers = fakeTimers();
  const player = createRadioPlayer({ api, audio, timers });
  await player.setQueue(['radio:a', 'radio:b', 'radio:c']);
  await player.changeToQueueItem('radio:b', 1);
  assert.deepEqual(api.calls[0], ['play', 'b']);
  assert.equal(audio.src, 'https://radio.test/listen/s1?token=t1');
  assert.equal(player.isPlaying.get(), true);
  assert.equal(player.currentItemIndex.get(), 1);
  assert.equal(player.isLive.get(), true);

  timers.run(1000); timers.run(1000);
  assert.equal(player.currentPlaybackTime.get(), 2);
  timers.run(3000); await tick();
  assert.equal(player.liveTitle.get(), 'Soda Stereo - Persiana Americana');

  await player.skipToNextItem();
  assert.deepEqual(api.calls.filter(call => call[0] !== 'status'), [['play', 'b'], ['stop', 's1'], ['play', 'c']]);
  assert.equal(player.liveTitle.get(), null, 'title cleared on change');
  await player.skipToNextItem(); // wraps around
  assert.equal(player.currentItemIndex.get(), 0);
  await player.skipToPreviousItem();
  assert.equal(player.currentItemIndex.get(), 2);
  await assert.rejects(player.setQueue(['spotify:track:x']));
});

test('radio player: pause drops the stream, resume reconnects live; a dead session is replaced once', async () => {
  const api = fakeApi(), audio = fakeAudio(), timers = fakeTimers();
  const player = createRadioPlayer({ api, audio, timers });
  await player.setQueue(['radio:a']);
  await player.changeToQueueItem('radio:a', 0);
  await player.pause();
  assert.equal(audio.getAttribute('src'), null);
  assert.equal(player.isPlaying.get(), false);
  await player.resume();
  assert.equal(audio.src, 'https://radio.test/listen/s1?token=t1');
  assert.equal(api.calls.filter(call => call[0] === 'play').length, 1, 'same session');
  audio.emit('error'); await tick();
  assert.equal(audio.src, 'https://radio.test/listen/s2?token=t2', 'new session after a stream error');
  const errors = [];
  const failing = createRadioPlayer({ api: fakeApi(), audio: fakeAudio({ failPlay: true }), timers, onError: e => errors.push(e) });
  await failing.setQueue(['radio:a']);
  await failing.changeToQueueItem('radio:a', 0);
  assert.match(errors[0].message, /bloqueó el audio/);
  await player.clearQueue();
  assert.equal(player.hasLoadedItem.get(), false);
  assert.deepEqual(api.calls.at(-1), ['stop', 's2']);
});

test('radio player: a slow selection overtaken by a newer one releases its session', async () => {
  const api = fakeApi(), audio = fakeAudio(), timers = fakeTimers();
  let release;
  const slow = api.play;
  api.play = id => id === 'a' ? new Promise(resolve => { release = () => resolve(slow(id)); }) : slow(id);
  const player = createRadioPlayer({ api, audio, timers });
  await player.setQueue(['radio:a', 'radio:b']);
  const first = player.changeToQueueItem('radio:a', 0);
  await player.changeToQueueItem('radio:b', 1);
  release(); await first; await tick();
  assert.equal(audio.src, 'https://radio.test/listen/s1?token=t1', 'b plays');
  assert.deepEqual(api.calls.at(-1), ['stop', 's2'], 'the late session of a is stopped');
});

test('combined adapter routes queues and mirrors the active source', async () => {
  const api = fakeApi(), audio = fakeAudio(), timers = fakeTimers();
  const radio = createRadioPlayer({ api, audio, timers });
  const combined = combinePlayback(radio);
  assert.equal(isRadioQueue(['radio:a']), true);
  assert.equal(isRadioQueue(['radio:a', 'spotify:track:x']), false);
  await assert.rejects(combined.setQueue(['spotify:track:x']), /Conecta Spotify/);

  const calls = [];
  const spotify = {
    isPlaying: store(true), hasLoadedItem: store(true), currentItemIndex: store(4),
    setCatalog: catalog => calls.push(['catalog', catalog.id]),
    setQueue: async ids => calls.push(['queue', ids]), pause: async () => calls.push(['pause']),
    changeToQueueItem: async () => calls.push(['change']), clearQueue: async () => calls.push(['clear']),
  };
  combined.setCatalog({ id: 'cat' });
  combined.setSpotify(spotify);
  assert.deepEqual(calls[0], ['catalog', 'cat']);
  assert.equal(combined.active, spotify);
  assert.equal(combined.currentItemIndex.get(), 4);
  assert.equal(combined.isLive.get(), false, 'missing stores get defaults');

  await combined.setQueue(['radio:a']);
  assert.deepEqual(calls.at(-1), ['pause'], 'Spotify paused');
  assert.equal(combined.active, radio);
  await combined.changeToQueueItem('radio:a', 0);
  assert.equal(combined.isLive.get(), true);
  assert.equal(combined.isPlaying.get(), true);

  await combined.setQueue(['spotify:track:x']);
  assert.equal(radio.hasLoadedItem.get(), false, 'radio stopped');
  assert.deepEqual(api.calls.at(-1), ['stop', 's1']);
  assert.deepEqual(calls.at(-1), ['queue', ['spotify:track:x']]);
  assert.equal(combined.isLive.get(), false);

  combined.setSpotify(null);
  assert.equal(combined.active, null);
  assert.equal(combined.hasLoadedItem.get(), false);
});

test('radio menu: new settings apply at once; a larger size reloads full station lists only', async () => {
  const published = [];
  const calls = [];
  const rows = n => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, name: `Station ${String.fromCharCode(90 - i)}`, tags: [] }));
  const api = {
    facet: async kind => kind === 'artists' ? [{ name: 'Soda Stereo' }, { name: 'Charly García' }]
      : [{ name: 'rock', stations: 900 }, { name: 'ambient', stations: 400 }, { name: 'jazz', stations: 300 }],
    // Artists answer at most 20 (like the server); other lists fill the size.
    stations: async (key, limit) => { calls.push([key, limit]); return rows(key.startsWith('artist:') ? Math.min(limit, 20) : limit); },
  };
  const menu = createRadioMenu({ api, settings: { limit: 25, order: 'original' }, publish: radio => published.push(radio) });
  await menu.open({ type: 'radio-list', id: 'genres' });
  await menu.open({ type: 'radio-list', id: 'artists' });
  await menu.open({ type: 'radio-stations', id: 'top' });
  await menu.open({ type: 'radio-stations', id: 'artist:Soda Stereo' });
  await menu.open({ type: 'radio-stations', id: 'random' });
  assert.deepEqual(calls, [['top', 25], ['artist:Soda Stereo', 25], ['random', 25]]);
  assert.deepEqual(published.at(-1).genres.map(entry => entry.name), ['Rock', 'Ambient', 'Jazz']);
  assert.deepEqual(published.at(-1).artists.map(entry => entry.id), ['artist:Soda Stereo', 'artist:Charly García']);

  await menu.configure({ limit: 25, order: 'alphabetical' });
  assert.equal(calls.length, 3, 'a new order needs no request');
  const sorted = published.at(-1);
  assert.deepEqual(sorted.genres.map(entry => entry.name), ['Ambient', 'Jazz', 'Rock']);
  assert.equal(sorted.stations.top[0].name, 'Station B');
  assert.equal(sorted.stations.random[0].name, 'Station Z', 'Shuffle Stations is never sorted');

  const count = published.length;
  await menu.configure({ limit: 100, order: 'alphabetical' });
  assert.ok(published.length > count);
  // top and random were full at 25 and reload; the artist list (20 < 25) cannot grow.
  assert.deepEqual(calls.slice(3).map(([key, limit]) => [key, limit]).sort(), [['random', 100], ['top', 100]]);
  assert.equal(menu.state.stations.top.length, 100);
  assert.equal(menu.state.stations['artist:Soda Stereo'].length, 20);

  await menu.configure({ limit: 25, order: 'original' });
  assert.equal(calls.length, 5, 'a smaller size needs no request');
  assert.equal(menu.state.stations.top.length, 25);
  assert.deepEqual(menu.settings, { limit: 25, order: 'original' });
});

test('radio volume: changes where the page can set it, and stays put on iOS', async () => {
  const normal = createRadioPlayer({ api: {}, audio: fakeAudio() });
  assert.equal(normal.volumeFixed.get(), false);
  await normal.setVolume(0.3);
  assert.equal(normal.volume.get(), 0.3);

  // iOS: audio.volume ignores writes and always reads 1.
  const ios = fakeAudio();
  Object.defineProperty(ios, 'volume', { get: () => 1, set: () => {} });
  const fixed = createRadioPlayer({ api: {}, audio: ios });
  assert.equal(fixed.volumeFixed.get(), true);
  await fixed.setVolume(0.3);
  assert.equal(fixed.volume.get(), 1);
});

test('radio buffering: on while connecting and while the stream stalls, off once audio flows', async () => {
  const api = fakeApi(), audio = fakeAudio(), timers = fakeTimers();
  let release;
  const slow = api.play;
  api.play = id => new Promise(resolve => { release = () => resolve(slow(id)); });
  const player = createRadioPlayer({ api, audio, timers });
  await player.setQueue(['radio:a']);
  const selection = player.changeToQueueItem('radio:a', 0);
  assert.equal(player.isBuffering.get(), true, 'while the session starts');
  release(); await selection;
  assert.equal(player.isBuffering.get(), false, 'audio is flowing');

  timers.run(1000);
  audio.emit('waiting');
  assert.equal(player.isBuffering.get(), true, 'the stream stalled');
  timers.run(1000);
  assert.equal(player.currentPlaybackTime.get(), 1, 'the listening clock stops while stalled');
  audio.emit('playing');
  assert.equal(player.isBuffering.get(), false);

  await player.pause();
  audio.emit('waiting');
  assert.equal(player.isBuffering.get(), false, 'no buffering while paused');

  const errors = [];
  const failing = createRadioPlayer({ api: { ...fakeApi(), play: async () => { throw new Error('down'); } }, audio: fakeAudio(), timers, onError: e => errors.push(e) });
  await failing.setQueue(['radio:a']);
  await failing.changeToQueueItem('radio:a', 0);
  assert.equal(failing.isBuffering.get(), false, 'off after a failed selection');
  assert.equal(errors[0].message, 'down');
});
