import {
  HERO, SKILL_BY_ID, AFFIXES, STAT_CAPS, endgameScale, SET_TUNING, getClass,
} from '../data/config.js';
import { steerToward, resolveCollisions, isInVillage } from './WorldSystem.js';
import { getZone } from './ZoneSystem.js';
import { checkQuestState } from './QuestSystem.js';
import { updateBasicAttack, attackReach } from './BasicAttack.js';
import { chargeImpact, updateSpin } from './SkillEffects.js';
import { tryLastStand, updateTalentTimers, guardFactor, onShieldedHit, onShieldEnd, onOverheal } from './TalentDefense.js';
import { collectBonuses, scaledStats } from './BonusSystem.js';
import { getRelicEffects } from './RelicSystem.js';
import { absorbWithShield, reflectThorns, updateShield } from './CombatEffects.js';
import { clearOrder } from './InteractionSystem.js';
import { addFloatingText, addShake, spawnParticles } from './Effects.js';
import { spawnFx } from './VisualFx.js';
import { saveGame } from './SaveSystem.js';
import { applyXp } from './ParagonSystem.js';
import { onHeroHit } from './DungeonModifiers.js';
import { updateSetTimers } from './SetEffects.js';
import { defenseReduction, levelPenalty } from './DamageSystem.js';
import { formatNumber } from '../core/format.js';

const KITE_SPEED = 0.7;

// Stato di combattimento temporaneo: si azzera a ingresso/uscita dungeon e alla morte
export const freshCombatState = () => ({
  dash: null, spin: null, shield: 0, shieldTime: 0, shieldCd: 0, lastStand: 0, reflexCd: 0,
  empowered: 0, sweep: false, counters: {}, healCd: 0, haste: 0, hasteTime: 0, guard: 0, guardTime: 0, buffTimer: 0, buffPower: 0, buffVariant: null, buffExtended: 0,
  hunterStacks: 0, hunterTime: 0, eclipseTime: 0, voidHits: 0, kite: null,
});

export function computeHeroStats(game) {
  const lv = game.hero.level - 1;
  const cls = getClass(game.hero.classId);
  const relic = getRelicEffects(game);
  const b = collectBonuses(game);
  // Effetti attivi delle varianti di Grido e Turbine
  const buffSkill = cls.skills[3];
  const cry = (game.hero.buffTimer > 0 && SKILL_BY_ID[buffSkill.id].variants.find((v) => v.id === game.hero.buffVariant)) || {};
  const spinSpeed = game.hero.spin?.speedPct || 0;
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
  const maxHp = Math.round((total.hp + relic.bonusHp * growth) * (1 + b.hpPct) * relic.hpMult);
  // Bucket Bonus%: Reliquia, attackPct e Grido si sommano
  const basePct = relic.heroDmgBonus + b.attackPct;
  const { hunter, eclipse } = SET_TUNING;
  const stacks = game.hero.hunterStacks || 0;
  const damagePct = basePct + buff - 1 + stacks * hunter.attack + (game.hero.eclipseTime > 0 ? eclipse.attack : 0);
  const attack = Math.round(total.attack * (1 + damagePct));
  const defense = Math.round(total.defense * (1 + b.defensePct));
  const maxMana = Math.round(total.mana * (1 + b.maxManaPct));
  const crit = Math.min(STAT_CAPS.crit, total.crit + b.crit);
  const affixPower = Object.entries(AFFIXES).reduce((s, [k, a]) => s + b[k] * a.power, 0);
  // La Potenza non include il bonus temporaneo del Grido di Guerra
  const cp = Math.round(total.attack * (1 + basePct) * 6 + defense * 4 + maxHp * 0.5 + maxMana * 0.3 + crit * 500 + affixPower);

  return {
    ...b,
    dropRate: b.dropRate + relic.dropRate,
    maxHp, maxMana, attack, defense, crit, cp, damagePct,
    baseAttack: total.attack,
    speed: Math.round((HERO.speed + total.speed) * (1 + b.speedPct + (cry.speedPct || 0) + spinSpeed)),
    attackCooldown: cls.attack.cooldown / (relic.heroAtkSpeedMult * (1 + b.atkSpeed + (cry.atkSpeed || 0) + stacks * hunter.atkSpeed + (game.hero.hasteTime > 0 ? game.hero.haste : 0))),
    cooldownMult: (1 - b.cdr) * (1 - b.setCdr),
    manaRegen: HERO.manaRegen + b.manaRegen,
    thorns: b.thorns + (cry.thorns || 0),
    critDamage: b.critDamage + (game.hero.buffTimer > 0 ? b.cryCritDamage : 0),
  };
}

