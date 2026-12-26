// Auto-Cast per singola abilità mentre si gioca a mano. L'AFK usa AutoCast.js
import { AUTO_CAST } from '../data/config.js';
import { castSkill, isSkillReady, getSkills, getWhirlwindRadius } from './SkillSystem.js';
import { resolveSkill } from './SkillScaling.js';
import { isMeasuring } from './DpsMeter.js';
import { isInVillage } from './WorldSystem.js';
import { sees } from './DungeonLayout.js';
import { saveGame } from './SaveSystem.js';

const CAST_ORDER = [3, 1, 2, 0, 4];
const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

const isSteering = (game) => Boolean(game.hero.order || game.hero.moveTarget) || MOVE_KEYS.some((k) => game.keys[k]);

const centerDistance = (game, m) => Math.hypot(m.x - game.hero.x, m.y - game.hero.y);
const edgeDistance = (game, m) => centerDistance(game, m) - m.radius;
const anyWithin = (game, range, distance = edgeDistance) => game.mobs.some((m) => !m.dead && distance(game, m) <= range);

// Stessa scelta di Fendente e Carica: il bersaglio indicato, altrimenti il più vicino
function nearest(game) {
  return game.mobs.reduce((best, m) => (!m.dead && (!best || centerDistance(game, m) < centerDistance(game, best)) ? m : best), null);
}

const ranged = (game, def) => game.mobs.some((m) => !m.dead && edgeDistance(game, m) <= def.range && sees(game, m));
const area = (game, def) => {
  const skill = resolveSkill(game, def.id);
  return anyWithin(game, skill.def.radius * (skill.variant.radiusMult || 1) * AUTO_CAST.areaFactor);
};
const buff = (game, def) => game.hero.buffTimer <= 0 && anyWithin(game, AUTO_CAST.buffRange[def.id]);

const RULES = {
  cleave(game, def) {
    const locked = game.hero.attackTarget;
    const target = locked && !locked.dead ? locked : nearest(game);
    return Boolean(target) && centerDistance(game, target) < def.range;
  },
  charge(game, def) {
    if (isSteering(game)) return false;
    const locked = game.hero.attackTarget;
    const target = locked && !locked.dead && centerDistance(game, locked) <= def.range ? locked : nearest(game);
    if (!target) return false;
    const d = centerDistance(game, target);
    return d >= AUTO_CAST.chargeMin && d < def.range;
  },
  whirlwind: (game) => anyWithin(game, getWhirlwindRadius(game) - 1, centerDistance),
  warcry: buff,
  fireball: ranged,
  chain: ranged,
  rapidshot: ranged,
  pierce: ranged,
  rain: ranged,
  hammer: ranged,
  frostnova: area,
  consecrate: area,
  healwave(game, def) {
    const hpPct = game.hero.hp / game.hero.stats.maxHp;
    return hpPct < AUTO_CAST.heal.low || (hpPct < AUTO_CAST.heal.engaged && anyWithin(game, def.radius));
  },
  arcaneshield: (game, def) => game.hero.shield <= 0 && buff(game, def),
  blessing: buff,
  leap: (game) => !isSteering(game) && anyWithin(game, AUTO_CAST.leapRange - 1),
};

// Skill Evolute e nuove Base: la regola segue il tipo (`ai`)
const BY_AI = {
  target: ranged,
  cluster: ranged,
  melee: ranged,
  nova: (game, def) => anyWithin(game, (def.radius || def.range) * AUTO_CAST.areaFactor),
  heal: (game) => game.hero.hp < game.hero.stats.maxHp * AUTO_CAST.heal.low,
  buff: (game, def) => !game.buffs[def.id] && anyWithin(game, AUTO_CAST.engageRange),
  escape: (game) => anyWithin(game, AUTO_CAST.leapRange - 1),
  parry: (game) => game.hero.hitFlash > 0.5,
};

// Ciò che sposta l'eroe non scatta mentre lo si sta guidando
const MOVES = ['dash', 'blink'];
const wants = (game, def) => (RULES[def.id]
  ? RULES[def.id](game, def)
  : !(MOVES.includes(def.shape) && isSteering(game)) && BY_AI[def.ai](game, def));

export function toggleSkillAutoCast(game, slot) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= game.skillAutoCast.length) return false;
  game.skillAutoCast[slot] = !game.skillAutoCast[slot];
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
  return true;
}

export function holdManualCast(game) {
  game.manualCastHold = AUTO_CAST.manualHold;
}

export function updateManualAutoCast(game, dt) {
  if (game.hero.dodge) return;
  if (game.manualCastHold > 0) game.manualCastHold -= dt;
  if (game.auto.enabled || !game.skillAutoCast.some(Boolean)) return;
  const { hero } = game;
  if (hero.dead || hero.dash || hero.mount || game.manualCastHold > 0) return;
  // Nel villaggio l'Auto-Cast lavora solo mentre si misura sul Manichino
  if (!game.dungeon && isInVillage(game, hero.x, hero.y) && !isMeasuring(game.meter, game.time)) return;
  const skills = getSkills(game);
  for (const slot of CAST_ORDER) {
    const def = skills[slot];
    if (!def || !game.skillAutoCast[slot] || !isSkillReady(game, def.id)) continue;
    if (wants(game, def)) castSkill(game, def.id);
  }
}
