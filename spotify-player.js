export function store(value) {
  const listeners = new Set();
  return { subscribe(fn) { listeners.add(fn); fn(value); return () => listeners.delete(fn); },
    set(next) { value = next; listeners.forEach(fn => fn(value)); }, get: () => value };
}
export function toCatalog(playlist, rows) {
  const songs = new Map(), artists = new Map();
  for (const row of rows) {
    const track = row.item ?? row.track;
    const episode = track?.type === 'episode';
    const supported = track?.type === 'track' || episode;
    const prefix = episode ? 'spotify:episode:' : 'spotify:track:';
    if (!supported || row.is_local || track.is_local || track.is_playable === false || !track.uri?.startsWith(prefix)) continue;
    if (songs.has(track.uri)) continue;
    // The original iPod has Songs/Artists, so episodes share those menus.
    const people = episode ? [{ id: `show:${track.show?.id || track.id || track.uri}`,
      name: track.show?.name || track.show?.publisher || 'Podcast' }] : (track.artists || []);
    songs.set(track.uri, { id: track.uri, name: track.name, artistName: people.map(a => a.name).join(', '),
      artistIds: people.map(a => a.id), albumName: (episode ? track.show?.publisher || track.show?.name || 'Podcast' : track.album?.name) || '', durationInMillis: track.duration_ms,
      mediaType: track.type, url: track.external_urls?.spotify || '' });
    for (const person of people) {
      if (!artists.has(person.id)) artists.set(person.id, { id: person.id, name: person.name, songIds: [] });
      artists.get(person.id).songIds.push(track.uri);
    }
  }
  return { songs: [...songs.values()], artists: [...artists.values()],
    playlists: [{ id: playlist.id, name: playlist.name, songIds: [...songs.keys()], trackCount: songs.size,
      url: playlist.external_urls?.spotify || '', curatorName: playlist.owner?.display_name || 'Spotify' }] };
}
// Spotify Connect: the iPod can play on this page (the Web Playback SDK
// device, deviceId) or on another device of the account (a phone, a computer,
// an Echo). While another device plays, commands go through the Web API and
// the state is read from GET me/player every second, because the SDK only
// reports its own playback.
const REMOTE_POLL_MS = 1000, HIDDEN_POLL_MS = 5000;
const REPEAT_CODES = { off: 0, context: 1, track: 2 };
/** Web API player state as an SDK-like snapshot (the shape sync() expects). */
export function remoteSnapshot(data, nextTracks = []) {
  const item = data?.item;
  if (!item?.uri) return null;
  return { paused: !data.is_playing, position: data.progress_ms ?? 0, duration: item.duration_ms ?? 0,
    shuffle: Boolean(data.shuffle_state), repeat_mode: REPEAT_CODES[data.repeat_state] ?? 0,
    track_window: { current_track: { uri: item.uri, name: item.name, duration_ms: item.duration_ms, linked_from: item.linked_from,
      artists: item.artists ?? (item.show ? [{ name: item.show.name }] : []), album: item.album ?? { name: item.show?.publisher ?? '' } },
      next_tracks: nextTracks } };
}
/**
 * @param {object} options
 * @param {string} [options.name] this page's device name: other devices with it
 *   are stale registrations of earlier tabs and are left out of devices().
 * @param {string[]} [options.staleNames] earlier names of this page's device, left out too.
 * @param {(device: object) => void} [options.onDevice] called when playback
 *   moves to another device (from the iPod or from another app).
 */
