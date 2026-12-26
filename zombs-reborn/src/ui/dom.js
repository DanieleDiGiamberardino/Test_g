import { isDragging } from './dragState.js';

export const $ = (id) => document.getElementById(id);

let signatures = new WeakMap();

// Al cambio eroe: le firme di un altro personaggio potrebbero coincidere
export function resetSignatures() {
  signatures = new WeakMap();
}

// Ridisegna l'HTML solo quando cambia la firma di stato
export function setHtml(el, sig, render) {
  if (signatures.get(el) === sig) return false;
  // Con un trascinamento in corso ciò che si trascina (o riceve) resta dov'è; la firma non si salva
  if (isDragging() && signatures.has(el) && el.querySelector?.('[data-drag], [data-drop]')) return false;
  el.innerHTML = render();
  // Dopo il disegno: se fallisce, al prossimo aggiornamento si ritenta
  signatures.set(el, sig);
  return true;
}

export function setText(el, text) {
  const value = String(text);
  if (el.textContent !== value) el.textContent = value;
}

export function show(el, visible) {
  el.classList.toggle('hidden', !visible);
}

export function pct(value, max) {
  return `${Math.max(0, Math.min(100, (value / max) * 100)).toFixed(1)}%`;
}

// Chiarisce cosa è dell'account e cosa del singolo eroe
const SCOPES = { account: 'Condiviso tra gli eroi', hero: 'Solo questo eroe' };
export const scopeTag = (scope, note = '') => `<small class="scope-tag ${scope}"${note ? ` title="${note}"` : ''}>${SCOPES[scope]}</small>`;
