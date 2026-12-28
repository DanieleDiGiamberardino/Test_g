// Percorso 1→30, tetto dell’Enhance, Portali della Mappa, freno e fuga dritta
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, newGame, refill, castSkill, enterDungeon, scaleEnemy, config } from './helpers3b.js';
import { match, openField } from './helpers-coop.js';

const { ZONES, ENEMY_TYPES, CLASSES, DUNGEON_ENEMIES, EXPEDITIONS } = config;
const { MILESTONES } = await import('../src/data/milestones.js');
const { enhanceCap, nextEnhanceCap } = await import('../src/data/enhance.js');
const { BRAKE } = await import('../src/data/mobMoves.js');
const { regionState, statusText, worldView } = await import('../src/ui/WorldMap.js');
const { createMob } = await import('../src/game/SpawnSystem.js');
const { isFleeing } = await import('../src/game/HeroMovement.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const CHAIN = ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana'].map((id) => ZONES[id]);
const isBoss = (s) => ENEMY_TYPES[s.type].isBoss;
const STEP = 1 / 60;

test('campagna 1→30: ogni livello ha la sua area, ogni Boss apre la regione dopo', () => {
  const levels = [];
  for (const zone of CHAIN) {
    for (const s of zone.spawns) {
      const [lo, hi] = s.levels || [ENEMY_TYPES[s.type].level, ENEMY_TYPES[s.type].level];
      for (let l = lo; l <= hi; l++) levels.push(l);
    }
  }
  // A Lightshire i nemici hanno livello fisso (1, 4, 7); da lì in poi c’è sempre chi è a pari livello
  for (let level = 1; level <= 30; level++) {
    const best = Math.max(...levels.filter((l) => l <= level));
    assert.ok(level - best <= (level < 7 ? 2 : 0), `nessun nemico adatto al Lv. ${level}`);
  }
  CHAIN.slice(1).forEach((zone, i) => {
    const boss = CHAIN[i].spawns.find(isBoss);
    assert.equal(zone.unlock.bestiary, boss.type, zone.id);
    const top = boss.levels ? boss.levels[1] : ENEMY_TYPES[boss.type].level;
    assert.equal(zone.unlock.level, top, `${zone.id}: si apre al livello del Boss precedente`);
    const first = Math.min(...zone.spawns.filter((s) => s.levels).map((s) => s.levels[0]));
    assert.ok(first <= top + 1, `${zone.id}: parte da ${first}`);
  });
  // Le tappe seguono lo stesso ordine
  assert.deepEqual(MILESTONES.slice(0, 5).map((m) => m.boss), CHAIN.map((z) => z.spawns.find(isBoss).type));
});

test('tetto dell’Enhance: cresce con l’eroe e dice sempre il gradino dopo', () => {
  let last = 0;
  for (let level = 1; level <= 80; level++) {
    const cap = enhanceCap(level);
    assert.ok(cap >= last);
    if (cap > last && level > 1) assert.deepEqual(nextEnhanceCap(level - 1), { level, cap });
    last = cap;
  }
  assert.equal(last, 20);
  assert.equal(nextEnhanceCap(80), null);
});

test('Mappa Mondo: 0, 1 e 2 Portali del Deserto hanno stato e nomi chiari', () => {
  const game = newGame(13);
  const portals = ZONES.deserto.waypoints;
  assert.equal(portals.length, 2);
  const card = () => worldView(game).split('class="world-node ').find((c) => c.includes(`<strong>${ZONES.deserto.name}</strong>`));
  assert.equal(regionState(game, ZONES.deserto), 'walk');
  assert.equal(statusText(game, ZONES.deserto), 'Raggiungibile a piedi');
  assert.equal(card().match(/da scoprire/g).length, 2);
  game.discoveredPortals = [...game.discoveredPortals, portals[0].id];
  assert.equal(statusText(game, ZONES.deserto), 'Portali 1/2');
  assert.equal(card().match(/da scoprire/g).length, 1);
  assert.equal(card().match(/data-action="travel"/g).length, 1);
  game.discoveredPortals = [...game.discoveredPortals, portals[1].id];
  assert.equal(statusText(game, ZONES.deserto), 'Portali 2/2');
  assert.doesNotMatch(card(), /da scoprire/);
  assert.equal(statusText(game, ZONES.lightshire).startsWith('Portal'), true);
});

