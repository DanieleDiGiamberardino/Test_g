import { hitMob, areaAttack, forEachMobInRadius, teslaChain } from './CombatSystem.js';
import { rollHit } from './DamageSystem.js';
import { healHero } from './HeroSystem.js';
import { applyStun } from './CombatEffects.js';
import { applyState } from './ComboSystem.js';
import { addRing, addShake, spawnParticles } from './Effects.js';
import { blockedAt } from './DungeonLayout.js';
import { swapPop } from './gameUtils.js';
import { getRelicEffects } from './RelicSystem.js';
import { applyBuff } from './BuffSystem.js';
import { landArea } from './skills/shapes.js';
import { skillImpact, addImpact } from './Impacts.js';
import { asOwner, eachTarget } from './partyHooks.js';
import { voiceSkill } from './SoundSkills.js';
import { BURST_VFX } from '../data/vfx.js';

const STEP = 12;

// `delay` rimanda il primo impulso; `windup` lo dichiara al disegno e `burst` è il colpo che cade alla fine.
// Proiettili e aree dell'eroe. Ogni colpo passa da hitMob: stesse formule della mischia
export function spawnProjectile(game, { angle, speed, range, size = 8, ...data }) {
  const { x, y } = game.hero;
  game.projectiles.push({
    ...(game.party ? { owner: game.party.activeId } : {}), x, y, angle, size, left: range, hits: new Set(),
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, ...data,
  });
}

export function spawnArea(game, { interval = 0.5, duration = interval, delay = 0, ...data }) {
  const owner = game.party ? { owner: game.party.activeId } : {};
  game.areas.push({ time: duration + delay, duration, interval, next: delay, hit: {}, mult: 0, ...owner, ...data });
}

function explode(game, p) {
  addRing(game, p.x, p.y, p.explode, p.color, 0.35, BURST_VFX[p.vfx]);
  spawnParticles(game, p.x, p.y, p.color, 8);
  addShake(game, 3);
  if (p.hit?.skillId) voiceSkill(game, p.hit.skillId, 'hit');
  if (p.hit?.rider) skillImpact(game, p.hit.rider, p.x, p.y, p.explode);
  areaAttack(game, p.x, p.y, p.explode, p.mult, p.hit);
  if (p.stun) forEachMobInRadius(game, p.x, p.y, p.explode, (m) => applyStun(m, p.stun));
  if (p.pool) spawnArea(game, { x: p.x, y: p.y, radius: p.explode, style: 'fire', hit: p.hit, ...p.pool });
}

function strike(game, p, m) {
  p.hits.add(m);
  if (p.hitVfx) addRing(game, m.x, m.y, m.radius + 16, p.color, 0.3, p.hitVfx);
  hitMob(game, m, p.mult, p.hit);
  // Chi esplode stordisce tutta l'area; chi trapassa (Martello) stordisce chi tocca
  if (p.stun) applyStun(m, p.stun);
  if (p.splash) {
    addRing(game, m.x, m.y, p.splash.radius, p.color, 0.2);
    forEachMobInRadius(game, m.x, m.y, p.splash.radius, (o) => {
      if (o !== m) hitMob(game, o, p.mult * p.splash.mult, p.hit);
    });
  }
  const jumps = p.hit?.basic && p.hits.size === 1 ? getRelicEffects(game).teslaChain : 0;
  if (jumps > 0) teslaChain(game, m, rollHit(game.hero.stats, { mult: p.mult }).dmg, jumps);
  // Tempesta Perpetua: un fulmine a catena dal primo bersaglio
  if (p.chain && p.hits.size === 1) teslaChain(game, m, rollHit(game.hero.stats, { mult: p.chain.mult }).dmg, p.chain.jumps);
}

// Ritorna false quando il proiettile ha finito
function advance(game, p, distance) {
  const x = p.x + p.vx * distance;
  const y = p.y + p.vy * distance;
  const d = game.dungeon;
  if (d && blockedAt(d.layout, d.open, x, y)) return finish(game, p);
  Object.assign(p, { x, y });
  const touched = [];
  forEachMobInRadius(game, p.x, p.y, p.size, (m) => { if (!p.hits.has(m)) touched.push(m); });
  if (!touched.length) return true;
  if (p.explode && !p.pierce) {
    explode(game, p);
    return false;
  }
  for (const m of touched) {
    strike(game, p, m);
    if (!p.pierce) return false;
  }
  return true;
}

