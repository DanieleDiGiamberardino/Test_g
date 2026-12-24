import { SKILLS } from '../data/config.js';
import { Save } from '../core/Save.js';

// Salvataggi precedenti lo Step 3B: avevano abilità potenziate in Oro e talenti a punti
const PRE_3B_KEY = 'idle_rpg_save_v1_pre3b';
const MAX_LEGACY_SKILL_LEVEL = 10;

// Formula del vecchio potenziamento, conservata solo per il rimborso
const legacyCost = (level) => ({
  gold: Math.round(60 * Math.pow(1.6, level - 1)),
  fragments: level >= 3 ? (level - 2) * 3 : 0,
});

export const needsMigration3b = (data) => data.skillVariants === undefined;

export function computeSkillRefund(skillLevels) {
  const refund = { gold: 0, fragments: 0 };
  for (const { id } of SKILLS) {
    const bought = Math.min(MAX_LEGACY_SKILL_LEVEL, Math.floor(Number(skillLevels?.[id]) || 1));
    for (let level = 1; level < bought; level++) {
      const cost = legacyCost(level);
      refund.gold += cost.gold;
      refund.fragments += cost.fragments;
    }
  }
  return refund;
}

export const backup3b = (data) => Save.preserve(PRE_3B_KEY, data);

// Si ricalcola dal vecchio salvataggio finché non viene scritto quello nuovo: niente doppio rimborso
export function migrate3b(game, data) {
  const { gold, fragments } = computeSkillRefund(data.skillLevels);
  game.gold += gold;
  game.fragments += fragments;
  const hadTalents = Object.keys(data.talents || {}).length > 0;
  if (gold > 0) game.pushToast('Abilità rinnovate', `Rimborsati ${gold} Oro e ${fragments} ◆. Scegli le rune in Skill.`);
  if (hadTalents) game.pushToast('Nuovi talenti', 'I punti sono stati restituiti: scegli i talenti in ROLE.');
}
