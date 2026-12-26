import { HERO, SKILL_BY_ID, AFFIXES, STAT_CAPS, endgameScale, SET_TUNING, getClass } from '../data/config.js';
import { collectBonuses, scaledStats } from './BonusSystem.js';
import { getRelicEffects } from './RelicSystem.js';
import { sumBuffStats } from './BuffSystem.js';
import { resolveSkill } from './SkillScaling.js';
import { talentsOf } from './TalentSystem.js';
import { WARMTH } from '../data/camp.js';

// Stat dell'eroe: base della classe, gear, bonus permanenti e potenziamenti a tempo.
// La Potenza (`cp`) usa solo ciò che è permanente, così Auto-Equip non oscilla in combattimento

export function computeHeroStats(game) {
  const lv = game.hero.level - 1;
  const cls = getClass(game.hero.classId);
  const relic = getRelicEffects(game);
  const b = collectBonuses(game);
  const temp = sumBuffStats(game);
  // Effetti attivi delle varianti di Grido e Turbine
  const buffSkill = cls.skills[3];
  const cry = game.hero.buffTimer > 0 && game.hero.buffVariant === game.skillVariants[buffSkill.id]
    ? resolveSkill(game, buffSkill.id).variant
    : (game.hero.buffTimer > 0 && SKILL_BY_ID[buffSkill.id].variants.find((v) => v.id === game.hero.buffVariant)) || {};
  const spinSpeed = game.hero.spin?.speedPct || 0;
  // Calore del Falò: solo XP e Oro, fuori dalla Potenza
  const fire = game.warmth > 0 ? (game.camp?.stations.fire || 1) - 1 : null;
  const total = {};
  const growth = endgameScale(game.hero.level);
  for (const k of Object.keys(cls.base)) {
    total[k] = (cls.base[k] + cls.perLevel[k] * lv) * (k === 'hp' || k === 'attack' ? growth : 1);
  }
  total.speed = 0;
  for (const [slot, item] of Object.entries(game.equipped)) {
    if (!item) continue;
    for (const [k, v] of Object.entries(scaledStats(item, game.enhance[slot]))) total[k] = (total[k] || 0) + v;
  }

  const buff = game.hero.buffTimer > 0 ? 1 + game.hero.buffPower : 1;
  const maxHp = Math.round(total.hp * (1 + b.hpPct + relic.relicHpPct) * relic.hpMult);
  // Bucket Bonus%: Reliquia, attackPct, Grido e proc si sommano
  const basePct = relic.heroDmgBonus + b.attackPct;
  const { hunter, eclipse } = SET_TUNING;
  const stacks = game.hero.hunterStacks || 0;
  const damagePct = basePct + buff - 1 + stacks * hunter.attack + (game.hero.eclipseTime > 0 ? eclipse.attack : 0) + (temp.damagePct || 0);
  const attack = Math.round(total.attack * (1 + damagePct));
  const steadyDefense = Math.round(total.defense * (1 + b.defensePct));
  const maxMana = Math.round(total.mana * (1 + b.maxManaPct));
  const steadyCrit = Math.min(STAT_CAPS.crit, total.crit + b.crit);
  // I rami Crit convertono quello oltre il tetto in Danno Critico
  const rawCrit = total.crit + b.crit + (temp.crit || 0);
  const overcap = Math.max(0, ...talentsOf(game, 'overcap').map((t) => t.rate));
  const overcapDamage = Math.max(0, rawCrit - STAT_CAPS.crit) * overcap;
  const affixPower = Object.entries(AFFIXES).reduce((s, [k, a]) => s + b[k] * a.power, 0);
  const cp = Math.round(total.attack * (1 + basePct) * 6 + steadyDefense * 4 + maxHp * 0.5 + maxMana * 0.3 + steadyCrit * 500 + affixPower);

  return {
    ...b,
    dropRate: b.dropRate + relic.dropRate,
    xpPct: b.xpPct + (fire === null ? 0 : WARMTH.xpPct[fire]),
    goldPct: b.goldPct + (fire === null ? 0 : WARMTH.goldPct[fire]),
    maxHp, maxMana, attack, cp, damagePct,
    defense: Math.round(total.defense * (1 + b.defensePct + (temp.defensePct || 0))),
    crit: Math.min(STAT_CAPS.crit, rawCrit),
    overcapDamage,
    baseAttack: total.attack,
    speed: Math.round((HERO.speed + total.speed) * (1 + b.speedPct + (cry.speedPct || 0) + spinSpeed + (temp.speedPct || 0))),
    attackCooldown: cls.attack.cooldown / (relic.heroAtkSpeedMult * (1 + b.atkSpeed + (cry.atkSpeed || 0) + stacks * hunter.atkSpeed + (temp.atkSpeed || 0))),
    cooldownMult: (1 - b.cdr) * (1 - b.setCdr) * (1 - (temp.cdr || 0)),
    manaRegen: HERO.manaRegen + b.manaRegen + (temp.manaRegen || 0),
    lifesteal: Math.min(STAT_CAPS.lifesteal, b.lifesteal + (temp.lifesteal || 0)),
    thorns: b.thorns + (cry.thorns || 0) + (temp.thorns || 0),
    critDamage: b.critDamage + (game.hero.buffTimer > 0 ? b.cryCritDamage : 0) + (temp.critDamage || 0) + overcapDamage,
    damageReduction: Math.min(0.8, (b.damageReduction || 0) + (temp.damageReduction || 0)),
  };
}

export function refreshHeroStats(game) {
  const hero = game.hero;
  const prev = hero.stats;
  hero.stats = computeHeroStats(game);
  game.party?.syncStats(hero.stats);
  if (prev && hero.stats.maxHp > prev.maxHp) hero.hp += hero.stats.maxHp - prev.maxHp;
  hero.hp = Math.min(hero.hp, hero.stats.maxHp);
  hero.mana = Math.min(hero.mana, hero.stats.maxMana);
}