function moveProjectile(game, p, dt) {
  const speed = Math.hypot(p.vx, p.vy);
  const travel = Math.min(p.left, speed * dt);
  const steps = Math.max(1, Math.ceil(travel / STEP));
  for (let i = 0; i < steps; i++) {
    if (!advance(game, p, travel / steps / speed)) return false;
  }
  p.left -= travel;
  return p.left > 0.01 || finish(game, p);
}

// Fine corsa, per distanza o contro un muro. Ritorna true se il proiettile torna indietro
function finish(game, p) {
  const speed = Math.hypot(p.vx, p.vy);
  if (p.boomerang) {
    // Torna verso l'eroe e può colpire di nuovo gli stessi nemici
    const { hero } = game;
    const angle = Math.atan2(hero.y - p.y, hero.x - p.x);
    Object.assign(p, { boomerang: false, angle, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, left: Math.hypot(hero.x - p.x, hero.y - p.y) });
    p.hits.clear();
    return true;
  }
  if (p.explode && !p.pierce) explode(game, p);
  return false;
}

export function updateProjectiles(game, dt) {
  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    const p = game.projectiles[i];
    if (!asOwner(game, p.owner, () => moveProjectile(game, p, dt))) game.projectiles.splice(i, 1);
  }
}

function inside(a, o) {
  return Math.hypot(o.x - a.x, o.y - a.y) <= a.radius + (o.radius || 0);
}

function springTrap(game, a) {
  addRing(game, a.x, a.y, a.radius, a.color || '#facc15', 0.4, a.vfx);
  if (a.hit?.rider) {
    skillImpact(game, a.hit.rider, a.x, a.y, a.radius);
    voiceSkill(game, a.hit.rider.id, 'hit');
  }
  areaAttack(game, a.x, a.y, a.radius, a.mult, a.hit);
  forEachMobInRadius(game, a.x, a.y, a.radius, (m) => {
    applyStun(m, a.stun);
    applyState(m, 'stun');
  });
}

function tickArea(game, a) {
  if (a.burst) return landArea(game, a);
  if (a.ring) {
    addRing(game, a.x, a.y, a.radius, a.ring, 0.3, a.vfx);
    // In squadra l'anello di un'aura utile non si attenua mai
    if (game.party && (a.aura || a.regenPct || a.manaPct)) game.rings.at(-1).support = true;
  }
  if (a.mult) {
    // Solo per lo stile dei numeri: una zona con più colpi
    game.zoneTick = a.duration > a.interval * 1.5;
    areaAttack(game, a.x, a.y, a.radius, a.mult, a.hit);
    game.zoneTick = false;
  }
  if (a.slow) forEachMobInRadius(game, a.x, a.y, a.radius, (m) => { m.slow = a.interval + 0.15; });
  // Mana, stendardi, aure e cure a terra valgono per tutta la squadra
  if (a.manaPct || a.aura || a.regenPct) eachTarget(game, () => tickAlly(game, a));
}

function tickAlly(game, a) {
  if (!inside(a, game.hero)) return;
  if (a.manaPct) {
    const { hero } = game;
    hero.mana = Math.min(hero.stats.maxMana, hero.mana + hero.stats.maxMana * a.manaPct);
  }
  // Il bonus vale finché ci si resta dentro
  if (a.aura && game.party) game.party.onAura(a);
  else if (a.aura) applyBuff(game, a.aura.id, { duration: a.interval + 0.1, mods: a.aura.mods });
  if (a.regenPct) healHero(game, game.hero.stats.maxHp * a.regenPct * a.interval);
}

export function updateAreas(game, dt) {
  for (let i = game.areas.length - 1; i >= 0; i--) {
    const a = game.areas[i];
    if (asOwner(game, a.owner, () => stepArea(game, a, dt))) swapPop(game.areas, i);
  }
}

// Ritorna true quando l'area è esaurita
function stepArea(game, a, dt) {
  a.time -= dt;
  a.next -= dt;
  if (a.follow) Object.assign(a, { x: game.hero.x, y: game.hero.y });
  if (a.trap) {
    if (game.mobs.some((m) => !m.dead && inside(a, m))) {
      springTrap(game, a);
      return true;
    }
  } else if (a.next <= 1e-9 && a.time > 1e-6) {
    a.next += a.interval;
    tickArea(game, a);
  }
  const over = a.time <= 1e-9;
  // Gran finale di una firma a zona: ciò che resta a terra
  if (over && a.finale) {
    voiceSkill(game, a.hit.skillId, 'hit');
    addImpact(game, { x: a.x, y: a.y, radius: a.radius, weight: 2, theme: a.vfx });
  }
  return over;
}
