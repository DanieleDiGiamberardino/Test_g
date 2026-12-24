import { CRIT_MULT, DAMAGE_ROLL, EXECUTE_THRESHOLD } from '../data/config.js';
import { MAX_ENTITY_PAD, angleDiff } from './gameUtils.js';
import { addDecal, addFloatingText, addRing, addShake, spawnParticles } from './Effects.js';
import { gainXp, healHero } from './HeroSystem.js';
import { onBossDefeated } from './RelicSystem.js';
import { provokePack } from './MobAI.js';
import { dropLoot } from './LootSystem.js';
import { onMobKilled } from './QuestSystem.js';
import { applyBleed, applyStun } from './CombatEffects.js';
import { registerKill } from './BestiarySystem.js';
import { onDungeonKill } from './DungeonModifiers.js';

export function rollDamage(game, mult = 1) {
  const { attack, crit, critDamage } = game.hero.stats;
  const isCrit = Math.random() < crit;
  const base = attack * mult * (DAMAGE_ROLL.min + Math.random() * DAMAGE_ROLL.spread);
  return { dmg: Math.max(1, Math.round(base * (isCrit ? CRIT_MULT + critDamage : 1))), isCrit };
}

export function forEachMobInRadius(game, x, y, radius, callback) {
  game.mobGrid.forEachNear(x, y, radius + MAX_ENTITY_PAD, (m) => {
    if (m.dead) return;
    const maxD = radius + m.radius;
    if ((m.x - x) ** 2 + (m.y - y) ** 2 <= maxD * maxD) callback(m);
  });
}

