// Tappa 3B: catalogo delle skill, sblocchi dai Talenti, barra a 5 posti, preset, +Skill e migrazione
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  store, newGame, refill, createItem, talentState, resetWorld, restoreRandom, saveGame, loadGame, castSkill, refreshHeroStats, config,
} from './helpers3b.js';

const Loadout = await import('../src/game/LoadoutRules.js');
const { equipSkill } = await import('../src/game/LoadoutSystem.js');
const { learnTalent, resetTalents } = await import('../src/game/TalentSystem.js');
const { savePreset, applyPreset } = await import('../src/game/PresetSystem.js');
const { toggleSkillAutoCast } = await import('../src/game/ManualAutoCast.js');
const { exportSave, importSave } = await import('../src/game/SaveTransfer.js');
const { getSkills, selectVariant } = await import('../src/game/SkillSystem.js');
const { CLASSES, CLASS_IDS, CLASS_SKILLS, SKILL_BY_ID, LOADOUT_SIZE } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

function hero(classId, level = 80) {
  const game = newGame(level);
  game.returnToMenu();
  game.deleteHero(2);
  game.createHero(2, { classId });
  game.hero.level = level;
  game.nodes = [];
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 900 });
  refill(game);
  return game;
}

function pack(game, distance = 70) {
  const mobs = game.mobs.filter((m) => !m.def.isBoss).slice(0, 3);
  mobs.forEach((m, i) => {
    const at = { x: game.hero.x + distance, y: game.hero.y + (i - 1) * 30 };
    Object.assign(m, at, { homeX: at.x, homeY: at.y, hp: 1e7, maxHp: 1e7, dead: false, state: 'idle', def: { ...m.def, speed: 0, damage: 0 } });
  });
  game.mobs = mobs;
  game.packs = [];
  game.mobGrid.rebuild(mobs);
  game.hero.attackTarget = mobs[0];
  return mobs;
}

test('catalogo: 4 Base e 5 Evolute per ramo in ogni classe', () => {
  for (const classId of CLASS_IDS) {
    const all = CLASS_SKILLS[classId];
    assert.equal(all.length, 19, classId);
    assert.deepEqual(all.filter((s) => !s.spec).map((s) => s.unlockLevel).sort(), [1, 2, 4, 6], classId);
    for (const branch of CLASSES[classId].talents.branches) {
      assert.deepEqual(all.filter((s) => s.spec === branch.id).map((s) => s.tier), [1, 2, 3, 4, 5], branch.id);
    }
  }
});

test('le Evolute si sbloccano coi punti nel ramo, la quinta con la Keystone', () => {
  const [t1, t2, t3, t4, t5] = CLASS_SKILLS.warrior.filter((s) => s.spec === 'berserker');
  const branch = CLASSES.warrior.talents.branches.find((b) => b.id === 'berserker');
  const open = (points, key) => {
    const talents = { ranks: { [branch.ids[0]]: points }, choices: {} };
    if (key) talents.ranks.berserker_key = 1;
    return [t1, t2, t3, t4, t5].map((s) => Loadout.isSkillUnlocked(talents, 'warrior', s.id));
  };
  assert.deepEqual(open(0), [false, false, false, false, false]);
  assert.deepEqual(open(1), [true, false, false, false, false]);
  assert.deepEqual(open(10), [true, true, true, false, false]);
  assert.deepEqual(open(20), [true, true, true, true, false]);
  assert.equal(open(29, true)[4], true);
  assert.equal(Loadout.isSkillUnlocked(talentState(), 'mage', 'cleave'), false, 'di un’altra classe');
});

test('barra: monta, scambia, rifiuta le bloccate e il respec rimette le Base', () => {
  const game = hero('warrior');
  const base = CLASSES.warrior.skills.map((s) => s.id);
  assert.deepEqual(game.equippedSkills, [...base, null]);
  assert.equal(equipSkill(game, 4, 'ragingrend'), false);
  assert.ok(learnTalent(game, CLASSES.warrior.talents.branches.find((b) => b.id === 'berserker').ids[0]));
  assert.ok(equipSkill(game, 0, 'ragingrend'));
  assert.equal(game.equippedSkills[0], 'ragingrend');
  assert.ok(equipSkill(game, 4, 'ragingrend'));
  assert.deepEqual([game.equippedSkills[0], game.equippedSkills[4]], [null, 'ragingrend']);
  assert.equal(equipSkill(game, 5, 'cleave'), false);
  assert.equal(castSkill(game, 'cleave'), false, 'non è montata');
  assert.ok(equipSkill(game, 0, 'cleave'));
  game.dungeon = { metrics: {} };
  assert.equal(equipSkill(game, 1, 'cleave'), false);
  game.dungeon = null;
  assert.ok(equipSkill(game, 1, 'ragingrend'));
  resetTalents(game);
  assert.ok(!game.equippedSkills.includes('ragingrend'));
  assert.equal(game.equippedSkills[1], null, 'le quattro Base sono già tutte montate');

  learnTalent(game, CLASSES.warrior.talents.branches.find((b) => b.id === 'berserker').ids[0]);
  equipSkill(game, 0, 'ragingrend');
  resetTalents(game);
  assert.equal(game.equippedSkills[0], 'cleave', 'torna la Base rimasta libera');
});

test('i preset salvano e ripristinano la barra, scartando le skill non più sbloccate', () => {
  const game = hero('mage');
  const first = CLASSES.mage.talents.branches.find((b) => b.id === 'pyro').ids[0];
  learnTalent(game, first);
  equipSkill(game, 4, 'fireball');
  savePreset(game, 0);
  equipSkill(game, 4, 'arcanebolt');
  applyPreset(game, 0);
  assert.equal(game.equippedSkills[4], 'fireball');
  resetTalents(game);
  applyPreset(game, 0);
  assert.ok(!game.equippedSkills.includes('fireball'));
  assert.equal(game.equippedSkills.length, LOADOUT_SIZE);
});

