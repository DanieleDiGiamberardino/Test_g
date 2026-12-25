// PNG dipinti opzionali in public/assets/icons/. L'elenco arriva da vite.config.js:
// se esiste il file della chiave (es. 'skills/fireball'), sostituisce l'SVG
const AVAILABLE = new Set(typeof __ICON_ASSETS__ === 'undefined' ? [] : __ICON_ASSETS__);

export function withCustom(key, svg, available = AVAILABLE) {
  return available.has(key) ? `<img class="art custom-icon" src="/assets/icons/${key}.png" alt="">` : svg;
}
