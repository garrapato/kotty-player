// <kotty-player> custom element.
//
//   const kotty = document.createElement('kotty-player');
//   kotty.catalog = catalog;        // { songs, artists, playlists }; can be replaced at any time
//   kotty.playback = adapter;       // playback adapter (Spotify, radio…), see the contract
//   kotty.bootLogo = 'logo.svg';    // optional boot screen image (silhouette in LCD ink)
//   kotty.bootDuration = 2000;      // optional; 0 skips the boot screen
//   kotty.version = '0123c39';      // optional; shown in About
//   kotty.radioStats = { stations, countries, languages };  // optional; shown in About
//   document.body.append(kotty);
//
// Replacing `catalog` (e.g. after sorting) keeps the current screen, the
// highlighted entity and the active queue.

import { mount, unmount } from 'svelte';
import Player from './components/Player.svelte';
import { PlayerModel, DEFAULT_BOOT_MS, CASE_COLORS } from './lib/model.svelte.js';
import { registerFont } from './lib/font.js';

class KottyPlayer extends HTMLElement {
  #model = new PlayerModel();
  #app = null;
  /** Milliseconds the boot screen stays up when the element is attached; 0 skips it. */
  bootDuration = DEFAULT_BOOT_MS;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Settings › Style / Color / Sort Order: tell the page so it can save the
    // choice (and apply the sort order). detail: { setting, value }.
    this.#model.onSettingChange = (setting, value) => this.dispatchEvent(
      new CustomEvent('player-setting-change', { bubbles: true, composed: true, detail: { setting, value } }));
    // Settings › Play On opened: the page may refresh kotty.devices.
    this.#model.onDevicesOpen = () => this.dispatchEvent(
      new CustomEvent('player-devices-open', { bubbles: true, composed: true }));
    // A radio list opened: the page loads it into kotty.radio. detail: { type, id }.
    this.#model.onRadioOpen = route => this.dispatchEvent(
      new CustomEvent('player-radio-open', { bubbles: true, composed: true, detail: { type: route.type, id: route.id } }));
  }

  connectedCallback() {
    registerFont();
    // Svelte injects component styles into the shadow root it is mounted in.
    if (this.#app) return this.#model.wake();
    this.#app = mount(Player, { target: this.shadowRoot, props: { model: this.#model } });
    this.#model.boot(this.bootDuration);
  }

  disconnectedCallback() {
    // Moving the element (remove + append in the same task) must not reset it.
    queueMicrotask(() => {
      if (this.isConnected || !this.#app) return;
      unmount(this.#app);
      this.#app = null;
    });
  }

  get catalog() { return this.#model.catalog; }
  set catalog(value) { this.#model.setCatalog(value); }

  /** Image URL for the boot screen (a silhouette, drawn in LCD ink); null uses the built-in logo. */
  /** Version shown in Settings › About (e.g. the deployed commit); null hides it. */
  get version() { return this.#model.version; }
  set version(value) { this.#model.version = value ? String(value) : null; }

  /** Radio directory totals for About: { stations, countries, languages } (non-negative integers), or null. */
  get radioStats() { return this.#model.radioStats; }
  set radioStats(value) {
    const ok = value && ['stations', 'countries', 'languages'].every(key => Number.isInteger(value[key]) && value[key] >= 0);
    this.#model.radioStats = ok ? { stations: value.stations, countries: value.countries, languages: value.languages } : null;
  }

  get bootLogo() { return this.#model.bootLogo; }
  set bootLogo(value) { this.#model.bootLogo = value || null; }

  /** 'photo' (default) or 'drawn'. */
  get skin() { return this.#model.skin; }
  set skin(value) { this.#model.skin = value === 'drawn' ? 'drawn' : 'photo'; }

  /** Case color of the drawn skin: 'white' (default), 'red', 'blue', 'orange', 'yellow', 'green' or 'steel'. */
  get caseColor() { return this.#model.caseColor; }
  set caseColor(value) { this.#model.caseColor = CASE_COLORS.includes(value) ? value : 'white'; }

  /** Menu order shown in Settings › Sort Order: {playlists, artists, songs}
   *  (true = A–Z), or null to hide that entry. The page applies the order. */
  get sortSettings() { return this.#model.sortSettings; }
  set sortSettings(value) {
    this.#model.sortSettings = value
      ? { playlists: value.playlists === true, artists: value.artists === true, songs: value.songs === true }
      : null;
  }

  /** Spotify Connect devices shown in Settings › Play On: [{ id, name, local,
   *  current, restricted }], or null to hide that entry. Choosing one emits
   *  player-setting-change with { setting: 'device', value: id }. */
  get devices() { return this.#model.devices; }
  set devices(value) {
    this.#model.devices = Array.isArray(value)
      ? value.map(({ id, name, local, current, restricted }) =>
        ({ id: String(id), name: String(name ?? ''), local: Boolean(local), current: Boolean(current), restricted: Boolean(restricted) }))
      : null;
  }

  /** Radio menu data, or null to hide Radio. The page fills it when the iPod
   *  emits player-radio-open, and replaces the whole object on each change:
   *    { genres | countries | languages: [{ id, name }] | null | { error },
   *      stations: { [id]: [{ id: 'radio:<uuid>', name, detail? }] | null | { error } } }
   *  null means loading. A facet entry's id is the key of its station list
   *  (e.g. 'genre:rock'); the fixed lists are 'top' and 'random'. */
  get radio() { return this.#model.radio; }
  set radio(value) { this.#model.radio = value && typeof value === 'object' ? value : null; }

  /** Song ids of a queue the adapter is already playing (not started from the
   *  iPod), so Now Playing shows its track. The page calls it before the
   *  adapter reports that playback. */
  adoptQueue(songIds) { this.#model.adoptQueue(Array.isArray(songIds) ? songIds : []); }

  get playback() { return this.#model.playback; }
  set playback(value) { this.#model.setPlayback(value); }

  /** Releases adapter subscriptions and timers. The adapter itself is not disposed. */
  destroy() {
    this.#model.destroy();
    if (this.#app) { unmount(this.#app); this.#app = null; }
  }

  focus(options) { this.shadowRoot.querySelector('.frame')?.focus(options); }
}

if (!customElements.get('kotty-player')) customElements.define('kotty-player', KottyPlayer);

export { KottyPlayer };