export function refreshHeroStats(game) {
  const hero = game.hero;
  const prev = hero.stats;
  hero.stats = computeHeroStats(game);
  if (prev && hero.stats.maxHp > prev.maxHp) hero.hp += hero.stats.maxHp - prev.maxHp;
  hero.hp = Math.min(hero.hp, hero.stats.maxHp);
  hero.mana = Math.min(hero.mana, hero.stats.maxMana);
}

// `show: false` per la rigenerazione, che non produce numeri
export function healHero(game, amount, { show = true } = {}) {
  const hero = game.hero;
  if (hero.dead) return;
  const before = hero.hp;
  hero.hp = Math.min(hero.stats.maxHp, hero.hp + amount);
  if (show) onOverheal(game, Math.round(before + amount - hero.hp));
  if (show) game.healPool = (game.healPool || 0) + hero.hp - before;
}

export function damageHero(game, raw, source = null) {
  const hero = game.hero;
  if (hero.dead) return;
  // Veleno ed esplosioni non hanno una fonte: nel dungeon contano al suo livello
  const level = source?.def.level ?? (game.dungeon ? game.dungeon.level : hero.level);
  const reduction = defenseReduction(hero.stats.defense, level);
  const dmg = Math.max(1, Math.round(raw * levelPenalty(level, hero.level).taken * (1 - reduction) * guardFactor(game)));
  const shielded = hero.shield > 0;
  const taken = absorbWithShield(game, dmg);
  if (shielded) {
    onShieldedHit(game, source);
    if (hero.shield <= 0) onShieldEnd(game);
  }
  hero.hp = Math.max(0, hero.hp - taken);
  hero.hitFlash = 1;
  hero.combatTimer = 4;
  game.sound.playPlayerHurt();
  addShake(game, 5);
  if (taken > 0) addFloatingText(game, hero.x, hero.y - 30, `-${formatNumber(taken)}`, '#f87171', 1, 'hurt');
  reflectThorns(game, source, dmg);
  // Élite Vampirico: ogni colpo a segno lo cura
  if (source?.def.healPct && !source.dead && taken > 0) source.hp = Math.min(source.maxHp, source.hp + source.maxHp * source.def.healPct);
  onHeroHit(game, source, raw);
  if (hero.hp <= 0) killHero(game);
  else tryLastStand(game);
}

function killHero(game) {
  const hero = game.hero;
  hero.dead = true;
  hero.respawnTimer = HERO.respawnDelay;
  hero.moveTarget = null;
  hero.attackTarget = null;
  Object.assign(hero, freshCombatState());
  refreshHeroStats(game);
  clearOrder(game);
  spawnParticles(game, hero.x, hero.y, '#ef4444', 24);
  // Nel dungeon la sconfitta la gestisce DungeonSystem
  if (game.dungeon) return;
  game.auto.defeats.push(game.time);
  game.pushBanner('boss', 'SEI CADUTO', 'RITORNO AL RIFUGIO', 'Nessuna perdita', null, 2400);
}

function respawn(game) {
  const hero = game.hero;
  hero.dead = false;
  const camp = getZone(game).village;
  hero.x = camp.x;
  hero.y = camp.y;
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
}

export function gainXp(game, amount) {
  const hero = game.hero;
  const gained = Math.round(amount * (1 + (hero.stats?.xpPct || 0)));
  const { levels, stars } = applyXp(hero, game.paragon, gained);
  if (stars > 0) {
    game.sound.playLevelUp();
    game.pushToast(`PARAGON ${game.paragon.level}`, `+${stars} Punto Stella`);
    saveGame(game);
  }
  if (levels === 0) return gained;

  refreshHeroStats(game);
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
  game.sound.playLevelUp();
  spawnParticles(game, hero.x, hero.y, '#38bdf8', 24);
  const unlocked = getClass(hero.classId).skills.find((s) => s.unlockLevel > hero.level - levels && s.unlockLevel <= hero.level);
  addFloatingText(game, hero.x, hero.y - 46, `LIVELLO ${hero.level}!`, '#38bdf8', 1.5, 'level');
  spawnFx(game, 'levelup', hero.x, hero.y);
  if (unlocked) game.pushBanner('chapter', 'NUOVA ABILITÀ', unlocked.name.toUpperCase(), `Tasto ${unlocked.key}`, null, 3000);
  checkQuestState(game);
  saveGame(game);
  return gained;
}

