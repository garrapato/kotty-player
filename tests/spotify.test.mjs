import test from 'node:test';
import assert from 'node:assert/strict';
import { ownedPlaylists, mergeCatalogs, loadLibrary, loadLikedSongs } from '../spotify-library.js';
import { webcrypto } from 'node:crypto';
import { store, toCatalog, playbackAdapter, remoteSnapshot } from '../spotify-player.js';
const playlist = { id: 'p', name: 'Mi playlist', owner: { display_name: 'Yo' } };
const track = id => ({ type: 'track', id, uri: `spotify:track:${id}`, name: `Song ${id}`,
  artists: [{ id: 'artist', name: 'Artist' }], album: { name: 'Album' }, duration_ms: 123000 });
test('catalog filters unavailable/local/invalid rows, handles both API formats and deduplicates', () => {
  const result = toCatalog(playlist, [{ item: track('a') }, { track: track('b') }, { item: track('a') },
    { item: null }, { item: { ...track('c'), is_playable: false } }, { item: track('d'), is_local: true },
    { item: { ...track('e'), type: 'episode' } }]);
  assert.deepEqual(result.playlists[0].songIds, ['spotify:track:a', 'spotify:track:b']);
  assert.equal(result.artists[0].songIds.length, 2);
  assert.equal(result.songs[0].id, 'spotify:track:a');
  assert.equal(result.songs[0].durationInMillis, 123000);
});
test('mixed playlists preserve song/episode order, group shows and keep original Spotify URIs', () => {
  const episode = { id: 'episode', type: 'episode', uri: 'spotify:episode:episode', name: 'Episodio 1',
    show: { id: 'show', name: 'Mi podcast', publisher: 'Editor' }, duration_ms: 4200000,
    external_urls: { spotify: 'https://open.spotify.com/episode/episode' } };
  const result = toCatalog(playlist, [{ item: track('a') }, { item: episode }, { track: episode },
    { item: { ...episode, uri: 'spotify:episode:blocked', is_playable: false } }]);
  assert.deepEqual(result.playlists[0].songIds, ['spotify:track:a', 'spotify:episode:episode']);
  assert.equal(result.songs[1].artistName, 'Mi podcast');
  assert.equal(result.songs[1].albumName, 'Editor');
  assert.equal(result.songs[1].durationInMillis, 4200000);
  assert.equal(result.songs[1].id, episode.uri);
  assert.equal(result.songs[1].url, episode.external_urls.spotify);
  assert.deepEqual(result.artists[1].songIds, [episode.uri]);
  assert.equal(toCatalog(playlist, [{ item: { ...episode, show: undefined } }]).songs[0].artistName, 'Podcast');
});
test('catalog retains more than 100 unique playable songs', () => {
  assert.equal(toCatalog(playlist, Array.from({ length: 150 }, (_, i) => ({ item: track(String(i)) }))).songs.length, 150);
});
test('store immediately emits and unsubscribes', () => {
  const source = store(1), values = [], unsubscribe = source.subscribe(x => values.push(x));
  source.set(2); unsubscribe(); source.set(3);
  assert.deepEqual(values, [1, 2]);
});
test('playback maps queue, SDK state, seek, repeat and shuffle to iPod contract', async () => {
  const listeners = new Map(), requests = [], seeks = [];
  const player = { addListener: (name, fn) => listeners.set(name, fn), removeListener: name => listeners.delete(name),
    pause: async () => {}, resume: async () => {}, seek: async ms => seeks.push(ms),
    nextTrack: async () => {}, previousTrack: async () => {}, setVolume: async () => {} };
  const adapter = playbackAdapter(player, 'device', async (path, options) => { requests.push({ path, ...options }); if (path.startsWith('me/player/play?')) listeners.get('player_state_changed')(sdkState('spotify:episode:b')); }, () => {});
  try {
    await adapter.setQueue(['spotify:track:a', 'spotify:episode:b']);
    await adapter.changeToQueueItem('spotify:episode:b', 1);
    assert.deepEqual(JSON.parse(requests[0].body).offset, { position: 1 });
    assert.deepEqual(JSON.parse(requests[0].body).uris, ['spotify:track:a', 'spotify:episode:b']);
    listeners.get('player_state_changed')({ track_window: { current_track: { uri: 'spotify:episode:b' } },
      position: 2000, duration: 123000, paused: false, shuffle: true, repeat_mode: 2 });
    assert.equal(adapter.currentItemIndex.get(), 1);
    assert.equal(adapter.currentPlaybackTime.get(), 2);
    assert.equal(adapter.isPlaying.get(), true);
    assert.equal(adapter.repeatMode.get(), 'one');
    await adapter.seekToTime(5); assert.equal(seeks[0], 5000);
    await adapter.setRepeatMode('all'); assert.match(requests.at(-1).path, /repeat\?state=context&device_id=device/);
    await adapter.setShuffle(false); assert.match(requests.at(-1).path, /shuffle\?state=false&device_id=device/);
    await adapter.clearQueue(); assert.equal(adapter.hasLoadedItem.get(), false);
  } finally { adapter.dispose(); }
  assert.equal(listeners.size, 0);
});
test('PKCE state verification, safe token refresh and API origin restriction', async () => {
  const memory = new Map();
  globalThis.sessionStorage = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v), removeItem: k => memory.delete(k) };
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  let destination;
  globalThis.location = { href: 'http://127.0.0.1:8080/', pathname: '/', search: '', assign: url => { destination = new URL(url); } };
  globalThis.history = { replaceState() {} };
  const auth = await import('../spotify-auth.js');
  await auth.authorize('a'.repeat(32));
  assert.equal(destination.origin, 'https://accounts.spotify.com');
  assert.equal(destination.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(destination.searchParams.get('redirect_uri'), location.href);
  const pending = JSON.parse(memory.get('kotty-player.spotify.pending'));
  location.search = '?code=example&state=wrong';
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('Should not send mismatched code'); };
  await assert.rejects(auth.finishAuthorization(), /no corresponde/); assert.equal(calls, 0);
  memory.set('kotty-player.spotify.pending', JSON.stringify(pending));
  location.search = `?code=example&state=${pending.state}`;
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.equal(url, 'https://accounts.spotify.com/api/token');
    assert.equal(options.body.get('code_verifier'), pending.verifier);
    assert.equal(options.body.has('client_secret'), false);
    return { ok: true, json: async () => ({ access_token: 'fake', refresh_token: 'fake-refresh', expires_in: 3600 }) };
  };
  await auth.finishAuthorization(); assert.equal(await auth.accessToken(), 'fake');
  await assert.rejects(auth.api('https://other.example/v1/test'), /no válida/);
  assert.equal(calls, 1);
  const saved = JSON.parse(memory.get('kotty-player.spotify.token')); saved.expires_at = 0;
  memory.set('kotty-player.spotify.token', JSON.stringify(saved));
  globalThis.fetch = async (_url, options) => {
    calls++; assert.equal(options.body.get('grant_type'), 'refresh_token');
    return { ok: true, json: async () => ({ access_token: 'renewed', expires_in: 3600 }) };
  };
  await Promise.all([auth.accessToken(), auth.accessToken()]);
  assert.equal(calls, 2); assert.equal(JSON.parse(memory.get('kotty-player.spotify.token')).refresh_token, 'fake-refresh');
  // Successful player commands may return opaque text or an empty body.
  globalThis.fetch = async () => ({ ok: true, status: 200,
    json: async () => { throw new SyntaxError('Unexpected token in successful text response'); } });
  assert.equal(await auth.api('me/player/play?device_id=test', { method: 'PUT' }), null);
  assert.equal(await auth.api('me/player/shuffle?state=true', { method: 'PUT' }), null);
  globalThis.fetch = async () => ({ ok: true, status: 204 });
  assert.equal(await auth.api('me/player/repeat?state=off', { method: 'PUT' }), null);
  const data = { items: [{ id: 'playlist' }], next: null };
  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => data });
  assert.deepEqual(await auth.api('me/playlists'), data);
  globalThis.fetch = async () => ({ ok: false, status: 403 });
  await assert.rejects(auth.api('me/player/play', { method: 'PUT' }), /denegó/);
  await assert.rejects(auth.api('playlists/other/items'), /propietario o colaborador/);
  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('Opaque text'); } });
  await assert.rejects(auth.api('playlists/other/items'), /no es JSON/);
  auth.forget(); assert.equal(auth.signedIn(), false);
});

