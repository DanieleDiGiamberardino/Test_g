import { $ } from './dom.js';

const LIFE_MS = 4500;
// Per oggetto e non per numero: in co-op gli avvisi del profilo e della vista hanno contatori diversi
const shown = new WeakSet();

export function renderToasts(game) {
  if (game.inMenu) return;
  for (const toast of game.toasts) {
    if (shown.has(toast)) continue;
    shown.add(toast);
    const el = document.createElement('div');
    el.className = 'toast panel';
    el.append(document.createElement('strong'), document.createElement('span'));
    el.children[0].textContent = toast.title;
    el.children[1].textContent = toast.sub;
    $('toast-stack').append(el);
    setTimeout(() => el.remove(), toast.ms ?? LIFE_MS);
  }
}
