// Before the rename to Kotty Player, the page saved its preferences (look,
// sort order, radio settings, Spotify session) under "ipod." and
// "classic-ipod." keys. They move to "kotty-player." once, at start-up, so
// nobody loses them. A value already saved under the new key wins.

const RENAMES = [['classic-ipod.', 'kotty-player.'], ['ipod.', 'kotty-player.']];

export function migrateStorage(storages = [globalThis.localStorage, globalThis.sessionStorage]) {
  let moved = 0;
  for (const storage of storages) {
    try {
      if (!storage) continue;
      const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i));
      for (const key of keys) {
        const rename = RENAMES.find(([prefix]) => key?.startsWith(prefix));
        if (!rename) continue;
        const target = rename[1] + key.slice(rename[0].length);
        if (storage.getItem(target) === null) storage.setItem(target, storage.getItem(key));
        storage.removeItem(key);
        moved++;
      }
    } catch { /* storage blocked (private mode, quota): nothing to move */ }
  }
  return moved;
}

migrateStorage();
