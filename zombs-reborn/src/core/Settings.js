import { SETTINGS_KEY, DEFAULT_SETTINGS, CHOICE_SETTINGS } from '../data/settings.js';

// Lettura e scrittura delle impostazioni. Senza localStorage valgono solo per la sessione
let current = null;

function clean(key, value) {
  const fallback = DEFAULT_SETTINGS[key];
  const choice = CHOICE_SETTINGS.find((c) => c.id === key);
  if (choice) return choice.options.some(([v]) => v === value) ? value : fallback;
  if (typeof fallback === 'boolean') return typeof value === 'boolean' ? value : fallback;
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;
}

function read() {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(SETTINGS_KEY));
  } catch {
    // Assente, illeggibile o storage negato: si parte dai valori di base
  }
  return Object.fromEntries(Object.keys(DEFAULT_SETTINGS).map((k) => [k, clean(k, stored?.[k])]));
}

export function getSettings() {
  current ||= read();
  return current;
}

export function setSetting(key, value) {
  if (!(key in DEFAULT_SETTINGS)) return getSettings();
  current = { ...getSettings(), [key]: clean(key, value) };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(current));
  } catch {
    // Spazio esaurito o storage negato: la scelta resta in memoria
  }
  return current;
}

// Rilegge dal disco (usato dai test)
export function reloadSettings() {
  current = null;
  return getSettings();
}
