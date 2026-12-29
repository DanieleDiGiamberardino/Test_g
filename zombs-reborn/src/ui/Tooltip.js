import { $, setHtml } from './dom.js';

// Un solo riquadro in `#hud`, fuori da finestre con `transform` e `overflow`: non viene mai tagliato.
// Chi vuole un tooltip mette `data-tip="tipo:chiave"` e registra il contenuto per quel tipo

const providers = {};
let currentKey = null;
let game = null;

export const registerTooltip = (type, render) => { providers[type] = render; };

function hide() {
  currentKey = null;
  $('ui-tooltip').classList.add('hidden');
}

// Card degli oggetti: se la coppia non sta né a destra né a sinistra resta la sola card puntata; se è più alta
// dello schermo si accorcia (`tight` toglie l'elenco dei pezzi del Set e la leggenda)
function fit(el, a, margin) {
  el.classList.remove('single', 'tight');
  if (!el.classList.contains('items')) return;
  if (el.offsetHeight > window.innerHeight - margin * 2) el.classList.add('tight');
  const room = Math.max(window.innerWidth - a.right, a.left) - margin * 2;
  if (el.offsetWidth > room) el.classList.add('single');
}

// A destra dell'elemento se ci sta, altrimenti a sinistra; sempre dentro la finestra
function place(el, anchor) {
  const a = anchor.getBoundingClientRect();
  const margin = 8;
  fit(el, a, margin);
  const { width, height } = el.getBoundingClientRect();
  let left = a.right + margin;
  if (left + width > window.innerWidth - margin) left = a.left - width - margin;
  let top = a.top + a.height / 2 - height / 2;
  if (anchor.closest('#buff-bar')) {
    left = a.left + a.width / 2 - width / 2;
    top = a.top - height - margin;
  }
  el.style.left = `${Math.max(margin, Math.min(window.innerWidth - width - margin, left))}px`;
  el.style.top = `${Math.max(margin, Math.min(window.innerHeight - height - margin, top))}px`;
}

function show(anchor) {
  const key = anchor.dataset.tip;
  const [type, ...rest] = key.split(':');
  // La finestra del confronto dice già tutto: il tooltip non le sta sopra
  const covered = type === 'item' && !$('item-overlay').classList.contains('hidden');
  const html = covered ? null : providers[type]?.(game, rest.join(':'));
  if (!html) return hide();
  currentKey = key;
  const el = $('ui-tooltip');
  el.classList.remove('hidden');
  el.classList.toggle('items', type === 'item');
  setHtml(el, html, () => html);
  place(el, anchor);
}

export function bindTooltips(target) {
  game = target;
  const hud = $('hud');
  const over = (e) => {
    const anchor = e.target.closest?.('[data-tip]');
    if (anchor) show(anchor);
    else if (currentKey) hide();
  };
  hud.addEventListener('pointerover', over);
  hud.addEventListener('focusin', over);
  hud.addEventListener('focusout', hide);
  $('game-canvas').addEventListener('pointerover', hide);
}

// Dopo un ridisegno l'elemento è nuovo e il contenuto può essere cambiato
export function refreshTooltip() {
  if (!currentKey) return;
  const anchor = document.querySelector(`#hud [data-tip="${currentKey}"]`);
  if (anchor?.offsetParent) show(anchor);
  else hide();
}
