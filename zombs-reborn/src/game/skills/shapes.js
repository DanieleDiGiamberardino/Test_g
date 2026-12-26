// Forme delle skill descritte dai dati (data/skills/): come colpiscono. Ritornano false senza bersaglio
import { arcAttack, areaAttack, hitMob } from '../CombatSystem.js';
import { spawnProjectile, spawnArea } from '../ProjectileSystem.js';
import { sees } from '../DungeonLayout.js';
import { resolveCollisions } from '../WorldSystem.js';
import { pullMobs } from '../CombatEffects.js';
import { addRing, addShake, spawnParticles } from '../Effects.js';
import { aim, nearestMob } from '../kits/kitUtils.js';
import { powerJumps, powerPool } from '../LegendaryPowers.js';

const color = (d) => d.color || '#fbbf24';
const hitOf = (d) => ({ skill: true, skillId: d.id, rider: d });

function burst(game, d, x, y, power) {
  addRing(game, x, y, d.radius, color(d), 0.45, d.vfx);
  spawnParticles(game, x, y, color(d), 10);
  addShake(game, 4);
  game.sound.playShockwave();
  areaAttack(game, x, y, d.radius, (d.mult || 0) * power, hitOf(d));
}

// Fine di un balzo: urto attorno al punto d'arrivo
export function dashImpact(game, { def, power }) {
  burst(game, def, game.hero.x, game.hero.y, power);
}

function shot(game, d, angle, power) {
  spawnProjectile(game, {
    angle, speed: d.speed, range: d.range, size: d.size || 10, style: d.style, color: color(d),
    pierce: d.pierce, explode: d.explode, mult: d.mult * power, hit: hitOf(d), pool: powerPool(game, d, power), vfx: d.vfx,
  });
}

export const SHAPES = {
  none: () => true,
  arc(game, d, power) {
    aim(game, d.range + 40);
    game.hero.swingTimer = 0.2;
    game.sound.playSwordSlash();
    arcAttack(game, { range: d.range, arc: d.arc, mult: d.mult * power, color: color(d), vfx: d.vfx, ...hitOf(d) });
    return true;
  },
  area(game, d, power) {
    const { x, y } = game.hero;
    if (d.pull) pullMobs(game, d.radius);
    burst(game, d, x, y, power);
    return true;
  },
  blast(game, d, power) {
    const target = aim(game, d.range);
    if (!target) return false;
    const { x, y } = target;
    burst(game, d, x, y, power);
    // La seconda deflagrazione parte dopo un attimo
    if (d.echo) spawnArea(game, { x, y, radius: d.radius, delay: d.echo, interval: 0.1, ring: color(d), vfx: d.vfx, mult: d.mult * power, hit: hitOf(d) });
    return true;
  },
  shot(game, d, power) {
    if (!aim(game, d.range)) return false;
    const { hero } = game;
    if (d.seek) {
      // Una freccia per bersaglio, a partire dai più vicini; quelle in più tornano sui primi
      const foes = game.mobs.filter((m) => !m.dead && Math.hypot(m.x - hero.x, m.y - hero.y) <= d.range && sees(game, m))
        .sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y));
      for (let i = 0; i < d.seek; i++) {
        const m = foes[i % foes.length];
        shot(game, d, Math.atan2(m.y - hero.y, m.x - hero.x) + (i >= foes.length ? (i % 2 ? 0.06 : -0.06) : 0), power);
      }
    } else {
      const count = d.count || 1;
      for (let i = 0; i < count; i++) shot(game, d, hero.angle + (count > 1 ? (i / (count - 1) - 0.5) * (d.spread || 0.2) : 0), power);
    }
    game.sound.playDash();
    return true;
  },
  // Fulmine che salta di nemico in nemico
  leap(game, d, power) {
    let target = aim(game, d.range);
    if (!target) return false;
    const hit = new Set();
    let from = game.hero;
    const jumps = d.jumps + powerJumps(game, target);
    for (let i = 0; target && i <= jumps; i++) {
      hit.add(target);
      game.lightnings.push({ x1: from.x, y1: from.y, x2: target.x, y2: target.y, life: 0.22, maxLife: 0.22 });
      hitMob(game, target, d.mult * power, hitOf(d));
      from = target;
      target = nearestMob(game, d.jumpRange, from, hit);
    }
    game.sound.playShockwave();
    return true;
  },
  zone(game, d, power) {
    const target = d.at === 'hero' ? game.hero : aim(game, d.range);
    if (!target) return false;
    const ticks = Math.round(d.duration / d.interval);
    spawnArea(game, {
      x: target.x, y: target.y, radius: d.radius, duration: d.duration, interval: d.interval, style: d.style || 'banner',
      color: color(d), vfx: d.vfx, follow: d.follow, regenPct: d.regenPct, mult: ((d.mult || 0) * power) / ticks, hit: hitOf(d),
      aura: d.aura && { id: d.id, mods: Object.fromEntries(Object.entries(d.aura.mods).map(([k, v]) => [k, v * power])) },
    });
    addRing(game, target.x, target.y, d.radius, color(d), 0.5);
    game.sound.playHeal();
    return true;
  },
  trap(game, d, power) {
    const { x, y } = game.hero;
    spawnArea(game, { x, y, radius: d.radius, duration: 10, trap: true, style: 'trap', color: color(d), vfx: d.vfx, mult: d.mult * power, stun: d.stun, hit: hitOf(d) });
    game.sound.playPlace();
    return true;
  },
  dash(game, d, power) {
    const target = aim(game, d.range);
    if (!target) return false;
    const { hero } = game;
    const travel = Math.max(0, Math.hypot(target.x - hero.x, target.y - hero.y) - target.radius - hero.radius);
    const time = Math.max(0.05, travel / 900);
    hero.moveTarget = null;
    hero.dash = { vx: (Math.cos(hero.angle) * travel) / time, vy: (Math.sin(hero.angle) * travel) / time, time, impact: { def: d, power } };
    game.sound.playDash();
    return true;
  },
  // Scatto breve: lontano dal nemico più vicino, o in avanti se non ce ne sono
  blink(game, d, power) {
    const { hero } = game;
    const foe = nearestMob(game, 400);
    const angle = foe ? Math.atan2(hero.y - foe.y, hero.x - foe.x) : hero.angle;
    const from = { x: hero.x, y: hero.y };
    burst(game, d, from.x, from.y, power);
    for (let step = 0; step < 10; step++) {
      hero.x += Math.cos(angle) * (d.distance / 10);
      hero.y += Math.sin(angle) * (d.distance / 10);
      resolveCollisions(game, hero);
    }
    hero.moveTarget = null;
    spawnParticles(game, hero.x, hero.y, color(d), 12);
    game.sound.playDash();
    return true;
  },
};