export function playbackAdapter(player, deviceId, api, report, { name: localName, staleNames = [], onDevice } = {}) {
  const adapter = {};
  for (const [name, value] of Object.entries({ isPlaying: false, currentPlaybackTime: 0, currentPlaybackDuration: 0,
    hasLoadedItem: false, shuffleMode: false, repeatMode: 'none', volume: .5, currentItemIndex: 0, queuePosition: 0,
    // A track that plays but is not in the iPod's queue (picked in another app,
    // or found at start-up): { name, artistName, albumName }, or null.
    outsideItem: null })) adapter[name] = store(value);
  // windowEnd: queue index of the last track Spotify was given (the whole queue
  // for a playlist context, or the end of the 100-URI window).
  let queue = [], state = null, updated = 0, catalogPlaylists = [], context, pendingSelection, windowEnd = -1;
  let songs = new Map(); // catalog songs by id, to recognize relinked tracks
  async function safely(action) {
    try { return await action(); } catch (error) { report(error.message || 'Falló el control de Spotify.'); throw error; }
  }
  // target: the device that plays. remote(): it is not this page.
  let target = deviceId, poll = 0, lastUri = null, nextTracks = [], supportsVolume = true;
  // adopted: the queue describes playback that was already going on (found at
  // start-up), not one the iPod started, so leaving it must not stop Spotify.
  let adopted = false;
  const remote = () => target !== deviceId;
  const command = (path, body, method = 'PUT') => safely(() => api(`me/player/${path}${path.includes('?') ? '&' : '?'}device_id=${encodeURIComponent(target)}`,
    { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
  // The same controls for this page (SDK) and for another device (Web API).
  const control = {
    pause: () => remote() ? command('pause') : safely(() => player.pause()),
    resume: () => remote() ? command('play') : safely(() => player.resume()),
    seek: ms => remote() ? command(`seek?position_ms=${Math.round(ms)}`) : safely(() => player.seek(ms)),
    next: () => remote() ? command('next', undefined, 'POST') : safely(() => player.nextTrack()),
    previous: () => remote() ? command('previous', undefined, 'POST') : safely(() => player.previousTrack()),
    volume: value => remote() ? command(`volume?volume_percent=${Math.round(value * 100)}`) : safely(() => player.setVolume(value)),
  };
  // Spotify may relink a catalog URI to a market-specific version while playing.
  // The SDK then reports the relinked URI and usually keeps the requested one in
  // linked_from. When linked_from is missing (seen when playing a list of URIs),
  // the track is recognized by name and duration instead.
  const playingUris = snapshot => {
    const track = snapshot?.track_window?.current_track;
    return [track?.uri, track?.linked_from?.uri].filter(Boolean);
  };
  const sameRecording = (track, id) => {
    const song = songs.get(id);
    return Boolean(song && track?.name && track.name === song.name &&
      Math.abs((track.duration_ms ?? NaN) - song.durationInMillis) <= 2000);
  };
  const matches = (track, id) => track?.uri === id || track?.linked_from?.uri === id || sameRecording(track, id);
  const reportsTrack = (snapshot, id) => matches(snapshot?.track_window?.current_track, id);
  function queueIndex(snapshot) {
    const exact = playingUris(snapshot).map(uri => queue.indexOf(uri)).find(position => position >= 0);
    if (exact !== undefined) return exact;
    // Relinked without linked_from: the closest match to the current row wins.
    const track = snapshot?.track_window?.current_track, current = adapter.currentItemIndex.get();
    let best = -1;
    queue.forEach((id, position) => {
      if (sameRecording(track, id) && (best < 0 || Math.abs(position - current) < Math.abs(best - current))) best = position;
    });
    if (best >= 0) console.info(`[iPod] Spotify reprodujo ${track.uri} en lugar de ${queue[best]} (relinking sin linked_from).`);
    return best;
  }
  const inQueue = track => queue.some(id => matches(track, id));
  // Spotify does not stop when the tracks it was given run out: with Autoplay
  // on, it continues with recommendations ("Basada en <playlist>"). When the
  // previous track was the last of ours (nothing of the queue left in
  // next_tracks, which also holds with shuffle), either send the next 100-URI
  // window or stop, as the iPod does at the end of a list.
  function leftQueue(previous, next) {
    if (!adapter.hasLoadedItem.get()) return; // already stopped, or nothing loaded yet
    const previousIndex = queueIndex(previous);
    const finished = previousIndex >= 0 && !(previous.track_window?.next_tracks ?? []).some(inQueue);
    if (!finished) {
      // Picked in another app: show it on the iPod as a track outside the playlists.
      adopted = true;
      report('La reproducción cambió fuera de esta playlist. Selecciona otra canción en el iPod para volver a ella.');
      showOutside(next);
      return;
    }
    const following = previousIndex + 1;
    if (!next.shuffle && previousIndex === windowEnd && following < queue.length) {
      adapter.changeToQueueItem(queue[following], following).catch(() => {});
      return;
    }
    adapter.isPlaying.set(false); adapter.hasLoadedItem.set(false);
    control.pause().catch(() => {});
  }
  function settlePending() {
    if (!pendingSelection) return;
    clearTimeout(pendingSelection.timer);
    pendingSelection.resolve(null);
    pendingSelection = null;
  }
  // The track plays outside the queue: the iPod still shows it (Now Playing,
  // "Outside your playlists") and its controls keep working, but nothing is
  // stopped, since the iPod did not start it.
  function showOutside(next) {
    const track = next.track_window?.current_track;
    adapter.hasLoadedItem.set(false);
    adapter.outsideItem.set({ name: track?.name || 'Unknown',
      artistName: (track?.artists ?? []).map(artist => artist.name).filter(Boolean).join(', '),
      albumName: track?.album?.name || '' });
    adapter.currentPlaybackTime.set(next.position / 1000); adapter.currentPlaybackDuration.set(next.duration / 1000);
    adapter.isPlaying.set(!next.paused);
    adapter.shuffleMode.set(next.shuffle); adapter.repeatMode.set(['none', 'all', 'one'][next.repeat_mode] || 'none');
  }
  function sync(next) {
    // Player API acknowledgement can arrive before the SDK leaves the old track.
    if (pendingSelection && !reportsTrack(next, pendingSelection.id)) return;
    const previous = state;
    state = next; updated = Date.now();
    if (!next) { adapter.isPlaying.set(false); return; }
    const index = queueIndex(next);
    if (index < 0) { if (adopted) showOutside(next); else leftQueue(previous, next); return; }
    adapter.outsideItem.set(null);
    adapter.currentItemIndex.set(index); adapter.queuePosition.set(index);
    adapter.currentPlaybackTime.set(next.position / 1000); adapter.currentPlaybackDuration.set(next.duration / 1000);
    adapter.hasLoadedItem.set(true); adapter.isPlaying.set(!next.paused);
    adapter.shuffleMode.set(next.shuffle); adapter.repeatMode.set(['none', 'all', 'one'][next.repeat_mode] || 'none');
    if (pendingSelection && reportsTrack(next, pendingSelection.id)) {
      const request = pendingSelection;
      pendingSelection = null;
      clearTimeout(request.timer);
      request.resolve(null);
    }
  }
  // Follow playback that moved to another device; back on this page, the SDK
  // events take over again.
  function follow(device) {
    target = device.id; lastUri = null;
    supportsVolume = device.supports_volume !== false;
    onDevice?.(device);
    schedule();
  }
  async function pollRemote() {
    if (!remote()) return;
    let data;
    try { data = await api('me/player?additional_types=episode'); } catch { return; }
    if (!remote()) return;
    if (data?.device?.id && data.device.id !== target) return follow(data.device);
    if (data?.device) supportsVolume = data.device.supports_volume !== false;
    if (data?.device?.volume_percent != null) adapter.volume.set(data.device.volume_percent / 100);
    const uri = data?.item?.uri;
    // next_tracks (used to tell the end of the list) only changes with the track.
    if (uri && uri !== lastUri) {
      lastUri = uri;
      try { nextTracks = (await api('me/player/queue'))?.queue ?? []; } catch { nextTracks = []; }
      if (!remote()) return;
    }
    sync(remoteSnapshot(data, nextTracks));
  }
  function schedule() {
    clearTimeout(poll);
    if (!remote()) return;
    poll = setTimeout(async () => { await pollRemote(); schedule(); },
      globalThis.document?.hidden ? HIDDEN_POLL_MS : REMOTE_POLL_MS);
  }
  // When this page stops playing, another app may have moved playback away.
  async function checkElsewhere() {
    try {
      const data = await api('me/player?additional_types=episode');
      if (!remote() && data?.device?.id && data.device.id !== deviceId) { follow(data.device); pollRemote(); }
    } catch {}
  }
  const onLocalState = next => {
    if (remote()) return; // this page is not the one playing
    if (!next && adapter.hasLoadedItem.get()) checkElsewhere();
    sync(next);
  };
  player.addListener('player_state_changed', onLocalState);
  const timer = setInterval(() => {
    if (state && !state.paused && adapter.isPlaying.get()) adapter.currentPlaybackTime.set(Math.min(state.duration, state.position + Date.now() - updated) / 1000);
  }, 500);
  Object.assign(adapter, {
    setCatalog(catalog) { catalogPlaylists = catalog.playlists; songs = new Map((catalog.songs ?? []).map(song => [song.id, song])); },
    async setQueue(ids) {
      queue = [...ids]; adopted = false;
      // Play from the native playlist only when the queue is that playlist in
      // its own order; otherwise Spotify would continue in a different order.
      context = catalogPlaylists.find(playlist => playlist.nativeContext !== false && playlist.songIds.length === queue.length &&
        playlist.songIds.every((id, index) => id === queue[index]));
    },
    async changeToQueueItem(id, index) {
      if (queue[index] !== id) throw new Error('Canción fuera de la cola.');
      // The iPod subscribes to currentItemIndex before this call and immediately
      // receives the previous queue's index. Publish the requested row right away;
      // sync() replaces it once the SDK reports the actual track.
      adapter.currentItemIndex.set(index); adapter.queuePosition.set(index);
      if (pendingSelection) {
        clearTimeout(pendingSelection.timer);
        pendingSelection.resolve(new Error('La selección fue sustituida por otra canción.'));
      }
      const request = { id };
      const acknowledgement = new Promise(resolve => { request.resolve = resolve; });
      request.timer = setTimeout(() => {
        if (pendingSelection === request) pendingSelection = null;
        request.resolve(new Error('Spotify no confirmó la pista seleccionada. Vuelve a pulsar Play.'));
      }, 15000);
      pendingSelection = request;
      try {
        if (context) {
          windowEnd = queue.length - 1;
          await command('play', { context_uri: `spotify:playlist:${context.id}`, offset: { uri: id } });
        } else {
          // Keep the full logical menu queue, but submit only a bounded window.
          // Spotify's offset is relative to the submitted URIs, not the menu.
          const start = Math.max(0, Math.min(index, queue.length - 100));
          const uris = queue.slice(start, start + 100);
          windowEnd = start + uris.length - 1;
          await command('play', { uris, offset: { position: index - start } });
        }
        if (remote()) pollRemote();
        else if (pendingSelection === request && player.getCurrentState) {
          const snapshot = await player.getCurrentState();
          if (pendingSelection === request && reportsTrack(snapshot, id)) sync(snapshot);
        }
        const error = await acknowledgement;
        if (error) { report(error.message); throw error; }
      } finally {
        clearTimeout(request.timer);
        if (pendingSelection === request) pendingSelection = null;
      }
    },
    resume: () => adapter.isPlaying.get() ? Promise.resolve() : control.resume(),
    pause: () => control.pause(),
    seekToTime: seconds => control.seek(Math.max(0, seconds * 1000)),
    // A skip replaces any selection still waiting for Spotify's confirmation;
    // otherwise sync() would keep ignoring the new track and the screen would freeze.
    skipToNextItem: () => { settlePending(); return control.next(); },
    skipToPreviousItem: () => { settlePending(); return control.previous(); },
    async setShuffle(value) { if (adapter.shuffleMode.get() === Boolean(value)) return; await command(`shuffle?state=${Boolean(value)}`); adapter.shuffleMode.set(Boolean(value)); },
    async setRepeatMode(value) { const mode = { none: 'off', all: 'context', one: 'track' }[value];
      if (!mode) throw new Error('Modo de repetición no válido.');
      if (adapter.repeatMode.get() === value) return;
      await command(`repeat?state=${mode}`); adapter.repeatMode.set(value); },
    async setVolume(value) {
      if (adapter.volume.get() === value || (remote() && !supportsVolume)) return;
      await control.volume(value); adapter.volume.set(value);
    },
    /** The account's Spotify Connect devices, this page first. */
    async devices() {
      const list = (await safely(() => api('me/player/devices')))?.devices ?? [];
      return list
        .filter(device => device.id === deviceId || ((!localName || device.name !== localName) && !staleNames.includes(device.name)))
        .map(device => ({ id: device.id, name: device.name, type: device.type, local: device.id === deviceId,
          current: device.id === target, restricted: Boolean(device.is_restricted), supportsVolume: device.supports_volume !== false }))
        .sort((a, b) => b.local - a.local);
    },
    /** Id of the device that plays now. */
    currentDevice: () => target,
    /** Moves playback to another device; it keeps playing if it was. */
    async setDevice(id, { supportsVolume: volume = true } = {}) {
      if (!id || id === target) return;
      const wasPlaying = adapter.isPlaying.get();
      settlePending();
      try {
        await api('me/player', { method: 'PUT', body: JSON.stringify({ device_ids: [id], play: wasPlaying }) });
      } catch (error) {
        // Nothing playing yet (404): the next play command goes to the device anyway.
        if (error.status !== 404) { report(error.message || 'Spotify no pudo cambiar de dispositivo.'); throw error; }
      }
      target = id; lastUri = null; supportsVolume = volume;
      if (remote()) { schedule(); pollRemote(); }
      else {
        clearTimeout(poll);
        const snapshot = await player.getCurrentState?.();
        if (snapshot && !remote()) sync(snapshot);
      }
    },
    /** What the account is playing now (GET me/player), or null. */
    async currentPlayback() {
      try { return await api('me/player?additional_types=episode'); } catch { return null; }
    },
    /**
     * Takes over playback already going on in another device (found at
     * start-up): the iPod follows that device and shows the track, without
     * restarting it. ids: the queue it belongs to (a playlist or Songs).
     */
    async adopt(ids, device) {
      queue = [...(ids ?? [])]; adopted = true; windowEnd = -1;
      context = catalogPlaylists.find(playlist => playlist.nativeContext !== false && playlist.songIds.length === queue.length &&
        playlist.songIds.every((id, index) => id === queue[index]));
      if (device?.id && device.id !== target) {
        target = device.id; lastUri = null; supportsVolume = device.supports_volume !== false;
        schedule();
      }
      await pollRemote();
    },
    /** Reads the other device's state now (instead of waiting for the next poll). */
    refreshRemote: () => pollRemote(),
    async clearQueue() {
      const shouldPause = adapter.hasLoadedItem.get();
      if (pendingSelection) {
        clearTimeout(pendingSelection.timer);
        pendingSelection.resolve(new Error('Se vació la cola de reproducción.'));
        pendingSelection = null;
      }
      queue = []; state = null; windowEnd = -1; adopted = false;
      adapter.outsideItem.set(null);
      try { if (shouldPause) await control.pause(); }
      finally { adapter.isPlaying.set(false); adapter.hasLoadedItem.set(false); }
    },
    dispose() { if (pendingSelection) { clearTimeout(pendingSelection.timer); pendingSelection.resolve(new Error('Se desconectó el reproductor.')); pendingSelection = null; } clearInterval(timer); clearTimeout(poll); target = deviceId; player.removeListener('player_state_changed', onLocalState); },
  });
  return adapter;
}
export function loadSdk() {
  if (window.Spotify?.Player) return Promise.resolve(window.Spotify);
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Spotify tardó demasiado en cargar. Comprueba conexión o bloqueadores.')), 20000);
    window.onSpotifyWebPlaybackSDKReady = () => { clearTimeout(timeout); resolve(window.Spotify); };
    const script = document.createElement('script'); script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.onerror = () => { clearTimeout(timeout); reject(new Error('No se pudo cargar el reproductor de Spotify.')); };
    document.head.append(script);
  });
}
// Spotify streams encrypted audio, so the browser must expose a DRM key system
// (Widevine in Chrome/Firefox/Edge, FairPlay in Safari, PlayReady in Edge).
// Embedded browsers and some private modes do not, and the SDK only reports
// "Failed to initialize player".
const KEY_SYSTEMS = ['com.widevine.alpha', 'com.apple.fps.1_0', 'com.apple.fps', 'com.microsoft.playready'];
export async function drmSupported(nav = globalThis.navigator) {
  if (typeof nav?.requestMediaKeySystemAccess !== 'function') return false;
  const config = [{ audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }] }];
  for (const system of KEY_SYSTEMS) {
    try { await nav.requestMediaKeySystemAccess(system, config); return true; } catch {}
  }
  return false;
}
export const DRM_MESSAGE = 'Este navegador no puede reproducir audio protegido de Spotify (DRM). ' +
  'Abre la página en Chrome, Edge, Firefox o Safari, fuera de navegadores integrados en otras apps o modos privados.';
export async function describeInitializationError(message, nav) {
  return await drmSupported(nav) ? `Spotify: ${message}` : DRM_MESSAGE;
}
