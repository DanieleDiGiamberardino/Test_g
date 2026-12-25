import { RELICS } from '../data/config.js';
import { Save, slotKeys } from '../core/Save.js';
import { createRelic, pickNewRelic, relicRng } from './RelicSystem.js';
import { addItem } from './InventorySystem.js';
import { dropItem } from './LootSystem.js';
import { refreshHeroStats } from './HeroSystem.js';

// Salvataggi precedenti lo Step 9: artefatti scelti da popup e talenti a righe
export const needsMigration9 = (data) => data.schema === undefined;

// Lo slot 1 ha la chiave storica `idle_rpg_save_v1_pre9`, gli altri il loro suffisso
export const backup9 = (data, slot = Save.slot) => Save.preserve(`${slotKeys(slot)[0]}_pre9`, data);

function deliver(game, item) {
  if (!game.equipped.relic) game.equipped.relic = item;
  // Zaino pieno di oggetti protetti: la Reliquia resta a terra
  else if (!addItem(game, item)) dropItem(game, game.hero, item, { silent: true });
}

// Ogni artefatto diventa una Reliquia; ogni scelta rimasta in sospeso ne vale una nuova
function convertRelics(game, data) {
  const old = [...new Set(data.progression?.relics || [])].filter((id) => RELICS[id]);
  for (const id of old) deliver(game, createRelic(game, id));
  let pending = Math.max(0, Math.floor(Number(data.pendingDrafts) || 0));
  let total = old.length;
  for (; pending > 0; pending--) {
    const id = pickNewRelic(game, relicRng(game));
    if (!id) break;
    deliver(game, createRelic(game, id));
    total += 1;
  }
  if (!total) return;
  game.relicSeen = true;
  game.pushToast('Reliquie', `I tuoi artefatti sono ora Reliquie (${total}): indossane una nella Scheda.`);
}

export function migrate9(game, data) {
  convertRelics(game, data);
  refreshHeroStats(game);
}