test('owned filtering excludes followed and collaborative playlists of other owners', () => {
  const profile = { id: 'me', account_id: 'account' };
  const list = [null, { type: 'album', owner: { id: 'me' } },
    { id: 'mine', type: 'playlist', owner: { id: 'me' } },
    { id: 'other', type: 'playlist', owner: { id: 'other' }, collaborative: true },
    { id: 'new-id', type: 'playlist', owner: { account_id: 'account' } }];
  assert.deepEqual(ownedPlaylists(list, profile).map(p => p.id), ['mine', 'new-id']);
});
test('all pages merge multiple playlists, sharing songs/artists and keeping empty playlists', async () => {
  const updates = [], calls = [];
  const first = { ...playlist, id: 'first' }, second = { ...playlist, id: 'second' }, empty = { ...playlist, id: 'empty' };
  const result = await loadLibrary([first, second, empty], async path => {
    calls.push(path);
    if (path.includes('/first/')) return { items: Array.from({ length: 101 }, (_, i) => ({ item: track(String(i)) })), next: 'page2' };
    if (path === 'page2') return { items: [{ item: track('last') }], next: null };
    if (path.includes('/second/')) return { items: [{ item: track('last') }, { item: track('second') }], next: null };
    return { items: [], next: null };
  }, update => updates.push(update));
  assert.equal(calls.length, 4);
  assert.equal(result.catalog.playlists.length, 3);
  assert.equal(result.catalog.playlists[0].songIds.length, 102);
  assert.equal(result.catalog.songs.length, 103);
  assert.equal(result.catalog.artists[0].songIds.length, 103);
  assert.equal(result.catalog.playlists[2].songIds.length, 0);
  assert.equal(updates.at(-1).index, 3);
});
test('inaccessible playlists are reported; rate limits stop loading and cancellation discards partial data', async () => {
  const error = status => Object.assign(new Error('test'), { status });
  const result = await loadLibrary([playlist], async () => { throw error(403); }, () => {});
  assert.equal(result.failures.length, 1);
  await assert.rejects(loadLibrary([playlist], async () => { throw error(429); }, () => {}), { status: 429 });
  assert.equal(await loadLibrary([playlist], async () => { throw new Error('Must not fetch'); }, () => {}, () => true), null);
});
test('long playlist playback uses native context with exact selected URI, not a truncated URI array', async () => {
  const requests = [];
  const ids = Array.from({ length: 150 }, (_, i) => `spotify:track:${i}`);
  const requested = body => body.offset.uri ?? body.uris[body.offset.position];
  const player = { addListener() {}, removeListener() {}, getCurrentState: async () => sdkState(requested(requests.at(-1))) };
  const adapter = playbackAdapter(player, 'device', async (_path, options) => requests.push(JSON.parse(options.body)), () => {});
  try {
    adapter.setCatalog({ playlists: [{ id: 'long', songIds: ids }] });
    await adapter.setQueue(ids);
    await adapter.changeToQueueItem(ids[140], 140);
    assert.deepEqual(requests[0], { context_uri: 'spotify:playlist:long', offset: { uri: ids[140] } });
    // Same songs in another order (e.g. sorted by name): the native context would
    // continue in Spotify's order, so the iPod order is sent as URIs instead.
    const reversed = [...ids].reverse();
    await adapter.setQueue(reversed);
    await adapter.changeToQueueItem(reversed[120], 120);
    assert.equal(requests[1].context_uri, undefined);
    assert.equal(requested(requests[1]), reversed[120]);
    assert.deepEqual(requests[1].uris, reversed.slice(50, 150));
  } finally { adapter.dispose(); }
});

