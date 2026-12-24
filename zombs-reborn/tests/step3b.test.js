import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  store, sound, near, seedRandom, newGame, refill, dummy, run, resetWorld, restoreRandom,
  Game, refreshHeroStats, damageHero, createItem, defenseReduction, levelPenalty, rollHit, damageMob, hitMob,
  updateStatusEffects, applyBleed, castSkill, selectVariant, getSkillCooldown, getSkillCost, learnTalent,
  enterDungeon, scaleEnemy, toggleAuto, saveGame, loadGame, computeSkillRefund, config,
} from './helpers3b.js';

beforeEach(resetWorld);
afterEach(restoreRandom);

test('difesa iperbolica: scala col livello dell’attaccante e non arriva al 100%', () => {
  near(defenseReduction(200, 30), 200 / (200 + 50 + 450));
  assert.ok(defenseReduction(200, 30) < defenseReduction(200, 10));
  assert.ok(defenseReduction(1e9, 30) < 1);
  const ehp = (def) => 1 / (1 - defenseReduction(def, 20));
  near(ehp(200) - ehp(100), ehp(300) - ehp(200));
});

test('penalità di livello: nulla fino a +3, poi cala il danno e cresce quello subito', () => {
  assert.deepEqual(levelPenalty(30, 27), { dealt: 1, taken: 1 });
  near(levelPenalty(30, 25).dealt, 0.76);
  near(levelPenalty(30, 25).taken, 1.2);
  near(levelPenalty(30, 15).dealt, 0.15);
  near(levelPenalty(30, 15).taken, 2.2);

  const game = newGame(1);
  const wolf = dummy(game);
  wolf.def = { ...wolf.def, level: 10 };
  assert.equal(damageMob(game, wolf, 1000), Math.round(1000 * levelPenalty(10, 1).dealt));
  const hp = game.hero.hp;
  damageHero(game, 50, wolf);
  const { taken } = levelPenalty(10, 1);
  assert.equal(hp - game.hero.hp, Math.round(50 * taken * (1 - defenseReduction(game.hero.stats.defense, 10))));
});

test('bucket del danno: i bonus percentuali si sommano, artefatti compresi', () => {
  const game = newGame();
  const base = game.hero.stats;
  game.prog.addRelic('glass_heart');
  game.prog.addRelic('heavy_barrels');
  refill(game);
  const { stats } = game.hero;
  near(stats.damagePct, 1.2);
  assert.equal(stats.attack, Math.round(base.baseAttack * 2.2));
  Math.random = () => 0.5;
  assert.equal(rollHit(stats, { mult: 2, bonus: 0.3 }).dmg, Math.round(base.baseAttack * 2.5 * 2));
});

test('economia: Enhance ×1,22 e oro ×1,10 per livello del nemico', () => {
  assert.equal(config.getEnhanceCost(10).gold, Math.round(40 * 1.22 ** 10));
  const game = newGame();
  Math.random = () => 0.5;
  const king = game.mobs.find((m) => m.def.isBoss);
  const gold = game.gold;
  damageMob(game, king, 1e9);
  assert.equal(game.gold - gold, Math.round(110 * 1.1 ** 6));
});

test('dungeon: nemici di Lv. 30 con scala 1,22 / 1,15 per tier', () => {
  const t1 = scaleEnemy(config.MYTHIC_BOSS, 1);
  const t2 = scaleEnemy(config.MYTHIC_BOSS, 2);
  assert.equal(t1.level, 30);
  assert.ok(Math.abs(t2.hp / t1.hp - 1.22) < 0.001);
  assert.ok(Math.abs(t2.damage / t1.damage - 1.15) < 0.01);
});

