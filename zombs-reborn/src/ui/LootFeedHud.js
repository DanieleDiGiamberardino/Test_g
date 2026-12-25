// Loot Feed: una riga per voce, riusata finché vive (solo transform e opacity animati)
import { $, setText } from './dom.js';
import { RARITIES } from '../data/config.js';
import { formatNumber } from '../core/format.js';
import { holdEntry } from '../game/LootFeedSystem.js';
import { findOwnedItem, isProtected } from '../game/InventorySystem.js';

const rows = new Map();

function createRow(game, entry) {
  const el = document.createElement('div');
  el.className = 'feed-row';
  el.innerHTML = '<span class="feed-label"></span><span class="feed-up">▲</span><span class="feed-total"></span>'
    + `<span class="feed-actions"><button data-action="equip" data-arg="${entry.uid}">Equipaggia</button>`
    + `<button data-action="recycle" data-arg="${entry.uid}">Ricicla</button></span>`;
  el.addEventListener('pointerenter', () => holdEntry(game, entry.id, true));
  el.addEventListener('pointerleave', () => holdEntry(game, entry.id, false));
  return el;
}

const label = (e) => {
  if (e.kind === 'gold') return `+${formatNumber(e.amount)} Oro`;
  if (e.kind === 'fragments') return `+${formatNumber(e.amount)} ◆`;
  if (e.kind === 'junk') return `Oggetti minori ×${e.amount}`;
  return e.salvaged ? `${e.name} (riciclato)` : e.name;
};

const balance = (game, e) => {
  if (e.kind === 'gold') return formatNumber(game.gold);
  return e.kind === 'fragments' ? formatNumber(game.fragments) : '';
};

export function renderLootFeed(game) {
  const root = $('loot-feed');
  const entries = game.inMenu ? [] : game.lootFeed.entries;
  for (const [id, el] of rows) {
    if (!entries.some((e) => e.id === id)) {
      el.remove();
      rows.delete(id);
    }
  }
  for (const e of entries) {
    let el = rows.get(e.id);
    if (!el) {
      el = createRow(game, e);
      rows.set(e.id, el);
      root.append(el);
    }
    el.style.setProperty('--color', e.kind === 'item' ? RARITIES[e.rarity].color : 'var(--muted)');
    setText(el.querySelector('.feed-label'), label(e));
    setText(el.querySelector('.feed-total'), balance(game, e));
    el.classList.toggle('fading', !e.held && e.life < 0.6);
    el.classList.toggle('upgrade', Boolean(e.upgrade));
    // Azioni solo sul pezzo ancora nello zaino e non protetto
    const item = e.kind === 'item' && !e.salvaged ? findOwnedItem(game, e.uid) : null;
    const actionable = Boolean(item) && game.inventory.includes(item) && !item.locked;
    el.classList.toggle('actionable', actionable);
    el.querySelector('[data-action="recycle"]').hidden = actionable && isProtected(item);
  }
}