test('saved tracks paginate and form playable non-native batches without duplicate metadata', async () => {
  const catalog = await loadLikedSongs(async path => path.startsWith('me/tracks') ? {
    items: Array.from({length: 100}, (_, i) => ({ track: track(String(i)) })), next: 'page2'
  } : { items: [{ track: track('last') }], next: null }, () => {});
  assert.equal(catalog.songs.length, 101);
  assert.equal(catalog.playlists.length, 2);
  assert.equal(catalog.playlists[0].nativeContext, false);
  assert.equal(catalog.playlists[1].trackCount, 1);
  const requests = [];
  const adapter = playbackAdapter({ addListener() {}, removeListener() {}, getCurrentState: async () => sdkState('spotify:track:last') }, 'device', async (_path, options) => requests.push(JSON.parse(options.body)), () => {});
  try {
    adapter.setCatalog(catalog);
    await adapter.setQueue(catalog.playlists[1].songIds);
    await adapter.changeToQueueItem('spotify:track:last', 0);
    assert.deepEqual(requests[0], { uris: ['spotify:track:last'], offset: { position: 0 } });
  } finally { adapter.dispose(); }
});

function sdkState(uri) {
  return { track_window: { current_track: { uri } }, position: 0, duration: 180000,
    paused: false, shuffle: false, repeat_mode: 0 };
}
test('selection waits for SDK confirmation and ignores the previous track while pending', async () => {
  const listeners = new Map(); let resumes = 0, complete = false;
  const player = { addListener: (name, fn) => listeners.set(name, fn), removeListener() {},
    resume: async () => { resumes++; }, getCurrentState: async () => sdkState('spotify:track:old') };
  const adapter = playbackAdapter(player, 'device', async () => {}, () => {});
  try {
    await adapter.setQueue(['spotify:track:old', 'spotify:track:new']);
    listeners.get('player_state_changed')(sdkState('spotify:track:old'));
    const changing = adapter.changeToQueueItem('spotify:track:new', 1).then(() => { complete = true; });
    await new Promise(resolve => setImmediate(resolve));
    listeners.get('player_state_changed')(sdkState('spotify:track:old'));
    assert.equal(complete, false);
    listeners.get('player_state_changed')(sdkState('spotify:track:new'));
    await changing;
    assert.equal(adapter.currentItemIndex.get(), 1);
    await adapter.resume();
    assert.equal(resumes, 0, 'already playing confirmed track must not resume a stale SDK context');
  } finally { adapter.dispose(); }
});

