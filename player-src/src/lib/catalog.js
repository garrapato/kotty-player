// Catalog helpers. A catalog has the shape produced by spotify-library.js and
// Catalog: { songs: [{ id, name, artistName, albumName, durationInMillis,
// url? }], artists: [{ id, name, songIds }], playlists: [{ id, name, songIds }] }.

const songIndexes = new WeakMap();

/** Map of song id -> song, cached per catalog object. */
export function songsById(catalog) {
  if (!catalog) return new Map();
  let index = songIndexes.get(catalog);
  if (!index) {
    index = new Map(catalog.songs.map(song => [song.id, song]));
    songIndexes.set(catalog, index);
  }
  return index;
}

/** Resolves song ids to songs, dropping ids that are not in the catalog. */
export function resolveSongs(catalog, songIds = []) {
  const index = songsById(catalog);
  return songIds.map(id => index.get(id)).filter(Boolean);
}

export const isEmpty = catalog => !catalog || catalog.songs.length === 0;
