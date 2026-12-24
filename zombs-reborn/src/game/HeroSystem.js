import {
  HERO, SKILLS, ZONE,
  DEFENSE_SOFTCAP, MAX_DEFENSE_REDUCTION, getXpForLevel,
} from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { steerToward, resolveCollisions, isInVillage } from './WorldSystem.js';
import { arcAttack, areaAttack } from './CombatSystem.js';
import { addFloatingText, addShake, spawnParticles } from './Effects.js';
import { saveGame } from './SaveSystem.js';

export function computeHeroStats(game) {
  const lv = game.hero.level - 1;
  const rs = game.prog.getStats();
  const total = {};
  for (const k of Object.keys(HERO.base)) total[k] = HERO.base[k] + HERO.perLevel[k] * lv;
  total.speed = 0;
  for (const item of Object.values(game.equipped)) {
    if (!item) continue;
    for (const [k, v] of Object.entries(item.stats)) total[k] = (total[k] || 0) + v;
  }

  const buff = game.hero.buffTimer > 0 ? 1 + game.hero.buffPower : 1;
  const maxHp = Math.round((total.hp + rs.bonusHp) * game.prog.getMods().hpMult);
  const attack = Math.round(total.attack * rs.heroDmgMult * buff);
  const defense = Math.round(total.defense);
  const maxMana = Math.round(total.mana);
  const crit = Math.min(0.75, total.crit);
  const skillPower = Object.values(game.skillLevels).reduce((s, l) => s + l, 0);
  // La Potenza non include il bonus temporaneo del Grido di Guerra
  const cp = Math.round((attack / buff) * 6 + defense * 4 + maxHp * 0.5 + maxMana * 0.3 + crit * 500 + skillPower * 15);

  return {
    maxHp, maxMana, attack, defense, crit, cp,
    speed: HERO.speed + total.speed,
    attackCooldown: HERO.attackCooldown / rs.heroAtkSpeedMult,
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

export function healHero(game, amount) {
  const hero = game.hero;
  if (hero.dead) return;
  hero.hp = Math.min(hero.stats.maxHp, hero.hp + amount);
}

export function damageHero(game, raw) {
  const hero = game.hero;
  if (hero.dead) return;
  const def = hero.stats.defense;
  const reduction = Math.min(MAX_DEFENSE_REDUCTION, def / (def + DEFENSE_SOFTCAP));
  const dmg = Math.max(1, Math.round(raw * (1 - reduction)));
  hero.hp = Math.max(0, hero.hp - dmg);
  hero.hitFlash = 1;
  hero.combatTimer = 4;
  game.sound.playPlayerHurt();
  addShake(game, 5);
  addFloatingText(game, hero.x, hero.y - 30, `-${dmg}`, '#f87171');
  if (hero.hp <= 0) killHero(game);
}

function killHero(game) {
  const hero = game.hero;
  hero.dead = true;
  hero.respawnTimer = HERO.respawnDelay;
  hero.moveTarget = null;
  hero.attackTarget = null;
  hero.dash = null;
  game.auto.defeats.push(game.time);
  spawnParticles(game, hero.x, hero.y, '#ef4444', 24);
  game.pushBanner('boss', 'SEI CADUTO', 'RITORNO AL VILLAGGIO', 'Nessuna perdita', null, 2400);
}

function respawn(game) {
  const hero = game.hero;
  hero.dead = false;
  hero.x = ZONE.village.x;
  hero.y = ZONE.village.y;
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
}

export function gainXp(game, amount) {
  const hero = game.hero;
  hero.xp += Math.round(amount);
  let leveled = false;
  while (hero.xp >= getXpForLevel(hero.level)) {
    hero.xp -= getXpForLevel(hero.level);
    hero.level += 1;
    leveled = true;
  }
  if (!leveled) return;

  refreshHeroStats(game);
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
  game.sound.playLevelUp();
  spawnParticles(game, hero.x, hero.y, '#38bdf8', 24);
  const unlocked = SKILLS.find((s) => s.unlockLevel === hero.level);
  addFloatingText(game, hero.x, hero.y - 46, `LIVELLO ${hero.level}!`, '#38bdf8');
  if (unlocked) game.pushBanner('chapter', 'NUOVA ABILITÀ', unlocked.name.toUpperCase(), `Tasto ${unlocked.key}`, null, 3000);
  saveGame(game);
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
  hero.mana = Math.min(s.maxMana, hero.mana + HERO.manaRegen * dt);
  if (isInVillage(hero.x, hero.y)) healHero(game, s.maxHp * HERO.villageRegenPct * dt);
  else if (hero.combatTimer <= 0) healHero(game, s.maxHp * HERO.hpRegenPct * dt);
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
    areaAttack(game, hero.x, hero.y, 60, dash.mult);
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

  const target = hero.attackTarget;
  if (target) {
    if (target.dead) { hero.attackTarget = null; return false; }
    const reach = HERO.attackRange + target.radius - 8;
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

// Attacco base automatico sul bersaglio scelto o sul nemico più vicino a portata
function autoAttack(game, moving) {
  const hero = game.hero;
  let best = null;
  let bestD = Infinity;
  for (const m of game.mobs) {
    if (m.dead) continue;
    const d = Math.hypot(m.x - hero.x, m.y - hero.y) - m.radius;
    if (d <= HERO.attackRange && (m === hero.attackTarget || d < bestD)) {
      best = m;
      bestD = m === hero.attackTarget ? -Infinity : d;
    }
  }
  if (!best) return;
  if (!moving) hero.angle = Math.atan2(best.y - hero.y, best.x - hero.x);
  if (hero.swingCooldown > 0) return;

  hero.angle = Math.atan2(best.y - hero.y, best.x - hero.x);
  hero.swingTimer = 0.2;
  hero.swingCooldown = hero.stats.attackCooldown;
  hero.combatTimer = 4;
  game.sound.playSwordSlash();
  arcAttack(game, { range: HERO.attackRange, arc: HERO.attackArc, mult: 1, color: '#e2e8f0' });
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
  autoAttack(game, moving);
}

// --- RELIQUIE ---
function rollDraft(game) {
  game.draftCount += 1;
  const rng = new RNG(game.worldSeed).fork(`relics_${game.draftCount}`);
  return game.prog.rollRelicDraft(3, rng);
}

export function openRelicDraft(game) {
  if (game.relicDraft || game.pendingDrafts <= 0) return;
  const choices = rollDraft(game);
  if (choices.length === 0) { game.pendingDrafts = 0; return; }
  game.relicDraft = choices;
  game.keys = {};
  game.emitHud();
}

export function onBossDefeated(game) {
  game.pendingDrafts += 1;
  game.bossKills += 1;
  if (game.bossKills === 1) openRelicDraft(game);
}

export function rerollRelicDraft(game) {
  if (!game.relicDraft || !game.prog.consumeReroll()) return;
  game.relicDraft = rollDraft(game);
  game.sound.playBuy();
  game.emitHud();
}

export function pickRelic(game, relicId) {
  if (!game.relicDraft?.some((r) => r.id === relicId) || !game.prog.addRelic(relicId)) return;
  game.relicDraft = null;
  game.pendingDrafts = Math.max(0, game.pendingDrafts - 1);
  refreshHeroStats(game);
  game.sound.playLevelUp();
  const tr = game.prog.lastUnlockedTransformations[0];
  if (tr) game.pushBanner('chapter', 'TRASFORMAZIONE ATTIVA', tr.name.toUpperCase(), tr.desc, '#f59e0b', 4200);
  saveGame(game);
  game.emitHud();
}

