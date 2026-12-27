import { MAX_ENTITY_PAD } from './gameUtils.js';
import { steerToward, isInVillage, resolveCollisions } from './WorldSystem.js';
import { damageHero } from './HeroSystem.js';
import { updateAttacks } from './MobAttacks.js';
import { getZone } from './ZoneSystem.js';
import { updateDungeonMob, onMobStunned } from './MinionSystem.js';

import { routeStep, lineOfSight } from './DungeonLayout.js';
import { addFloatingText } from './Effects.js';
import { MOUNT } from '../data/mounts.js';

export const LEASH = 520;

export function provokePack(game, mob) {
  for (const m of game.mobs) {
    if (m.pack === mob.pack && !m.dead && m.state !== 'chase') m.state = 'chase';
  }
}

function separate(game, m) {
  game.mobGrid.forEachNear(m.x, m.y, m.radius + MAX_ENTITY_PAD, (o) => {
    if (o === m || o.dead) return;
    const dx = m.x - o.x;
    const dy = m.y - o.y;
    const minD = m.radius + o.radius;
    const dSq = dx * dx + dy * dy;
    if (dSq < minD * minD && dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      const push = (minD - d) * 0.5;
      m.x += (dx / d) * push;
      m.y += (dy / d) * push;
    }
  });
}

function keepOutOfVillage(game, m) {
  const v = getZone(game).village;
  if (!isInVillage(game, m.x, m.y, m.radius)) return;
  const a = Math.atan2(m.y - v.y, m.x - v.x);
  m.x = v.x + Math.cos(a) * (v.radius + m.radius);
  m.y = v.y + Math.sin(a) * (v.radius + m.radius);
}

export const isHeroSafe = (game) => game.hero.dead || isInVillage(game, game.hero.x, game.hero.y);

export function updateMobs(game, dt) {
  const heroSafe = isHeroSafe(game);
  for (const m of game.mobs) updateMob(game, m, dt, heroSafe);
}

// L'eroe attivo è il bersaglio di questo nemico
export function updateMob(game, m, dt, heroSafe) {
    const hero = game.hero;
    if (m.dead) return;
    if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt * 6);
    if (m.attackAnim > 0) m.attackAnim = Math.max(0, m.attackAnim - dt * 4.5);
    if (m.attackCooldown > 0) m.attackCooldown -= dt;
    if (m.broken > 0) m.broken -= dt;
    // Gli Obelischi sono strutture: non si muovono e non attaccano
    if (m.def.obelisk || m.def.dummy) return;
    // Nelle spedizioni chi è in una sala non ancora raggiunta resta fermo
    if (m.dormant && m.state !== 'chase') return;
    if (m.stun > 0) {
      m.stun -= dt;
      if (game.dungeon) onMobStunned(game, m);
      keepOutOfVillage(game, m);
      return;
    }

    const dist = Math.hypot(hero.x - m.x, hero.y - m.y);
    const speed = m.def.speed * (m.slow > 0 ? 0.5 : 1);
    const homeDist = Math.hypot(m.x - m.homeX, m.y - m.homeY);

    // Al galoppo i branchi comuni si accorgono dell'eroe solo da vicino
    const calm = hero.mount && !game.dungeon && !m.def.isBoss && !m.def.elite ? MOUNT.aggro : 1;
    if (m.state === 'idle' && !heroSafe && dist < m.def.aggro * calm) provokePack(game, m);
    if (m.state === 'chase' && !game.dungeon && (heroSafe || homeDist > (m.def.leash || LEASH))) {
      m.state = 'return';
      if (m.def.dragon && !heroSafe) {
        // La scritta sul Drago arriva anche ai compagni in co-op
        addFloatingText(game, m.x, m.y - m.radius - 20, 'TORNA ALLA TANA', '#7dd3fc');
        game.pushToast('Il Drago torna alla tana', 'Lontano dalla tana si cura: combattilo lì vicino', 3200);
      }
    }

    if (m.state !== 'chase') m.telegraph = null;
    if (m.state === 'chase') {
      if (game.dungeon && updateDungeonMob(game, m, dist, dt)) return;
      if (updateAttacks(game, m, dist, dt)) return;
      const reach = m.radius + hero.radius + 6;
      const d = game.dungeon;
      // Chi attacca da lontano si ferma alla sua distanza, se non ha muri davanti
      if (dist > Math.max(reach, m.def.keepRange || 0) || (d && !lineOfSight(d.layout, d.open, m, hero))) {
        const to = d ? routeStep(d.layout, d.open, m, hero, m.radius) : hero;
        steerToward(game, m, to.x, to.y, speed, dt);
      } else {
        m.angle = Math.atan2(hero.y - m.y, hero.x - m.x);
        if (dist <= reach && m.attackCooldown <= 0) {
          m.attackCooldown = m.def.attackRate;
          m.attackAnim = 1;
          damageHero(game, m.def.damage, m);
        }
      }
    } else if (m.state === 'return') {
      steerToward(game, m, m.homeX, m.homeY, m.def.speed * 1.4, dt);
      m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.3 * dt);
      if (homeDist < 20) m.state = 'idle';
    } else {
      m.wanderTimer -= dt;
      if (m.wanderTimer <= 0) {
        m.wanderTimer = 2 + Math.random() * 3;
        m.wanderX = m.homeX + (Math.random() - 0.5) * 110;
        m.wanderY = m.homeY + (Math.random() - 0.5) * 110;
      }
      if (Math.hypot(m.wanderX - m.x, m.wanderY - m.y) > 6) {
        steerToward(game, m, m.wanderX, m.wanderY, m.def.speed * 0.35, dt);
      }
    }

    separate(game, m);
    // La spinta tra nemici non deve portarli dentro muri e pilastri
    if (game.dungeon) resolveCollisions(game, m);
    keepOutOfVillage(game, m);
}