test('unchanged playback settings do not send commands after selecting a new track', async () => {
  const listeners = new Map(), commands = []; let volumes = 0;
  const adapter = playbackAdapter({ addListener: (name, fn) => listeners.set(name, fn), removeListener() {},
    setVolume: async () => { volumes++; } }, 'device', async path => { commands.push(path); }, () => {});
  try {
    listeners.get('player_state_changed')(sdkState('spotify:track:a'));
    await adapter.setShuffle(false);
    await adapter.setRepeatMode('none');
    await adapter.setVolume(.5);
    assert.deepEqual(commands, []);
    assert.equal(volumes, 0);
    await adapter.setShuffle(true);
    await adapter.setRepeatMode('all');
    assert.equal(commands.length, 2);
  } finally { adapter.dispose(); }
});

test('large Songs and Artists queues play the selected URI using a relative window offset', async () => {
  const ids = Array.from({length: 212}, (_, i) => `spotify:track:${i}`);
  const requests = []; let sync;
  const adapter = playbackAdapter({ addListener: (_name, fn) => { sync = fn; }, removeListener() {} },
    'device', async (_path, options) => {
      const body = JSON.parse(options.body); requests.push(body);
      sync(sdkState(body.uris[body.offset.position]));
    }, () => {});
  try {
    await adapter.setQueue(ids);
    for (const index of [0, 140, 211, 5]) {
      await adapter.changeToQueueItem(ids[index], index);
      const body = requests.at(-1);
      assert.equal(body.uris.length, 100);
      assert.equal(body.uris[body.offset.position], ids[index]);
      assert.equal(adapter.currentItemIndex.get(), index);
    }
  } finally { adapter.dispose(); }
});

