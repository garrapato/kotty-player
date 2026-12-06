const KEY = 'kotty-player.spotify.sort.v1';
export const defaults = Object.freeze({ playlists: false, artists: false, songs: false });
export function normalizeSortSettings(value) {
  return Object.fromEntries(Object.keys(defaults).map(key => [key, value?.[key] === true]));
}
export function readSortSettings() {
  try { return normalizeSortSettings(JSON.parse(localStorage.getItem(KEY) || 'null')); }
  catch { return { ...defaults }; }
}
export function saveSortSettings(value) {
  try { localStorage.setItem(KEY, JSON.stringify(normalizeSortSettings(value))); return true; }
  catch { return false; }
}
const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
export function sortCatalog(catalog, settings) {
  const result = { ...catalog };
  for (const key of Object.keys(defaults)) {
    result[key] = [...catalog[key]];
    if (settings[key]) result[key].sort((a, b) => collator.compare(a.name || '', b.name || ''));
  }
  if (settings.songs) {
    const ranks = new Map(result.songs.map((song, index) => [song.id, index]));
    const sortIds = entry => {
      const songIds = [...(entry.songIds || [])].sort((a, b) => (ranks.get(a) ?? Infinity) - (ranks.get(b) ?? Infinity));
      // A reordered playlist no longer matches Spotify's own order, so it must be
      // played from its URIs, not from the native playlist context.
      const reordered = songIds.some((id, index) => id !== entry.songIds[index]);
      return { ...entry, songIds, ...(reordered ? { nativeContext: false } : {}) };
    };
    result.playlists = result.playlists.map(sortIds);
    result.artists = result.artists.map(sortIds);
  }
  // Source arrays stay untouched, so switching back restores every original list.
  return result;
}
