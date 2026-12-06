import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSortSettings, sortCatalog, readSortSettings, saveSortSettings } from '../sort-settings.js';
const catalog = {
  playlists: [{ id: 'z', name: 'Zeta', songIds: ['2', '1'] }, { id: 'a', name: 'Álbum', songIds: ['1'] }],
  artists: [{ name: 'Zoé', songIds: ['2', '1'] }, { name: 'Ángeles', songIds: ['1'] }],
  songs: [{ id: '2', name: 'Pista 10' }, { id: '1', name: 'Pista 2' }],
};
test('song setting sorts every nested list independently without mutating original order', () => {
  const before = structuredClone(catalog);
  const ordered = sortCatalog(catalog, { playlists: true, artists: false, songs: true });
  assert.deepEqual(ordered.playlists.map(p => p.id), ['a', 'z']);
  assert.deepEqual(ordered.artists.map(p => p.name), ['Zoé', 'Ángeles']);
  assert.deepEqual(ordered.songs.map(p => p.id), ['1', '2']);
  assert.deepEqual(ordered.playlists[1].songIds, ['1', '2']);
  assert.deepEqual(ordered.artists[0].songIds, ['1', '2']);
  assert.deepEqual(sortCatalog(catalog, { songs: false }).playlists[0].songIds, ['2', '1']);
  assert.deepEqual(sortCatalog(catalog, { songs: false }).artists[0].songIds, ['2', '1']);
  assert.deepEqual(catalog, before);
  assert.deepEqual(sortCatalog(catalog, {}).playlists.map(p => p.id), ['z', 'a']);
  assert.deepEqual(sortCatalog(catalog, { artists: true }).artists.map(p => p.name), ['Ángeles', 'Zoé']);
});
test('preferences validate boolean values, persist and handle blocked storage', () => {
  const memory = new Map();
  globalThis.localStorage = { getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v) };
  assert.deepEqual(readSortSettings(), { playlists: false, artists: false, songs: false });
  assert.equal(saveSortSettings({ playlists: true, songs: true }), true);
  assert.deepEqual(readSortSettings(), { playlists: true, artists: false, songs: true });
  assert.deepEqual(normalizeSortSettings({ playlists: 'true', artists: true }), { playlists: false, artists: true, songs: false });
  globalThis.localStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(saveSortSettings({}), false);
  assert.deepEqual(readSortSettings(), { playlists: false, artists: false, songs: false });
});
test('playlists reordered by song name stop using the native Spotify context', () => {
  const ordered = sortCatalog(catalog, { songs: true });
  assert.equal(ordered.playlists[0].nativeContext, false, 'Zeta changes from 2,1 to 1,2');
  assert.equal(ordered.playlists[1].nativeContext, undefined, 'a one-song list keeps its order');
  assert.equal(sortCatalog(catalog, { songs: false }).playlists[0].nativeContext, undefined);
});
