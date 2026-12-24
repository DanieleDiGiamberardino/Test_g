import { EXPEDITIONS, PARAGON_UNLOCK_LEVEL } from '../data/config.js';
import { Save } from '../core/Save.js';

// Salvataggi precedenti lo Step 6: un solo dungeon a tier e level cap 30
const PRE_6_KEY = 'idle_rpg_save_v1_pre6';

export const needsMigration6 = (data) => data.dungeon?.cleared === undefined;

export const backup6 = (data) => Save.preserve(PRE_6_KEY, data);

// I tier completati aprono le spedizioni Singolo corrispondenti
export function migrate6(game, data) {
  const tier = Math.max(0, Math.floor(Number(data.dungeon?.bestTier) || 0));
  for (const e of EXPEDITIONS.filter((x) => x.mode === 'solo').slice(0, tier)) game.dungeonClears[e.id] = 1;
  // Al vecchio livello massimo l'XP accumulata era progresso Paragon: resta tale
  if (game.hero.level === PARAGON_UNLOCK_LEVEL && data.paragon?.xp === undefined) {
    game.paragon.xp = game.hero.xp;
    game.hero.xp = 0;
  }
}
