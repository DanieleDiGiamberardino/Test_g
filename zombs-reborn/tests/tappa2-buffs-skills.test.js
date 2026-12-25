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

const Scaling = await import('../src/game/SkillScaling.js');
const { castSkill, getSkillCost, getSkillCooldown } = await import('../src/game/SkillSystem.js');
const { saveGame, loadGame } = await import('../src/game/SaveSystem.js');
const { SKILL_MILESTONES, CLASSES } = config;

const gear = (game, ...values) => {
  const slots = ['helm', 'armor', 'pants', 'boots', 'ring', 'weapon'];
  values.forEach((value, i) => {
    game.equipped[slots[i]] = createItem(game, { slot: slots[i], rarity: 'epic' });
    game.equipped[slots[i]].affixes = [{ key: 'skillCleave', value }];
  });
  refill(game);
};

test('crescita automatica: il rango equivalente segue il livello', () => {
  for (const [level, rank] of [[1, 1], [30, 4], [46, 6], [62, 8], [80, 9]]) near(Scaling.getAutoRank(level), rank);
  assert.ok(Scaling.getAutoRank(15) > 1 && Scaling.getAutoRank(15) < 4);
});

test('efficacia con il +Skill del gear: oltre +8 non conta', () => {
  const game = newGame(80);
  gear(game, 2, 2, 2);
  near(Scaling.getSkillEffectiveness(game, 'cleave'), 1 + 8 * 0.06 + 6 * 0.1);
  gear(game, 2, 2, 2, 2, 2, 2);
  near(Scaling.getSkillEffectiveness(game, 'cleave'), 1 + 8 * 0.06 + 8 * 0.1);
});

test('Maestria per ogni runa e Apice cambiano davvero qualcosa', () => {
  for (const cls of Object.values(CLASSES)) {
    const game = newGame(1);
    game.hero.classId = cls.id;
    for (const skill of cls.skills) {
      const data = SKILL_MILESTONES[skill.id];
      if (!data) continue;
      for (const rune of skill.variants) {
        assert.ok(data.runes[rune.id]?.desc && data.apex.desc, `${skill.id}/${rune.id}`);
        game.skillVariants = { [skill.id]: rune.id };
        const at = (level) => { game.hero.level = level; return JSON.stringify(Scaling.resolveSkill(game, skill.id)); };
        assert.notEqual(at(35), at(34), `${skill.id}/${rune.id} Maestria`);
        assert.notEqual(at(62), at(61), `${skill.id}/${rune.id} Apice`);
      }
      game.hero.level = 62;
      assert.equal(Scaling.getActiveSkillMilestones(game, skill.id).length, 2);
    }
  }
});

test('le Milestone agiscono su costo, ricarica ed effetti senza toccare i dati', () => {
  const game = newGame(29);
  const cost = getSkillCost(game, 'cleave');
  const range = config.SKILL_BY_ID.cleave.range;
  game.skillVariants.charge = 'tactic';
  const cd = getSkillCooldown(game, 'charge');
  game.hero.level = 62;
  refill(game);
  assert.ok(getSkillCost(game, 'cleave') < cost);
  assert.equal(config.SKILL_BY_ID.cleave.range, range);
  assert.ok(getSkillCooldown(game, 'charge') < cd);
  dummy(game, 200);
  assert.ok(castSkill(game, 'charge'));
  assert.ok(Buffs.hasBuff(game, 'apex_guard') && game.hero.stats.damageReduction > 0);
});

test('i buff non si salvano', () => {
  const game = newGame(30);
  Buffs.applyBuff(game, 'apex_power', { mods: { damagePct: 0.1 } });
  saveGame(game);
  const raw = JSON.parse(store.get('idle_rpg_save_v1'));
  assert.equal(raw.buffs ?? raw.buffIcds ?? raw.skillRanks, undefined);
  assert.ok(loadGame(game));
  assert.deepEqual(game.buffs, {});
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
