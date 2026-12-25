import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  store, sound, seedRandom, resetWorld, restoreRandom, newGame, refill, createItem, saveGame, castSkill, selectVariant, learnTalent, config, Game,
} from './helpers3b.js';

const { listSlots, readIndex, PRE_7A_KEY, INDEX_KEY } = await import('../src/game/SlotStore.js');
const { affixPool } = await import('../src/game/AffixSystem.js');
const { SKILL_SVGS } = await import('../src/ui/icons/skills.js');
const { CLASSES, CLASS_IDS, SKILL_BY_ID, AFFIXES, ITEM_SETS } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const KINDS = [
  'stat', 'proc', 'overcap', 'basicBleed', 'basicState', 'execute', 'stateBonus', 'burnStack', 'skillDamage', 'farBoss', 'rangeBonus',
  'crowd', 'killBlast', 'critBleed', 'healOnHit', 'critPierce', 'shieldReflect', 'shieldBurst', 'freezeAttacker', 'overheal', 'spreadBurn',
  'nth', 'nthStun', 'nthChain', 'nthVolley', 'skillExtra', 'skillStun', 'echoStrike', 'areaRadius', 'areaDuration', 'areaMana',
  'followArea', 'castReset', 'castTrap', 'chargeReset', 'comboBoost', 'buffExtend',
];

test('migrazione: il vecchio salvataggio diventa lo Slot 1 Guerriero, con copia pre7a una volta sola', () => {
  const raw = fs.readFileSync(new URL('./fixtures/save-3.json', import.meta.url), 'utf8');
  store.set('idle_rpg_save_v1', raw);
  const old = JSON.parse(raw);
  const game = new Game({ sound });

  assert.equal(store.get(PRE_7A_KEY), raw, 'copia identica al byte');
  assert.equal(game.hero.classId, 'warrior');
  assert.equal(game.hero.level, old.hero.level);
  for (const [slot, item] of Object.entries(old.equipped)) assert.equal(game.equipped[slot]?.uid, item?.uid);
  assert.ok(game.inventory.length >= old.inventory.length);
  assert.deepEqual(game.bestiary, old.bestiary);
  assert.equal(game.quest.index, old.quest.index);
  assert.ok(game.gold >= old.gold);

  const [first, ...rest] = listSlots();
  assert.equal(first.classId, 'warrior');
  assert.equal(first.level, old.hero.level);
  assert.equal(first.cp, game.hero.stats.cp);
  assert.ok(rest.every((h) => h.empty));

  game.startFromMenu(true);
  new Game({ sound });
  assert.equal(store.get(PRE_7A_KEY), raw, 'la copia non si riscrive');
  assert.equal(JSON.parse(store.get('idle_rpg_save_v1')).classId, 'warrior');
});

test('slot: crea, cambia ed elimina senza contaminazioni', () => {
  const game = new Game({ sound });
  assert.ok(game.createHero(1, { classId: 'warrior', name: 'Brom' }));
  game.gold = 111;
  assert.ok(game.createHero(2, { classId: 'mage', name: '   Lyra la Grande e Potente  ' }));
  assert.equal(game.createHero(2, { classId: 'archer' }), false, 'slot occupato');
  assert.equal(game.heroName, 'Lyra la Grande e');
  assert.equal(game.hero.classId, 'mage');
  assert.deepEqual(Object.keys(game.skillCd), CLASSES.mage.skills.map((s) => s.id));
  assert.match(game.equipped.weapon.name, /Bastone/);
  game.gold = 222;

  assert.ok(game.selectHero(1));
  assert.deepEqual([game.heroName, game.hero.classId, game.gold], ['Brom', 'warrior', 111]);
  assert.ok(game.selectHero(2));
  assert.equal(game.gold, 222);
  assert.equal(readIndex().active, 2);
  assert.equal(new Game({ sound }).hero.classId, 'mage', 'si riparte dall’ultimo eroe');

  game.returnToMenu();
  game.deleteHero(2);
  saveGame(game);
  assert.deepEqual(listSlots().map((h) => Boolean(h.empty)), [false, true, true, true], 'il salvataggio in uscita non lo ricrea');
  assert.ok(game.selectHero(1));
  assert.equal(game.gold, 111);
});

test('uno slot illeggibile non viene sovrascritto', () => {
  const game = new Game({ sound });
  game.createHero(1, { classId: 'cleric' });
  store.set('idle_rpg_save_v1_s3', '{rotto');
  assert.equal(listSlots()[2].corrupted, true);
  assert.equal(game.selectHero(3), false);
  assert.equal(game.createHero(3, { classId: 'mage' }), false);
  saveGame(game);
  assert.equal(store.get('idle_rpg_save_v1_s3'), '{rotto');
  store.set(INDEX_KEY, 'non è json');
  assert.equal(readIndex(), null);
  assert.equal(new Game({ sound }).hero.classId, 'cleric');
});