test('a relinked track confirms the selection and keeps its catalog index', async () => {
  const listeners = new Map(), reports = [];
  const relinked = { track_window: { current_track: { uri: 'spotify:track:market',
    linked_from: { uri: 'spotify:track:b' } } }, position: 0, duration: 180000, paused: false, shuffle: false, repeat_mode: 0 };
  const adapter = playbackAdapter({ addListener: (name, fn) => listeners.set(name, fn), removeListener() {} },
    'device', async () => { listeners.get('player_state_changed')(relinked); }, message => reports.push(message));
  try {
    await adapter.setQueue(['spotify:track:a', 'spotify:track:b']);
    await adapter.changeToQueueItem('spotify:track:b', 1);
    assert.equal(adapter.currentItemIndex.get(), 1);
    assert.equal(adapter.isPlaying.get(), true);
    listeners.get('player_state_changed')({ ...relinked, position: 5000 });
    assert.equal(adapter.isPlaying.get(), true);
    assert.deepEqual(reports, []);
  } finally { adapter.dispose(); }
});

test('a new queue publishes the requested index before Spotify confirms it', async () => {
  const listeners = new Map(), seen = [];
  let release;
  const adapter = playbackAdapter({ addListener: (name, fn) => listeners.set(name, fn), removeListener() {} },
    'device', () => new Promise(resolve => { release = resolve; }), () => {});
  try {
    await adapter.setQueue(['spotify:track:a', 'spotify:track:b', 'spotify:track:c', 'spotify:track:d', 'spotify:track:e', 'spotify:track:f']);
    listeners.get('player_state_changed')(sdkState('spotify:track:f'));
    assert.equal(adapter.currentItemIndex.get(), 5);
    // The iPod subscribes on each new queue and immediately gets the stored value.
    await adapter.setQueue(['spotify:track:x', 'spotify:track:y', 'spotify:track:z', 'spotify:track:w', 'spotify:track:v', 'spotify:track:u']);
    adapter.currentItemIndex.subscribe(index => seen.push(index));
    const changing = adapter.changeToQueueItem('spotify:track:z', 2);
    assert.deepEqual(seen, [5, 2], 'the stale index must be replaced before the API answers');
    release();
    await new Promise(resolve => setImmediate(resolve));
    listeners.get('player_state_changed')(sdkState('spotify:track:z'));
    await changing;
    assert.equal(adapter.currentItemIndex.get(), 2);
  } finally { adapter.dispose(); }
});

test('initialization errors explain missing DRM support', async () => {
  const { drmSupported, describeInitializationError, DRM_MESSAGE } = await import('../spotify-player.js');
  const tried = [];
  const none = { requestMediaKeySystemAccess: async system => { tried.push(system); throw new Error('unsupported'); } };
  const fairPlay = { requestMediaKeySystemAccess: async system => { if (system !== 'com.apple.fps.1_0') throw new Error('no'); } };
  assert.equal(await drmSupported(none), false);
  assert.ok(tried.includes('com.widevine.alpha'));
  assert.equal(await drmSupported({}), false);
  assert.equal(await drmSupported(fairPlay), true);
  assert.equal(await describeInitializationError('Failed to initialize player', none), DRM_MESSAGE);
  assert.equal(await describeInitializationError('Failed to initialize player', fairPlay), 'Spotify: Failed to initialize player');
});

// Spotify Autoplay: after the last track it plays recommendations that are not
// in the queue. The adapter must stop there (or send the next 100-URI window).
const withNext = (uri, nextUris = []) => ({ ...sdkState(uri), track_window: { current_track: { uri },
  next_tracks: nextUris.map(next => ({ uri: next })) } });

test('Autoplay after the last queued track pauses Spotify and unloads the iPod', async () => {
  const ids = ['spotify:track:a', 'spotify:track:b'];
  const reports = []; let pauses = 0, sync;
  const player = { addListener: (_name, fn) => { sync = fn; }, removeListener() {}, pause: async () => { pauses++; } };
  const adapter = playbackAdapter(player, 'device', async (_path, options) => {
    const body = JSON.parse(options.body); sync(withNext(body.uris[body.offset.position], body.uris.slice(body.offset.position + 1)));
  }, message => reports.push(message));
  try {
    await adapter.setQueue(ids);
    await adapter.changeToQueueItem(ids[1], 1);
    sync(withNext(ids[1], ['spotify:track:suggested']));
    sync(withNext('spotify:track:suggested'));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(pauses, 1);
    assert.equal(adapter.hasLoadedItem.get(), false);
    assert.equal(adapter.isPlaying.get(), false);
    sync(withNext('spotify:track:suggested-2'));
    assert.equal(pauses, 1, 'later Autoplay events are ignored once stopped');
    assert.deepEqual(reports, []);
  } finally { adapter.dispose(); }
});

