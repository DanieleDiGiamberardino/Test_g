import test from 'node:test';
import assert from 'node:assert/strict';
import { coopGame, hero, member, step, openField } from './helpers-coop.js';

const { AGGRO, SYNERGY_BONUS, LEVEL_SYNC, REVIVE, SUPPORT } = await import('../src/data/config.js');
const { addThreat, pickTarget, taunt, updateFixate } = await import('../src/coop/Aggro.js');
const { onPartyCast, synergyBonus } = await import('../src/coop/Support.js');
const { syncFor, referenceStat } = await import('../src/coop/LevelSync.js');
const { updateRevive, knockDown, isWiped } = await import('../src/coop/Revive.js');
const { setApplier } = await import('../src/game/partyHooks.js');

const mob = (x = 0, y = 0) => ({ x, y, radius: 14, def: {}, state: 'chase', dead: false });
const at = (id, x, y = 0) => ({ id, hero: { x, y } });

test('aggro: si cambia solo oltre il 110% da vicino e il 130% da lontano', () => {
  for (const [x, margin] of [[50, AGGRO.meleeSwitch], [300, AGGRO.rangedSwitch]]) {
    const m = mob();
    const list = [at('a', 40), at('b', x)];
    addThreat(m, 'a', 100);
    assert.equal(pickTarget(m, list), 'a');
    addThreat(m, 'b', 100 * margin - 1);
    assert.equal(pickTarget(m, list), 'a');
    addThreat(m, 'b', 2);
    assert.equal(pickTarget(m, list), 'b');
  }
});

test('provocazione: in testa del 15% e bersaglio forzato per 4 secondi', () => {
  const m = mob();
  addThreat(m, 'a', 1000);
  taunt([m], 'b', { x: 20, y: 0 });
  assert.ok(Math.abs(m.threat.b - 1150) < 1e-6);
  addThreat(m, 'a', 5000);
  assert.equal(pickTarget(m, [at('a', 30), at('b', 30)]), 'b');
  updateFixate(m, AGGRO.taunt.fixate + 0.1);
  assert.equal(pickTarget(m, [at('a', 30), at('b', 30)]), 'a');
});

test('Chierico: cura l’area, sceglie l’alleato messo peggio e purifica', () => {
  const game = coopGame([['cleric', 30], ['warrior', 30], ['mage', 30]]);
  openField(game);
  const [, near, far] = ['h1', 'h2', 'h3'].map((id) => hero(game, id));
  far.x = hero(game, 'h1').x + SUPPORT.radius + 60;
  near.hp = near.stats.maxHp * 0.5;
  far.hp = far.stats.maxHp * 0.1;
  member(game, 'h2').buffs.corrosion = { stacks: 1, time: 5, duration: 5 };
  game.party.runAs('h1', () => onPartyCast(game, { id: 'prayer', heal: 0.3, radius: 170, cleanse: true }, { set: {} }, 1));
  assert.ok(near.hp > near.stats.maxHp * 0.5, 'curato nell’area');
  assert.ok(far.hp > far.stats.maxHp * 0.1, 'smart-heal fuori area');
  assert.equal(member(game, 'h2').buffs.corrosion, undefined);
});

test('combo di squadra: +15% solo detonando l’innesco di un compagno, con accredito a entrambi', () => {
  const game = coopGame([['mage', 30], ['warrior', 30]]);
  const target = mob(100, 100);
  target.stateBy = { burn: 'h1' };
  setApplier('h1');
  game.party.runAs('h1', () => assert.equal(synergyBonus(game, target, 'burn'), 1));
  game.party.runAs('h2', () => assert.equal(synergyBonus(game, target, 'burn'), 1 + SYNERGY_BONUS));
  assert.equal(member(game, 'h1').metrics.combos, 1);
  assert.equal(member(game, 'h2').metrics.combos, 1);
  assert.equal(game.party.fx[0][0], 'combo');
  assert.ok(game.floatingTexts.some((t) => t.text === 'COMBO SQUADRA!'));
});

