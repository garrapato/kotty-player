import { readSortSettings, saveSortSettings } from './sort-settings.js';
import { readRadioSettings, saveRadioSettings } from './radio-settings.js';
const panel = document.getElementById('connection-panel');
const toggle = document.getElementById('connection-toggle');
const tabs = [...panel.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus = true) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus({ preventScroll: true });
}
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectTab(tabs[next]); }
  });
}
// Manual popover: clicks outside do not close it (it stays open while the
// playlists load, for example). Only the gear, the ✕ button or Escape close it;
// the native popover restores the focus.
// (Escape with the focus in the Kotty Player is its own "back": it is left alone.)
const closeOnEscape = event => {
  if (event.key === 'Escape' && panel.matches(':popover-open')) { event.preventDefault(); panel.hidePopover(); }
};
panel.addEventListener('keydown', closeOnEscape);
toggle.addEventListener('keydown', closeOnEscape);
// Opened by the page (not by the user): the focus stays where it is. Focusing
// a tab without a click would make the browser draw its keyboard focus ring.
let openedByPage = false;
/** Opens the panel on one tab (e.g. 'spotify-tab'), if it is not already open. */
export function showPanel(tabId) {
  const tab = tabs.find(item => item.id === tabId);
  if (tab) selectTab(tab, false);
  if (!panel.matches(':popover-open')) { openedByPage = true; panel.showPopover(); }
}
panel.addEventListener('toggle', event => {
  const open = event.newState === 'open';
  toggle.setAttribute('aria-expanded', String(open));
  if (open && !openedByPage) tabs.find(tab => tab.getAttribute('aria-selected') === 'true').focus({ preventScroll: true });
  openedByPage = false;
});
// iPod look: style 'photo' (realista) or 'drawn' (sintético), and the case
// color of the drawn style. Applied to every iPod on the page right away and
// remembered in this browser.
const LOOK_KEYS = { skin: 'kotty-player.skin.v1', caseColor: 'kotty-player.case.v1' };
const LOOK_DEFAULTS = { skin: 'photo', caseColor: 'white' };
const LOOK_VALUES = { skin: ['photo', 'drawn'], caseColor: ['white', 'red', 'blue', 'orange', 'yellow', 'green', 'steel'] };
function readLook(name) {
  try {
    const value = localStorage.getItem(LOOK_KEYS[name]);
    return LOOK_VALUES[name].includes(value) ? value : LOOK_DEFAULTS[name];
  } catch { return LOOK_DEFAULTS[name]; }
}
export const readSkin = () => readLook('skin');
export const readCaseColor = () => readLook('caseColor');
const lookControls = { skin: document.getElementById('player-skin'), caseColor: document.getElementById('player-case') };
// The case color only shows on the drawn style. The page takes the same colour
// as its accent (index.html, data-accent); the realistic iPod is white.
const syncCaseControl = () => {
  const drawn = lookControls.skin.value === 'drawn';
  lookControls.caseColor.disabled = !drawn;
  document.documentElement.dataset.accent = drawn ? lookControls.caseColor.value : 'white';
};
const report = (message, saved) => {
  document.getElementById('settings-status').textContent = message + (saved
    ? ' Preferencias guardadas en este navegador.'
    : ' El navegador no permitió guardar la preferencia.');
};
function applyLook(name, value) {
  lookControls[name].value = value;
  let saved = true;
  try { localStorage.setItem(LOOK_KEYS[name], value); } catch { saved = false; }
  for (const kotty of document.querySelectorAll('kotty-player')) kotty[name] = value;
  syncCaseControl();
  report(name === 'skin' ? 'Estilo aplicado al Kotty Player.' : 'Color aplicado a la carcasa.', saved);
}
for (const [name, control] of Object.entries(lookControls)) {
  control.value = readLook(name);
  control.addEventListener('change', () => applyLook(name, control.value));
}
syncCaseControl();
const controls = [...panel.querySelectorAll('[data-sort]')];
const settings = readSortSettings();
function showSort() {
  for (const control of controls) control.value = settings[control.dataset.sort] ? 'alphabetical' : 'original';
}
function applySort() {
  const saved = saveSortSettings(settings);
  const change = new CustomEvent('player:sort-change', { cancelable: true, detail: { ...settings } });
  document.dispatchEvent(change);
  report(change.detail.error || (change.defaultPrevented
    ? 'Orden aplicado al menú del Kotty Player.'
    : 'La preferencia se aplicará cuando se cargue el Kotty Player.'), saved);
}
showSort();
for (const control of controls) {
  control.addEventListener('change', () => {
    settings[control.dataset.sort] = control.value === 'alphabetical';
    applySort();
  });
}
// The same settings changed from the iPod's own Settings menu.
document.addEventListener('player-setting-change', ({ detail: { setting, value } }) => {
  if (setting === 'skin' || setting === 'caseColor') return applyLook(setting, value);
  if (setting === 'sort') { Object.assign(settings, value); showSort(); applySort(); }
});
// Radio tab: one size and one order for every radio list. The page (spotify.js)
// applies them to the iPod and cancels the event to say so.
const radioControls = [...panel.querySelectorAll('[data-radio]')];
const radioSettings = readRadioSettings();
for (const control of radioControls) {
  control.value = String(radioSettings[control.dataset.radio]);
  control.addEventListener('change', () => {
    const name = control.dataset.radio;
    radioSettings[name] = name === 'limit' ? Number(control.value) : control.value;
    const saved = saveRadioSettings(radioSettings);
    const change = new CustomEvent('player:radio-settings-change', { cancelable: true, detail: { ...radioSettings } });
    document.dispatchEvent(change);
    const radioStatus = document.getElementById('radio-status');
    radioStatus.removeAttribute('data-error');
    radioStatus.textContent = (change.defaultPrevented
      ? 'Aplicado a la radio del Kotty Player.'
      : 'Se aplicará cuando se cargue el Kotty Player.') + (saved
      ? ' Preferencias guardadas en este navegador.'
      : ' El navegador no permitió guardar la preferencia.');
  });
}
