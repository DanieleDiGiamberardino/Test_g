// Ogni sprite si rasterizza una volta sola, alla prima richiesta, con la sua maschera bianca per il
// flash. Senza DOM (test headless) non fa nulla e restituisce `null`: il renderer usa il disegno
// vettoriale di riserva
import { MANIFEST, variantKey, buildSvg, sizeOf, resOf } from '../art/manifest.js';

// PNG opzionali in public/assets/sprites/<chiave>.png: l'elenco arriva da vite.config.js
const PNG = new Set(typeof __SPRITE_ASSETS__ === 'undefined' ? [] : __SPRITE_ASSETS__);

const cache = new Map();
const listeners = new Set();

export const onRasterReady = (fn) => listeners.add(fn);

export const canRaster = () => typeof Image !== 'undefined' && typeof document !== 'undefined';

function newCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function bake(entry, img, spec, opts) {
  const [width, height] = sizeOf(spec, opts);
  const w = width * resOf(spec, opts);
  const h = height * resOf(spec, opts);
  const canvas = newCanvas(w, h);
  canvas.getContext('2d').drawImage(img, 0, 0, w, h);
  const flash = newCanvas(w, h);
  const f = flash.getContext('2d');
  f.drawImage(canvas, 0, 0);
  f.globalCompositeOperation = 'source-in';
  f.fillStyle = '#ffffff';
  f.fillRect(0, 0, w, h);
  entry.raster = { canvas, flash, w: width, h: height, ax: spec.ax ?? width / 2, ay: spec.ay ?? height / 2 };
}

function load(base, key, opts) {
  const spec = MANIFEST[base];
  const entry = { raster: null, failed: false };
  cache.set(key, entry);
  const img = new Image();
  img.onload = () => {
    bake(entry, img, spec, opts);
    for (const fn of listeners) fn(base, spec);
  };
  img.onerror = () => { entry.failed = true; };
  img.src = PNG.has(base) ? `/assets/sprites/${base}.png` : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildSvg(base, opts))}`;
  return entry;
}

export function getRaster(base, opts = {}) {
  if (!canRaster() || !MANIFEST[base]) return null;
  const key = variantKey(base, opts);
  return (cache.get(key) || load(base, key, opts)).raster;
}

// La variante giusta, o quella più vicina già pronta: mai un salto al disegno vettoriale quando
// si cambia oggetto o ci si gira
export function pickRaster(base, opts = {}) {
  return getRaster(base, opts) || (opts.west && getRaster(base, { ...opts, west: false })) || getRaster(base);
}

// Per galleria e test: quali chiavi sono state richieste e quante sono fallite
export function rasterStats() {
  const entries = [...cache.entries()];
  return {
    keys: entries.map(([key]) => key),
    ready: entries.filter(([, e]) => e.raster).length,
    failed: entries.filter(([, e]) => e.failed).map(([key]) => key),
  };
}

export const clearRasters = () => cache.clear();
