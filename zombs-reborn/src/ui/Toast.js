import { $ } from './dom.js';

const LIFE_MS = 4500;
let lastSeq = 0;

export function renderToasts(game) {
  if (game.inMenu) return;
  for (const toast of game.toasts) {
    if (toast.seq <= lastSeq) continue;
    lastSeq = toast.seq;
    const el = document.createElement('div');
    el.className = 'toast panel';
    el.append(document.createElement('strong'), document.createElement('span'));
    el.children[0].textContent = toast.title;
    el.children[1].textContent = toast.sub;
    $('toast-stack').append(el);
    setTimeout(() => el.remove(), toast.ms ?? LIFE_MS);
  }
}
