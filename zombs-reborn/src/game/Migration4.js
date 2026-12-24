import { QUEST_CHAIN } from '../data/config.js';
import { Save } from '../core/Save.js';

// Salvataggi precedenti lo Step 4: una sola zona e catena di quest che finiva col Re
const PRE_4_KEY = 'idle_rpg_save_v1_pre4';

export const needsMigration4 = (data) => data.currentZone === undefined;

export const backup4 = (data) => Save.preserve(PRE_4_KEY, data);

// Chi era già nella Caccia Continua riparte dalla prima quest nuova, senza saltarne
export function migrate4(game) {
  const firstNew = QUEST_CHAIN.findIndex((q) => q.id === 'q_king') + 1;
  if (game.quest.index > firstNew) game.quest = { index: firstNew, progress: 0 };
}
