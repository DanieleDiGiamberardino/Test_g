// S2.3: Combo del Maestro d'Armi (validazione, sequenza, annullo, premio, salvataggio)
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, refill, saveGame, castSkill } from './helpers3b.js';

const { sanitizeCombos } = await import('../src/game/LoadoutRules.js');
const { toggleComboSkill, setCombo } = await import('../src/game/LoadoutSystem.js');
const { startCombo, updateCombo } = await import('../src/game/ComboChain.js');
const { getSkillCost, getSkillPower } = await import('../src/game/SkillSystem.js');
const { startDodge } = await import('../src/game/DodgeSystem.js');
const { comboPreview } = await import('../src/game/ComboRules.js');
const { createTalentState } = await import('../src/game/TalentRules.js');
const { CLASS_SKILLS, getClass } = await import('../src/data/config.js');
afterEach(restoreRandom);

function ready(ids = ['cleave', 'charge']) {
  resetWorld();
  const game = newGame(30);
  refill(game);
  assert.ok(setCombo(game, 0, ids));
  // Un bersaglio resistente a portata: la Carica ne ha bisogno
  const mob = game.mobs.find((m) => !m.def.isBoss && !m.def.dummy);
  Object.assign(mob, { x: game.hero.x + 120, y: game.hero.y, hp: 1e9, maxHp: 1e9 });
  game.mobs = [mob];
  game.mobGrid.rebuild(game.mobs);
  return game;
}
const run = (game, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) updateCombo(game, 1 / 60); };

test('validazione: niente doppioni, skill bloccate o di altre classi, massimo 3', () => {
  const talents = createTalentState();
  const [a] = sanitizeCombos([['cleave', 'cleave', 'fireball', 'nope', 'charge', 'whirlwind', 'warcry']], 'warrior', talents, 30);
  assert.deepEqual(a, ['cleave', 'charge', 'whirlwind']);
  assert.deepEqual(sanitizeCombos('rotto', 'warrior', talents, 30), [[], []]);
  assert.deepEqual(sanitizeCombos([['cleave', 'warcry']], 'warrior', talents, 1)[0], ['cleave']);
  const game = ready([]);
  assert.ok(toggleComboSkill(game, 1, 'cleave'));
  assert.equal(startCombo(game, 1), false, 'una sola skill non è una catena');
});

test('passi a 0,28 s; catena completa: rimborso 12% del Mana, +10% sull’ultima, "CATENA!"', () => {
  const game = ready(['cleave', 'charge']);
  const total = getSkillCost(game, 'cleave') + getSkillCost(game, 'charge');
  const { mana } = game.hero;
  assert.ok(startCombo(game, 0));
  assert.equal(game.hero.combo.step, 1);
  assert.equal(game.hero.dash, null);
  run(game, 0.25);
  assert.equal(game.hero.dash, null);
  run(game, 0.05);
  assert.ok(game.hero.dash, 'secondo passo');
  assert.ok(Math.abs(game.hero.dash.power - getSkillPower(game, 'charge') * 1.1) < 1e-9);
  assert.equal(game.hero.combo, null);
  assert.equal(game.hero.mana, Math.min(game.hero.stats.maxMana, mana - total + Math.round(total * 0.12)));
  assert.ok(game.floatingTexts.some((t) => t.text === 'CATENA!'));
  assert.equal(comboPreview(game, ['cleave', 'charge']).mana, total);
});

test('uno step in ricarica si salta, senza premio né potenza extra', () => {
  const game = ready(['cleave', 'charge']);
  game.skillCd.cleave = 9;
  const { mana } = game.hero;
  assert.ok(startCombo(game, 0));
  assert.ok(Math.abs(game.hero.dash.power - getSkillPower(game, 'charge')) < 1e-9);
  assert.equal(game.hero.mana, mana - getSkillCost(game, 'charge'));
  assert.equal(game.hero.combo, null);
});

test('Space annulla la catena, anche senza cariche', () => {
  const game = ready(['cleave', 'charge']);
  startCombo(game, 0);
  assert.ok(game.hero.combo);
  game.dodgeState.charges = 0;
  startDodge(game, { dx: 1, dy: 0 });
  assert.equal(game.hero.combo, null);
  run(game, 1);
  assert.equal(game.hero.dash, null);
});

test('una Parata premuta a mano annulla la catena', () => {
  const game = ready(['cleave', 'charge']);
  startCombo(game, 0);
  const parry = CLASS_SKILLS.warrior.find((s) => s.shape === 'parry');
  const branch = getClass('warrior').talents.branches.find((x) => x.id === parry.spec);
  game.talents = { choices: {}, ranks: Object.fromEntries(branch.ids.map((id) => [id, 3])) };
  game.equippedSkills[4] = parry.id;
  refill(game);
  assert.ok(castSkill(game, parry.id, { manual: true }));
  assert.equal(game.hero.combo, null);
});

test('l’attesa durante la Carica scade dopo 1,5 s: la catena non resta appesa', () => {
  const game = ready(['cleave', 'whirlwind']);
  startCombo(game, 0);
  game.hero.dash = { time: 99, vx: 0, vy: 0 };
  run(game, 1.4);
  assert.ok(game.hero.combo);
  run(game, 0.4);
  assert.equal(game.hero.combo, null);
});

test('le skill fuori dalla barra partono solo dalla catena; le combo restano sullo slot', () => {
  const game = ready(['cleave', 'whirlwind']);
  game.equippedSkills = ['cleave', null, null, null, null];
  assert.equal(castSkill(game, 'whirlwind', { manual: true }), false);
  startCombo(game, 0);
  run(game, 0.3);
  assert.ok(game.skillCd.whirlwind > 0);
  saveGame(game);
  const first = game.saveSlot;
  assert.ok(game.createHero(2, { classId: 'mage' }));
  assert.deepEqual(game.skillCombos, [[], []]);
  assert.ok(game.selectHero(first));
  assert.deepEqual(game.skillCombos[0], ['cleave', 'whirlwind']);
});
