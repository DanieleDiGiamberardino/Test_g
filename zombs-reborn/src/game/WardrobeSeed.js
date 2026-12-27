// All'avvio: tutto ciò che il giocatore possiede già (4 eroi, Baule, prestiti) entra nel Guardaroba
import { Save, SLOT_COUNT } from '../core/Save.js';
import { readStash } from './StashSystem.js';
import { readEscrow } from './TeamEscrow.js';
import { isValidItem, normalizeItem } from './ItemData.js';
import { unlockLooks } from './WardrobeSystem.js';

export function seedWardrobe() {
  const items = [];
  for (let slot = 1; slot <= SLOT_COUNT; slot++) {
    const data = Save.load(slot);
    if (!data) continue;
    items.push(...Object.values(data.equipped || {}), ...(data.inventory || []), ...(data.groundLoot || []));
  }
  items.push(...(readStash()?.items || []), ...(readEscrow() || []).map((e) => e.item));
  unlockLooks(items.filter(isValidItem).map(normalizeItem));
}
