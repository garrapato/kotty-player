// Internet radio for the iPod: client of the radio-browser-mcp web API
// (music.kotty.ai) and the data of the iPod's Radio menu.
//
// The iPod asks for a list when it opens it (event player-radio-open); this
// module loads it and republishes kotty.radio. Stations are queued by the iPod
// as 'radio:<stationuuid>' and played by radio-player.js.
//
// Lists are kept as the server sends them (most popular first). The panel's
// Radio settings (radio-settings.js) cut and order them when they are
// published, so changing them needs no request, except a larger size.

import { defaults as RADIO_DEFAULTS, normalizeRadioSettings } from './radio-settings.js';

export const DEFAULT_RADIO_API = 'https://music.kotty.ai';
/** localStorage key to point one browser at another server (development). */
export const RADIO_API_KEY = 'kotty-player.radio.api';
const MIN_STATIONS = { genres: 30, countries: 10, languages: 10 };
// Facets are fetched once, generously, and cut to the chosen size on publish.
const FACET_LIMIT = { genres: 150, countries: 300, languages: 120, artists: 500 };
const FACET_ENDPOINT = { genres: 'tags', countries: 'countries', languages: 'languages', artists: 'artists' };
const FACET_PREFIX = { genres: 'genre', countries: 'country', languages: 'language', artists: 'artist' };

