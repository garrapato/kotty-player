// Builds the content of every iPod screen from a route and the current state.
// Pure functions: no DOM, no Svelte, so they can be unit-tested in Node.
//
// A route is { type, id? }. A screen is { title, kind, items }.
// kind is 'list' for menus, or the name of a special view ('now-playing', 'about').
// Each item has a stable `key` (used to keep the selection when data changes),
// a `label`, and an `action`:
//   navigate -> push item.route
//   play     -> play item.songId; the queue is every 'play' item of the screen
//   setting  -> change item.setting in place (value shown on the right)
//   reset    -> restore default settings
//   back     -> pop the screen
//   none     -> informational row, cannot be selected

import { resolveSongs, isEmpty } from './catalog.js';
import { SHUFFLE_LABEL, REPEAT_LABEL, SKIN_LABEL, CASE_COLOR_LABEL, SORT_LABEL, SORT_KEYS, backlightLabel } from './settings.js';

/** Rows that fit on the screen below the status bar. */
export const VISIBLE_ROWS = 6;

const navigate = (key, label, route) => ({ key, label, action: 'navigate', route, chevron: true });
const songItem = song => ({ key: song.id, label: song.name, action: 'play', songId: song.id });
const info = (key, label) => ({ key, label, action: 'none' });

/** Entries of Radio: facet lists (loaded by the page) and fixed station lists. */
export const RADIO_MENU = Object.freeze([
  ['genres', 'Genres', { type: 'radio-list', id: 'genres' }],
  ['countries', 'Countries', { type: 'radio-list', id: 'countries' }],
  ['languages', 'Languages', { type: 'radio-list', id: 'languages' }],
  ['artists', 'Artists', { type: 'radio-list', id: 'artists' }],
  ['top', 'Top Stations', { type: 'radio-stations', id: 'top', title: 'Top Stations' }],
  ['random', 'Shuffle Stations', { type: 'radio-stations', id: 'random', title: 'Shuffle Stations' }],
]);
const RADIO_LIST_TITLE = { genres: 'Genres', countries: 'Countries', languages: 'Languages', artists: 'Artists' };

/**
 * Rows for data the page loads on demand: null/undefined = still loading,
 * { error } = failed, an array = the rows.
 */
function loadable(value, rows, emptyLabel) {
  if (value == null) return [info('loading', 'Loading…')];
  if (!Array.isArray(value)) return [info('error', value.error || 'Unavailable')];
  return value.length ? rows(value) : [info('empty', emptyLabel)];
}

const songList = (title, songs) => ({
  title, kind: 'list',
  items: songs.length ? songs.map(songItem) : [{ key: 'empty', label: 'No Music', action: 'none' }],
});

/**
 * @param {{type: string, id?: string}} route
 * @param {{catalog: object, hasLoadedItem: boolean, shuffle: boolean,
 *          repeat: string, settings: {backlight: number, clicker: boolean},
 *          look?: {skin: string, caseColor: string},
 *          sort?: {playlists: boolean, artists: boolean, songs: boolean} | null,
 *          devices?: Array<{id: string, name: string, local?: boolean, current?: boolean, restricted?: boolean}> | null,
 *          radio?: {genres?, countries?, languages?, artists?, stations?: Record<string, object>} | null}} state
 *   look: the iPod's style and case color. sort: the page's menu order; when
 *   it is null (the page does not sort), Settings has no Sort Order entry.
 *   devices: Spotify Connect devices for Play On; null hides that entry.
 *   radio: data of the Radio menu (see KottyPlayer#radio); null hides it.
 */
