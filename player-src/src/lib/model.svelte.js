// All iPod behavior lives here; the .svelte components only draw this state
// and forward input (wheel, buttons, keyboard) to these methods.

import { buildScreen, queueOf, restoreSelection, sameQueue, visibleWindow, VISIBLE_ROWS } from './menu.js';
import { songsById } from './catalog.js';
import { createQueueController } from './queue-controller.js';
import { loadSettings, saveSettings, DEFAULT_SETTINGS, BACKLIGHT_OPTIONS, REPEAT_ORDER, cycle } from './settings.js';
import { click } from './clicker.js';

export { VISIBLE_ROWS };
const VOLUME_STEP = 0.04;
const SCRUB_STEP_SECONDS = 3;
const SEEK_HOLD_STEP_SECONDS = 4;
const OVERLAY_TIMEOUT_MS = 2500;
export const CASE_COLORS = Object.freeze(['white', 'red', 'blue', 'orange', 'yellow', 'green', 'steel']);
export const DEFAULT_BOOT_MS = 2000;

// Stores mirrored from the playback adapter, with their component-side names.
const PLAYBACK_FIELDS = {
  isPlaying: 'isPlaying', currentPlaybackTime: 'time', currentPlaybackDuration: 'duration',
  hasLoadedItem: 'hasLoadedItem', shuffleMode: 'shuffle', repeatMode: 'repeat',
  volume: 'volume', currentItemIndex: 'index',
  // Optional: a track playing outside the queue ({ name, artistName, albumName }).
  outsideItem: 'outside',
  // Optional, live radio: no duration or seeking, and the title the station sends.
  isLive: 'live', liveTitle: 'liveTitle',
  // Optional: true where the page cannot change the volume (iOS); the wheel only shows a hint.
  volumeFixed: 'volumeFixed',
  // Optional: true while the stream loads or stalls; Now Playing shows "Buffering…".
  isBuffering: 'buffering',
};

/** Station rows of every loaded radio list, by id: Now Playing resolves radio queues here. */
function radioStations(radio) {
  const byId = new Map();
  for (const list of Object.values(radio?.stations ?? {})) {
    if (Array.isArray(list)) for (const station of list) byId.set(station.id, station);
  }
  return byId;
}

export class PlayerModel {
  catalog = $state.raw(null);
  playback = $state.raw(null);
  /** Optional handler for links (e.g. open a song on Spotify). */
  navigateToUrl = null;
  /** Optional handler called with (setting, value) when the Settings menu
   *  changes the style, case color or sort order, so the page can save it. */
  onSettingChange = null;

  // Mirror of the adapter's stores.
  player = $state({ isPlaying: false, time: 0, duration: 0, hasLoadedItem: false,
    shuffle: false, repeat: 'none', volume: 1, index: 0, outside: null, live: false, liveTitle: null, volumeFixed: false, buffering: false });
  /** Song ids sent to the adapter for the current queue. */
  playingQueue = $state.raw([]);

  settings = $state(loadSettings());
  /** Navigation stack: { route, selectedKey, selectedIndex, firstVisible }. */
  stack = $state([{ route: { type: 'main' }, selectedKey: null, selectedIndex: 0, firstVisible: 0 }]);
  /** In Now Playing the wheel changes the volume, or seeks after pressing the center. */
  wheelMode = $state('volume');
  overlayVisible = $state(false);
  backlightOn = $state(true);
  /** Boot screen: shown for a moment after the element is attached. */
  booting = $state(false);
  /** Image URL for the boot screen; null draws the built-in logo. */
  bootLogo = $state(null);
  /** Version shown in About (e.g. a commit); null hides the row. */
  version = $state(null);
  /** Radio directory totals shown in About ({ stations, countries, languages }); null hides them. */
  radioStats = $state(null);
  /** 'photo': a photo of the device with the live screen and wheel on top; 'drawn': CSS only. */
  skin = $state('photo');
  /** Case color of the drawn skin: one of CASE_COLORS. */
  caseColor = $state('white');
  /** Menu order set by the page ({playlists, artists, songs}: true = A–Z), or
   *  null when the page does not sort (no Sort Order entry in Settings). */
  sortSettings = $state(null);
  /** Spotify Connect devices for Settings › Play On, or null to hide it. */
  devices = $state.raw(null);
  /** Optional handler called when Play On opens, so the page can refresh the list. */
  onDevicesOpen = null;
  /** Radio menu data provided by the page, or null to hide Radio (see KottyPlayer#radio). */
  radio = $state.raw(null);
  /** Optional handler called with the route when a radio list opens, so the page loads it. */
  onRadioOpen = null;
  /** Stations a radio queue was started from, kept even if the page reloads that list. */
  #radioQueueStations = $state.raw(new Map());

