import { getClass } from '../data/config.js';
import { arcAttack, areaAttack } from './CombatSystem.js';
import { takeAttack } from './TalentEffects.js';
import { spawnProjectile } from './ProjectileSystem.js';
import { isInVillage } from './WorldSystem.js';

const PROJECTILE_COLORS = { bolt: '#a78bfa', arrow: '#e2e8f0', holy: '#fde68a' };

export const getAttack = (game) => getClass(game.hero.classId).attack;
export const isRanged = (game) => getAttack(game).kind === 'projectile';

// Dall'area sicura i mob non rispondono: a distanza da lì non si combatte
export const isHoldingFire = (game) => isRanged(game) && !game.dungeon && isInVillage(game, game.hero.x, game.hero.y);

// Distanza a cui l'eroe smette di avvicinarsi al bersaglio
export function attackReach(game, target) {
  // In zona sicura non si spara: si continua ad avvicinarsi
  if (isHoldingFire(game)) return 0;
  const { range } = getAttack(game);
  return range + target.radius - (isRanged(game) ? 20 : 8);
}

function shoot(game, attack) {
  const hero = game.hero;
  const { situational, bonus, explode, states, chain, volley } = takeAttack(game);
  const shot = {
    angle: hero.angle, speed: attack.speed, range: attack.range + 60, style: attack.style,
    color: PROJECTILE_COLORS[attack.style], mult: 1, splash: attack.splash, explode, chain,
    hit: { situational, bonus, states, basic: true },
  };
  spawnProjectile(game, shot);
  if (!volley) return;
  // Ventaglio attorno alla freccia principale
  for (let i = 0; i < volley.count; i++) {
    const offset = (i / (volley.count - 1) - 0.5) * volley.spread;
    spawnProjectile(game, { ...shot, angle: hero.angle + offset, mult: volley.mult, explode: 0, chain: null });
  }
}

// Attacco base automatico sul bersaglio scelto o sul nemico più vicino a portata
export function updateBasicAttack(game, moving) {
  const hero = game.hero;
  const attack = getAttack(game);
  if (isHoldingFire(game)) return;
  let best = null;
  let bestD = Infinity;
  for (const m of game.mobs) {
    if (m.dead) continue;
    const d = Math.hypot(m.x - hero.x, m.y - hero.y) - m.radius;
    if (d <= attack.range && (m === hero.attackTarget || d < bestD)) {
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
  if (attack.kind === 'projectile') {
    shoot(game, attack);
    return;
  }
  const { sweep, situational, bonus, bleed, stun, explode, states } = takeAttack(game);
  arcAttack(game, {
    range: attack.range, arc: sweep ? Math.PI * 2 : attack.arc, mult: 1, color: '#e2e8f0',
    situational, bonus, bleed, stun, states,
  });
  if (explode) areaAttack(game, hero.x, hero.y, explode, 1, { situational, bonus });
}
