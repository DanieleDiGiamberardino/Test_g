// Tappa 2: alberi a specializzazione, rimborsi, Keystone e migrazione dei salvataggi
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  store, sound, near, resetWorld, restoreRandom, newGame, refill, dummy, run, damageHero, damageMob, hitMob,
  castSkill, saveGame, loadGame, config, Game, talentState, emptyTalents,
} from './helpers3b.js';

const Talents = await import('../src/game/TalentSystem.js');
const Buffs = await import('../src/game/BuffSystem.js');
const { healHero } = await import('../src/game/HeroSystem.js');
const { applyState, hasState } = await import('../src/game/ComboSystem.js');
const { updateAreas } = await import('../src/game/ProjectileSystem.js');
const { updateProcs } = await import('../src/game/TalentProcs.js');
const { exportSave, importSave, validateImport } = await import('../src/game/SaveTransfer.js');
const { CLASSES, CLASS_IDS, TIER_GATES, getTalentPointsForLevel } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

function classGame(classId, level = 80) {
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

const withTalents = (game, ...specs) => {
  game.talents = talentState(...specs);
  Buffs.clearBuffs(game);
  game.hero.procCd = {};
  game.hero.counters = {};
  refill(game);
};

// Investe `points` in un ramo, un grado alla volta, dal gradino più basso
function invest(game, branch, points) {
  let spent = 0;
  for (const id of branch.ids) {
    while (spent < points && Talents.learnTalent(game, id, 'a') && ++spent);
  }
  return spent;
}

test('curva dei punti: pari fino al 30, poi 15 fino all’80, alternata ai Punti Abilità', () => {
  assert.deepEqual([1, 2, 3, 30, 33, 34, 50, 80].map(getTalentPointsForLevel), [0, 1, 1, 15, 15, 16, 21, 30]);
  for (let lv = 2; lv <= 30; lv++) {
    const gained = getTalentPointsForLevel(lv) + config.getSkillPointsForLevel(lv);
    assert.equal(gained, getTalentPointsForLevel(lv - 1) + config.getSkillPointsForLevel(lv - 1) + 1, `Lv. ${lv}`);
  }
});

test('12 rami da 9 nodi: gradi, genitori, testi e nessuna icona ripetuta nel ramo', () => {
  let total = 0;
  for (const id of CLASS_IDS) {
    const { nodes, branches, byId } = CLASSES[id].talents;
    assert.equal(branches.length, 3);
    for (const b of branches) {
      const list = b.ids.map((n) => byId[n]);
      total += list.length;
      assert.deepEqual(list.map((n) => n.max), [4, 4, 3, 3, 1, 3, 3, 3, 1]);
      assert.equal(list.reduce((s, n) => s + n.max, 0), 25);
      assert.ok(list[4].choices.a && list[4].choices.b && list[8].keystone);
      const sources = list.flatMap((n) => (n.choices ? [n.choices.a, n.choices.b] : [n]));
      assert.equal(new Set(sources.map((s) => s.icon)).size, sources.length, `icone ${b.id}`);
      for (const s of sources) {
        for (let rank = 1; rank <= 4; rank++) {
          assert.doesNotMatch(Talents.describe(s.desc, s.effects, rank) + Talents.describe(s.short, s.effects, rank), /NaN|undefined|[{}]/, s.name);
        }
        for (const e of s.effects) if (e.buff) assert.ok(config.BUFFS[e.buff], e.buff);
      }
    }
    for (const n of nodes) for (const p of n.parents) assert.ok(byId[p].branch === n.branch && byId[p].tier < n.tier, n.id);
  }
  assert.equal(total, 108);
});

test('soglie 0/5/10/15/20, Keystone a 21 punti e mai due', () => {
  assert.deepEqual(TIER_GATES.slice(1), [0, 5, 10, 15, 20]);
  const game = classGame('warrior');
  const [bers, bulw] = CLASSES.warrior.talents.branches;
  assert.equal(Talents.getBuildName(game), 'Guerriero — nessuna specializzazione');
  assert.equal(invest(game, bers, 4), 4);
  assert.equal(Talents.learnTalent(game, 'berserker_2a'), false, '4 punti non aprono il Tier 2');
  assert.ok(Talents.learnTalent(game, 'berserker_1b'));
  assert.ok(Talents.learnTalent(game, 'berserker_2a'));
  Talents.resetTalents(game);

  assert.equal(invest(game, bers, 30), 25);
  assert.equal(invest(game, bulw, 30), 5);
  assert.ok(Talents.getRank(game, 'berserker_key'));
  assert.equal(Talents.getRank(game, 'bulwark_key'), 0);
  assert.equal(Talents.getBuildName(game), 'Guerriero — Berserker (Splash Baluardo)');
  assert.equal(Talents.getFreePoints(game), 0);

  const early = classGame('warrior', 30);
  assert.equal(invest(early, CLASSES.warrior.talents.branches[0], 30), 15);
  assert.equal(Talents.getBuildName(early), 'Guerriero — Berserker');
});

test('rimborso singolo: punto di scorta, soglia stretta e genitore singolo o doppio', () => {
  const tree = CLASSES.warrior.talents;
  const can = (id, ...specs) => Talents.canRefundNode(tree, talentState(...specs), id);
  // 5 punti nel Tier 1 più un nodo di Tier 2: la soglia è stretta
  assert.equal(can('berserker_1b', 'berserker_1a:4', 'berserker_1b:1', 'berserker_2a'), false);
  assert.equal(can('berserker_1a', 'berserker_1a:4', 'berserker_1b:1', 'berserker_2a'), false);
  assert.ok(can('berserker_1a', 'berserker_1a:4', 'berserker_1b:2', 'berserker_2a'), 'un punto di scorta');
  // Genitore unico: 2a regge la sua catena
  assert.equal(can('berserker_1a', 'berserker_1a:1', 'berserker_1b:4', 'berserker_2a:2', 'berserker_2b:2'), false);
  // Genitore doppio: la Scelta resta collegata finché uno dei due c'è
  const t3 = ['berserker_1a:4', 'berserker_1b:4', 'berserker_2a:1', 'berserker_2b:3', 'berserker_3a:a'];
  assert.ok(can('berserker_2a', ...t3));
  assert.ok(Talents.isTreeStateValid(tree, talentState(...t3)));
  assert.equal(can('berserker_2b', 'berserker_1a:4', 'berserker_1b:4', 'berserker_2b:2', 'berserker_3a:a'), false);
  assert.equal(can('berserker_4a', ...t3), false, 'grado zero');

  const game = classGame('warrior');
  withTalents(game, ...t3);
  assert.ok(Talents.refundTalent(game, 'berserker_2a'));
  game.dungeon = {};
  assert.equal(Talents.refundTalent(game, 'berserker_3a') || Talents.resetTalents(game), false, 'non in Spedizione');
  game.dungeon = null;
  assert.ok(Talents.refundTalent(game, 'berserker_3a'));
  assert.equal(game.talents.choices.berserker_3a, undefined);
});

test('Scelta esclusiva: un punto, e si cambia senza pagarne altri', () => {
  const game = classGame('warrior');
  invest(game, CLASSES.warrior.talents.branches[0], 14);
  Talents.refundTalent(game, 'berserker_3a');
  const free = Talents.getFreePoints(game);
  assert.equal(Talents.learnTalent(game, 'berserker_3a'), false, 'serve dire quale');
  assert.ok(Talents.learnTalent(game, 'berserker_3a', 'a'));
  assert.ok(Talents.learnTalent(game, 'berserker_3a', 'b'));
  assert.equal(Talents.learnTalent(game, 'berserker_3a', 'b'), false);
  assert.equal(Talents.getRank(game, 'berserker_3a'), 1);
  assert.equal(game.talents.choices.berserker_3a, 'b');
  assert.equal(Talents.getFreePoints(game), free - 1);
  assert.equal(Talents.talentsOf(game, 'proc').filter((p) => p.act === 'heal').length, 0);
});

test('stato salvato non valido: resta solo ciò che è raggiungibile e pagato', () => {
  const clean = (ranks, level = 80) => Talents.sanitizeTalents({ ranks, choices: {} }, level, 'warrior').ranks;
  assert.deepEqual(clean({ berserker_key: 1, berserker_1a: 9 }), { berserker_1a: 4 });
  assert.deepEqual(clean({ berserker_1a: 4 }, 4), { berserker_1a: 2 });
  assert.deepEqual(clean({ berserker_1a: 4, berserker_1b: 1, berserker_3a: 1 }), { berserker_1a: 4, berserker_1b: 1 });
  assert.deepEqual(Talents.sanitizeTalents({ wa_root: true }, 80, 'warrior'), emptyTalents);
});

test('Keystone del Guerriero: Carneficina, Bastione Esplosivo, Signore della Guerra', () => {
  const game = classGame('warrior');
  withTalents(game, 'berserker_key');
  let mob = dummy(game);
  Math.random = () => 0;
  hitMob(game, mob, 1);
  assert.ok(mob.bleed && Buffs.hasBuff(game, 'carnage_fury'));
  game.hero.hp = 50;
  hitMob(game, mob, 1);
  assert.ok(game.hero.hp > 50);

  withTalents(game, 'bulwark_key');
  mob = dummy(game);
  Object.assign(game.hero, { shield: 1, shieldTime: 5 });
  damageHero(game, 30, mob);
  assert.ok(mob.hp < 1e7 && mob.stun > 0 && Buffs.hasBuff(game, 'bastion_guard'));

  withTalents(game, 'warlord_key');
  game.skillCd.whirlwind = 8;
  assert.ok(castSkill(game, 'warcry'));
  assert.equal(game.skillCd.whirlwind, 4);
  assert.ok(Buffs.hasBuff(game, 'war_command'));
});

test('Keystone del Mago: Pira, Cuore Glaciale, Avatar del Tuono', () => {
  const game = classGame('mage');
  withTalents(game, 'pyro_key');
  let mob = dummy(game);
  applyState(mob, 'burn');
  const other = { ...mob, x: mob.x + 80, states: {} };
  game.mobs.push(other);
  game.mobGrid.rebuild(game.mobs);
  damageMob(game, mob, 1e9);
  assert.ok(hasState(other, 'burn') && Buffs.hasBuff(game, 'pyre_flames'));

  withTalents(game, 'cryo_key');
  mob = dummy(game, 80);
  assert.ok(castSkill(game, 'arcaneshield'));
  game.hero.combatTimer = 4;
  updateProcs(game, 0.05);
  assert.ok(mob.stun > 0 && Buffs.hasBuff(game, 'glacial_heart'));

  withTalents(game, 'storm_key');
  mob = dummy(game, 150);
  game.hero.counters = { 'storm_key:0': 3, 'storm_key:1': 3 };
  game.hero.swingCooldown = 0;
  run(game, 0.05);
  assert.ok(Buffs.hasBuff(game, 'thunder_avatar'));
});

test('Keystone dell’Arciere: Colpo Letale, Cacciatore Inafferrabile, Diluvio', () => {
  const game = classGame('archer');
  withTalents(game, 'sniper_key');
  Math.random = () => 0;
  let mob = dummy(game, 240);
  hitMob(game, mob, 1);
  assert.equal(game.projectiles.length, 1, 'freccia trapassante');
  assert.equal(Buffs.getBuffStacks(game, 'perfect_aim'), 1);

  withTalents(game, 'ranger_key');
  mob = dummy(game, 100);
  game.skillCd.leap = 10;
  damageMob(game, mob, 1e9);
  assert.equal(game.skillCd.leap, 8.5);

  withTalents(game, 'volley_key');
  game.projectiles = [];
  dummy(game, 200);
  game.hero.counters = { 'volley_key:0': 3, 'volley_key:1': 3 };
  game.hero.swingCooldown = 0;
  run(game, 0.05);
  assert.equal(game.projectiles.length, 4, 'la freccia più il ventaglio di 3');
  assert.ok(Buffs.hasBuff(game, 'deluge'));
});

test('Keystone del Chierico: Sentenza Divina, Egida della Luce, Santuario Mobile', () => {
  const game = classGame('cleric');
  withTalents(game, 'inquisitor_key');
  dummy(game, 150);
  assert.ok(castSkill(game, 'hammer'));
  assert.equal(game.areas.length, 1, 'il secondo Giudizio è in arrivo');

  withTalents(game, 'priest_key');
  healHero(game, 1e6);
  assert.equal(game.hero.shield, Math.round(game.hero.stats.maxHp * 0.35));
  assert.ok(Buffs.hasBuff(game, 'light_aegis'));

  withTalents(game, 'herald_key');
  game.areas = [];
  game.hero.mana = game.hero.stats.maxMana;
  assert.ok(castSkill(game, 'consecrate'));
  game.hero.x += 200;
  updateAreas(game, 0.05);
  assert.equal(game.areas[0].x, game.hero.x);
  assert.ok(Buffs.hasBuff(game, 'sanctuary'));
});

// Un salvataggio Step 9: talenti booleani e nessun Rango Skill
function legacyData(level = 34) {
  const game = newGame(level);
  saveGame(game);
  const data = JSON.parse(store.get('idle_rpg_save_v1'));
  delete data.skillRanks;
  Object.assign(data, { schema: 9, talents: { wa_root: true, wa_lacerate: true }, lastSavedAt: Date.now() });
  return data;
}
const SLOT_KEYS = ['idle_rpg_save_v1', 'idle_rpg_save_v1_s2', 'idle_rpg_save_v1_s3', 'idle_rpg_save_v1_s4'];

test('migrazione Step 9 → Tappa 2 sui 4 slot: punti restituiti e backup una volta', () => {
  const old = legacyData();
  store.clear();
  for (const key of SLOT_KEYS) store.set(key, JSON.stringify(old));
  const game = new Game({ sound });
  for (const [i, key] of SLOT_KEYS.entries()) {
    if (i) assert.ok(game.selectHero(i + 1));
    assert.deepEqual(game.talents, emptyTalents);
    assert.deepEqual(game.skillRanks, [1, 1, 1, 1]);
    assert.equal(Talents.getFreePoints(game), 16);
    assert.ok(game.toasts.some((t) => t.title.startsWith('Nuovi Alberi Talenti')));
    assert.deepEqual(JSON.parse(store.get(`${key}_pre_t2`)).talents, old.talents);
    saveGame(game);
  }
  const backup = store.get('idle_rpg_save_v1_pre_t2');
  assert.ok(game.selectHero(1));
  assert.equal(JSON.parse(store.get('idle_rpg_save_v1')).schema, 10);
  assert.equal(store.get('idle_rpg_save_v1_pre_t2'), backup);
});

test('Export/Import: file vecchi accettati, buff rimossi, file Tappa 2 verificati', () => {
  const old = legacyData();
  old.buffs = { frenzy: { stacks: 3 } };
  store.clear();
  store.set('idle_rpg_save_v1', JSON.stringify(old));
  const legacy = exportSave();
  store.clear();
  assert.ok(importSave(legacy.json).ok);
  assert.equal(JSON.parse(store.get('idle_rpg_save_v1')).buffs, undefined);

  const game = new Game({ sound });
  game.startFromMenu(true);
  assert.ok(Talents.learnTalent(game, 'berserker_1a'));
  const json = exportSave(game).json;
  assert.ok(validateImport(json).ok);
  assert.ok(importSave(json).ok);
  assert.ok(loadGame(game));
  assert.deepEqual(game.talents, talentState('berserker_1a'));

  const broken = (edit) => {
    const file = JSON.parse(json);
    edit(file.slots[1]);
    return validateImport(JSON.stringify(file)).ok;
  };
  const before = store.get('idle_rpg_save_v1');
  assert.equal(broken((h) => { h.skillRanks = [1, 2, 3]; }), false);
  assert.equal(broken((h) => { h.skillRanks = [11, 1, 1, 1]; }), false);
  assert.equal(broken((h) => { h.skillRanks = [10, 10, 10, 10]; }), false);
  assert.equal(broken((h) => { h.talents = { ranks: { berserker_key: 1 }, choices: {} }; }), false);
  assert.equal(broken((h) => { h.talents.choices = { berserker_3a: 'a' }; }), false);
  assert.equal(broken((h) => { delete h.talents.ranks; }), false);
  assert.equal(store.get('idle_rpg_save_v1'), before);
});

test('rigenerazione e cure: i talenti di cura valgono solo sulle cure', () => {
  const game = classGame('cleric');
  withTalents(game, 'priest_1a:4');
  near(game.hero.stats.healPower, 0.14);
  game.hero.hp = 10;
  healHero(game, 10);
  near(game.hero.hp, 21.4);
  healHero(game, 10, { show: false });
  near(game.hero.hp, 31.4);
});
