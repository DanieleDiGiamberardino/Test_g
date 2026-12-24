import { Save, slotKeys } from '../core/Save.js';

// Salvataggi precedenti lo Step 7B: senza difficoltà né Baule
export const needsMigration7b = (data) => data.difficulty === undefined;

// Lo slot 1 ha la chiave storica `idle_rpg_save_v1_pre7b`, gli altri il loro suffisso
export const backup7b = (data, slot = Save.slot) => Save.preserve(`${slotKeys(slot)[0]}_pre7b`, data);