test('the end of a 100-URI window continues with the next window instead of Autoplay', async () => {
  const ids = Array.from({ length: 150 }, (_, i) => `spotify:track:${i}`);
  const requests = []; let sync;
  const adapter = playbackAdapter({ addListener: (_name, fn) => { sync = fn; }, removeListener() {}, pause: async () => {} },
    'device', async (_path, options) => {
      const body = JSON.parse(options.body); requests.push(body);
      sync(withNext(body.uris[body.offset.position], body.uris.slice(body.offset.position + 1)));
    }, () => {});
  try {
    await adapter.setQueue(ids);
    await adapter.changeToQueueItem(ids[10], 10);
    // The window starts at the selected track: ids 10..109.
    assert.equal(requests[0].uris.at(-1), ids[109]);
    sync(withNext(ids[109]));
    sync(withNext('spotify:track:suggested'));
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(requests.length, 2);
    assert.equal(requests[1].uris[requests[1].offset.position], ids[110]);
    assert.equal(adapter.currentItemIndex.get(), 110);
    assert.equal(adapter.hasLoadedItem.get(), true);
  } finally { adapter.dispose(); }
});

test('a track picked elsewhere in the middle of the queue is reported, not paused', async () => {
  const ids = ['spotify:track:a', 'spotify:track:b'];
  const reports = []; let pauses = 0, sync;
  const adapter = playbackAdapter({ addListener: (_name, fn) => { sync = fn; }, removeListener() {}, pause: async () => { pauses++; } },
    'device', async (_path, options) => {
      const body = JSON.parse(options.body); sync(withNext(body.uris[body.offset.position], body.uris.slice(body.offset.position + 1)));
    }, message => reports.push(message));
  try {
    await adapter.setQueue(ids);
    await adapter.changeToQueueItem(ids[0], 0);
    sync(withNext('spotify:track:other'));
    assert.equal(pauses, 0);
    assert.match(reports.at(-1), /fuera de esta playlist/);
    // The iPod keeps showing it, as a track outside the playlists.
    assert.equal(adapter.hasLoadedItem.get(), false);
    assert.ok(adapter.outsideItem.get());
    sync(withNext(ids[1]));
    assert.equal(adapter.outsideItem.get(), null);
    assert.equal(adapter.currentItemIndex.get(), 1);
  } finally { adapter.dispose(); }
});

test('a playlist in a different order than Spotify plays its URIs, not the native context', async () => {
  const requests = []; let sync;
  const adapter = playbackAdapter({ addListener: (_name, fn) => { sync = fn; }, removeListener() {} },
    'device', async (_path, options) => {
      const body = JSON.parse(options.body); requests.push(body);
      sync(sdkState(body.offset.uri ?? body.uris[body.offset.position]));
    }, () => {});
  try {
    // The catalog keeps Spotify's order; the iPod shows the same songs sorted by name.
    adapter.setCatalog({ playlists: [{ id: 'contreras', songIds: ['spotify:track:b', 'spotify:track:a'] }] });
    await adapter.setQueue(['spotify:track:a', 'spotify:track:b']);
    await adapter.changeToQueueItem('spotify:track:a', 0);
    assert.deepEqual(requests.at(-1), { uris: ['spotify:track:a', 'spotify:track:b'], offset: { position: 0 } });
    // In Spotify's own order the native context is still used.
    await adapter.setQueue(['spotify:track:b', 'spotify:track:a']);
    await adapter.changeToQueueItem('spotify:track:b', 0);
    assert.equal(requests.at(-1).context_uri, 'spotify:playlist:contreras');
  } finally { adapter.dispose(); }
});