export function buildScreen(route, state) {
  const { catalog } = state;
  switch (route.type) {
    case 'main': {
      const items = [
        navigate('playlists', 'Playlists', { type: 'playlists' }),
        navigate('artists', 'Artists', { type: 'artists' }),
        navigate('songs', 'Songs', { type: 'songs' }),
        navigate('settings', 'Settings', { type: 'settings' }),
      ];
      // Radio: shown when the page provides a radio source (kotty.radio).
      if (state.radio) items.splice(3, 0, navigate('radio', 'Radio', { type: 'radio' }));
      if (state.hasLoadedItem) items.push(navigate('now-playing', 'Now Playing', { type: 'now-playing' }));
      return { title: 'Kotty Player', kind: 'list', items };
    }
    case 'playlists':
      return {
        title: 'Playlists', kind: 'list',
        items: (catalog?.playlists ?? []).map(playlist =>
          navigate(playlist.id, playlist.name, { type: 'playlist', id: playlist.id })),
      };
    case 'playlist': {
      const playlist = catalog?.playlists.find(item => item.id === route.id);
      return songList(playlist?.name ?? 'Playlist', resolveSongs(catalog, playlist?.songIds));
    }
    case 'artists':
      return {
        title: 'Artists', kind: 'list',
        items: isEmpty(catalog) ? [{ key: 'empty', label: 'No Music', action: 'none' }] : [
          navigate('all', 'All', { type: 'songs' }),
          ...catalog.artists.map(artist => navigate(artist.id, artist.name, { type: 'artist', id: artist.id })),
        ],
      };
    case 'artist': {
      const artist = catalog?.artists.find(item => item.id === route.id);
      return songList(artist?.name ?? 'Artist', resolveSongs(catalog, artist?.songIds));
    }
    case 'songs':
      return songList('Songs', catalog?.songs ?? []);
    case 'radio':
      return {
        title: 'Radio', kind: 'list',
        items: RADIO_MENU.map(([key, label, route]) => navigate(key, label, route)),
      };
    case 'radio-list': {
      // Facet entries: { id, name } -> a station list keyed by the facet ("genre:rock").
      const value = state.radio?.[route.id];
      return {
        title: RADIO_LIST_TITLE[route.id] ?? 'Radio', kind: 'list',
        items: loadable(value, entries => entries.map(entry =>
          navigate(entry.id, entry.name, { type: 'radio-stations', id: entry.id, title: entry.name })), 'None'),
      };
    }
    case 'radio-stations': {
      // Stations: { id: 'radio:<uuid>', name }. Playing one queues the whole list.
      const value = state.radio?.stations?.[route.id];
      return {
        title: route.title ?? 'Stations', kind: 'list',
        items: loadable(value, stations => stations.map(station =>
          ({ key: station.id, label: station.name, action: 'play', songId: station.id })), 'No Stations'),
      };
    }
    case 'settings': {
      const look = state.look ?? { skin: 'photo', caseColor: 'white' };
      return {
        title: 'Settings', kind: 'list',
        items: [
          { key: 'shuffle', label: 'Shuffle', action: 'setting', setting: 'shuffle', value: SHUFFLE_LABEL[state.shuffle] },
          { key: 'repeat', label: 'Repeat', action: 'setting', setting: 'repeat', value: REPEAT_LABEL[state.repeat] ?? 'Off' },
          { key: 'backlight', label: 'Backlight', action: 'setting', setting: 'backlight', value: backlightLabel(state.settings.backlight) },
          { key: 'clicker', label: 'Clicker', action: 'setting', setting: 'clicker', value: state.settings.clicker ? 'On' : 'Off' },
          ...(state.devices ? [navigate('devices', 'Play On', { type: 'devices' })] : []),
          { key: 'style', label: 'Style', action: 'setting', setting: 'skin', value: SKIN_LABEL[look.skin] },
          // The case color only shows on the drawn style.
          ...(look.skin === 'drawn'
            ? [{ key: 'color', label: 'Color', action: 'setting', setting: 'caseColor', value: CASE_COLOR_LABEL[look.caseColor] }]
            : []),
          ...(state.sort ? [navigate('sort', 'Sort Order', { type: 'sort' })] : []),
          navigate('reset', 'Reset All Settings', { type: 'reset' }),
          navigate('about', 'About', { type: 'about' }),
        ],
      };
    }
    case 'devices': {
      const devices = state.devices ?? [];
      return {
        title: 'Play On', kind: 'list',
        items: devices.length
          ? devices.map(device => ({
            key: device.id, label: device.local ? 'This Kotty Player' : device.name, deviceId: device.id,
            action: device.restricted ? 'none' : 'setting', setting: 'device', check: Boolean(device.current),
          }))
          : [{ key: 'none', label: 'No Devices', action: 'none' }],
      };
    }
    case 'sort':
      return {
        title: 'Sort Order', kind: 'list',
        items: SORT_KEYS.map(([key, label]) => ({
          key, label, action: 'setting', setting: 'sort', sortKey: key, value: SORT_LABEL[Boolean(state.sort?.[key])],
        })),
      };
    case 'reset':
      return {
        title: 'Reset All', kind: 'list',
        items: [
          { key: 'cancel', label: 'Cancel', action: 'back' },
          { key: 'reset', label: 'Reset', action: 'reset' },
        ],
      };
    case 'about':
      return { title: 'About', kind: 'about', items: [] };
    case 'now-playing':
      return { title: 'Now Playing', kind: 'now-playing', items: [] };
    default:
      return { title: 'Kotty Player', kind: 'list', items: [] };
  }
}

/** Song ids of the playable rows, in display order: the queue for a selection. */
export const queueOf = screen => screen.items.filter(item => item.action === 'play').map(item => item.songId);

/**
 * Index to highlight after a screen is rebuilt. Keeps the same entity (by key)
 * even if sorting moved it; otherwise keeps the old row, clamped to the list.
 */
export function restoreSelection(items, selectedKey, previousIndex) {
  const byKey = items.findIndex(item => item.key === selectedKey);
  if (byKey >= 0) return byKey;
  return Math.max(0, Math.min(previousIndex, items.length - 1));
}

/** True when the playing queue is exactly this screen's queue. */
export function sameQueue(a, b) {
  return a.length > 0 && a.length === b.length && a.every((id, index) => id === b[index]);
}

/** First visible row so that `selected` stays on screen, scrolling minimally. */
export function visibleWindow(first, selected, count) {
  const maxFirst = Math.max(0, count - VISIBLE_ROWS);
  let next = Math.min(Math.max(0, first), maxFirst);
  if (selected < next) next = selected;
  if (selected >= next + VISIBLE_ROWS) next = selected - VISIBLE_ROWS + 1;
  return Math.min(Math.max(0, next), maxFirst);
}
