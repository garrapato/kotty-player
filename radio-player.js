// Playback adapters for internet radio.
//
// createRadioPlayer: plays 'radio:<uuid>' queues through the radio server.
// Each selection starts a session (POST /play) and an <audio> element plays
// its MP3 stream (/listen/…): plain HTTP, so on iOS it keeps playing in the
// background and on the lock screen. Live radio has no duration and cannot
// seek; the current title comes from the session API every few seconds.
// isBuffering is true from the selection until audio flows, and again while
// the stream stalls.
//
// combinePlayback: one adapter for the iPod that routes each queue to the
// radio player or to Spotify, pausing the other one.
//
// Both follow the adapter contract of the iPod (docs/developer, §6).

export function store(value) {
  const listeners = new Set();
  return { subscribe(fn) { listeners.add(fn); fn(value); return () => listeners.delete(fn); },
    set(next) { value = next; listeners.forEach(fn => fn(value)); }, get: () => value };
}

export const RADIO_PREFIX = 'radio:';
export const isRadioQueue = ids => ids.length > 0 && ids.every(id => String(id).startsWith(RADIO_PREFIX));

// 0.05 s of silence (MP3, 418 bytes): played once within a user gesture so
// iOS lets this <audio> element start streams later without one.
const SILENCE = 'data:audio/mpeg;base64,//NAxAAAAANIAAAAAExBTUU0LjBVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEWwAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FNC4wVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==';

/**
 * False where the page cannot change the volume: on iOS (Safari, and Chrome,
 * which uses the same engine) audio.volume ignores writes and always reads 1;
 * only the device buttons change it.
 */
export function canSetVolume(audio) {
  try {
    const before = audio.volume;
    audio.volume = before === 0.5 ? 0.25 : 0.5;
    const changed = audio.volume !== before;
    audio.volume = before;
    return changed;
  } catch { return false; }
}

export function createRadioPlayer({ api, audio = new Audio(), onError = () => {}, pollMs = 15000,
  random = Math.random, timers = globalThis } = {}) {
  const player = {
    isPlaying: store(false),
    currentPlaybackTime: store(0),
    currentPlaybackDuration: store(0),
    hasLoadedItem: store(false),
    shuffleMode: store(false),
    repeatMode: store('none'),
    volume: store(audio.volume ?? 1),
    volumeFixed: store(!canSetVolume(audio)),
    currentItemIndex: store(0),
    queuePosition: store(0),
    isLive: store(true),
    liveTitle: store(null),
    isBuffering: store(false),
  };

  let queue = [];
  let index = 0;
  let session = null;   // { sessionId, token, listenUrl }
  let request = 0;      // newer selections make older ones stale
  let unlocked = false;
  let retried = false;  // one reconnect with a new session after a stream error
  let clock = 0, poll = 0;

  const stopClock = () => { timers.clearInterval(clock); clock = 0; };
  function startClock() {
    stopClock();
    clock = timers.setInterval(() => player.currentPlaybackTime.set(player.currentPlaybackTime.get() + 1), 1000);
  }
  function startPolling(current) {
    timers.clearInterval(poll);
    const update = () => api.status(current).then(data => {
      if (session === current) player.liveTitle.set(data?.title || null);
    }).catch(() => {});
    timers.setTimeout(update, 3000);
    poll = timers.setInterval(update, pollMs);
  }
  function release(current) {
    if (current) api.stop(current).catch(() => {});
  }
  function detach() {
    audio.pause?.();
    audio.removeAttribute?.('src');
    audio.load?.();
  }

  async function play() {
    try {
      await audio.play();
    } catch (error) {
      player.isPlaying.set(false);
      player.isBuffering.set(false);
      onError(error.name === 'NotAllowedError'
        ? new Error('El navegador bloqueó el audio. Toca el iPod y vuelve a pulsar Play.') : error);
    }
  }

  // Starts station queue[i] with a new session.
  async function start(i) {
    const mine = ++request;
    index = i;
    const id = queue[i];
    player.currentItemIndex.set(i);
    player.queuePosition.set(i);
    player.hasLoadedItem.set(true);
    player.currentPlaybackTime.set(0);
    player.liveTitle.set(null);
    player.isBuffering.set(true);
    const previous = session;
    session = null;
    timers.clearInterval(poll);
    stopClock();
    detach();
    release(previous);
    let next;
    try {
      next = await api.play(id.slice(RADIO_PREFIX.length));
    } catch (error) {
      if (mine === request) { player.isPlaying.set(false); player.isBuffering.set(false); onError(error); }
      return;
    }
    if (mine !== request) { release(next); return; }
    session = next;
    retried = false;
    audio.src = next.listenUrl;
    startPolling(next);
    await play();
  }

  async function step(direction) {
    if (!queue.length) return;
    let next;
    if (player.shuffleMode.get() && queue.length > 1) {
      do next = Math.floor(random() * queue.length); while (next === index);
    } else {
      next = (index + direction + queue.length) % queue.length;
    }
    return start(next);
  }

  const listeners = {
    playing: () => { player.isPlaying.set(true); player.isBuffering.set(false); startClock(); },
    pause: () => { player.isPlaying.set(false); player.isBuffering.set(false); stopClock(); },
    // The stream stalled (slow network or station): show it and stop the listening clock.
    waiting: () => {
      if (!session || !player.isPlaying.get()) return;
      player.isBuffering.set(true);
      stopClock();
    },
    error: () => {
      if (!session || !audio.getAttribute?.('src') || audio.getAttribute('src') === SILENCE) return;
      stopClock();
      // The session may have expired while paused: try once with a new one.
      if (!retried) { retried = true; start(index); return; }
      player.isPlaying.set(false);
      player.isBuffering.set(false);
      onError(new Error('No se pudo reproducir la emisora.'));
    },
  };
  for (const [name, fn] of Object.entries(listeners)) audio.addEventListener(name, fn);

  return Object.assign(player, {
    /** Call within a user gesture (tap, click, key) before the first station: unlocks audio on iOS. */
    unlock() {
      if (unlocked || session) return;
      unlocked = true;
      audio.src = SILENCE;
      const done = () => { if (!session && audio.getAttribute?.('src') === SILENCE) detach(); };
      Promise.resolve(audio.play()).then(done, done);
    },
    setCatalog() {},
    async setQueue(ids) {
      if (!isRadioQueue(ids)) throw new Error('La radio solo reproduce emisoras.');
      queue = [...ids];
      index = 0;
    },
    async changeToQueueItem(id, i) {
      if (queue[i] !== id) throw new Error('La emisora no está en la cola.');
      await start(i);
    },
    async resume() {
      if (!player.hasLoadedItem.get() || player.isPlaying.get()) return;
      // Live: reconnect to the stream, at the live point.
      if (!session) return start(index);
      player.isBuffering.set(true);
      audio.src = session.listenUrl;
      await play();
    },
    async pause() {
      // Dropping the stream (not just pausing) frees the connection; resume reconnects live.
      detach();
      player.isPlaying.set(false);
      player.isBuffering.set(false);
      stopClock();
    },
    async seekToTime() {},
    skipToNextItem: () => step(1),
    skipToPreviousItem: () => step(-1),
    async setShuffle(value) { player.shuffleMode.set(Boolean(value)); },
    async setRepeatMode(value) {
      if (!['none', 'one', 'all'].includes(value)) throw new Error('Invalid repeat mode.');
      player.repeatMode.set(value);
    },
    async setVolume(value) {
      if (player.volumeFixed.get()) return;
      audio.volume = Math.min(1, Math.max(0, value)); player.volume.set(audio.volume);
    },
    async clearQueue() {
      request++;
      const current = session;
      session = null;
      timers.clearInterval(poll);
      stopClock();
      detach();
      release(current);
      queue = []; index = 0;
      player.isPlaying.set(false); player.hasLoadedItem.set(false); player.liveTitle.set(null);
      player.isBuffering.set(false);
      player.currentPlaybackTime.set(0);
    },
    dispose() {
      player.clearQueue();
      for (const [name, fn] of Object.entries(listeners)) audio.removeEventListener(name, fn);
    },
  });
}

