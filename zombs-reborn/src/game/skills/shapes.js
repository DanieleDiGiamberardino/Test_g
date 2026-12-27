// Forme delle skill descritte dai dati (data/skills/): come colpiscono. Ritornano false senza bersaglio
import { arcAttack, areaAttack, hitMob } from '../CombatSystem.js';
import { spawnProjectile, spawnArea } from '../ProjectileSystem.js';
import { sees, blockedAt } from '../DungeonLayout.js';
import { resolveCollisions } from '../WorldSystem.js';
import { pullMobs } from '../CombatEffects.js';
import { addRing, addShake, spawnParticles } from '../Effects.js';
import { aim, nearestMob } from '../kits/kitUtils.js';
import { skillImpact } from '../Impacts.js';
import { voiceSkill } from '../SoundSkills.js';
import { powerJumps, powerPool } from '../LegendaryPowers.js';
import { eachTarget } from '../partyHooks.js';
import { vfxLife } from '../../data/vfx.js';

const color = (d) => d.color || '#fbbf24';
const hitOf = (d) => ({ skill: true, skillId: d.id, rider: d });

function burst(game, d, x, y, power) {
  addRing(game, x, y, d.radius, color(d), 0.45, d.vfx);
  spawnParticles(game, x, y, color(d), 10);
  addShake(game, 4);
  voiceSkill(game, d.id, 'hit', 'playShockwave');
  skillImpact(game, d, x, y, d.radius);
  areaAttack(game, x, y, d.radius, (d.mult || 0) * power, hitOf(d));
}

// Fine di un balzo: urto attorno al punto d'arrivo
export function dashImpact(game, { def, power }) {
  burst(game, def, game.hero.x, game.hero.y, power);
}

// Colpo annunciato: il danno arriva quando il preavviso finisce, l'eroe intanto è libero
function announce(game, d, { x, y }, delay, power, extra = {}) {
  spawnArea(game, { x, y, radius: d.radius, delay, windup: delay, interval: 0.1, color: color(d), vfx: d.vfx, hit: hitOf(d), burst: { def: d, power }, ...extra });
}

export function landArea(game, a) {
  const { def: d, power, echo, absorbed } = a.burst;
  // Bastione: più lo scudo ha fermato, più forte esplode (al massimo uno scudo intero)
  const share = d.absorb ? Math.max(0, Math.min(1, (game.hero.absorbed - absorbed) / (game.hero.stats.maxHp * d.shield))) : 0;
  burst(game, d, a.x, a.y, power * (1 + share * (d.absorb || 0)));
  if (d.echo && !echo) announce(game, d, a, d.echo, power, { burst: { def: d, power, echo: true } });
}

// Fin dove arriva una linea prima di un muro
function reachOf({ hero, dungeon }, angle, range) {
  let reach = range;
  if (dungeon) for (reach = 0; reach < range && !blockedAt(dungeon.layout, dungeon.open, hero.x + Math.cos(angle) * reach, hero.y + Math.sin(angle) * reach); reach += 12);
  return Math.min(reach, range);
}

// Segno in linea dietro un colpo (solo disegno): viaggia come un fendente
function lineFx(game, d, angle) {
  const { x, y } = game.hero;
  const life = vfxLife(d.vfx);
  game.slashes.push({ x, y, angle, radius: reachOf(game, angle, d.range), arc: 1, color: color(d), life, maxLife: life, vfx: d.vfx });
}

function shot(game, d, angle, power) {
  if (d.trail) lineFx(game, d, angle);
  spawnProjectile(game, {
    angle, speed: d.speed, range: d.range, size: d.size || 10, style: d.style, color: color(d),
    pierce: d.pierce, explode: d.explode, mult: d.mult * power, hit: hitOf(d), pool: powerPool(game, d, power), vfx: d.vfx, hitVfx: d.hitVfx,
  });
}

