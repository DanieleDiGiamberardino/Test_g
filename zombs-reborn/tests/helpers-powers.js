// Banco dei Poteri Leggendari: un lancio su nemici fermi, con e senza il Potere
import { newGame, refill, createItem, run } from './helpers3b.js';

const { castSkill } = await import('../src/game/SkillSystem.js');
const { refreshHeroStats } = await import('../src/game/HeroStats.js');
const { classWeights } = await import('../src/data/classLoot.js');

export { classWeights };

export function powerGame(classId, skillId, power) {
  const game = newGame(60);
  game.startFromMenu(false, { classId });
  game.hero.level = 60;
  game.nodes = [];
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 900, angle: 0 });
  const weapon = createItem(game, { slot: 'weapon', rarity: 'legendary', level: 60 });
  Object.assign(weapon, { classId, affixes: [], ...(power ? { power } : {}) });
  game.equipped.weapon = weapon;
  game.equippedSkills = [skillId, null, null, null, null];
  game.skillCd[skillId] = 0;
  refreshHeroStats(game);
  refill(game);
  // Uno stampo per i bersagli
  game.template = game.mobs.find((m) => !m.def.isBoss && !m.def.dummy);
  game.mobs = [];
  game.spawns = [];
  game.packs = [];
  return game;
}

// Nemici immortali e disarmati davanti all'eroe
export function targets(game, at = [[70, 0], [90, 30], [90, -30]]) {
  const { template } = game;
  game.mobs = at.map(([dx, dy]) => {
    const x = game.hero.x + dx;
    const y = game.hero.y + dy;
    return {
      ...template, x, y, homeX: x, homeY: y, hp: 1e9, maxHp: 1e9, dead: false, state: 'idle', states: {}, bleed: null,
      def: { ...template.def, speed: 0, damage: 0, defense: 0, level: 60 },
    };
  });
  game.mobGrid.rebuild(game.mobs);
  return game.mobs;
}

// Senza attacco base: si misura la sola abilità
export function castAndRun(game, skillId, seconds = 4) {
  const mobs = targets(game);
  game.hero.swingCooldown = 1e9;
  Math.random = () => 0.5;
  if (!castSkill(game, skillId, { manual: true })) throw new Error(`lancio ${skillId}`);
  run(game, seconds, () => { game.hero.swingCooldown = 1e9; return false; });
  return mobs.reduce((s, m) => s + 1e9 - m.hp, 0);
}
