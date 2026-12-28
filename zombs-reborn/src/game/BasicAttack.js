import { getClass } from '../data/config.js';
import { arcAttack, areaAttack } from './CombatSystem.js';
import { takeAttack } from './TalentEffects.js';
import { spawnProjectile } from './ProjectileSystem.js';
import { findDummy, dummyDistance } from './DummySystem.js';
import { sees } from './DungeonLayout.js';
import { MOUNT } from '../data/mounts.js';
import { DUMMY } from '../data/dummy.js';
import { isInVillage } from './WorldSystem.js';
import { applyBrake, isFleeing } from './HeroMovement.js';

const PROJECTILE_COLORS = { bolt: '#a78bfa', arrow: '#e2e8f0', holy: '#fde68a' };

export const getAttack = (game) => getClass(game.hero.classId).attack;
export const isRanged = (game) => getAttack(game).kind === 'projectile';

// Dall'area sicura i mob non rispondono: a distanza da lì non si combatte
// Fa eccezione il Manichino, se l'eroe gli è vicino o lo sta attaccando
export const isHoldingFire = (game) => isRanged(game) && !game.dungeon && isInVillage(game, game.hero.x, game.hero.y)
  && !(findDummy(game) && !game.auto.enabled && dummyDistance(game) <= DUMMY.panelRange);

// Il Manichino si colpisce a mano: ordinato, o a ridosso
const skipsDummy = (game, m, d) => m.def.dummy && (game.auto.enabled || (m !== game.hero.attackTarget && d > DUMMY.autoRange));

// Distanza a cui l'eroe smette di avvicinarsi al bersaglio
export function attackReach(game, target) {
  // In zona sicura non si spara: si continua ad avvicinarsi
  if (isHoldingFire(game)) return 0;
  const { range } = getAttack(game);
  return range + target.radius - (isRanged(game) ? 20 : 8);
}

const widerSplash = (game, splash) => ({ ...splash, radius: splash.radius * (1 + (game.hero.stats.aoePct || 0)) });

function shoot(game, attack) {
  const hero = game.hero;
  const { situational, bonus, explode, states, chain, volley } = takeAttack(game);
  const shot = {
    angle: hero.angle, speed: attack.speed, range: attack.range + 60, style: attack.style,
    color: PROJECTILE_COLORS[attack.style], mult: 1, splash: attack.splash && widerSplash(game, attack.splash), explode, chain,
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
  if (isHoldingFire(game) || isFleeing(hero)) return;
  let best = null;
  let bestD = Infinity;
  for (const m of game.mobs) {
    if (m.dead) continue;
    const d = Math.hypot(m.x - hero.x, m.y - hero.y) - m.radius;
    // In sella si colpisce solo chi si è scelto
    if (hero.mount && m !== hero.attackTarget) continue;
    // Dal villaggio le classi a distanza mirano solo al Manichino
    if (skipsDummy(game, m, d) || (!m.def.dummy && isRanged(game) && !game.dungeon && isInVillage(game, hero.x, hero.y))) continue;
    // Chi tira non mira attraverso muri e pilastri
    if (d <= attack.range && (m === hero.attackTarget || d < bestD) && (!isRanged(game) || sees(game, m))) {
      best = m;
      bestD = m === hero.attackTarget ? -Infinity : d;
    }
  }
  if (!best) return;
  if (!moving) hero.angle = Math.atan2(best.y - hero.y, best.x - hero.x);
  if (hero.swingCooldown > 0) return;

  hero.angle = Math.atan2(best.y - hero.y, best.x - hero.x);
  Object.assign(hero, { mount: null, mountLock: Math.max(hero.mountLock, MOUNT.lock) });
  hero.swingTimer = 0.2;
  hero.swingCooldown = hero.stats.attackCooldown;
  hero.combatTimer = 4;
  game.sound.playSwordSlash();
  if (attack.kind === 'projectile') {
    applyBrake(hero);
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
