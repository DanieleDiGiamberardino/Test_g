// Tappa 2: motore dei buff e Ranghi delle abilità
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, resetWorld, restoreRandom, newGame, refill, createItem, dummy, run, near, config } from './helpers3b.js';

const Buffs = await import('../src/game/BuffSystem.js');
const { computeHeroStats } = await import('../src/game/HeroSystem.js');
const { cpWith } = await import('../src/game/ItemScore.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

// Voci di catalogo solo di prova
const fake = (id, category, order, rest = {}) => {
  config.BUFFS[id] = { id, category, order, name: id, desc: '', maxStacks: 1, duration: 4, stackMode: 'refresh', icd: 0, ...rest };
};
fake('t_refresh', 'proc', 5, { maxStacks: 3 });
fake('t_indep', 'proc', 6, { maxStacks: 3, stackMode: 'independent' });
fake('t_icd', 'proc', 7, { icd: 2 });

const forbidRandom = () => { Math.random = () => assert.fail('Math.random non è ammesso nei buff'); };

test('durata e cariche: refresh e indipendenti', () => {
  const game = newGame();
  forbidRandom();
  for (let i = 0; i < 5; i++) Buffs.applyBuff(game, 't_refresh', { mods: { damagePct: 0.1 } });
  assert.equal(Buffs.getBuffStacks(game, 't_refresh'), 3);
  Buffs.updateBuffs(game, 3);
  Buffs.applyBuff(game, 't_refresh', { mods: { damagePct: 0.1 } });
  near(game.buffs.t_refresh.time, 4);
  assert.equal(Buffs.getBuffStacks(game, 't_refresh'), 3);

  Buffs.applyBuff(game, 't_indep');
  Buffs.updateBuffs(game, 2);
  Buffs.applyBuff(game, 't_indep');
  assert.equal(Buffs.getBuffStacks(game, 't_indep'), 2);
  Buffs.updateBuffs(game, 2.5);
  assert.equal(Buffs.getBuffStacks(game, 't_indep'), 1, 'la prima carica scade da sola');
  Buffs.updateBuffs(game, 2);
  assert.equal(Buffs.hasBuff(game, 't_indep'), false);
});

test('ricarica interna, rimozione e pulizia', () => {
  const game = newGame();
  forbidRandom();
  assert.ok(Buffs.applyBuff(game, 't_icd'));
  assert.equal(Buffs.applyBuff(game, 't_icd'), false);
  Buffs.updateBuffs(game, 2.1);
  assert.ok(Buffs.applyBuff(game, 't_icd'));
  assert.ok(Buffs.removeBuff(game, 't_icd'));
  Buffs.applyBuff(game, 't_refresh');
  Buffs.clearBuffs(game);
  assert.deepEqual([game.buffs, game.buffIcds], [{}, {}]);
});

test('i bonus entrano nelle stat ma non nella Potenza né in Auto-Equip', () => {
  const game = newGame();
  forbidRandom();
  const before = { ...game.hero.stats };
  const item = game.equipped.weapon;
  const cp = cpWith(game, game.equipped);
  Buffs.applyBuff(game, 't_refresh', { mods: { damagePct: 0.2, atkSpeed: 0.2, crit: 0.1, critDamage: 0.3, defensePct: 0.5 } });
  Buffs.flushBuffs(game);
  near(game.hero.stats.damagePct, before.damagePct + 0.2);
  near(game.hero.stats.crit, before.crit + 0.1);
  near(game.hero.stats.critDamage, before.critDamage + 0.3);
  assert.ok(game.hero.stats.attackCooldown < before.attackCooldown && game.hero.stats.defense > before.defense);
  assert.equal(game.hero.stats.cp, before.cp);
  assert.equal(cpWith(game, game.equipped), cp);
  assert.equal(game.equipped.weapon, item);
  Buffs.clearBuffs(game);
  assert.equal(computeHeroStats(game).attack, before.attack);
});

test('ordine fisso: categoria, ordine e id, mai la durata', () => {
  const game = newGame();
  Object.assign(game.hero, { eclipseTime: 1, shield: 10, shieldTime: 9, buffTimer: 5, buffPower: 0.3, buffVariant: 'fury' });
  game.dungeon = { poison: { time: 2 } };
  Buffs.applyBuff(game, 't_indep', { duration: 20 });
  Buffs.applyBuff(game, 't_refresh', { duration: 1 });
  forbidRandom();
  const ids = () => Buffs.listActiveBuffs(game).map((b) => b.id);
  const expected = ['poison', 'skill_buff', 'shield', 't_refresh', 't_indep', 'eclipse'];
  assert.deepEqual(ids(), expected);
  Object.assign(game.hero, { shieldTime: 0.1, buffTimer: 30, eclipseTime: 50 });
  assert.deepEqual(ids(), expected);
  game.dungeon = null;
});

test('cambio zona e morte azzerano i proc', () => {
  const game = newGame();
  Buffs.applyBuff(game, 't_refresh', { duration: 100 });
  run(game, 0.1);
  assert.ok(Buffs.hasBuff(game, 't_refresh'));
  game.hero.hp = 1;
  refill(game);
  game.hero.hp = 1;
  createItem(game, {});
  return import('../src/game/HeroSystem.js').then(({ damageHero }) => {
    damageHero(game, 1e9);
    assert.deepEqual(game.buffs, {});
  });
});

const Ranks = await import('../src/game/SkillRankSystem.js');
const { castSkill, getSkillCost, getSkillCooldown } = await import('../src/game/SkillSystem.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { getSkillPointsForLevel, SKILL_MILESTONES, CLASSES } = config;

const gear = (game, ...values) => {
  const slots = ['helm', 'armor', 'pants', 'boots', 'ring', 'weapon'];
  values.forEach((value, i) => {
    game.equipped[slots[i]] = createItem(game, { slot: slots[i], rarity: 'epic' });
    game.equipped[slots[i]].affixes = [{ key: 'skillCleave', value }];
  });
  refill(game);
};

test('curva dei Punti Abilità: 27 a Lv. 80, sui livelli dispari fino al 30', () => {
  assert.deepEqual([1, 2, 3, 4, 29, 30, 31, 80].map(getSkillPointsForLevel), [0, 0, 1, 1, 14, 14, 14, 27]);
  for (let level = 3; level <= 29; level += 2) assert.equal(getSkillPointsForLevel(level), getSkillPointsForLevel(level - 1) + 1);
});

test('spesa, abilità bloccate, Soft Cap 10, scarsità, rimborso e azzeramento', () => {
  const game = newGame(3);
  assert.equal(Ranks.canUpgradeSkillRank(game, 3), false, 'il Grido non è ancora sbloccato');
  assert.ok(Ranks.upgradeSkillRank(game, 0));
  assert.equal(Ranks.upgradeSkillRank(game, 0), false, 'punti finiti');
  game.hero.level = 80;
  refill(game);
  for (let slot = 0; slot < 4; slot++) while (Ranks.upgradeSkillRank(game, slot));
  assert.deepEqual(game.skillRanks, [10, 10, 10, 1], '27 punti non bastano per tutte');
  assert.equal(Ranks.getAvailableSkillPoints(game), 0);
  assert.ok(Ranks.refundSkillRank(game, 0));
  game.dungeon = {};
  assert.equal(Ranks.refundSkillRank(game, 0) || Ranks.resetSkillRanks(game), false);
  game.dungeon = null;
  assert.ok(Ranks.resetSkillRanks(game));
  assert.equal(Ranks.getAvailableSkillPoints(game), 27);
});

test('efficacia con il +Skill del gear: Ultimate fino a 18, il resto non conta', () => {
  const game = newGame(80);
  gear(game, 2, 2, 2);
  near(Ranks.getSkillEffectiveness(game, 'cleave'), 1.6);
  for (let i = 0; i < 9; i++) Ranks.upgradeSkillRank(game, 0);
  near(Ranks.getSkillEffectiveness(game, 'cleave'), 2.14);
  assert.equal(Ranks.getEffectiveSkillRank(game, 'cleave'), 16);
  gear(game, 2, 2, 2, 2, 2, 2);
  assert.equal(Ranks.getEffectiveSkillRank(game, 'cleave'), 18);
  near(Ranks.getSkillEffectiveness(game, 'cleave'), 1 + 9 * 0.06 + 8 * 0.1);
});

test('ogni skill ha R5 per le sue 3 rune e un R10, che cambiano davvero qualcosa', () => {
  for (const cls of Object.values(CLASSES)) {
    const game = newGame(80);
    game.hero.classId = cls.id;
    for (const [slot, skill] of cls.skills.entries()) {
      const data = SKILL_MILESTONES[skill.id];
      for (const rune of skill.variants) {
        assert.ok(data.runes[rune.id]?.desc && data.apex.desc, `${skill.id}/${rune.id}`);
        game.skillVariants = { [skill.id]: rune.id };
        game.skillRanks = [1, 1, 1, 1];
        const base = JSON.stringify(Ranks.resolveSkill(game, skill.id, 0));
        game.skillRanks[slot] = 5;
        const five = JSON.stringify(Ranks.resolveSkill(game, skill.id, 0));
        assert.notEqual(five, base, `${skill.id}/${rune.id} R5`);
        assert.notEqual(JSON.stringify(Ranks.resolveSkill(game, skill.id, 5)), five, `${skill.id}/${rune.id} R10 via gear`);
      }
      assert.equal(Ranks.getActiveSkillMilestones(game, skill.id).length, 1);
    }
  }
});

test('le Milestone agiscono su costo, ricarica ed effetti senza toccare i dati', () => {
  const game = newGame(80);
  const cost = getSkillCost(game, 'cleave');
  const range = config.SKILL_BY_ID.cleave.range;
  game.skillRanks[0] = 10;
  refill(game);
  assert.ok(getSkillCost(game, 'cleave') < cost);
  assert.equal(config.SKILL_BY_ID.cleave.range, range);
  game.skillVariants.charge = 'tactic';
  const cd = getSkillCooldown(game, 'charge');
  game.skillRanks[1] = 10;
  assert.ok(getSkillCooldown(game, 'charge') < cd);
  dummy(game, 200);
  assert.ok(castSkill(game, 'charge'));
  assert.ok(Buffs.hasBuff(game, 'apex_guard') && game.hero.stats.damageReduction > 0);
});

test('i ranghi si salvano e si ripuliscono; i buff non si salvano', () => {
  const game = newGame(30);
  Ranks.upgradeSkillRank(game, 1);
  Buffs.applyBuff(game, 'apex_power', { mods: { damagePct: 0.1 } });
  saveGame(game);
  const raw = JSON.parse(store.get('idle_rpg_save_v1'));
  assert.deepEqual(raw.skillRanks, [1, 2, 1, 1]);
  assert.equal(raw.buffs ?? raw.buffIcds, undefined);
  assert.ok(loadGame(game));
  assert.deepEqual(game.skillRanks, [1, 2, 1, 1]);
  assert.deepEqual(game.buffs, {});
  assert.deepEqual(Ranks.sanitizeSkillRanks([99, 'x', 10, 10], 7, 'warrior'), [4, 1, 1, 1]);
  assert.deepEqual(Ranks.sanitizeSkillRanks([1, 1, 1, 5], 3, 'warrior'), [1, 1, 1, 1]);
});

test('aure sul Canvas: massimo 2 livelli, effetti ridotti e nessuna casualità né mutazione', async () => {
  // Canvas finto: conta cosa viene disegnato
  const calls = { drawImage: 0, arc: 0 };
  const ctx = new Proxy({}, { get: (t, k) => t[k] ?? (() => { if (k in calls) calls[k] += 1; }), set: (t, k, v) => { t[k] = v; return true; } });
  globalThis.document = { createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
  const aura = await import('../src/game/render/BuffAuraRenderer.js');
  const game = newGame();
  Object.assign(game.hero, { buffTimer: 5, hunterStacks: 3 });
  Buffs.applyBuff(game, 'agility');
  Buffs.applyBuff(game, 'frenzy', { stacks: 4 });
  game.dungeon = { poison: { time: 2 } };
  forbidRandom();
  const v = aura.readVisuals(game);
  assert.ok(v.aura && v.orbs === 4);
  assert.equal(v.trail ?? v.tint, null, 'il terzo e il quarto livello restano spenti');

  const state = JSON.stringify([game.hero, game.buffs]);
  aura.drawBuffGround(ctx, game, 1, false);
  aura.drawBuffOver(ctx, game, 1, false);
  assert.equal(calls.drawImage, 1 + 4, 'alone dell’aura più una sfera per carica');
  Object.assign(calls, { drawImage: 0, arc: 0 });
  aura.drawBuffGround(ctx, game, 1, true);
  aura.drawBuffOver(ctx, game, 1, true);
  assert.deepEqual(calls, { drawImage: 0, arc: 1 }, 'ridotti: solo l’anello');
  assert.equal(JSON.stringify([game.hero, game.buffs]), state);
  game.dungeon = null;
  delete globalThis.document;
});
