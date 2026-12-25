import { SKILL_BY_ID, getClass } from '../data/config.js';
import { talentsOf } from './TalentSystem.js';
import { applyBuff, flushBuffs } from './BuffSystem.js';
import { healHero } from './HeroSystem.js';
import { applyStun, pullMobs } from './CombatEffects.js';
import { applyState } from './ComboSystem.js';
import { forEachMobInRadius } from './CombatSystem.js';
import { giveShield } from './kits/kitUtils.js';
import { addRing } from './Effects.js';

// Inneschi dei talenti: chi genera l'evento chiama `fireProcs`. Nessuna casualità qui

export function cutCooldowns(game, apply, except = null) {
  for (const id of Object.keys(game.skillCd)) {
    if (id !== except && game.skillCd[id] > 0) game.skillCd[id] = Math.max(0, apply(game.skillCd[id]));
  }
}

const ACTIONS = {
  buff(game, t) {
    applyBuff(game, t.buff, { duration: t.duration, mods: t.mods, maxStacks: t.maxStacks });
  },
  cdr(game, t, ctx) {
    if (t.target === undefined) return cutCooldowns(game, (cd) => cd - t.seconds, ctx.skillId);
    const { id } = getClass(game.hero.classId).skills[t.target];
    game.skillCd[id] = Math.max(0, game.skillCd[id] - t.seconds);
  },
  cdrMult: (game, t, ctx) => cutCooldowns(game, (cd) => cd * t.mult, ctx.skillId),
  heal: (game, t) => healHero(game, game.hero.stats.maxHp * t.healPct),
  mana(game, t) {
    const { hero } = game;
    hero.mana = Math.min(hero.stats.maxMana, hero.mana + hero.stats.maxMana * t.manaPct);
  },
  shield(game, t) {
    const { hero } = game;
    if (t.add) {
      hero.shield += Math.round(hero.stats.maxHp * t.pct);
      hero.shieldTime = Math.max(hero.shieldTime, t.duration);
    } else giveShield(game, t.pct, t.duration);
    if (t.pull) pullMobs(game, t.pull);
    addRing(game, hero.x, hero.y, 60, '#38bdf8', 0.45);
  },
  freeze(game, t) {
    const { hero } = game;
    addRing(game, hero.x, hero.y, t.radius, '#7dd3fc', 0.3);
    forEachMobInRadius(game, hero.x, hero.y, t.radius, (m) => {
      applyStun(m, t.seconds);
      applyState(m, 'frozen', t.seconds);
    });
  },
};

function matches(game, t, ctx) {
  const { hero } = game;
  if (t.slot !== undefined && t.slot !== ctx.slot) return false;
  if (t.far !== undefined && !(ctx.distance >= t.far)) return false;
  if (t.threshold !== undefined && (hero.hp <= 0 || hero.hp > hero.stats.maxHp * t.threshold)) return false;
  if (t.during === 'skillBuff' && !(hero.buffTimer > 0)) return false;
  return true;
}

// "Ogni N eventi": ogni proc conta per sé
function counted(game, t) {
  if (!t.every) return true;
  const count = ((game.hero.counters[t.key] || 0) + 1) % t.every;
  game.hero.counters[t.key] = count;
  return count === 0;
}

function run(game, t, ctx) {
  if (t.icd) game.hero.procCd[t.key] = t.icd;
  ACTIONS[t.act](game, t, ctx);
}

export function fireProcs(game, on, ctx = {}) {
  for (const t of talentsOf(game, 'proc')) {
    if (t.on !== on || game.hero.procCd[t.key] > 0 || !matches(game, t, ctx)) continue;
    if (on !== 'timer' && !counted(game, t)) continue;
    run(game, t, ctx);
  }
  flushBuffs(game);
}

// Ricariche interne e proc a intervallo (solo mentre si combatte)
export function updateProcs(game, dt) {
  const { hero } = game;
  for (const key of Object.keys(hero.procCd)) {
    hero.procCd[key] -= dt;
    if (hero.procCd[key] <= 0) delete hero.procCd[key];
  }
  if (!(hero.combatTimer > 0)) return;
  for (const t of talentsOf(game, 'proc')) {
    if (t.on !== 'timer' || hero.procCd[t.key] > 0 || !matches(game, t, {})) continue;
    hero.procCd[t.key] = t.every;
    ACTIONS[t.act](game, t, {});
  }
}

export const slotOf = (skillId) => SKILL_BY_ID[skillId].slot;