// Run completa in AFK. L'eroe sotto il 25 entra per forzatura: qui si prova il contenuto, non il cancello
function dungeonRun({ level, rarity, enhance, tier, modifier, seed }) {
  seedRandom(seed);
  const game = newGame(level);
  for (const { id } of config.ITEM_SLOTS) game.equipped[id] = createItem(game, { slot: id, rarity, level });
  for (const id of Object.keys(game.enhance)) game.enhance[id] = enhance;
  game.hero.level = Math.max(level, config.DUNGEON.unlockLevel);
  game.bestTier = tier - 1;
  assert.ok(enterDungeon(game, tier));
  game.hero.level = level;
  refill(game);
  game.dungeon.modifiers = [modifier];
  toggleAuto(game, true);
  run(game, 100, () => !game.dungeon);
  return game.bestTier === tier;
}

test('Lv. 30 equipaggiato batte il Boss Mitico Tier 1, Lv. 15 no (né il Tier 3)', () => {
  for (const modifier of Object.keys(config.DUNGEON_MODIFIERS)) {
    const strong = { level: 30, rarity: 'epic', enhance: 8, tier: 1, modifier, seed: 11 };
    const weak = { level: 15, rarity: 'epic', enhance: 8, modifier, seed: 11 };
    assert.ok(dungeonRun(strong), `Lv.30 ${modifier}`);
    assert.equal(dungeonRun({ ...weak, tier: 1 }), false, `Lv.15 T1 ${modifier}`);
    assert.equal(dungeonRun({ ...weak, tier: 3 }), false, `Lv.15 T3 ${modifier}`);
  }
});

test('Fendente: Ampio a 360°, Emorragico cumulabile, Brutale critico', () => {
  const game = newGame();
  const cast = () => { game.skillCd.cleave = 0; game.hero.mana = game.hero.stats.maxMana; assert.ok(castSkill(game, 'cleave')); };
  const mob = dummy(game);
  const behind = () => { mob.x = game.hero.x - 60; game.hero.attackTarget = null; game.hero.angle = 0; };
  mob.x = game.hero.x - 60;
  game.hero.attackTarget = null;
  // Il bersaglio più vicino orienta l'eroe: si usa un secondo nemico davanti
  const front = { ...mob, x: game.hero.x + 30, hp: 1e7 };
  game.mobs.push(front);
  game.mobGrid.rebuild(game.mobs);
  cast();
  assert.ok(mob.hp < 1e7, 'Ampio colpisce alle spalle');

  behind();
  assert.ok(selectVariant(game, 'cleave', 'bleed'));
  dummy(game);
  for (let i = 0; i < 8; i++) cast();
  assert.equal(game.mobs[0].bleed.stacks, 5);

  selectVariant(game, 'cleave', 'brutal');
  near(getSkillCooldown(game, 'cleave'), config.SKILL_BY_ID.cleave.cooldown + 1.5);
  Math.random = () => 0.99;
  const target = dummy(game);
  cast();
  assert.ok(1e7 - target.hp > game.hero.stats.attack * 2.2 * 1.5);
});

test('Turbine: rotazione a tick, Vortice attira, Inarrestabile corre, Frenetico costa di più', () => {
  const game = newGame();
  const spin = (variant, distance = 120) => {
    selectVariant(game, 'whirlwind', variant);
    const mob = dummy(game, distance);
    mob.stun = 99;
    game.hero.attackTarget = null;
    game.skillCd.whirlwind = 0;
    game.hero.mana = game.hero.stats.maxMana;
    assert.ok(castSkill(game, 'whirlwind'));
    return mob;
  };
  const speed = game.hero.stats.speed;
  const pulled = spin('vortex', 170);
  assert.ok(pulled.x - game.hero.x < 170);
  assert.equal(game.hero.spin.left, 2);
  run(game, 1.6);
  assert.equal(game.hero.spin, null);

  spin('unstoppable');
  assert.ok(game.hero.stats.speed > speed);
  run(game, 1.6);
  assert.equal(game.hero.stats.speed, speed);

  spin('frenzy');
  assert.equal(game.hero.spin.left, 5);
  assert.equal(getSkillCost(game, 'whirlwind'), Math.round(24 * 1.4));
});

