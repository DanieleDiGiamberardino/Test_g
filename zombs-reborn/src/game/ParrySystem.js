// Parata attiva: una finestra di guardia che blocca un colpo e risponde. Nessuna casualità qui:
// il contrattacco ha danno e critico fissi
import { CRIT_MULT, STAGGER } from '../data/config.js';
import { damageMob, forEachMobInRadius } from './CombatSystem.js';
import { healHero } from './HeroSystem.js';
import { applyStun } from './CombatEffects.js';
import { applyState } from './ComboSystem.js';
import { giveShield } from './kits/kitUtils.js';
import { cutCooldowns } from './TalentProcs.js';
import { voiceParry } from './SoundSkills.js';
import { addStagger } from './StaggerSystem.js';
import { addFloatingText, addRing } from './Effects.js';
import { spawnFx } from './VisualFx.js';
import { powerParry } from './LegendaryPowers.js';
import { emitCombatEvent } from './CombatEvents.js';

const REACH = 260;

export function startParry(game, def, power) {
  const manual = Boolean(game.skillSource[def.id]?.manual);
  game.hero.parry = {
    id: def.id, time: def.window, window: def.window, block: def.block, counter: def.counter, stagger: def.stagger, power, manual,
  };
  game.party?.onDefense('parry');
  game.sound.playPlace();
  return true;
}

export function updateParry(game, dt) {
  const { parry } = game.hero;
  if (!parry) return;
  parry.time -= dt;
  if (parry.time <= 1e-9) game.hero.parry = null;
}

function nearestFoe(game) {
  const { hero } = game;
  let best = null;
  let bestD = REACH;
  for (const m of game.mobs) {
    const d = Math.hypot(m.x - hero.x, m.y - hero.y);
    if (!m.dead && d <= bestD) { best = m; bestD = d; }
  }
  return best;
}

function strikeBack(game, p, foe) {
  const { hero } = game;
  const c = p.counter;
  const crit = Boolean(c.crit);
  const dmg = hero.stats.attack * c.mult * p.power * (crit ? CRIT_MULT * (1 + hero.stats.critDamage) : 1);
  const hit = (m) => damageMob(game, m, dmg, { isCrit: crit, silent: true, color: '#fde68a' });
  if (crit) spawnFx(game, 'crit', hero.x, hero.y);
  if (c.radius) {
    addRing(game, hero.x, hero.y, c.radius, '#fde68a', 0.4);
    forEachMobInRadius(game, hero.x, hero.y, c.radius, hit);
  } else if (foe) hit(foe);
  if (!foe || foe.dead) return;
  if (c.stun) applyStun(foe, c.stun);
  if (c.freeze) {
    applyStun(foe, c.freeze);
    applyState(foe, 'frozen', c.freeze);
  }
}

// Chiamata da `damageHero`: ritorna il danno che passa la guardia
export function resolveParry(game, dmg, source) {
  const { hero } = game;
  const p = hero.parry;
  hero.parry = null;
  const blocked = Math.round(dmg * p.block);
  const c = p.counter;
  const foe = source && !source.dead ? source : nearestFoe(game);
  addRing(game, hero.x, hero.y, hero.radius + 30, '#f8fafc', 0.35, p.id);
  addFloatingText(game, hero.x, hero.y - 48, 'PARATA!', '#fde68a', 1.1);
  voiceParry(game);
  game.hitstopSeq += 1;
  if (!source?.def.dummy) emitCombatEvent(game, 'parry', { manual: p.manual });
  if (game.dungeon) {
    if (p.manual) game.dungeon.metrics.parries += 1;
    // La barra di Stagger è del Boss: la parata la spinge anche se ha parato un suo minion
    const boss = foe?.stagger ? foe : game.mobs.find((m) => m.stagger && !m.dead);
    if (boss) addStagger(game, boss, p.stagger * (p.manual ? 1 : STAGGER.autoFactor));
  }
  strikeBack(game, p, foe);
  powerParry(game);
  if (c.heal) healHero(game, hero.stats.maxHp * c.heal * p.power);
  if (c.toHeal) healHero(game, blocked * c.toHeal);
  if (c.shield) giveShield(game, c.shield * p.power, 6);
  if (c.cdr) cutCooldowns(game, (cd) => cd - c.cdr, p.id);
  if (c.empower) hero.empoweredCrit = true;
  return dmg - blocked;
}