  #unsubscribe = [];
  #controller = createQueueController();
  #overlayTimer = 0;
  #backlightTimer = 0;
  #holdTimer = 0;
  #bootTimer = 0;

  top = $derived(this.stack[this.stack.length - 1]);
  /** Something plays: a track of the queue, or one outside it. */
  hasPlayback = $derived(this.player.hasLoadedItem || Boolean(this.player.outside));
  screen = $derived(buildScreen(this.top.route, {
    catalog: this.catalog, hasLoadedItem: this.hasPlayback,
    shuffle: this.player.shuffle, repeat: this.player.repeat, settings: this.settings,
    look: { skin: this.skin, caseColor: this.caseColor }, sort: this.sortSettings, devices: this.devices,
    radio: this.radio,
  }));
  // Resolved by key, so sorting or reloading the catalog keeps the same entity highlighted.
  selectedIndex = $derived(restoreSelection(this.screen.items, this.top.selectedKey, this.top.selectedIndex));
  firstVisible = $derived(visibleWindow(this.top.firstVisible, this.selectedIndex, this.screen.items.length));
  nowPlayingSong = $derived(this.player.hasLoadedItem ? this.#songFor(this.playingQueue[this.player.index]) : null);
  /** The track playing outside the queue, shown in Now Playing. */
  outsideSong = $derived(this.player.hasLoadedItem ? null : this.player.outside);

  // ---- External inputs -------------------------------------------------

  setCatalog(catalog) {
    this.#pinSelections();
    this.catalog = catalog;
    this.playback?.setCatalog?.(catalog);
  }

  /** Playback the iPod did not start (e.g. already going on at start-up):
   *  the song ids of its queue, so Now Playing can show the track. */
  adoptQueue(songIds) {
    this.#controller.reset();
    this.playingQueue = [...songIds];
  }

  setPlayback(playback) {
    for (const unsubscribe of this.#unsubscribe) unsubscribe();
    this.#unsubscribe = [];
    this.#controller.reset();
    this.playingQueue = [];
    this.player.outside = null;
    this.player.live = false;
    this.player.liveTitle = null;
    this.player.volumeFixed = false;
    this.player.buffering = false;
    this.playback = playback;
    if (!playback) return;
    if (this.catalog) playback.setCatalog?.(this.catalog);
    for (const [store, field] of Object.entries(PLAYBACK_FIELDS)) {
      if (playback[store]) this.#unsubscribe.push(playback[store].subscribe(value => { this.player[field] = value; }));
    }
  }

  destroy() {
    this.setPlayback(null);
    clearTimeout(this.#overlayTimer); clearTimeout(this.#backlightTimer); clearInterval(this.#holdTimer);
    clearTimeout(this.#bootTimer);
  }

  // ---- Boot ----------------------------------------------------------------

  /** Shows the boot screen for `duration` ms (0 skips it). */
  boot(duration = DEFAULT_BOOT_MS) {
    clearTimeout(this.#bootTimer);
    if (!(duration > 0)) return this.finishBoot();
    this.booting = true;
    this.#bootTimer = setTimeout(() => this.finishBoot(), duration);
  }

  finishBoot() {
    clearTimeout(this.#bootTimer);
    this.booting = false;
    this.wake();
  }

  // Any control during boot only dismisses the boot screen.
  #skipBoot() {
    if (!this.booting) return false;
    this.finishBoot();
    return true;
  }

  // ---- Controls ------------------------------------------------------------

  /** One detent of the wheel: +1 clockwise, -1 counter-clockwise. */
  scroll(steps) {
    if (this.#skipBoot()) return;
    this.wake();
    if (this.screen.kind === 'now-playing') return this.#adjustNowPlaying(steps);
    const items = this.screen.items;
    if (!items.length) return;
    const index = Math.max(0, Math.min(items.length - 1, this.selectedIndex + steps));
    if (index === this.selectedIndex) return;
    this.#select(index);
    if (this.settings.clicker) click();
  }

  select() {
    if (this.#skipBoot()) return;
    this.wake();
    if (this.screen.kind === 'now-playing') {
      // Live radio cannot seek: the center button only shows the volume.
      this.wheelMode = this.wheelMode === 'scrub' || this.player.live ? 'volume' : 'scrub';
      return this.#showOverlay();
    }
    const item = this.screen.items[this.selectedIndex];
    if (!item) return;
    switch (item.action) {
      case 'navigate': return this.#push(item.route);
      case 'play': return this.#playItem(item);
      case 'setting': return this.#changeSetting(item.setting, item);
      case 'reset': return this.#resetSettings();
      case 'back': return this.menu();
    }
  }

  menu() {
    if (this.#skipBoot()) return;
    this.wake();
    if (this.stack.length > 1) this.stack.pop();
    this.wheelMode = 'volume';
    this.overlayVisible = false;
  }

  playPause() {
    if (this.#skipBoot()) return;
    this.wake();
    // A highlighted song that is not the one loaded starts playing; otherwise toggle.
    const item = this.screen.kind === 'list' ? this.screen.items[this.selectedIndex] : null;
    if (item?.action === 'play' && !this.#isLoaded(item)) return this.#playItem(item);
    if (!this.hasPlayback) return;
    return this.player.isPlaying ? this.playback?.pause() : this.playback?.resume();
  }

  next() { if (this.#skipBoot()) return; this.wake(); return this.playback?.skipToNextItem(); }
  previous() { if (this.#skipBoot()) return; this.wake(); return this.playback?.skipToPreviousItem(); }

  /** Holding next/previous seeks through the song until released. */
  startSeeking(direction) {
    if (this.#skipBoot()) return;
    this.wake();
    clearInterval(this.#holdTimer);
    this.#holdTimer = setInterval(() => this.#seekBy(direction * SEEK_HOLD_STEP_SECONDS), 250);
  }
  stopSeeking() { clearInterval(this.#holdTimer); }

  /** Any interaction turns the backlight on and restarts its timer. */
  wake() {
    clearTimeout(this.#backlightTimer);
    const seconds = this.settings.backlight;
    this.backlightOn = seconds > 0;
    if (seconds > 0 && Number.isFinite(seconds)) {
      this.#backlightTimer = setTimeout(() => { this.backlightOn = false; }, seconds * 1000);
    }
  }

  // ---- Internals -----------------------------------------------------------

  // A song of the catalog, or a radio station shown as one: its name, the
  // title it is sending (or its detail), and the detail line.
  #songFor(id) {
    const song = songsById(this.catalog).get(id);
    if (song) return song;
    const station = this.#radioQueueStations.get(id) ?? radioStations(this.radio).get(id);
    if (!station) return null;
    const detail = station.detail ?? '';
    return { id, name: station.name, artistName: this.player.liveTitle || detail || 'Live Radio', albumName: this.player.liveTitle ? detail : '' };
  }

  #select(index) {
    this.top.selectedIndex = index;
    this.top.selectedKey = this.screen.items[index]?.key ?? null;
    this.top.firstVisible = visibleWindow(this.top.firstVisible, index, this.screen.items.length);
  }

  // A screen only records the highlighted key when the wheel moves. Before the
  // data changes, record it for every screen in the stack (from the old data),
  // so reordering keeps the same entity even if the user never scrolled.
  #pinSelections() {
    if (!this.catalog) return;
    const state = { catalog: this.catalog, hasLoadedItem: this.player.hasLoadedItem,
      shuffle: this.player.shuffle, repeat: this.player.repeat, settings: this.settings,
      sort: this.sortSettings, devices: this.devices, radio: this.radio };
    for (const entry of this.stack) {
      if (entry.selectedKey !== null) continue;
      entry.selectedKey = buildScreen(entry.route, state).items[entry.selectedIndex]?.key ?? null;
    }
  }

  #push(route) {
    this.top.selectedIndex = this.selectedIndex;
    this.top.selectedKey = this.screen.items[this.selectedIndex]?.key ?? null;
    this.stack.push({ route, selectedKey: null, selectedIndex: 0, firstVisible: 0 });
    this.wheelMode = 'volume';
    if (route.type === 'devices') this.onDevicesOpen?.();
    if (route.type === 'radio-list' || route.type === 'radio-stations') this.onRadioOpen?.(route);
  }

  #isLoaded(item) {
    return this.player.hasLoadedItem && sameQueue(this.playingQueue, queueOf(this.screen))
      && this.playingQueue[this.player.index] === item.songId;
  }

  #playItem(item) {
    if (!this.playback) return;
    if (this.#isLoaded(item)) {
      if (!this.player.isPlaying) this.playback.resume();
    } else {
      const queue = queueOf(this.screen);
      this.playingQueue = queue;
      // Radio lists can be reloaded (Shuffle Stations): remember these stations for Now Playing.
      const loaded = radioStations(this.radio);
      this.#radioQueueStations = new Map(queue.filter(id => loaded.has(id)).map(id => [id, loaded.get(id)]));
      this.#controller.play(this.playback, queue, queue.indexOf(item.songId));
    }
    this.#push({ type: 'now-playing' });
  }

  #adjustNowPlaying(steps) {
    if (this.wheelMode === 'scrub') this.#seekBy(steps * SCRUB_STEP_SECONDS);
    else if (!this.player.volumeFixed) this.playback?.setVolume(Math.round(Math.min(1, Math.max(0, this.player.volume + steps * VOLUME_STEP)) * 100) / 100);
    this.#showOverlay();
  }

  #seekBy(seconds) {
    if (!this.hasPlayback || this.player.live) return;
    const target = Math.min(Math.max(0, this.player.time + seconds), Math.max(0, this.player.duration - 1));
    this.player.time = target; // immediate feedback; the adapter confirms later
    this.playback?.seekToTime(target);
  }

  #showOverlay() {
    this.overlayVisible = true;
    clearTimeout(this.#overlayTimer);
    this.#overlayTimer = setTimeout(() => { this.overlayVisible = false; this.wheelMode = 'volume'; }, OVERLAY_TIMEOUT_MS);
  }

  #changeSetting(name, item) {
    switch (name) {
      // Page-owned settings: change them here and tell the page, which saves them.
      case 'skin':
        this.skin = this.skin === 'photo' ? 'drawn' : 'photo';
        return this.onSettingChange?.('skin', this.skin);
      case 'caseColor':
        this.caseColor = cycle(CASE_COLORS, this.caseColor);
        return this.onSettingChange?.('caseColor', this.caseColor);
      case 'device':
        if (!this.devices || item.check) return;
        // Move the check right away; the page confirms with a new list.
        this.devices = this.devices.map(device => ({ ...device, current: device.id === item.deviceId }));
        return this.onSettingChange?.('device', item.deviceId);
      case 'sort':
        if (!this.sortSettings) return;
        this.sortSettings = { ...this.sortSettings, [item.sortKey]: !this.sortSettings[item.sortKey] };
        return this.onSettingChange?.('sort', { ...this.sortSettings });
      case 'shuffle': return this.playback?.setShuffle(!this.player.shuffle);
      case 'repeat': return this.playback?.setRepeatMode(cycle(REPEAT_ORDER, this.player.repeat));
      case 'backlight':
        this.settings.backlight = cycle(BACKLIGHT_OPTIONS.map(option => option.value), this.settings.backlight);
        this.wake();
        break;
      case 'clicker':
        this.settings.clicker = !this.settings.clicker;
        break;
    }
    saveSettings(this.settings);
  }

  #resetSettings() {
    Object.assign(this.settings, DEFAULT_SETTINGS);
    saveSettings(this.settings);
    // Adapters ignore values that already match, so this does not disturb playback.
    this.playback?.setShuffle(false);
    this.playback?.setRepeatMode('none');
    this.wake();
    this.menu();
  }
}
