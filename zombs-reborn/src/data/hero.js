export const HERO_ABILITIES = {
  dash: {
    cooldown: 3.5,
    duration: 0.16,
    speedMult: 3.4,
  },
  shockwave: {
    unlockLevel: 2,
    cooldown: 9.0,
    radius: 165,
    baseDamage: 55,
    damagePerLevel: 18,
    knockback: 110,
  },
};

export function getXpForLevel(lv) {
  return Math.round(45 * Math.pow(1.45, lv - 1));
}