export function damageMob(game, m, dmg, { isCrit = false, silent = false, depth = 0, color = '#f8fafc' } = {}) {
  if (m.dead) return;
  if (game.dungeon) dmg = Math.round(dmg * (1 + game.hero.stats.dungeonDamage));
  m.hp -= dmg;
  m.hitFlash = 1;
  provokePack(game, m);
  addFloatingText(game, m.x, m.y - m.radius - 6, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fb923c' : color);
  if (!silent) {
    game.sound.playHitMob();
    spawnParticles(game, m.x, m.y, '#dc2626', 4);
  }
  if (m.hp <= 0) killMob(game, m, depth);
}

function dropGold(game, m) {
  const [lo, hi] = m.def.gold;
  const { goldPct, afkGoldPct } = game.hero.stats;
  const bonus = 1 + goldPct + (game.auto.enabled ? afkGoldPct : 0);
  const gold = Math.round((lo + Math.random() * (hi - lo)) * game.prog.getStats().goldDropMult * bonus);
  game.gold += gold;
  addFloatingText(game, m.x, m.y + 6, `+${gold}G`, '#facc15');
}

function killMob(game, m, depth) {
  const { def } = m;
  const mods = game.prog.getMods();
  m.dead = true;
  game.kills += 1;
  addDecal(game, m.x, m.y, def.isBoss ? 30 : 12 + Math.random() * 5);
  spawnParticles(game, m.x, m.y, def.color, def.isBoss ? 32 : 10);

  // Nel dungeon niente oro, loot, quest o reliquie: le ricompense arrivano alla vittoria
  if (game.dungeon) onDungeonKill(game, m);
  else dropGold(game, m);

  if (mods.vampHeal > 0) healHero(game, mods.vampHeal);
  const { manaOnKill, maxMana } = game.hero.stats;
  game.hero.mana = Math.min(maxMana, game.hero.mana + manaOnKill);
  registerKill(game, def.id);
  gainXp(game, def.xp);
  if (!game.dungeon) {
    dropLoot(game, m);
    onMobKilled(game, def.id);
  }

  if (def.isBoss) {
    addShake(game, 16);
    game.sound.playUpgrade();
    if (!game.dungeon) onBossDefeated(game);
  }

  if (mods.explodeOnKillPct > 0 && depth < 3) {
    const radius = 82 + mods.explodeRadiusAdd;
    const blast = Math.max(8, Math.round(m.maxHp * mods.explodeOnKillPct));
    addRing(game, m.x, m.y, radius, '#fb923c');
    if (depth === 0) game.sound.playExplosion();
    forEachMobInRadius(game, m.x, m.y, radius, (o) => damageMob(game, o, blast, { silent: true, depth: depth + 1 }));
  }
}

function teslaChain(game, source, baseDmg, jumps) {
  const hit = new Set([source]);
  let cur = source;
  const jumpDmg = Math.max(4, Math.round(baseDmg * 0.55));
  for (let j = 0; j < jumps; j++) {
    let next = null;
    let best = 165 * 165;
    forEachMobInRadius(game, cur.x, cur.y, 165, (m) => {
      const d = (m.x - cur.x) ** 2 + (m.y - cur.y) ** 2;
      if (!hit.has(m) && d < best) { best = d; next = m; }
    });
    if (!next) break;
    hit.add(next);
    game.lightnings.push({ x1: cur.x, y1: cur.y, x2: next.x, y2: next.y, life: 0.16, maxLife: 0.16 });
    damageMob(game, next, jumpDmg, { silent: true });
    cur = next;
  }
}

// Colpo diretto dell'eroe: boss, esecuzione, rubavita e sanguinamento passano da qui
export function hitMob(game, m, mult, { bleed = false } = {}) {
  if (m.dead) return;
  const { bossDamage, executeDamage, lifesteal } = game.hero.stats;
  let { dmg, isCrit } = rollDamage(game, mult);
  if (m.def.isBoss) dmg = Math.round(dmg * (1 + bossDamage));
  if (m.hp < m.maxHp * EXECUTE_THRESHOLD) dmg = Math.round(dmg * (1 + executeDamage));
  const dealt = Math.min(dmg, m.hp);
  if (bleed) applyBleed(m);
  damageMob(game, m, dmg, { isCrit });
  if (lifesteal > 0) healHero(game, dealt * lifesteal);
}

// Colpo ad arco davanti all'eroe. Ritorna il numero di nemici colpiti.
export function arcAttack(game, { range, arc, mult, color, bleed = false, basic = false }) {
  const hero = game.hero;
  game.slashes.push({ x: hero.x, y: hero.y, angle: hero.angle, radius: range, arc, color, life: 0.16, maxLife: 0.16 });
  const targets = [];
  forEachMobInRadius(game, hero.x, hero.y, range, (m) => {
    const a = Math.atan2(m.y - hero.y, m.x - hero.x);
    if (Math.abs(angleDiff(a, hero.angle)) <= arc / 2) targets.push(m);
  });
  const { bleedChance } = game.hero.stats;
  for (const m of targets) {
    hitMob(game, m, mult, { bleed: bleed || (basic && Math.random() < bleedChance) });
  }
  const jumps = game.prog.getMods().teslaChain;
  if (jumps > 0 && targets.length > 0) teslaChain(game, targets[0], rollDamage(game, mult).dmg, jumps);
  return targets.length;
}

export function areaAttack(game, x, y, radius, mult) {
  forEachMobInRadius(game, x, y, radius, (m) => hitMob(game, m, mult));
}

// Fine della Carica: urto, poi eventuali stordimento ed esplosione dai talenti
export function chargeImpact(game, { radius, stunRadius, explodeRadius }, mult) {
  const { x, y, stats } = game.hero;
  areaAttack(game, x, y, radius, mult);
  if (stats.chargeStun > 0) forEachMobInRadius(game, x, y, stunRadius, (m) => applyStun(m, stats.chargeStun));
  if (stats.chargeExplode > 0) {
    addRing(game, x, y, explodeRadius, '#c084fc');
    game.sound.playExplosion();
    areaAttack(game, x, y, explodeRadius, stats.chargeExplode);
  }
}