test('Carica: Impatto stordisce, Esplosiva colpisce più lontano, Tattica ricarica prima', () => {
  const game = newGame();
  const charge = (variant) => {
    selectVariant(game, 'charge', variant);
    const mob = dummy(game, 200);
    const far = { ...mob, x: mob.x + 90, hp: 1e7, stun: 0 };
    game.mobs.push(far);
    game.mobGrid.rebuild(game.mobs);
    game.hero.x = mob.x - 200;
    game.skillCd.charge = 0;
    assert.ok(castSkill(game, 'charge'));
    run(game, 0.4);
    return { mob, far };
  };
  assert.ok(charge('impact').mob.stun > 0);
  assert.ok(charge('explosive').far.hp < 1e7);
  selectVariant(game, 'charge', 'tactic');
  near(getSkillCooldown(game, 'charge'), 7 * 0.65);
});

test('Grido: Furia, Bastione e Caccia', () => {
  const game = newGame();
  const base = { ...game.hero.stats };
  const cry = (variant) => {
    selectVariant(game, 'warcry', variant);
    Object.assign(game.hero, { buffTimer: 0, shield: 0, mana: 40 });
    refreshHeroStats(game);
    game.skillCd.warcry = 0;
    assert.ok(castSkill(game, 'warcry'));
    return game.hero.stats;
  };
  assert.ok(cry('fury').attackCooldown < base.attackCooldown);
  assert.ok(cry('bastion').thorns > base.thorns);
  assert.ok(game.hero.shield > 0);
  assert.ok(cry('hunt').speed > base.speed);
  assert.ok(game.hero.mana > 10);
});

test('talenti del colpo: Slancio, Onda, Lacerazione, Inerzia', () => {
  const game = newGame();
  const swing = () => { game.hero.swingCooldown = 0; run(game, 0.05); };
  const hit = (talents, prepare = () => {}) => {
    game.talents = talents;
    const mob = dummy(game);
    mob.stun = 99;
    prepare(mob);
    Math.random = () => 0.5;
    swing();
    return 1e7 - mob.hp;
  };
  const plain = hit({});
  game.hero.mana = game.hero.stats.maxMana;
  game.talents = { r5: 'momentum' };
  castSkill(game, 'warcry');
  assert.ok(game.hero.empowered);
  game.hero.buffTimer = 0;
  refreshHeroStats(game);
  assert.equal(hit({ r5: 'momentum' }), plain * 2);
  assert.equal(hit({ r5: 'momentum' }), plain, 'si consuma');

  game.hero.swings = 2;
  assert.ok(hit({ r5: 'shockwave' }) > plain);

  game.talents = { r10: 'laceration' };
  const mob = dummy(game);
  Math.random = () => 0.1;
  swing();
  assert.ok(mob.bleed);

  game.talents = { r25: 'inertia' };
  selectVariant(game, 'charge', 'tactic');
  dummy(game, 200);
  game.skillCd.charge = 0;
  game.hero.mana = game.hero.stats.maxMana;
  assert.ok(castSkill(game, 'charge'));
  game.hero.swingCooldown = 99;
  run(game, 0.4, () => !game.hero.dash);
  assert.ok(game.hero.sweep || game.hero.swingCooldown < 1);
});

