import { $, setHtml, show } from './dom.js';
import { findOwnedItem } from '../game/InventorySystem.js';
import { itemCardHtml } from './role/ItemCard.js';
import { sendSignature } from './coop/SendButtons.js';

// Oggetto in borsa: due card (equipaggiato e selezionato). Pezzo indossato: una sola
export function renderItemCompare(game) {
  const open = game.panel === 'role' && !game.inMenu && !game.paused && game.overlay?.type === 'item';
  const item = open ? findOwnedItem(game, game.overlay.uid) : null;
  show($('item-overlay'), Boolean(item));
  if (!item) return;

  const sig = JSON.stringify([
    item, game.equipped, game.gold, game.fragments, game.enhance, game.inventory.length, sendSignature(game),
  ]);
  setHtml($('item-modal'), sig, () => {
    const current = game.equipped[item.slot];
    const equipped = current?.uid === item.uid;
    const cards = equipped
      ? itemCardHtml(game, item, { equipped: true })
      : `${current ? itemCardHtml(game, current, { equipped: true, interactive: false }) : '<article class="item-card none"><p class="hint">Slot vuoto</p></article>'}
         ${itemCardHtml(game, item, { other: current || { stats: {}, affixes: [] } })}`;
    return `
      <button class="close-btn modal-close" data-action="closeoverlay" title="Chiudi [Esc]">✕</button>
      <div class="compare">${cards}</div>`;
  });
}
