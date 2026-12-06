import test from 'node:test';
import assert from 'node:assert/strict';

// Map-backed stand-in for localStorage / sessionStorage.
function fakeStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return {
    get length() { return map.size; },
    key: i => [...map.keys()][i] ?? null,
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: key => map.delete(key),
    dump: () => Object.fromEntries(map),
  };
}

// The module migrates the real storages on import; Node has none, so that is a no-op.
const { migrateStorage } = await import('../storage-migration.js');

test('preferences saved under the old iPod keys move to kotty-player keys', () => {
  const local = fakeStorage({
    'ipod.skin.v1': 'drawn', 'classic-ipod.settings.v1': '{"clicker":false}',
    'ipod.spotify.token': 't', 'kotty-player.case.v1': 'blue', 'other.key': 'x',
  });
  const session = fakeStorage({ 'ipod.spotify.catalog.v3': '{}' });
  assert.equal(migrateStorage([local, session]), 4);
  assert.deepEqual(local.dump(), {
    'kotty-player.case.v1': 'blue', 'other.key': 'x', 'kotty-player.skin.v1': 'drawn',
    'kotty-player.settings.v1': '{"clicker":false}', 'kotty-player.spotify.token': 't',
  });
  assert.deepEqual(session.dump(), { 'kotty-player.spotify.catalog.v3': '{}' });
});

test('a value already saved under the new key wins, and blocked storage is skipped', () => {
  const local = fakeStorage({ 'ipod.case.v1': 'red', 'kotty-player.case.v1': 'blue' });
  const blocked = { get length() { throw new Error('SecurityError'); } };
  assert.equal(migrateStorage([local, blocked, undefined]), 1);
  assert.deepEqual(local.dump(), { 'kotty-player.case.v1': 'blue' });
});