// Relinked tracks without linked_from, as reported when playing a list of URIs.
const relinkedState = (uri, name, duration = 180000) => ({ ...sdkState(uri),
  track_window: { current_track: { uri, name, duration_ms: duration, linked_from: { uri: null } } } });

test('a relinked track without linked_from is recognized by name and duration', async () => {
  const reports = []; let sync;
  const adapter = playbackAdapter({ addListener: (_name, fn) => { sync = fn; }, removeListener() {} },
    'device', async () => { sync(relinkedState('spotify:track:mx-b', 'Song b', 180900)); }, message => reports.push(message));
  const info = console.info; console.info = () => {};
  try {
    adapter.setCatalog({ playlists: [], songs: [
      { id: 'spotify:track:a', name: 'Song a', durationInMillis: 180000 },
      { id: 'spotify:track:b', name: 'Song b', durationInMillis: 180000 }] });
    await adapter.setQueue(['spotify:track:a', 'spotify:track:b']);
    await adapter.changeToQueueItem('spotify:track:b', 1);
    assert.equal(adapter.currentItemIndex.get(), 1);
    sync(relinkedState('spotify:track:mx-a', 'Song a'));
    assert.equal(adapter.currentItemIndex.get(), 0, 'a later relinked track maps to its row');
    assert.deepEqual(reports, []);
  } finally { console.info = info; adapter.dispose(); }
});

test('next and previous cancel a selection still waiting for confirmation', async () => {
  const reports = []; let sync, nexts = 0;
  const player = { addListener: (_name, fn) => { sync = fn; }, removeListener() {}, nextTrack: async () => { nexts++; } };
  // Spotify plays something the adapter cannot match, so the selection stays pending.
  const adapter = playbackAdapter(player, 'device', async () => { sync(sdkState('spotify:track:unknown')); }, message => reports.push(message));
  try {
    await adapter.setQueue(['spotify:track:a', 'spotify:track:b', 'spotify:track:c']);
    const selecting = adapter.changeToQueueItem('spotify:track:a', 0);
    await new Promise(resolve => setImmediate(resolve));
    await adapter.skipToNextItem();
    await selecting;
    sync(sdkState('spotify:track:b'));
    assert.equal(nexts, 1);
    assert.equal(adapter.currentItemIndex.get(), 1, 'the screen follows the skipped-to track');
    assert.ok(!reports.some(message => /no confirmó/.test(message)));
  } finally { adapter.dispose(); }
});

// ---- Spotify Connect: playing on another device ----------------------------
const remotePlayer = () => ({ addListener() {}, removeListener() {}, getCurrentState: async () => null,
  pause: async () => { throw new Error('SDK used while remote'); }, resume: async () => { throw new Error('SDK used while remote'); } });
const remoteState = (uri, extra = {}) => ({ device: { id: 'echo', name: 'Echo Pop', supports_volume: true, volume_percent: 40 },
  is_playing: true, progress_ms: 5000, shuffle_state: false, repeat_state: 'off',
  item: { uri, name: 'Song', duration_ms: 123000 }, ...extra });
