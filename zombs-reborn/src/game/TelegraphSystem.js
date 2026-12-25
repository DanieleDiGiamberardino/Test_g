// Preavvisi, pozze e proiettili nemici delle spedizioni (`game.dungeon`)
import {
  TELEGRAPHS, HOSTILE_SHOT, LETHAL_GAP, CORROSION, DUNGEON_ENEMIES, ENEMY_LEVEL_GROWTH, EXPEDITION_BY_ID, PARTY,
} from '../data/config.js';
import { shapeContains, fitsArena } from './telegraphShapes.js';
import { checkPerfectDodge, awardPerfectDodge, isInvulnerable } from './DodgeSystem.js';
import { damageHero } from './HeroSystem.js';
import { applyBuff, flushBuffs } from './BuffSystem.js';
import { addRing, addShake } from './Effects.js';

// Danno di riferimento della spedizione: quello del suo Boss
export function mechanicDamage(game, mult) {
  const e = EXPEDITION_BY_ID[game.dungeon.id];
  const power = ENEMY_LEVEL_GROWTH ** (e.level - 1) * e.dmgMult * e.mechMult;
  return DUNGEON_ENEMIES.mythic_boss.damage * power * (1 + PARTY.dmgPerMember * (game.dungeon.partySize - 1)) * mult;
}

// Ritorna il preavviso creato, o null se l'arena non ha spazio
export function spawnTelegraph(game, key, { x, y, angle = 0, source = null, damage = null }) {
  const def = TELEGRAPHS[key];
  const { telegraphs } = game.dungeon;
  const t = {
    ...def, key, x, y, ux: Math.cos(angle), uy: Math.sin(angle), source, pdConsumed: false,
    damage: damage ?? mechanicDamage(game, def.mult), time: def.windup,
  };
  if (!fitsArena(telegraphs, t)) return null;
  if (t.shape !== 'none') {
    const lethal = telegraphs.filter((o) => o.shape !== 'none').sort((a, b) => a.time - b.time);
    for (const o of lethal) if (Math.abs(o.time - t.time) < LETHAL_GAP - 1e-9) t.time = o.time + LETHAL_GAP;
    t.windup = t.time;
  }
  telegraphs.push(t);
  if (source) source.cast = t;
  return t;
}

export function cancelTelegraph(game, t) {
  const { telegraphs } = game.dungeon;
  const i = telegraphs.indexOf(t);
  if (i >= 0) telegraphs.splice(i, 1);
  if (t.source?.cast === t) t.source.cast = null;
}

// Tutti i lanci di una fonte (stordita, spezzata)
export function cancelCasts(game, source) {
  for (const t of [...game.dungeon.telegraphs]) if (t.source === source) cancelTelegraph(game, t);
}

export function spawnShot(game, source, angle) {
  const { speed, radius, range, mult, color } = HOSTILE_SHOT;
  game.dungeon.shots.push({
    x: source.x, y: source.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, radius, color,
    life: range / speed, source, damage: mechanicDamage(game, mult), pdConsumed: false,
  });
}

function mend(game, t) {
  const { radius, pct, bossPct } = t.source.def.heal;
  for (const m of game.mobs) {
    if (!m.dead && Math.hypot(m.x - t.source.x, m.y - t.source.y) <= radius) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * (m.def.isBoss ? bossPct : pct));
  }
  addRing(game, t.source.x, t.source.y, radius, t.color, 0.4);
}

function resolve(game, t) {
  if (t.source?.cast === t) t.source.cast = null;
  if (t.key === 'mend') {
    mend(game, t);
    return;
  }
  const { hero } = game;
  if (t.shape !== 'donut' && t.shape !== 'line') addRing(game, t.x, t.y, t.radius, t.color, 0.35);
  else addRing(game, t.x, t.y, t.radius || t.width, t.color, 0.35);
  addShake(game, 8);
  game.sound.playExplosion();
  if (t.soak) {
    // Basta occuparne una: le altre toccano ai compagni
    if (!t.towers.some((p) => shapeContains(p, hero.x, hero.y, -t.radius * 0.1))) damageHero(game, t.damage, t.source, { dodgeable: false, label: t.name, heavy: true });
    return;
  }
  const contains = (p) => shapeContains(t, p.x, p.y);
  checkPerfectDodge(game, t, contains);
  if (contains(hero)) {
    const hit = !isInvulnerable(game);
    damageHero(game, t.damage, t.source, { label: t.name, heavy: true });
    if (hit && t.debuff && !hero.dead) {
      applyBuff(game, t.debuff, { duration: CORROSION.duration, mods: { defensePct: CORROSION.defensePct } });
      flushBuffs(game);
    }
  }
  if (t.pool) game.dungeon.pools.push({ x: t.x, y: t.y, radius: t.radius, time: t.pool.duration, duration: t.pool.duration, next: t.pool.tick, tick: t.pool.tick, damage: mechanicDamage(game, t.pool.mult) });
  if (t.suicide && t.source && !t.source.dead) t.source.dead = true;
}

function updatePools(game, dt) {
  const { pools } = game.dungeon;
  for (let i = pools.length - 1; i >= 0; i--) {
    const p = pools[i];
    p.time -= dt;
    p.next -= dt;
    if (p.next <= 0) {
      p.next += p.tick;
      if (Math.hypot(game.hero.x - p.x, game.hero.y - p.y) <= p.radius - 5) damageHero(game, p.damage, null, { label: 'Pozza tossica' });
    }
    if (p.time <= 0) pools.splice(i, 1);
  }
}

function updateShots(game, dt) {
  const { shots } = game.dungeon;
  const { hero } = game;
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (!hero.dead && Math.hypot(hero.x - s.x, hero.y - s.y) <= hero.radius + s.radius - 3) {
      if (!isInvulnerable(game)) {
        damageHero(game, s.damage, s.source, { label: 'Dardo d’ombra' });
        shots.splice(i, 1);
        continue;
      }
      // Attraversa l'eroe in i-frame: vale una Schivata Perfetta, una volta sola
      if (!s.pdConsumed) {
        s.pdConsumed = true;
        awardPerfectDodge(game);
      }
    }
    if (s.life <= 0) shots.splice(i, 1);
  }
}

export function updateTelegraphs(game, dt) {
  const { telegraphs } = game.dungeon;
  for (const t of [...telegraphs]) {
    if (t.source?.dead) {
      cancelTelegraph(game, t);
      continue;
    }
    t.time -= dt;
    if (t.time > 1e-9) continue;
    telegraphs.splice(telegraphs.indexOf(t), 1);
    resolve(game, t);
    if (!game.dungeon) return;
  }
  updatePools(game, dt);
  updateShots(game, dt);
}