// Un nemico fermo e immortale accanto all’eroe, in campo aperto
function range(classId, dx = 200) {
  const game = newGame(30);
  if (classId !== 'warrior') {
    game.returnToMenu();
    game.deleteHero(2);
    assert.ok(game.createHero(2, { classId }));
    game.hero.level = 30;
    game.equippedSkills = CLASSES[classId].skills.slice(0, 4).map((s) => s.id);
  }
  refill(game);
  Object.assign(game, { packs: [], nodes: [] });
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 1000 });
  const def = { ...ENEMY_TYPES.basalt_golem, speed: 0, damage: 0, cone: null, slam: null };
  const mob = Object.assign(createMob(def, { spawn: { id: 'x', respawn: 99 }, alive: 1 }, 1440 + dx, 1000), { state: 'chase', hp: 1e12, maxHp: 1e12 });
  game.mobs = [mob];
  game.mobGrid.rebuild(game.mobs);
  return { game, hero: game.hero, mob };
}

const walk = (game, keys, seconds) => {
  const from = { x: game.hero.x, y: game.hero.y };
  game.keys = keys;
  for (let t = 0; t < seconds - 1e-9; t += STEP) game.update(STEP);
  return Math.hypot(game.hero.x - from.x, game.hero.y - from.y) / (game.hero.stats.speed * seconds);
};

test('freno: chi tira da lontano rallenta dopo ogni colpo, il Guerriero mai', () => {
  for (const [classId, brake] of [['mage', 0.2], ['archer', 0.2], ['cleric', 0.1], ['warrior', 0]]) {
    const { game, hero } = range(classId, classId === 'warrior' ? 60 : 150);
    walk(game, { w: true }, STEP);
    assert.ok(hero.swingCooldown > 0, `${classId}: ha colpito`);
    const pace = walk(game, { w: true }, 0.25);
    assert.ok(Math.abs(pace - (1 - brake)) < 0.02, `${classId}: ${pace}`);
  }
});

test('freno: vale anche per le skill', () => {
  const { game, hero } = range('mage', 200);
  const attack = game.equippedSkills.find((id) => id && config.SKILL_BY_ID[id].type !== 'buff');
  hero.mana = 999;
  hero.angle = 0;
  assert.ok(castSkill(game, attack, { manual: true }), attack);
  assert.ok(hero.brake > 0);
  assert.ok(hero.brake <= BRAKE.time);
});

test('fuga dritta: dopo 0,4 s niente attacco base e velocità piena; di lato si continua a tirare', () => {
  const { game, hero } = range('archer', 150);
  walk(game, { a: true }, BRAKE.flee + 0.05);
  assert.ok(isFleeing(hero));
  hero.swingCooldown = 0;
  const pace = walk(game, { a: true }, 0.3);
  assert.equal(hero.swingCooldown, 0, 'non tira');
  assert.ok(pace > 0.98, `${pace}`);
  // Cambiando direzione torna subito a colpire
  walk(game, { d: true }, 0.1);
  assert.ok(!isFleeing(hero) && hero.swingCooldown > 0);
  const strafe = range('archer', 150);
  walk(strafe.game, { w: true }, 0.3);
  assert.ok(!isFleeing(strafe.hero));
  // Il Guerriero insegue e scappa come prima
  const warrior = range('warrior', 60);
  walk(warrior.game, { a: true }, 0.6);
  assert.ok(!isFleeing(warrior.hero));
});

test('Spedizioni: i nemici comuni tengono velocità ed esperienza di prima', () => {
  const game = newGame(30);
  assert.ok(enterDungeon(game, EXPEDITIONS[0].id));
  for (const [id, d] of Object.entries(DUNGEON_ENEMIES)) {
    if (!d.speed) continue;
    assert.ok(ENEMY_TYPES[id].speed > d.speed, `${id}: all’aperto corre di più`);
    assert.equal(scaleEnemy(ENEMY_TYPES[id], EXPEDITIONS[0], game).speed, d.speed, id);
  }
});

test('co-op: con 100 ms di ritardo il freno sposta la predizione di pochi pixel', () => {
  const { players, game, play } = match([['archer', 30], ['cleric', 30]], { latency: 100, jitter: 0, setup: { t: 'SETUP', activity: 'campaign', zone: 'lightshire' } });
  openField(game);
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  const me = players[0];
  const mine = game.party.members.get(me.session.you).hero;
  const mob = createMob({ ...ENEMY_TYPES.wolf, speed: 0, damage: 0 }, { spawn: { id: 'x', respawn: 99 }, alive: 1 }, mine.x + 200, mine.y);
  game.mobs = [Object.assign(mob, { id: 9999, state: 'chase', hp: 1e12, maxHp: 1e12 })];
  play(1500);
  const errors = [];
  let shots = 0;
  let braked = false;
  for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    me.input = { x, y };
    play(700, () => {
      errors.push(me.session.prediction.lastError);
      const now = game.party.members.get(me.session.you).hero.brake > 0;
      if (now && !braked) shots += 1;
      braked = now;
    });
  }
  assert.ok(shots >= 3, `${shots} tiri`);
  assert.ok(Math.max(...errors) < 16, `errore ${Math.max(...errors)}`);
});