test('remote snapshot converts the Web API player state to the SDK shape', () => {
  assert.equal(remoteSnapshot(null), null);
  const snapshot = remoteSnapshot(remoteState('spotify:track:a', { repeat_state: 'track', is_playing: false }), [{ uri: 'spotify:track:b' }]);
  assert.equal(snapshot.paused, true);
  assert.equal(snapshot.position, 5000);
  assert.equal(snapshot.repeat_mode, 2);
  assert.equal(snapshot.track_window.current_track.uri, 'spotify:track:a');
  assert.deepEqual(snapshot.track_window.next_tracks, [{ uri: 'spotify:track:b' }]);
});
test('devices list this page first and leave out stale tabs with this or an earlier name', async () => {
  const api = async () => ({ devices: [
    { id: 'echo', name: 'Echo Pop', type: 'Speaker', supports_volume: true },
    { id: 'old-tab', name: 'Kotty Player', type: 'Computer' },
    { id: 'older-tab', name: 'iPod Classic · Spotify', type: 'Computer' },
    { id: 'device', name: 'Kotty Player', type: 'Computer' }] });
  const adapter = playbackAdapter(remotePlayer(), 'device', api, () => {},
    { name: 'Kotty Player', staleNames: ['iPod Classic · Spotify'] });
  assert.deepEqual((await adapter.devices()).map(device => [device.id, device.local, device.current]),
    [['device', true, true], ['echo', false, false]]);
  adapter.dispose();
});
test('on another device, commands go through the Web API to that device and its state is followed', async () => {
  const requests = [], devices = [];
  const api = async (path, options = {}) => {
    requests.push({ path, method: options.method ?? 'GET', body: options.body });
    if (path.startsWith('me/player?')) return remoteState('spotify:track:a');
    if (path === 'me/player/queue') return { queue: [{ uri: 'spotify:track:b' }] };
    return null;
  };
  const adapter = playbackAdapter(remotePlayer(), 'device', api, () => {}, { onDevice: device => devices.push(device.id) });
  adapter.setCatalog({ playlists: [], songs: [] });
  await adapter.setQueue(['spotify:track:a', 'spotify:track:b']);
  await adapter.setDevice('echo');
  const transfer = requests.find(request => request.path === 'me/player' && request.method === 'PUT');
  assert.deepEqual(JSON.parse(transfer.body), { device_ids: ['echo'], play: false });
  await adapter.refreshRemote();
  assert.equal(adapter.hasLoadedItem.get(), true);
  assert.equal(adapter.isPlaying.get(), true);
  assert.equal(adapter.currentPlaybackTime.get(), 5);
  assert.equal(adapter.volume.get(), 0.4);
  await adapter.pause();
  await adapter.skipToNextItem();
  await adapter.setVolume(0.6);
  assert.ok(requests.some(request => request.path === 'me/player/pause?device_id=echo' && request.method === 'PUT'));
  assert.ok(requests.some(request => request.path === 'me/player/next?device_id=echo' && request.method === 'POST'));
  assert.ok(requests.some(request => request.path === 'me/player/volume?volume_percent=60&device_id=echo'));
  assert.equal(adapter.currentDevice(), 'echo');
  adapter.dispose();
});
test('playback moved to another device by another app is followed', async () => {
  let other = 'echo';
  const devices = [];
  const api = async path => path.startsWith('me/player?') ? remoteState('spotify:track:a', { device: { id: other, name: other } }) : null;
  const adapter = playbackAdapter(remotePlayer(), 'device', api, () => {}, { onDevice: device => devices.push(device.id) });
  await adapter.setDevice('echo');
  other = 'phone';
  await adapter.refreshRemote();
  assert.equal(adapter.currentDevice(), 'phone');
  assert.deepEqual(devices, ['phone']);
  adapter.dispose();
});
test('playback found at start-up is adopted without restarting it, and leaving it does not pause Spotify', async () => {
  let uri = 'spotify:track:b';
  const requests = [];
  const api = async (path, options = {}) => {
    requests.push({ path, method: options.method ?? 'GET' });
    if (path.startsWith('me/player?')) return remoteState(uri);
    if (path === 'me/player/queue') return { queue: [] };
    return null;
  };
  const adapter = playbackAdapter(remotePlayer(), 'device', api, () => {});
  adapter.setCatalog({ playlists: [], songs: [] });
  assert.equal((await adapter.currentPlayback()).item.uri, 'spotify:track:b');
  await adapter.adopt(['spotify:track:a', 'spotify:track:b'], { id: 'echo', name: 'Echo Pop' });
  assert.equal(adapter.currentDevice(), 'echo');
  assert.equal(adapter.hasLoadedItem.get(), true);
  assert.equal(adapter.currentItemIndex.get(), 1);
  assert.ok(!requests.some(request => request.method !== 'GET'), 'nothing is sent to Spotify');
  uri = 'spotify:track:elsewhere';
  await adapter.refreshRemote();
  assert.equal(adapter.hasLoadedItem.get(), false);
  assert.deepEqual(adapter.outsideItem.get(), { name: 'Song', artistName: '', albumName: '' });
  assert.equal(adapter.isPlaying.get(), true);
  assert.ok(!requests.some(request => request.path.startsWith('me/player/pause')));
  adapter.dispose();
});