export const SHAPES = {
  // Solo effetti sull'eroe: qui il lancio si vede, e `touch` lo mostra su ogni compagno
  none(game, d) {
    const { hero } = game;
    addRing(game, hero.x, hero.y, 90, color(d), 0.5, d.vfx);
    voiceSkill(game, d.id, 'cast', 'playHeal');
    if (d.touch) eachTarget(game, () => { if (game.hero !== hero) addRing(game, game.hero.x, game.hero.y, 90, color(d), 0.5, d.touch); });
    return true;
  },
  arc(game, d, power) {
    aim(game, d.range + 40);
    game.hero.swingTimer = 0.2;
    voiceSkill(game, d.id, 'cast', 'playSwordSlash');
    skillImpact(game, d, game.hero.x, game.hero.y, d.range);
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
    if (d.windup) {
      announce(game, d, target, d.windup, power);
      voiceSkill(game, d.id, 'cast');
    } else burst(game, d, target.x, target.y, power);
    return true;
  },
  // Scudo subito, esplosione alla fine del preavviso attorno all'eroe
  bastion(game, d, power) {
    announce(game, d, game.hero, d.windup, power, { follow: true, burst: { def: d, power, absorbed: game.hero.absorbed } });
    voiceSkill(game, d.id, 'cast', 'playPlace');
    return true;
  },
  shot(game, d, power) {
    if (!aim(game, d.range) && !d.loose) return false;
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
    voiceSkill(game, d.id, 'cast', 'playDash');
    return true;
  },
  // Fulmine che salta di nemico in nemico
  leap(game, d, power) {
    let target = aim(game, d.range);
    if (!target) return false;
    const hit = new Set();
    // Con `rebound`, finiti i bersagli nuovi torna una volta sola su chi ha già colpito
    const again = new Set();
    let from = game.hero;
    const jumps = d.jumps + powerJumps(game, target);
    for (let i = 0; target && i <= jumps; i++) {
      const second = hit.has(target);
      (second ? again : hit).add(target);
      game.lightnings.push({ x1: from.x, y1: from.y, x2: target.x, y2: target.y, life: 0.22, maxLife: 0.22 });
      hitMob(game, target, d.mult * power * (second ? d.rebound : 1), hitOf(d));
      from = target;
      target = nearestMob(game, d.jumpRange, from, hit);
      if (!target && d.rebound) target = nearestMob(game, d.jumpRange, from, new Set([...again, from])) || (again.has(from) ? null : from);
    }
    voiceSkill(game, d.id, 'cast', 'playShockwave');
    return true;
  },
  zone(game, d, power) {
    const target = d.at === 'hero' ? game.hero : aim(game, d.range);
    if (!target) return false;
    const ticks = Math.round(d.duration / d.interval);
    spawnArea(game, {
      x: target.x, y: target.y, radius: d.radius, duration: d.duration, interval: d.interval, style: d.style || 'banner',
      color: color(d), vfx: d.vfx, finale: d.finale, follow: d.follow, regenPct: d.regenPct, mult: ((d.mult || 0) * power) / ticks, hit: hitOf(d),
      aura: d.aura && { id: d.id, mods: Object.fromEntries(Object.entries(d.aura.mods).map(([k, v]) => [k, v * power])) },
    });
    if (!vfxLife(d.vfx)) addRing(game, target.x, target.y, d.radius, color(d), 0.5);
    voiceSkill(game, d.id, 'cast', 'playHeal');
    return true;
  },
  // Cavalieri affiancati che travolgono in linea: proiettili come gli altri, quindi li vede tutta la squadra
  cavalry(game, d, power) {
    const { hero, dungeon } = game;
    aim(game, d.range);
    lineFx(game, d, hero.angle);
    for (let i = 0; i < d.count; i++) {
      const side = (i - (d.count - 1) / 2) * d.lane;
      const at = { x: hero.x - Math.sin(hero.angle) * side, y: hero.y + Math.cos(hero.angle) * side };
      const walled = dungeon && blockedAt(dungeon.layout, dungeon.open, at.x, at.y);
      spawnProjectile(game, {
        angle: hero.angle, speed: d.speed, range: d.range, size: d.size, style: 'knight', vfx: 'knight', color: color(d),
        pierce: true, mult: d.mult * power, hit: hitOf(d), ...(walled ? {} : at),
      });
    }
    voiceSkill(game, d.id, 'cast', 'playRoar');
    return true;
  },
  trap(game, d, power) {
    const { x, y } = game.hero;
    spawnArea(game, { x, y, radius: d.radius, duration: 10, trap: true, style: 'trap', color: color(d), vfx: d.vfx, mult: d.mult * power, stun: d.stun, hit: hitOf(d) });
    voiceSkill(game, d.id, 'cast', 'playPlace');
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
