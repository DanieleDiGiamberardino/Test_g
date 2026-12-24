import { CRIT_MULT } from '../data/config.js';
import { MAX_ENTITY_PAD, angleDiff } from './gameUtils.js';
import { addDecal, addFloatingText, addRing, addShake, spawnParticles } from './Effects.js';
import { gainXp, healHero, onBossDefeated } from './HeroSystem.js';
import { provokePack } from './MobAI.js';
import { dropLoot } from './LootSystem.js';
import { onMobKilled } from './QuestSystem.js';

export function rollDamage(game, mult = 1) {
  const { attack, crit } = game.hero.stats;
  const isCrit = Math.random() < crit;
  const base = attack * mult * (0.9 + Math.random() * 0.2);
  return { dmg: Math.max(1, Math.round(base * (isCrit ? CRIT_MULT : 1))), isCrit };
}

export function forEachMobInRadius(game, x, y, radius, callback) {
  game.mobGrid.forEachNear(x, y, radius + MAX_ENTITY_PAD, (m) => {
    if (m.dead) return;
    const maxD = radius + m.radius;
    if ((m.x - x) ** 2 + (m.y - y) ** 2 <= maxD * maxD) callback(m);
  });
}

export function damageMob(game, m, dmg, { isCrit = false, silent = false, depth = 0 } = {}) {
  if (m.dead) return;
  m.hp -= dmg;
  m.hitFlash = 1;
  provokePack(game, m);
  addFloatingText(game, m.x, m.y - m.radius - 6, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fb923c' : '#f8fafc');
  if (!silent) {
    game.sound.playHitMob();
    spawnParticles(game, m.x, m.y, '#dc2626', 4);
  }
  if (m.hp <= 0) killMob(game, m, depth);
}

function killMob(game, m, depth) {
  const { def } = m;
  const mods = game.prog.getMods();
  m.dead = true;
  game.kills += 1;
  addDecal(game, m.x, m.y, def.isBoss ? 30 : 12 + Math.random() * 5);
  spawnParticles(game, m.x, m.y, def.color, def.isBoss ? 32 : 10);

  const [lo, hi] = def.gold;
  const gold = Math.round((lo + Math.random() * (hi - lo)) * game.prog.getStats().goldDropMult);
  game.gold += gold;
  addFloatingText(game, m.x, m.y + 6, `+${gold}G`, '#facc15');

  if (mods.vampHeal > 0) healHero(game, mods.vampHeal);
  gainXp(game, def.xp);
  dropLoot(game, m);
  onMobKilled(game, def.id);

  if (def.isBoss) {
    addShake(game, 16);
    game.sound.playUpgrade();
    onBossDefeated(game);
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

// Colpo ad arco davanti all'eroe. Ritorna il numero di nemici colpiti.
export function arcAttack(game, { range, arc, mult, color }) {
  const hero = game.hero;
  game.slashes.push({ x: hero.x, y: hero.y, angle: hero.angle, radius: range, arc, color, life: 0.16, maxLife: 0.16 });
  const targets = [];
  forEachMobInRadius(game, hero.x, hero.y, range, (m) => {
    const a = Math.atan2(m.y - hero.y, m.x - hero.x);
    if (Math.abs(angleDiff(a, hero.angle)) <= arc / 2) targets.push(m);
  });
  for (const m of targets) {
    const { dmg, isCrit } = rollDamage(game, mult);
    damageMob(game, m, dmg, { isCrit });
  }
  const jumps = game.prog.getMods().teslaChain;
  if (jumps > 0 && targets.length > 0) teslaChain(game, targets[0], rollDamage(game, mult).dmg, jumps);
  return targets.length;
}

export function areaAttack(game, x, y, radius, mult) {
  forEachMobInRadius(game, x, y, radius, (m) => {
    const { dmg, isCrit } = rollDamage(game, mult);
    damageMob(game, m, dmg, { isCrit });
  });
}
