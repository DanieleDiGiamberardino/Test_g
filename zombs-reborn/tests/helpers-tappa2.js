// Banco di prova del bilanciamento a Lv. 80: stesso gear, stessi semi per ogni build
import assert from 'node:assert/strict';
import { sound, seedRandom, refill, createItem, run, damageHero, config, Game, talentState, store } from './helpers3b.js';

const { initState } = await import('../src/game/GameState.js');
const Talents = await import('../src/game/TalentSystem.js');

// Il banco monta sempre le stesse quattro skill: per Mago e Chierico alcune oggi sono Evolute
const BENCH_BAR = {
  mage: ['fireball', 'frostnova', 'chain', 'arcaneshield'],
  cleric: ['hammer', 'consecrate', 'healwave', 'blessing'],
};

const SEEDS = [11, 23, 47];
const STEP = 0.05;
export function benchGame(classId, seed, { points = [], gearSkill = 0, level = 80 } = {}) {
  seedRandom(seed);
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId });
  initState(game, 1000, classId);
  game.hero.level = level;
  game.nodes = [];
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 900 });
  for (const { id } of config.GEAR_SLOTS) {
    game.equipped[id] = createItem(game, { slot: id, rarity: 'epic', level });
    game.equipped[id].affixes = gearSkill ? [{ key: 'skillCleave', value: gearSkill }] : [];
    game.enhance[id] = 10;
  }
  refill(game);
  // Punti spesi col gioco vero: soglie e genitori sono rispettati per costruzione
  const { branches } = config.CLASSES[classId].talents;
  for (const [index, amount] of points) {
    let spent = 0;
    for (const id of branches[index].ids) {
      while (spent < amount && Talents.learnTalent(game, id, 'a')) spent += 1;
    }
    assert.equal(spent, amount, `${classId} ramo ${index}`);
  }
  if (BENCH_BAR[classId]) game.equippedSkills = [...BENCH_BAR[classId], null];
  refill(game);
  game.skillAutoCast = [true, true, true, true];
  return game;
}

// Un boss e tre nemici fermi e disarmati accanto all'eroe
function arena(game, hp) {
  const boss = game.mobs.find((m) => m.def.isBoss);
  const trash = game.mobs.filter((m) => !m.def.isBoss).slice(0, 3);
  const ranged = config.CLASSES[game.hero.classId].attack.kind === 'projectile';
  const reach = ranged ? 150 : 50;
  [boss, ...trash].forEach((m, i) => {
    // Il primo nemico minore è addosso all'eroe: partono Balzo, Nova e le difese
    const at = { x: game.hero.x + (i === 1 ? 46 : reach + (i % 2) * 14), y: game.hero.y + [0, -34, 34, 14][i] };
    const max = i ? hp * 4 : 1e9;
    Object.assign(m, at, { homeX: at.x, homeY: at.y, hp: max, maxHp: max, dead: false, state: 'idle', def: { ...m.def, speed: 0, damage: 0, gold: [0, 0], xp: 0, level: game.hero.level, defense: 0 } });
  });
  game.mobs = [boss, ...trash];
  game.packs = [];
  game.spawns = [];
  return { boss, trash };
}

// Danno inflitto in 60s; la vita del boss scende col tempo, così contano anche le esecuzioni
export function damageRun(game) {
  const { boss, trash } = arena(game, game.hero.stats.attack);
  let total = 0;
  for (let t = 0; t < 60; t += STEP) {
    const all = [boss, ...trash];
    game.mobs = all;
    for (const m of all) if (m.dead) Object.assign(m, { dead: false, hp: m.maxHp, bleed: null, states: {}, stun: 0, embers: 0 });
    boss.hp = boss.maxHp * Math.max(0.02, 1 - t / 60);
    const before = all.map((m) => m.hp);
    game.hero.attackTarget = boss;
    game.hero.combatTimer = 4;
    game.hero.hp = Math.max(game.hero.hp, game.hero.stats.maxHp * 0.5);
    game.update(STEP);
    total += all.reduce((s, m, i) => s + Math.max(0, before[i] - Math.max(0, m.hp)), 0);
  }
  return total;
}

// Colpi ogni mezzo secondo, sempre più forti: nessuna cura rende immortali.
// Ritorna il colpo più duro retto, cioè quanto danno serve per abbattere la build
function survivalRun(game, hit) {
  const { boss } = arena(game, game.hero.stats.attack);
  let raw = hit;
  for (let t = 0; t < 240 && !game.hero.dead; t += 0.5) {
    boss.hp = boss.maxHp;
    game.hero.attackTarget = boss;
    raw *= 1.02;
    damageHero(game, raw, boss);
    run(game, 0.5, () => game.hero.dead);
  }
  return raw;
}

const average = (list) => list.reduce((a, b) => a + b, 0) / list.length;

export const measureDps = (classId, options) => average(SEEDS.map((s) => damageRun(benchGame(classId, s, options))));

export function measureEhp(classId, options) {
  // Stesso punto di partenza per tutte le build della classe
  const base = benchGame(classId, SEEDS[0]).hero.stats;
  const { defense, maxHp } = base;
  const hit = (maxHp / 30) * (1 + defense / (config.DEFENSE.base + config.DEFENSE.perLevel * 80));
  return average(SEEDS.map((s) => survivalRun(benchGame(classId, s, options), hit)));
}

export { talentState };
