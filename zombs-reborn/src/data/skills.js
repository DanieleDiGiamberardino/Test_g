export const SKILL_MAX_LEVEL = 10;
export const SKILL_POWER_PER_LEVEL = 0.12;

export const SKILLS = [
  { id: 'cleave', key: '1', name: 'Fendente', desc: 'Colpo potente ad arco davanti a te.', unlockLevel: 1, mana: 12, cooldown: 4, range: 100, arc: 2.4, mult: 2.2 },
  { id: 'charge', key: '2', name: 'Carica', desc: 'Scatta sul bersaglio e lo travolge.', unlockLevel: 2, mana: 14, cooldown: 7, range: 340, mult: 1.6 },
  { id: 'whirlwind', key: '3', name: 'Turbine', desc: 'Ruoti la spada colpendo tutti i nemici vicini.', unlockLevel: 3, mana: 24, cooldown: 9, radius: 135, mult: 1.9 },
  { id: 'warcry', key: '4', name: 'Grido di Guerra', desc: 'Ti curi e aumenti l’Attacco per qualche secondo.', unlockLevel: 4, mana: 30, cooldown: 18, healPct: 0.3, atkBuff: 0.3, duration: 8 },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export function getSkillUpgradeCost(level) {
  return {
    gold: Math.round(60 * Math.pow(1.6, level - 1)),
    fragments: level >= 3 ? (level - 2) * 3 : 0,
  };
}
