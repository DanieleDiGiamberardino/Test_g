// Dove sta il server co-op: `?ws=` → scelta salvata → variabile di build → locale in sviluppo → stessa origine
import { NET } from '../data/config.js';

const KEY = 'coop.server';

// `ws://` o `wss://` senza percorso, o null
export function normalizeServer(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const full = /^[a-z]+:\/\//i.test(raw) ? raw : `ws://${raw}`;
  try {
    const url = new URL(full.replace(/^http/i, 'ws'));
    return ['ws:', 'wss:'].includes(url.protocol) && url.host ? `${url.protocol}//${url.host}` : null;
  } catch {
    return null;
  }
}

export function resolveServer({ search = '', storage = null, env = {}, location = null } = {}) {
  const fromLink = normalizeServer(new URLSearchParams(search).get('ws'));
  if (fromLink) storage?.setItem(KEY, fromLink);
  const custom = fromLink || normalizeServer(storage?.getItem(KEY));
  if (custom) return { url: custom, custom: true };
  const configured = normalizeServer(env.VITE_COOP_WS_URL);
  if (configured) return { url: configured, custom: false };
  if (env.DEV || !location?.host) return { url: `ws://localhost:${NET.localPort}`, custom: false };
  return { url: `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`, custom: false };
}

export function saveServer(storage, text) {
  const url = normalizeServer(text);
  if (url) storage.setItem(KEY, url);
  else storage.removeItem(KEY);
  return url;
}

export const healthUrl = (ws) => `${ws.replace(/^ws/, 'http')}/health`;

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// Render Free dorme: si bussa a `/health` finché risponde. `onWaking` avvisa che ci vorrà un po'
export async function wakeServer(url, { fetchFn = globalThis.fetch, onWaking = () => {}, sleep = pause, attempts = 30, alive = () => true } = {}) {
  for (let i = 0; i < attempts && alive(); i++) {
    // Se la prima risposta tarda, il server si sta svegliando
    const slow = setTimeout(onWaking, 2500);
    try {
      const response = await fetchFn(healthUrl(url), { signal: AbortSignal.timeout(10000), cache: 'no-store' });
      if (response.ok) return true;
    } catch {
      // Non ancora pronto
    } finally {
      clearTimeout(slow);
    }
    onWaking();
    await sleep(3000);
  }
  return false;
}
