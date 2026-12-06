// Settings of the iPod's Radio menu (panel tab "Radio"). One size and one
// order apply to every radio list: genres, countries, languages, artists and
// stations. Remembered in this browser.

const KEY = 'kotty-player.radio.settings.v1';
export const RADIO_LIMITS = Object.freeze([25, 50, 100]);
/** 'original': as the server sends it (most popular first); 'alphabetical': A–Z. */
export const RADIO_ORDERS = Object.freeze(['original', 'alphabetical']);
export const defaults = Object.freeze({ limit: 50, order: 'original' });

export function normalizeRadioSettings(value) {
  return {
    limit: RADIO_LIMITS.includes(value?.limit) ? value.limit : defaults.limit,
    order: RADIO_ORDERS.includes(value?.order) ? value.order : defaults.order,
  };
}

export function readRadioSettings(storage = globalThis.localStorage) {
  try { return normalizeRadioSettings(JSON.parse(storage?.getItem(KEY) || 'null')); }
  catch { return { ...defaults }; }
}

export function saveRadioSettings(value, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify(normalizeRadioSettings(value))); return true; }
  catch { return false; }
}