test('talenti di sopravvivenza e di uccisione', () => {
  const game = newGame();
  const bleeding = (mob) => { applyBleed(mob); return mob; };

  game.talents = { r10: 'reflexes' };
  game.skillCd.whirlwind = 5;
  Math.random = () => 0;
  hitMob(game, dummy(game), 1);
  hitMob(game, game.mobs[0], 1);
  near(game.skillCd.whirlwind, 4.5);

  game.talents = { r15: 'lastStand' };
  game.hero.hp = game.hero.stats.maxHp * 0.36;
  damageHero(game, 40);
  assert.ok(game.hero.shield > 0 && game.hero.lastStand > 0);
  const hp = game.hero.hp;
  Math.random = () => 0.5;
  hitMob(game, dummy(game), 1);
  assert.ok(game.hero.hp > hp, 'rubavita minimo');

  game.talents = { r15: 'secondWind' };
  Object.assign(game.hero, { hp: 100, lastStand: 0 });
  damageMob(game, dummy(game), 1e9);
  near(game.hero.hp, 100 + game.hero.stats.maxHp * 0.04);

  game.talents = { r20: 'corpseBlast' };
  const corpse = bleeding(dummy(game));
  const other = { ...corpse, x: corpse.x + 40, hp: 1e7, bleed: null };
  game.mobs.push(other);
  game.mobGrid.rebuild(game.mobs);
  damageMob(game, corpse, 1e9);
  assert.ok(other.hp < 1e7);

  const damage = (talents, prepare) => {
    game.talents = talents;
    const mob = dummy(game);
    prepare(mob);
    hitMob(game, mob, 1);
    return mob;
  };
  const low = (mob) => { mob.hp = mob.maxHp * 0.3; };
  const lost = (mob) => mob.maxHp * 0.3 - mob.hp;
  assert.ok(lost(damage({ r20: 'executioner' }, low)) > lost(damage({}, low)));
  const plain = 1e7 - damage({}, bleeding).hp;
  assert.ok(1e7 - damage({ r30: 'bloodFury' }, bleeding).hp > plain);
});

test('talenti del Grido: Slancio di Guerra e Signore della Guerra', () => {
  const game = newGame();
  game.talents = { r25: 'warMomentum', r30: 'warlord' };
  game.skillCd.whirlwind = 8;
  assert.ok(castSkill(game, 'warcry'));
  near(game.skillCd.whirlwind, 4);
  const time = game.hero.buffTimer;
  for (let i = 0; i < 10; i++) {
    const mob = dummy(game);
    mob.dead = false;
    damageMob(game, mob, 1e9);
  }
  near(game.hero.buffTimer, time + 6);
});

test('Set del Re: emorragie più forti', () => {
  const game = newGame();
  const tick = () => {
    const mob = dummy(game, 300);
    mob.bleed = null;
    applyBleed(mob);
    mob.bleed.tick = 0;
    updateStatusEffects(game, 0.01);
    return (1e7 - mob.hp) / game.hero.stats.attack;
  };
  const plain = tick();
  for (const slot of ['helm', 'armor']) game.equipped[slot] = createItem(game, { slot, setId: 'ratkin_king', level: 30 });
  refill(game);
  assert.ok(tick() > plain * 1.4);
});

test('migrazione 3 → 3B: rimborso, talenti azzerati, backup una volta, nessun doppio rimborso', () => {
  const old = JSON.parse(fs.readFileSync(new URL('./fixtures/save-3.json', import.meta.url), 'utf8'));
  const raw = JSON.stringify({ ...old, lastSavedAt: Date.now() });
  store.set('idle_rpg_save_v1', raw);
  const refund = computeSkillRefund(old.skillLevels);
  assert.deepEqual(refund, { gold: 60 + 96 + 154 + 60, fragments: 3 });
  const game = new Game({ sound });
  assert.equal(game.gold, old.gold + refund.gold);
  assert.equal(game.fragments, old.fragments + refund.fragments);
  assert.deepEqual(game.talents, {});
  assert.deepEqual(game.skillVariants, { cleave: 'wide', charge: 'impact', whirlwind: 'vortex', warcry: 'fury' });
  assert.ok(game.toasts.some((t) => t.sub.includes(`${refund.gold} Oro`)));
  const backup = store.get('idle_rpg_save_v1_pre3b');
  assert.deepEqual(JSON.parse(backup).skillLevels, old.skillLevels);

  game.started = true;
  selectVariant(game, 'cleave', 'brutal');
  assert.ok(learnTalent(game, 'r5', 'momentum'));
  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(game.gold, old.gold + refund.gold);
  assert.equal(game.skillVariants.cleave, 'brutal');
  assert.deepEqual(game.talents, { r5: 'momentum' });
  assert.equal(store.get('idle_rpg_save_v1_pre3b'), backup);
  assert.equal(JSON.parse(store.get('idle_rpg_save_v1')).skillLevels, undefined);
});
