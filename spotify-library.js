import { toCatalog } from './spotify-player.js';
export function ownedPlaylists(playlists, profile) {
  const ids = new Set([profile.id, profile.account_id].filter(Boolean));
  if (!ids.size) throw new Error('Spotify no devolvió un identificador para reconocer tus playlists.');
  return playlists.filter(item => item?.type === 'playlist' &&
    [item.owner?.id, item.owner?.account_id].some(id => id && ids.has(id)));
}
export function mergeCatalogs(catalogs) {
  const songs = new Map(), artists = new Map(), playlists = [];
  for (const catalog of catalogs) {
    for (const song of catalog.songs) if (!songs.has(song.id)) songs.set(song.id, song);
    for (const artist of catalog.artists) {
      if (!artists.has(artist.id)) artists.set(artist.id, { ...artist, songIds: [] });
      const entry = artists.get(artist.id);
      entry.songIds = [...new Set([...entry.songIds, ...artist.songIds])];
    }
    playlists.push(...catalog.playlists);
  }
  return { songs: [...songs.values()], artists: [...artists.values()], playlists };
}
export async function loadLibrary(playlists, api, progress, cancelled = () => false) {
  const catalogs = [], failures = [];
  for (const [index, playlist] of playlists.entries()) {
    if (cancelled()) return null;
    const rows = [], visited = new Set();
    let path = `playlists/${encodeURIComponent(playlist.id)}/items?limit=50&additional_types=track,episode`;
    try {
      while (path) {
        if (visited.has(path)) throw new Error('Spotify devolvió una paginación repetida.');
        visited.add(path);
        progress({ index, total: playlists.length, name: playlist.name, items: rows.length });
        const page = await api(path);
        if (cancelled()) return null;
        rows.push(...page.items); path = page.next;
      }
      catalogs.push(toCatalog(playlist, rows));
    } catch (error) {
      if (cancelled()) return null;
      // Continue only for inaccessible/deleted playlists, not auth/rate/network errors.
      if (![403, 404].includes(error.status)) throw error;
      failures.push({ name: playlist.name, status: error.status });
    }
    progress({ index: index + 1, total: playlists.length, name: playlist.name, items: rows.length });
  }
  return { catalog: mergeCatalogs(catalogs), failures };
}

export async function loadLikedSongs(api, progress, cancelled = () => false) {
  const rows = [], visited = new Set();
  let path = 'me/tracks?limit=50';
  while (path) {
    if (cancelled()) return null;
    if (visited.has(path)) throw new Error('Spotify devolvió una paginación repetida.');
    visited.add(path);
    progress(rows.length);
    const page = await api(path);
    if (cancelled()) return null;
    rows.push(...page.items); path = page.next;
  }
  const catalog = toCatalog({ id: 'liked', name: 'Tus Me Gusta', owner: { display_name: 'Tu biblioteca' } }, rows);
  // Saved tracks have no ordinary playlist context. Use playable URI batches.
  const ids = catalog.playlists[0].songIds;
  catalog.playlists = [];
  for (let start = 0; start < ids.length || start === 0; start += 100) {
    const songIds = ids.slice(start, start + 100);
    catalog.playlists.push({ id: `liked-${start}`, nativeContext: false,
      name: ids.length > 100 ? `Tus Me Gusta · ${start + 1}–${start + songIds.length}` : 'Tus Me Gusta',
      songIds, trackCount: songIds.length, curatorName: 'Tu biblioteca' });
  }
  return catalog;
}