test('le 4 classi sono complete: skill, rune, talenti, icone', () => {
  const skillIds = new Set();
  const talentIds = new Set();
  assert.deepEqual(CLASS_IDS, ['warrior', 'mage', 'archer', 'cleric']);
  for (const cls of Object.values(CLASSES)) {
    assert.equal(cls.skills.length, 4, cls.id);
    cls.skills.forEach((s, slot) => {
      assert.equal(s.slot, slot);
      assert.equal(s.key, String(slot + 1));
      assert.equal(new Set(s.variants.map((v) => v.id)).size, 3, s.id);
      assert.ok(SKILL_SVGS[s.id], `icona ${s.id}`);
      skillIds.add(s.id);
    });
    assert.equal(cls.talents.nodes.length, 27);
    for (const t of cls.talents.nodes) {
      talentIds.add(t.id);
      for (const source of t.choices ? Object.values(t.choices) : [t]) {
        for (const e of source.effects) assert.ok(KINDS.includes(e.kind), `${t.id}: ${e.kind}`);
      }
    }
  }
  assert.equal(skillIds.size, 16);
  assert.equal(talentIds.size, 108);
});

test('gli affissi +Skill valgono sulla skill dello stesso slot della classe', () => {
  const keys = Object.keys(AFFIXES).filter((k) => AFFIXES[k].skill);
  assert.equal(keys.length, 4);
  assert.ok(keys.every((k) => affixPool('epic').includes(k)));
  for (const classId of CLASS_IDS) {
    const game = newGame();
    game.returnToMenu();
    game.createHero(2, { classId });
    game.equipped.ring = createItem(game, { slot: 'ring', rarity: 'epic' });
    game.equipped.ring.affixes = [{ key: 'skillCharge', value: 2 }];
    refill(game);
    assert.equal(game.hero.stats.skillBonus[CLASSES[classId].skills[1].id], 2, classId);
  }
  for (const set of Object.values(ITEM_SETS)) {
    for (const b of set.bonuses) if (b.classDesc) assert.match(b.classDesc, /\{r?\d\}/);
  }
});

function classGame(classId, level = 30) {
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

function pack(game, count = 3, distance = 70) {
  const mobs = game.mobs.filter((m) => !m.def.isBoss).slice(0, count);
  mobs.forEach((m, i) => {
    const at = { x: game.hero.x + distance, y: game.hero.y + (i - (count - 1) / 2) * 36 };
    Object.assign(m, at, { homeX: at.x, homeY: at.y, hp: 1e7, maxHp: 1e7, dead: false, state: 'idle' });
  });
  game.mobs = mobs;
  game.packs = [];
  game.mobGrid.rebuild(mobs);
  game.hero.attackTarget = mobs[0];
  return mobs;
}

const step = (game, seconds) => { for (let t = 0; t < seconds; t += 0.05) { game.update(0.05); } };

test('ogni skill e runa di ogni classe si lancia e fa qualcosa', () => {
  for (const cls of Object.values(CLASSES)) {
    for (const skill of cls.skills) {
      for (const variant of skill.variants) {
        seedRandom(3);
        const game = classGame(cls.id);
        const mobs = pack(game, 3, skill.id === 'charge' ? 200 : 70);
        if (game.skillVariants[skill.id] !== variant.id) assert.ok(selectVariant(game, skill.id, variant.id));
        const label = `${cls.id}/${skill.id}/${variant.id}`;
        assert.ok(castSkill(game, skill.id), label);
        game.hero.swingCooldown = 99;
        step(game, 2);
        const hurt = mobs.some((m) => m.hp < m.maxHp);
        const buffed = game.hero.buffTimer > 0;
        assert.ok(skill.buff || skill.id === 'warcry' || skill.id === 'leap' ? buffed : hurt, label);
      }
    }
  }
});

test('ogni ramo di ogni classe si apprende e regge un combattimento', () => {
  for (const cls of Object.values(CLASSES)) {
    for (const branch of cls.talents.branches) {
      seedRandom(5);
      const game = classGame(cls.id, 80);
      for (const id of branch.ids) {
        const node = cls.talents.byId[id];
        for (let i = 0; i < node.max; i++) assert.ok(learnTalent(game, id, 'a'), id);
      }
      const mobs = pack(game, 3);
      mobs.forEach((m) => { m.hp = m.maxHp = 400; m.state = 'chase'; });
      game.auto.enabled = true;
      game.hero.hp = game.hero.stats.maxHp * 0.3;
      step(game, 8);
      assert.ok(Number.isFinite(game.hero.hp) && Number.isFinite(game.gold), `${cls.id} ${branch.id}`);
    }
  }
});

test('le skill di un’altra classe non si lanciano', () => {
  const game = classGame('mage');
  pack(game);
  assert.equal(castSkill(game, 'cleave'), false);
  assert.equal(selectVariant(game, 'cleave', 'bleed'), false);
  assert.equal(learnTalent(game, 'berserker_1a'), false);
  assert.equal(SKILL_BY_ID.fireball.slot, 0);
});
