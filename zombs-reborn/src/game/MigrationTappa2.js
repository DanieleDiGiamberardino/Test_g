import { getSkillPointsForLevel, getTalentPointsForLevel } from '../data/config.js';
import { Save, slotKeys } from '../core/Save.js';

// Tappa 2: talenti a gradi (prima erano { idNodo: true }) e Ranghi Skill.
// I vecchi talenti li scarta la sanificazione: tutti i punti tornano liberi
export const SAVE_SCHEMA = 10;

const isLegacyTalents = (talents) => Boolean(talents) && !talents.ranks && Object.keys(talents).length > 0;
export const needsMigrationT2 = (data) => !(data.schema >= SAVE_SCHEMA) || isLegacyTalents(data.talents);

// Lo slot 1 ha la chiave storica `idle_rpg_save_v1_pre_t2`, gli altri il loro suffisso
export const backupT2 = (data, slot = Save.slot) => Save.preserve(`${slotKeys(slot)[0]}_pre_t2`, data);

export function migrateT2(game) {
  const { level } = game.hero;
  if (getTalentPointsForLevel(level)) game.pushToast('Nuovi Alberi Talenti: riassegna i tuoi punti!', 'ROLE → Talenti');
  if (getSkillPointsForLevel(level)) game.pushToast('Punti Abilità disponibili', 'Potenzia le abilità in ROLE → Skill.');
}