test('+Skill: vale sulla skill montata in quel posto, per tutti e cinque', () => {
  const game = hero('cleric');
  const keys = ['skillCleave', 'skillCharge', 'skillWhirlwind', 'skillWarcry', 'skillFifth'];
  game.equippedSkills[4] = 'holysmite';
  keys.forEach((key, slot) => {
    game.equipped.ring = createItem(game, { slot: 'ring', rarity: 'epic' });
    game.equipped.ring.affixes = [{ key, value: 2 }];
    refreshHeroStats(game);
    const id = game.equippedSkills[slot];
    assert.equal(game.hero.stats.skillBonus[id], 2, key);
    assert.equal(Object.values(game.hero.stats.skillBonus).filter(Boolean).length, 1);
  });
});

test('ogni skill e runa del catalogo si lancia', () => {
  for (const classId of CLASS_IDS) {
    for (const skill of CLASS_SKILLS[classId]) {
      for (const variant of skill.variants) {
        const game = hero(classId);
        const mobs = pack(game, skill.id === 'charge' ? 200 : 70);
        game.equippedSkills = [skill.id, null, null, null, null];
        const label = `${classId}/${skill.id}/${variant.id}`;
        if (game.skillVariants[skill.id] !== variant.id) assert.ok(selectVariant(game, skill.id, variant.id), label);
        assert.ok(castSkill(game, skill.id), label);
        for (let t = 0; t < 3; t += 0.05) {
          game.hero.swingCooldown = 99;
          game.update(0.05);
        }
        assert.ok(mobs.every((m) => Number.isFinite(m.hp)), label);
        assert.ok(Number.isFinite(game.hero.hp) && Number.isFinite(game.hero.stats.attack), label);
        if (skill.mult && !['trap', 'parry'].includes(skill.shape)) assert.ok(mobs.some((m) => m.hp < m.maxHp), `${label}: nessun danno`);
      }
    }
  }
});

test('Auto-Cast a 5 interruttori: salvato, esportato e reimportato con la barra', () => {
  const game = hero('warrior');
  learnTalent(game, CLASSES.warrior.talents.branches.find((b) => b.id === 'bulwark').ids[0]);
  assert.ok(equipSkill(game, 4, 'shieldslam'));
  assert.deepEqual(game.skillAutoCast, [false, false, false, false, false]);
  toggleSkillAutoCast(game, 4);
  saveGame(game);
  const { json } = exportSave(game);
  store.clear();
  assert.ok(importSave(json).ok);
  assert.ok(loadGame(game));
  assert.equal(game.equippedSkills[4], 'shieldslam');
  assert.deepEqual(game.skillAutoCast, [false, false, false, false, true]);
  assert.equal(getSkills(game)[4], SKILL_BY_ID.shieldslam);

  const broken = JSON.parse(json);
  const data = broken.data ?? broken;
  const target = data.equippedSkills ? data : Object.values(data).find((v) => v?.equippedSkills);
  if (target) {
    target.equippedSkills[4] = 'fireball';
    assert.equal(importSave(JSON.stringify(broken)).ok, false);
  }
});

test('migrazione Tappa 3B: backup una volta, ranghi via, barra e Auto-Cast estesi', () => {
  const game = hero('warrior', 30);
  learnTalent(game, CLASSES.warrior.talents.branches[0].ids[0]);
  saveGame(game);
  const key = 'idle_rpg_save_v1_s2';
  const old = JSON.parse(store.get(key));
  old.schema = 10;
  old.skillRanks = { cleave: 5 };
  old.skillAutoCast = [true, false, false, false];
  delete old.equippedSkills;
  store.set(key, JSON.stringify(old));
  assert.ok(loadGame(game));
  assert.equal(game.equippedSkills.length, 5);
  assert.ok(SKILL_BY_ID[game.equippedSkills[4]].spec, 'la prima Evoluta già sbloccata');
  assert.deepEqual(game.skillAutoCast, [true, false, false, false, false]);
  const backup = store.get(`${key}_pre_t3b`);
  assert.deepEqual(JSON.parse(backup).skillRanks, { cleave: 5 });
  saveGame(game);
  const saved = JSON.parse(store.get(key));
  assert.equal(saved.schema, 12);
  assert.equal(saved.skillRanks, undefined);
  assert.ok(loadGame(game));
  assert.equal(store.get(`${key}_pre_t3b`), backup);
});

test('scheda oggetto: il confronto regge anche con affissi che si perderebbero', async () => {
  const { itemCardHtml } = await import('../src/ui/role/ItemCard.js');
  const game = hero('warrior');
  const worn = createItem(game, { slot: 'ring', rarity: 'epic' });
  worn.affixes = [{ key: 'skillCleave', value: 1 }, { key: 'goldPct', value: 0.1 }];
  game.equipped.ring = worn;
  const found = createItem(game, { slot: 'ring', rarity: 'rare' });
  found.affixes = [];
  game.inventory = [found];
  assert.match(itemCardHtml(game, found, { other: worn }), /class="lost"/);
});

test('le rune salvate in passato non si ripristinano', () => {
  const game = hero('mage');
  game.skillVariants.arcanebolt = 'twin';
  saveGame(game);
  assert.ok(loadGame(game));
  assert.equal(game.skillVariants.arcanebolt, SKILL_BY_ID.arcanebolt.variants[0].id);
});