export class RadioError extends Error {
  constructor(code, message, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/**
 * Base URL of the radio server, first match wins: this browser's localStorage
 * override (development), the deployment's <meta name="kotty-radio-api">
 * (RADIO_API at build time), or the default server.
 */
export function radioApiBase(storage = globalThis.localStorage, doc = globalThis.document) {
  let value = null;
  try { value = storage?.getItem(RADIO_API_KEY); } catch { /* storage blocked */ }
  value ||= doc?.querySelector?.('meta[name="kotty-radio-api"]')?.content?.trim();
  return (value || DEFAULT_RADIO_API).replace(/\/+$/, '');
}

/**
 * @param {string} base  e.g. https://music.kotty.ai
 */
export function createRadioApi(base, { fetch = globalThis.fetch.bind(globalThis), timeoutMs = 10000 } = {}) {
  async function request(path, { method = 'GET', body, token, keepalive } = {}) {
    let res;
    try {
      res = await fetch(`${base}/api/v1/${path}`, {
        method,
        headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(timeoutMs),
        keepalive,
      });
    } catch (error) {
      throw new RadioError(error.name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK', 'No se pudo contactar con el servidor de radio.');
    }
    let data = null;
    try { data = await res.json(); } catch { /* empty or not JSON */ }
    if (!res.ok) {
      const code = data?.error?.code || `HTTP_${res.status}`;
      throw new RadioError(code, describeError(code, data?.error?.message), res.status);
    }
    return data;
  }

  return {
    base,
    /** @param {'genres'|'countries'|'languages'|'artists'} kind */
    facet: kind => request(`${FACET_ENDPOINT[kind]}?limit=${FACET_LIMIT[kind]}`).then(data => data[FACET_ENDPOINT[kind]] ?? []),
    /**
     * @param {string} key  'top', 'random', 'genre:rock', 'country:AR', 'language:spanish', 'artist:Soda Stereo'
     * @param {number} [limit]
     */
    stations: (key, limit) => {
      const { path, query } = stationRequest(key, limit);
      return request(`${path}?${new URLSearchParams(query)}`).then(data => data.stations ?? []);
    },
    /** Totals of the radio directory, for About: { stations, countries, languages, tags }. */
    stats: () => request('stats'),
    /** Starts a session: { sessionId, token, listenUrl, station }. */
    play: id => request('play', { method: 'POST', body: { id } }),
    status: session => request(`sessions/${session.sessionId}`, { token: session.token }),
    // keepalive: the stop still goes out if the page is closing.
    stop: session => request(`sessions/${session.sessionId}`, { method: 'DELETE', token: session.token, keepalive: true }),
  };
}

function describeError(code, message) {
  switch (code) {
    case 'RATE_LIMITED': return 'Demasiadas peticiones a la radio; espera un momento.';
    case 'NOT_FOUND': return 'La emisora ya no existe.';
    case 'NO_STREAM_URL':
    case 'UNSAFE_UPSTREAM':
    case 'HLS_REQUIRES_FFMPEG': return 'Esta emisora no se puede reproducir.';
    case 'SESSION_LIMIT': return 'El servidor de radio está lleno; inténtalo más tarde.';
    case 'FORBIDDEN': return 'El servidor de radio no acepta peticiones desde esta página (origen no permitido).';
    default: return message || 'El servidor de radio no respondió.';
  }
}

/**
 * API path and query of a station list key. Artists use the server's
 * recommendations (stations like the artist; it returns at most 20).
 */
export function stationRequest(key, size = RADIO_DEFAULTS.limit) {
  const limit = String(size);
  const stations = query => ({ path: 'stations', query });
  if (key === 'top') return stations({ order: 'clickcount', limit });
  if (key === 'random') return stations({ order: 'random', limit });
  const [kind, ...rest] = key.split(':');
  const value = rest.join(':');
  if (kind === 'genre') return stations({ tag: value, order: 'clickcount', limit });
  if (kind === 'country') return stations({ countryCode: value, order: 'clickcount', limit });
  if (kind === 'language') return stations({ language: value, order: 'clickcount', limit });
  if (kind === 'artist') return { path: 'recommend', query: { artist: value, limit } };
  throw new RadioError('INVALID_ARGUMENT', `Lista de radio desconocida: ${key}`);
}

const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true });
const capitalize = text => text ? text[0].toLocaleUpperCase('es') + text.slice(1) : text;

/** API facet rows -> iPod entries ({ id: station list key, name }), in the server's order. */
export function toFacetEntries(kind, rows) {
  return rows
    .filter(row => kind === 'artists' || (row.stations >= MIN_STATIONS[kind] && (kind !== 'countries' || /^[A-Z]{2}$/.test(row.code ?? ''))))
    .map(row => ({ id: `${FACET_PREFIX[kind]}:${kind === 'countries' ? row.code : row.name}`, name: capitalize(row.name) }));
}

/**
 * Applies the Radio settings to a loaded list: the first `limit` rows (the
 * most popular), A–Z if asked. Shuffle Stations is never sorted. Loading and
 * error values pass through.
 */
export function arrangeRows(rows, { limit, order }, { sortable = true } = {}) {
  if (!Array.isArray(rows)) return rows;
  const cut = rows.slice(0, limit);
  return sortable && order === 'alphabetical' ? cut.sort((a, b) => collator.compare(a.name, b.name)) : cut;
}

/** API stations -> iPod rows: { id: 'radio:<uuid>', name, detail }. */
export function toStationRows(stations) {
  return stations.map(station => ({
    id: `radio:${station.id}`,
    name: station.name,
    detail: [station.country, capitalize(station.tags?.[0] ?? '')].filter(Boolean).join(' · '),
  }));
}

/**
 * Data of the Radio menu. `open(route)` loads what the iPod asks for and
 * publishes a fresh object to `publish` (the page assigns it to kotty.radio).
 * `configure(settings)` applies new Radio settings to every list.
 */
export function createRadioMenu({ api, publish, onError = () => {}, settings: initial }) {
  let settings = normalizeRadioSettings(initial);
  // Lists as loaded: null = loading, { error } = failed, an array = rows.
  const lists = { genres: null, countries: null, languages: null, artists: null };
  const stations = {};
  // Size asked for each station list, to know if a larger size needs a reload.
  const requested = {};
  const pending = new Set();

  const view = () => ({
    ...Object.fromEntries(Object.entries(lists).map(([kind, rows]) => [kind, arrangeRows(rows, settings)])),
    stations: Object.fromEntries(Object.entries(stations).map(([key, rows]) =>
      [key, arrangeRows(rows, settings, { sortable: key !== 'random' })])),
  });
  const emit = () => publish(view());

  async function load(key, task, assign) {
    if (pending.has(key)) return;
    pending.add(key);
    try {
      assign(await task());
    } catch (error) {
      assign({ error: error.code === 'TIMEOUT' || error.code === 'NETWORK' ? 'No Connection' : 'Unavailable' });
      onError(error);
    } finally {
      pending.delete(key);
      emit();
    }
  }

  function loadStations(key) {
    const limit = settings.limit;
    return load(`stations:${key}`, () => api.stations(key, limit), value => {
      stations[key] = Array.isArray(value) ? toStationRows(value) : value;
      requested[key] = limit;
    });
  }

  return {
    get state() { return view(); },
    get settings() { return { ...settings }; },
    /** @param {{ type: 'radio-list' | 'radio-stations', id: string }} route */
    open(route) {
      if (route.type === 'radio-list' && route.id in FACET_ENDPOINT) {
        if (Array.isArray(lists[route.id])) return Promise.resolve();
        lists[route.id] = null; emit();
        return load(route.id, () => api.facet(route.id), value => {
          lists[route.id] = Array.isArray(value) ? toFacetEntries(route.id, value) : value;
        });
      }
      if (route.type === 'radio-stations') {
        // Shuffle Stations draws new stations each time; other lists are kept.
        if (route.id !== 'random' && Array.isArray(stations[route.id])) return Promise.resolve();
        stations[route.id] = null; emit();
        return loadStations(route.id);
      }
      return Promise.resolve();
    },
    /**
     * New size or order: published at once. A station list loaded with a
     * smaller size that was full (there may be more) reloads in the
     * background, keeping its rows meanwhile.
     */
    configure(next) {
      settings = normalizeRadioSettings(next);
      emit();
      const reload = Object.keys(stations).filter(key => Array.isArray(stations[key])
        && settings.limit > requested[key] && stations[key].length >= requested[key]);
      return Promise.all(reload.map(loadStations));
    },
    publish: emit,
  };
}