test('Level Sync: Mentore a ~1,23×, Sidekick all’85%, kit intatto, premi al livello reale', () => {
  const mentor = syncFor('warrior', 60, 25);
  const scaled = referenceStat('warrior', 60, 'attack') * mentor.attack;
  assert.ok(Math.abs(scaled / referenceStat('warrior', 25, 'attack') - LEVEL_SYNC.mentorEdge) < 1e-9);
  const sidekick = syncFor('mage', 10, 30);
  assert.ok(Math.abs((referenceStat('mage', 10, 'hp') * sidekick.hp) / referenceStat('mage', 30, 'hp') - LEVEL_SYNC.sidekickFloor) < 1e-9);
  assert.equal(syncFor('warrior', 28, 25), null);

  const game = coopGame([['warrior', 60], ['mage', 27]]);
  const before = hero(game, 'h1').stats.maxHp;
  const skills = [...member(game, 'h1').equippedSkills];
  const ranks = JSON.stringify(member(game, 'h1').talents);
  assert.equal(game.startDungeon('crypt'), true);
  step(game, 0.2);
  assert.equal(member(game, 'h1').sync.mode, 'mentor');
  assert.ok(hero(game, 'h1').stats.maxHp < before);
  assert.deepEqual(member(game, 'h1').equippedSkills, skills);
  assert.equal(JSON.stringify(member(game, 'h1').talents), ranks);
  game.party.runAs('h1', () => assert.equal(game.party.rewardLevel(25), 60));
});

function downed(size) {
  const game = coopGame([['warrior', 30], ['cleric', 30], ['mage', 30]].slice(0, size));
  openField(game);
  game.startDungeon('crypt');
  game.mobs.length = 0;
  const target = member(game, 'h1');
  [...game.party.members.values()].forEach((m, i) => Object.assign(m.hero, { x: 1440 + i * 30, y: 900 }));
  knockDown(game, target);
  return { game, target };
}

const channel = (game, seconds) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateRevive(game, 1 / 60);
};

test('revive: 2,2 s in Duo, 3 s in Trio, 1,71 s in due soccorritori; cariche 3 e 4', () => {
  for (const [size, helpers, time, charges] of [[2, 1, 2.2, 3], [3, 1, 3, 4], [3, 2, 1.71, 4]]) {
    const { game, target } = downed(size);
    assert.equal(game.party.charges, charges);
    for (let i = 0; i < helpers; i++) game.command(`h${i + 2}`, 'REVIVE_HOLD', { target: 'h1' });
    channel(game, time - 0.05);
    assert.ok(target.down, `ancora a terra prima di ${time}s`);
    channel(game, 0.08);
    assert.equal(target.down, null);
    assert.equal(game.party.charges, charges - 1);
    assert.ok(Math.abs(target.hero.hp / target.hero.stats.maxHp - REVIVE.hp) < 0.01);
    assert.ok(target.hero.guard > REVIVE.guard - 0.1);
  }
});

test('revive interrotto: 1,5 s di pausa poi cala; chi è a terra non rialza; wipe', () => {
  const { game, target } = downed(3);
  game.command('h2', 'REVIVE_HOLD', { target: 'h1' });
  channel(game, 1.5);
  const { progress } = target.down;
  assert.ok(progress > 0.4);
  game.command('h2', 'REVIVE_HOLD', { target: null });
  channel(game, REVIVE.pause - 0.1);
  assert.equal(target.down.progress, progress);
  channel(game, 1);
  assert.ok(target.down.progress < progress);

  knockDown(game, member(game, 'h2'));
  game.command('h2', 'REVIVE_HOLD', { target: 'h1' });
  assert.equal(member(game, 'h2').reviving, null);
  assert.equal(isWiped(game), false);
  knockDown(game, member(game, 'h3'));
  assert.equal(isWiped(game), true);
  step(game, 0.05);
  assert.equal(game.dungeon, null);
});

test('bottino personale e progresso condiviso', () => {
  const game = coopGame([['warrior', 30], ['cleric', 30]]);
  game.startDungeon('crypt');
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  game.dungeon.boss = true;
  game.mobs.length = 0;
  step(game, 0.05);
  const [a, b] = [...game.party.members.values()];
  for (const ctx of [a, b]) {
    assert.equal(ctx.dungeonClears.crypt, 1);
    assert.equal(ctx.out.summary.won, true);
    assert.ok(ctx.out.items.length >= 1);
    assert.ok(ctx.out.events.some((e) => e.type === 'clear'));
  }
  const uids = (ctx) => ctx.out.items.map((i) => JSON.stringify(i.item.stats));
  assert.notDeepEqual(uids(a), uids(b));
});

test('AFK: in spedizione resta spento', () => {
  const game = coopGame([['warrior', 30], ['cleric', 30]]);
  game.startDungeon('crypt');
  game.command('h2', 'TOGGLE_AFK');
  step(game, 0.1);
  assert.equal(member(game, 'h2').auto.enabled, false);
});
