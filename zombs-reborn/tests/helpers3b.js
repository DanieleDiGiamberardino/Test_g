// Impalcatura condivisa dei test dello Step 3B
import assert from 'node:assert/strict';

export const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const { Game } = await import('../src/game/Game.js');
const { refreshHeroStats, damageHero } = await import('../src/game/HeroSystem.js');
const { createItem } = await import('../src/game/LootSystem.js');
const { defenseReduction, levelPenalty, rollHit } = await import('../src/game/DamageSystem.js');
const { damageMob, hitMob } = await import('../src/game/CombatSystem.js');
const { updateStatusEffects, applyBleed } = await import('../src/game/CombatEffects.js');
const { castSkill, selectVariant, getSkillCooldown, getSkillCost } = await import('../src/game/SkillSystem.js');
const { learnTalent } = await import('../src/game/TalentSystem.js');
const { enterDungeon, scaleEnemy } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { computeSkillRefund } = await import('../src/game/Migration3b.js');
const config = await import('../src/data/config.js');

export const sound = new Proxy({ muted: false }, { get: (t, k) => (k in t ? t[k] : () => {}) });
const realRandom = Math.random;
export const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

// Casualità ripetibile: le simulazioni devono dare sempre lo stesso esito
export function seedRandom(seed) {
  let s = seed;
  Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

export const resetWorld = () => { store.clear(); seedRandom(7); };
export const restoreRandom = () => { Math.random = realRandom; };
export function newGame(level = 30) {
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false);
  game.hero.level = level;
  // Campo aperto: niente villaggio (che respinge i mob) né ostacoli
  Object.assign(game.hero, { x: 1440, y: 900 });
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  refill(game);
  return game;
}

export function refill(game) {
  refreshHeroStats(game);
  game.hero.hp = game.hero.stats.maxHp;
  game.hero.mana = game.hero.stats.maxMana;
}

// Attiva i nodi senza passare dai punti, per provare una meccanica alla volta.
// 'id' = 1 grado, 'id:3' = tre gradi, 'id:a' = metà della Scelta
export function talentState(...specs) {
  const state = { ranks: {}, choices: {} };
  for (const spec of specs) {
    const [id, value] = spec.split(':');
    state.ranks[id] = Number(value) || 1;
    if (value === 'a' || value === 'b') state.choices[id] = value;
  }
  return state;
}

export const emptyTalents = { ranks: {}, choices: {} };

// Un solo nemico immortale accanto all'eroe
export function dummy(game, distance = 45, boss = false) {
  const mob = game.mobs.find((m) => m.def.isBoss === (boss || undefined));
  game.mobs = [mob];
  const at = { x: game.hero.x + distance, y: game.hero.y };
  // La tana si sposta con lui: oltre il guinzaglio tornerebbe a casa curandosi
  Object.assign(mob, at, { homeX: at.x, homeY: at.y, hp: 1e7, maxHp: 1e7, dead: false, state: 'idle' });
  game.mobGrid.rebuild(game.mobs);
  game.hero.attackTarget = mob;
  return mob;
}

export function run(game, seconds, until = () => false) {
  for (let t = 0; t < seconds && !until(); t += 0.05) {
    game.update(0.05);
  }
}

export { Game, refreshHeroStats, damageHero, createItem, defenseReduction, levelPenalty, rollHit, damageMob, hitMob, updateStatusEffects, applyBleed, castSkill, selectVariant, getSkillCooldown, getSkillCost, learnTalent, enterDungeon, scaleEnemy, toggleAuto, saveGame, loadGame, computeSkillRefund, config };
