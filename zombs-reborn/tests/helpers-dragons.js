// Duello in campo aperto contro un Boss Mondiale: l'eroe attacca, usa le abilità e schiva i preavvisi
import { newGame, createItem, refill, castSkill, config, seedRandom } from './helpers3b.js';

const { isSkillReady } = await import('../src/game/SkillSystem.js');
const { scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { isInTelegraph } = await import('../src/game/MobAttacks.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');

const { ENEMY_TYPES, ZONES, GEAR_SLOTS, SKILL_BY_ID } = config;
export const LAIRS = { dune_dragon: 'deserto', frost_dragon: 'tundra', obsidian_dragon: 'ossidiana' };

export function lair(type, level = 30) {
  const zone = LAIRS[type] || 'valscura';
  const game = newGame(level);
  assert(travelTo(game, zone));
  return { game, spawn: ZONES[zone].spawns.find((s) => s.type === type) };
}

function assert(ok) {
  if (!ok) throw new Error('viaggio fallito');
}

export function duel(type, heroLevel, mobLevel, { seed = 1, dodge = true } = {}) {
  seedRandom(seed * 7919 + 1);
  const { game } = lair(type, 30);
  game.hero.level = heroLevel;
  for (const { id } of GEAR_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity: 'rare', level: heroLevel });
  for (const key in game.enhance) game.enhance[key] = 3;
  refill(game);
  const mob = game.mobs.find((m) => m.def.id === type);
  const def = scaleToLevel(ENEMY_TYPES[type], mobLevel);
  Object.assign(mob, { def, hp: def.hp, maxHp: def.hp, x: 1440, y: 900, homeX: 1440, homeY: 900 });
  Object.assign(game, { mobs: [mob], packs: [], nodes: [] });
  game.nodeGrid.rebuild([]);
  game.mobGrid.rebuild(game.mobs);
  const hero = Object.assign(game.hero, { x: 1340, y: 900 });
  const seen = new Set();
  let t = 0;
  for (; t < 180 && !mob.dead && !hero.dead; t += 0.05) {
    const tg = mob.telegraph;
    if (tg) seen.add(tg.shape);
    if (dodge && tg && isInTelegraph(tg, hero)) {
      let a = Math.atan2(hero.y - tg.y, hero.x - tg.x);
      if (tg.shape === 'cone' || tg.shape === 'line') a = (tg.angle || 0) + (Math.sin(a - (tg.angle || 0)) >= 0 ? 1 : -1) * Math.PI / 2;
      if (tg.shape === 'donut') a += Math.PI;
      hero.x += Math.cos(a) * hero.stats.speed * 0.05;
      hero.y += Math.sin(a) * hero.stats.speed * 0.05;
      hero.attackTarget = null;
    } else {
      hero.attackTarget = mob;
      const d = Math.hypot(mob.x - hero.x, mob.y - hero.y);
      for (const id of ['warcry', 'charge', 'whirlwind', 'cleave']) {
        const inRange = id === 'charge' ? d > 140 : id === 'cleave' ? d < SKILL_BY_ID.cleave.range : d < 110;
        if (inRange && isSkillReady(game, id)) castSkill(game, id);
      }
    }
    game.update(0.05);
  }
  return { win: mob.dead, t, hp: hero.dead ? 0 : hero.hp / hero.stats.maxHp, shapes: seen };
}