// Stores of the contract; adapters that lack one get its default.
const FIELDS = {
  isPlaying: false, currentPlaybackTime: 0, currentPlaybackDuration: 0, hasLoadedItem: false,
  shuffleMode: false, repeatMode: 'none', volume: 1, volumeFixed: false, currentItemIndex: 0, queuePosition: 0,
  outsideItem: null, isLive: false, liveTitle: null, isBuffering: false,
};
const FORWARDED = ['changeToQueueItem', 'resume', 'pause', 'seekToTime', 'skipToNextItem', 'skipToPreviousItem',
  'setShuffle', 'setRepeatMode', 'setVolume'];

/**
 * One adapter for the iPod over the radio player and (once connected) the
 * Spotify adapter. setQueue picks the source from the ids: a radio queue
 * stops Spotify (pause) and a Spotify queue stops the radio. The stores
 * mirror the active source.
 */
export function combinePlayback(radio) {
  const out = Object.fromEntries(Object.entries(FIELDS).map(([name, value]) => [name, store(value)]));
  let spotify = null, active = null, catalog = null, unsubscribe = [];

  function use(target) {
    if (active === target) return;
    unsubscribe.forEach(fn => fn());
    active = target;
    unsubscribe = Object.keys(FIELDS).map(name => {
      if (target?.[name]) return target[name].subscribe(value => out[name].set(value));
      out[name].set(FIELDS[name]);
      return () => {};
    });
  }

  async function switchTo(target) {
    if (target === active) return;
    if (active === radio) await radio.clearQueue();
    else if (active) await active.pause().catch(() => {});
    use(target);
  }

  const combined = Object.assign(out, {
    /** The Spotify adapter once connected, or null after disconnecting. */
    setSpotify(adapter) {
      if (spotify === adapter) return;
      const wasActive = active && active === spotify;
      spotify = adapter;
      if (adapter && catalog) adapter.setCatalog?.(catalog);
      if (wasActive) use(adapter);
      else if (!active && adapter) use(adapter);
    },
    /** Spotify playback the iPod did not start (adopted at start-up): show it. */
    async useSpotify() { if (spotify) await switchTo(spotify); },
    setCatalog(next) { catalog = next; spotify?.setCatalog?.(next); },
    async setQueue(ids) {
      const target = isRadioQueue(ids) ? radio : spotify;
      if (!target) throw new Error('Conecta Spotify en el engrane para reproducir esta canción.');
      await switchTo(target);
      return target.setQueue(ids);
    },
    async clearQueue() { await active?.clearQueue(); },
    dispose() { unsubscribe.forEach(fn => fn()); radio.dispose(); },
  });
  for (const name of FORWARDED) combined[name] = (...args) => active?.[name](...args) ?? Promise.resolve();
  // Getters (Object.assign would copy their current value instead).
  Object.defineProperty(combined, 'active', { get: () => active });
  Object.defineProperty(combined, 'radio', { get: () => radio });
  return combined;
}
