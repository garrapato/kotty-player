// Device settings that belong to the iPod itself. Shuffle and repeat are not
// stored here: they live in the playback adapter, which is the source of truth
// (Spotify keeps its own state and the iPod only mirrors it).

const STORAGE_KEY = 'kotty-player.settings.v1';

export const BACKLIGHT_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 2, label: '2 Seconds' },
  { value: 5, label: '5 Seconds' },
  { value: 10, label: '10 Seconds' },
  { value: 20, label: '20 Seconds' },
  { value: Infinity, label: 'Always On' },
];

export const DEFAULT_SETTINGS = Object.freeze({ backlight: Infinity, clicker: true });

export function normalizeSettings(value) {
  const backlight = BACKLIGHT_OPTIONS.some(option => option.value === value?.backlight)
    ? value.backlight : DEFAULT_SETTINGS.backlight;
  const clicker = typeof value?.clicker === 'boolean' ? value.clicker : DEFAULT_SETTINGS.clicker;
  return { backlight, clicker };
}

// JSON cannot store Infinity, so "Always On" is saved as null.
export function loadSettings(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.backlight === null) saved.backlight = Infinity;
    return normalizeSettings(saved);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings, storage = globalThis.localStorage) {
  const { backlight, clicker } = normalizeSettings(settings);
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ backlight: backlight === Infinity ? null : backlight, clicker }));
    return true;
  } catch {
    return false;
  }
}

/** Next value in a cyclic list of options. */
export function cycle(options, current) {
  const index = options.indexOf(current);
  return options[(index + 1) % options.length];
}

export const SHUFFLE_LABEL = { false: 'Off', true: 'On' };
export const REPEAT_ORDER = ['none', 'one', 'all'];
export const REPEAT_LABEL = { none: 'Off', one: 'One', all: 'All' };
export const backlightLabel = value =>
  BACKLIGHT_OPTIONS.find(option => option.value === value)?.label ?? 'Always On';

// Look and sort order. These belong to the page (it saves them), but the
// iPod's Settings menu can show and change them.
export const SKIN_LABEL = { photo: 'Realistic', drawn: 'Synthetic' };
export const CASE_COLOR_LABEL = { white: 'White', red: 'Red', blue: 'Blue', orange: 'Orange', yellow: 'Yellow', green: 'Green', steel: 'Steel' };
export const SORT_KEYS = [['playlists', 'Playlists'], ['artists', 'Artists'], ['songs', 'Songs']];
export const SORT_LABEL = { false: 'Original', true: 'A–Z' };