function updateTimers(game, dt) {
  const hero = game.hero;
  if (hero.hitFlash > 0) hero.hitFlash = Math.max(0, hero.hitFlash - dt * 5);
  if (hero.swingTimer > 0) hero.swingTimer = Math.max(0, hero.swingTimer - dt);
  if (hero.swingCooldown > 0) hero.swingCooldown -= dt;
  if (hero.combatTimer > 0) hero.combatTimer -= dt;
  for (const id of Object.keys(game.skillCd)) {
    if (game.skillCd[id] > 0) game.skillCd[id] = Math.max(0, game.skillCd[id] - dt);
  }
  if (hero.buffTimer > 0) {
    hero.buffTimer -= dt;
    if (hero.buffTimer <= 0) refreshHeroStats(game);
  }

  const s = hero.stats;
  hero.mana = Math.min(s.maxMana, hero.mana + s.manaRegen * dt);
  updateShield(game, dt);
  updateTalentTimers(game, dt);
  updateSetTimers(game, dt);
  updateSpin(game, dt);
  if (isInVillage(game, hero.x, hero.y)) healHero(game, s.maxHp * HERO.villageRegenPct * dt, { show: false });
  else if (hero.combatTimer <= 0) healHero(game, s.maxHp * HERO.hpRegenPct * dt, { show: false });
}

function updateDash(game, dt) {
  const hero = game.hero;
  const dash = hero.dash;
  dash.time -= dt;
  hero.x += dash.vx * dt;
  hero.y += dash.vy * dt;
  resolveCollisions(game, hero);
  spawnParticles(game, hero.x, hero.y, '#7dd3fc', 1);
  if (dash.time <= 0) {
    hero.dash = null;
    chargeImpact(game, dash);
    addShake(game, 6);
  }
}

function moveHero(game, dt) {
  const hero = game.hero;
  let mx = 0;
  let my = 0;
  if (game.keys.w || game.keys.arrowup) my -= 1;
  if (game.keys.s || game.keys.arrowdown) my += 1;
  if (game.keys.a || game.keys.arrowleft) mx -= 1;
  if (game.keys.d || game.keys.arrowright) mx += 1;

  if (mx || my) {
    clearOrder(game);
    hero.moveTarget = null;
    hero.attackTarget = null;
    hero.angle = Math.atan2(my, mx);
    const len = Math.hypot(mx, my);
    hero.x += (mx / len) * hero.stats.speed * dt;
    hero.y += (my / len) * hero.stats.speed * dt;
    hero.walkPhase += dt * 13;
    resolveCollisions(game, hero);
    return true;
  }

  if (hero.kite) {
    steerToward(game, hero, hero.kite.x, hero.kite.y, hero.stats.speed * KITE_SPEED, dt);
    return true;
  }

  const target = hero.attackTarget;
  if (target) {
    if (target.dead) { hero.attackTarget = null; return false; }
    const reach = attackReach(game, target);
    if (Math.hypot(target.x - hero.x, target.y - hero.y) > reach) {
      steerToward(game, hero, target.x, target.y, hero.stats.speed, dt);
      return true;
    }
    return false;
  }

  const point = hero.moveTarget;
  if (point) {
    if (Math.hypot(point.x - hero.x, point.y - hero.y) < 10) { hero.moveTarget = null; return false; }
    steerToward(game, hero, point.x, point.y, hero.stats.speed, dt);
    return true;
  }
  return false;
}

export function updateHero(game, dt) {
  const hero = game.hero;
  if (hero.dead) {
    hero.respawnTimer -= dt;
    if (hero.respawnTimer <= 0) respawn(game);
    return;
  }
  updateTimers(game, dt);
  if (hero.dash) {
    updateDash(game, dt);
    return;
  }
  const moving = moveHero(game, dt);
  updateBasicAttack(game, moving);
}
