// Tappa 3: schivata, forme dei preavvisi, budget dell'arena, minion, Stagger e co-op
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resetWorld, restoreRandom, near, config } from './helpers3b.js';
import { referenceGame, DT } from './helpers-tappa3.js';

const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { startDodge, isInvulnerable, getDodge } = await import('../src/game/DodgeSystem.js');
const { pushCommand } = await import('../src/game/CommandQueue.js');
const { damageHero } = await import('../src/game/HeroSystem.js');
const { damageMob, hitMob } = await import('../src/game/CombatSystem.js');
const { castSkill } = await import('../src/game/SkillSystem.js');
const { spawnTelegraph, spawnShot } = await import('../src/game/TelegraphSystem.js');
const { shapeContains, fitsArena, arenaCoverage } = await import('../src/game/telegraphShapes.js');
const { archetypeDef, spawnDungeonMob } = await import('../src/game/MinionSystem.js');
const { addStagger, getCapacity } = await import('../src/game/StaggerSystem.js');
const { updateBoss } = await import('../src/game/BossDirector.js');

beforeEach(resetWorld);
afterEach(restoreRandom);

const { BOSS_ROOM } = await import('../src/data/dungeonLayouts.js');
const { EXPEDITION_BY_ID: EXP, TELEGRAPHS } = config;
// La Sala Boss fa da arena di prova: stesso raggio per tutte le piante
const CENTER = BOSS_ROOM;
const run = (game, ticks) => { for (let i = 0; i < ticks; i++) game.update(DT); };

// Spedizione vuota, eroe al centro: ogni prova mette in campo solo ciò che le serve
function arena(classId = 'warrior', id = 'crypt', options) {
  const game = referenceGame(EXP[id], 1.2, 3, classId);
  assert.ok(enterDungeon(game, id, options));
  Object.assign(game.hero, { x: CENTER.x, y: CENTER.y, angle: 0 });
  game.mobs = [];
  game.mobGrid.rebuild(game.mobs);
  game.dungeon.modifiers = [];
  // Barriera già aperta e sale vuote: nessuna ondata o Boss arriva da solo
  game.dungeon.open = true;
  for (const room of Object.values(game.dungeon.rooms)) Object.assign(room, { queue: [], cleared: true });
  game.nodes = [];
  game.nodeGrid.rebuild(game.nodes);
  return game;
}
// Un manichino tiene viva la spedizione
function dummy(game, dx = 300, key = null) {
  const def = key ? archetypeDef(game, key) : { ...config.ENEMY_TYPES.ratkin, speed: 0, damage: 0 };
  const m = spawnDungeonMob(game, def, { x: CENTER.x + dx, y: CENTER.y }, 0, () => 0.5);
  Object.assign(m, { x: CENTER.x + dx, y: CENTER.y, hp: 1e12, maxHp: 1e12, moveTimer: 1e9 });
  return m;
}
function boss(game, dx = 60) {
  const def = { ...config.DUNGEON_BOSSES[game.dungeon.id], level: 30, hp: 1e12, damage: 1, defense: 0, speed: 0, xp: 0 };
  const m = spawnDungeonMob(game, def, { x: CENTER.x + dx, y: CENTER.y }, 0, () => 0.5);
  Object.assign(m, { x: CENTER.x + dx, y: CENTER.y, addsCalled: true, bossTimer: 1e9 });
  game.mobGrid.rebuild(game.mobs);
  return m;
}

test('schivata: distanza, i-frame e coda per le 4 classi', () => {
  for (const [classId, p] of Object.entries(config.DODGE.classes)) {
    const game = arena(classId);
    dummy(game, 390);
    const x = game.hero.x;
    assert.ok(startDodge(game, { dx: 1, dy: 0 }));
    let frames = 0;
    for (let i = 0; i < 30 && game.hero.dodge; i++) {
      game.update(DT);
      if (game.hero.dodge && isInvulnerable(game)) frames += 1;
    }
    assert.ok(Math.abs(game.hero.x - x - p.dist) < 1e-6, `${classId} distanza`);
    assert.ok(Math.abs(frames - p.iframes) <= 1, `${classId}: ${frames} i-frame`);
  }
});

test('due cariche in sequenza, senza riduzione delle ricariche', () => {
  const game = arena();
  dummy(game);
  game.hero.stats.cooldownMult = 0.6;
  const { cd } = getDodge(game);
  assert.ok(startDodge(game, { dx: 1 }));
  run(game, 30);
  assert.ok(startDodge(game, { dx: -1 }));
  run(game, 30);
  assert.equal(startDodge(game, { dx: 1 }), false);
  run(game, Math.ceil(cd * 60) - 60);
  assert.equal(game.dodgeState.charges, 1);
  run(game, Math.ceil(cd * 60));
  assert.equal(game.dodgeState.charges, 2);
});

test('buffer di 95 ms: l’ordine parte appena può e i doppioni si buttano', () => {
  const game = arena();
  dummy(game);
  pushCommand(game, 'dodge', { dx: 1, dy: 0 });
  pushCommand(game, 'dodge', { dx: 1, dy: 0 });
  run(game, 1);
  assert.equal(game.dodgeState.charges, 1);
  assert.equal(game.commands.length, 0, 'il doppione è stato eliminato');
  // Premuto a fine schivata: resta nel buffer e parte subito dopo
  run(game, 15);
  pushCommand(game, 'dodge', { dx: -1, dy: 0 });
  run(game, 6);
  assert.equal(game.dodgeState.charges, 0);
  // Premuto troppo presto: scade
  game.dodgeState.charges = 2;
  pushCommand(game, 'dodge', { dx: 1, dy: 0 });
  run(game, 20);
  assert.equal(game.dodgeState.charges, 2);
});

test('skill durante la schivata: i-frame interrotti; override AFK di 2,2s', () => {
  const game = arena();
  dummy(game, 80);
  startDodge(game, { dx: -1 });
  near(game.auto.hold, 2.2);
  run(game, 4);
  assert.ok(isInvulnerable(game));
  assert.ok(castSkill(game, 'cleave', { manual: true }));
  assert.equal(isInvulnerable(game), false);
  assert.ok(game.hero.dodge, 'lo spostamento continua');
});

test('lungo il bordo circolare si scivola senza fermarsi', () => {
  const game = arena();
  dummy(game);
  Object.assign(game.hero, { x: CENTER.x + CENTER.radius - 20, y: CENTER.y });
  startDodge(game, { dx: 1, dy: 1 });
  run(game, 20);
  assert.ok(Math.hypot(game.hero.x - CENTER.x, game.hero.y - CENTER.y) <= CENTER.radius - game.hero.radius + 1e-6);
  assert.ok(game.hero.y - CENTER.y > 60);
});

test('Schivata Perfetta: buff, rimborso, ICD 0,60s e danno evitato', () => {
  const game = arena();
  const foe = dummy(game);
  const { hp } = game.hero;
  const t = spawnTelegraph(game, 'slam', { x: CENTER.x, y: CENTER.y, source: foe });
  run(game, Math.round(t.time * 60) - 6);
  startDodge(game, { dx: 0, dy: 1 });
  run(game, 8);
  assert.equal(game.hero.hp, hp);
  assert.ok(game.buffs.perfect_reflex);
  assert.equal(game.dungeon.metrics.perfectDodges, 1);
  assert.equal(game.dodgeState.staggerBonus, config.DODGE.perfect.staggerBonus);
  assert.ok(game.dodgeState.recharge > config.DODGE.perfect.refund * getDodge(game).cd);
  assert.equal(game.hitstopSeq, 1);
  // Dentro l'ICD un secondo preavviso non premia
  game.hero.dodge = null;
  const next = spawnTelegraph(game, 'slam', { x: game.hero.x, y: game.hero.y, source: foe });
  next.time = 0.1;
  game.dodgeState.charges = 2;
  startDodge(game, { dx: 1 });
  run(game, 8);
  assert.equal(game.dungeon.metrics.perfectDodges, 1);
});

test('dardo nemico: attraversa gli i-frame, fuori colpisce', () => {
  const game = arena();
  const foe = dummy(game, 200);
  spawnShot(game, foe, Math.PI);
  run(game, 30);
  startDodge(game, { dx: 0, dy: 0 });
  run(game, 10);
  assert.equal(game.dungeon.metrics.perfectDodges, 1);
  game.hero.dodge = null;
  game.lastHit = null;
  spawnShot(game, { ...foe, x: game.hero.x + 100, y: game.hero.y }, Math.PI);
  run(game, 30);
  assert.equal(game.lastHit?.label, 'Dardo d’ombra');
  // I danni nel tempo non si schivano
  startDodge(game, { dx: 1 });
  run(game, 2);
  damageHero(game, 50, null, { dodgeable: false, label: 'Veleno' });
  assert.equal(game.lastHit.label, 'Veleno');
});

test('forme: margine di 5 px, cono a ±π, centro sicuro dell’Anello, raggio', () => {
  const at = (shape, extra, angle = 0) => ({ shape, x: 0, y: 0, ux: Math.cos(angle), uy: Math.sin(angle), ...extra });
  const circle = at('circle', { radius: 100 });
  assert.ok(shapeContains(circle, 94, 0));
  assert.equal(shapeContains(circle, 96, 0), false);
  const donut = at('donut', { inner: 95, radius: 230 });
  assert.equal(shapeContains(donut, 0, 0), false);
  assert.equal(shapeContains(donut, 98, 0), false);
  assert.ok(shapeContains(donut, 160, 0));
  assert.equal(shapeContains(donut, 228, 0), false);
  for (const angle of [Math.PI, -Math.PI, Math.PI - 0.05]) {
    const cone = at('cone', { radius: 220, arc: TELEGRAPHS.breath.arc }, angle);
    assert.ok(shapeContains(cone, -150, 20), 'sopra il taglio');
    assert.ok(shapeContains(cone, -150, -20), 'sotto il taglio');
    assert.equal(shapeContains(cone, 150, 0), false);
  }
  const line = at('line', { width: 52, length: 380 }, Math.PI / 2);
  assert.ok(shapeContains(line, 0, 200));
  assert.equal(shapeContains(line, 24, 200), false);
  assert.equal(shapeContains(line, 0, -10), false);
  assert.equal(shapeContains(line, 0, 378), false);
});

test('ArenaBudget: mai oltre il 42%, centro dell’Anello protetto, stacco di 0,35s', () => {
  const game = arena();
  const foe = dummy(game);
  const keys = ['cataclysm', 'slam', 'voidring', 'cataclysm', 'slam', 'mortar', 'detonate', 'corrosive'];
  keys.forEach((key, i) => spawnTelegraph(game, key, { x: CENTER.x + Math.cos(i * 2) * 250, y: CENTER.y + Math.sin(i * 2) * 250, source: foe }));
  const list = game.dungeon.telegraphs;
  assert.ok(list.length >= 2 && list.length < keys.length);
  assert.ok(arenaCoverage(list) <= config.ARENA_BUDGET);
  const times = list.map((t) => t.time).sort((a, b) => a - b);
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= config.LETHAL_GAP - 1e-9);
  const donut = { ...TELEGRAPHS.voidring, x: CENTER.x, y: CENTER.y };
  assert.equal(fitsArena([donut], { shape: 'circle', x: CENTER.x, y: CENTER.y, radius: 60 }), false);
});

test('Custode: aura -35% entro 140px e cura interrompibile', () => {
  const game = arena();
  const guard = dummy(game, 200, 'shielder');
  const ally = dummy(game, 260);
  const far = dummy(game, -200);
  game.mobGrid.rebuild(game.mobs);
  const protectedHit = damageMob(game, ally, 1000);
  assert.ok(Math.abs(protectedHit / damageMob(game, far, 1000) - 0.65) < 0.01);
  spawnTelegraph(game, 'mend', { x: guard.x, y: guard.y, source: guard });
  Object.assign(game.hero, { x: guard.x - 60, angle: 0 });
  hitMob(game, guard, 1);
  assert.ok(guard.cast, 'l’attacco base non interrompe');
  castSkill(game, 'cleave');
  assert.ok(guard.cast, 'nemmeno una skill automatica');
  game.skillCd.cleave = 0;
  castSkill(game, 'cleave', { manual: true });
  assert.equal(guard.cast, null);
  assert.equal(game.dungeon.metrics.interrupts, 1);
});

test('mortaio, detonatore e cecchino', () => {
  const game = arena();
  const gunner = dummy(game, 250, 'hazard_placer');
  spawnTelegraph(game, 'mortar', { x: CENTER.x - 200, y: CENTER.y, source: gunner });
  run(game, 80);
  assert.equal(game.dungeon.pools.length, 1);
  Object.assign(game.hero, { x: CENTER.x - 200 });
  const { hp } = game.hero;
  run(game, 35);
  assert.ok(game.hero.hp < hp);
  run(game, 300);
  assert.equal(game.dungeon.pools.length, 0);
  Object.assign(game.hero, { x: CENTER.x, y: CENTER.y, hp: game.hero.stats.maxHp });
  const bomb = dummy(game, 90, 'detonator');
  bomb.moveTimer = 0;
  run(game, 90);
  assert.ok(bomb.dead, 'esplodendo muore');
  const sniper = dummy(game, 300, 'sniper');
  sniper.moveTimer = 0;
  Object.assign(game.hero, { x: CENTER.x, y: CENTER.y });
  game.hero.hp = game.hero.stats.maxHp;
  run(game, 2);
  assert.equal(sniper.cast.shape, 'line');
});

test('Stagger: interruzione 35%, rottura 4,5s con +30%, resistenza 1,4× fino a 2,5×', () => {
  const game = arena();
  const m = boss(game);
  near(getCapacity(game, m), 260);
  spawnTelegraph(game, 'cataclysm', { x: CENTER.x, y: CENTER.y, source: m });
  castSkill(game, 'cleave', { manual: true });
  assert.equal(m.cast, null);
  assert.ok(m.stagger.value >= 0.35 * 260 + config.SKILL_BY_ID.cleave.stagger);
  const plain = damageMob(game, m, 1000);
  addStagger(game, m, 1000);
  assert.ok(m.broken > 0 && m.stun > 0);
  assert.ok(Math.abs(damageMob(game, m, 1000) / plain - 1.3) < 0.01);
  addStagger(game, m, 1000);
  assert.equal(m.stagger.value, 0, 'immune durante la finestra');
  run(game, Math.ceil(4.6 * 60));
  assert.ok(!(m.broken > 0));
  near(getCapacity(game, m), 260 * 1.4);
  m.stagger.breaks = 5;
  near(getCapacity(game, m), 260 * 2.5);
});

test('Stagger in Solo: skill automatiche e attacchi base spingono molto meno', () => {
  const value = (manual) => {
    resetWorld();
    const game = arena();
    const m = boss(game);
    for (let i = 0; i < 4; i++) {
      game.skillCd.cleave = 0;
      game.hero.mana = game.hero.stats.maxMana;
      castSkill(game, 'cleave', { manual });
      run(game, 2);
    }
    return m.stagger.value + 260 * m.stagger.breaks;
  };
  assert.ok(value(true) > value(false) * 3);
});

test('meccaniche di gruppo: capacità, torri e scarica si adattano a 1..3', () => {
  near(config.staggerCapacity(3, 0), 260 * 2.4);
  near(config.staggerCapacity(9, 0), 260 * 2.4);
  assert.deepEqual([1, 2, 3].map(config.soakTowers), [1, 2, 2]);
  assert.ok(config.stackMult(1) < config.stackMult(2));
  for (const size of [1, 2]) {
    const game = arena('warrior', 'bastion', { partySize: size });
    const m = boss(game, 200);
    m.moveIndex = m.def.moves.indexOf('soak');
    m.bossTimer = 0;
    updateBoss(game, m, DT);
    assert.equal(game.dungeon.telegraphs[0].towers.length, size);
    const t = game.dungeon.telegraphs[0];
    Object.assign(game.hero, { x: t.towers[0].x, y: t.towers[0].y });
    const { hp } = game.hero;
    m.bossTimer = 1e9;
    run(game, Math.ceil(t.time * 60) + 1);
    assert.equal(game.hero.hp, hp, 'occupare una torre basta');
  }
});

test('Corrosione: visibile nella barra, purificata dal Chierico', () => {
  const game = arena('cleric', 'bastion');
  const m = boss(game, 250);
  const { defense } = game.hero.stats;
  spawnTelegraph(game, 'corrosive', { x: CENTER.x, y: CENTER.y, source: m });
  run(game, 80);
  assert.ok(game.buffs.corrosion);
  assert.ok(game.hero.stats.defense < defense);
  game.hero.mana = game.hero.stats.maxMana;
  assert.ok(castSkill(game, 'healwave', { manual: true }));
  assert.ok(!game.buffs.corrosion);
});

test('nessun Math.random in schivata, preavvisi, Stagger, feed e nel loro disegno', () => {
  const files = ['DodgeSystem', 'TelegraphSystem', 'telegraphShapes', 'StaggerSystem', 'BossDirector', 'LootFeedSystem', 'RunMetrics', 'CommandQueue',
    'FixedStep', 'Renderer', 'render/TelegraphRenderer', 'render/DodgeFxRenderer', 'Sound', 'SoundFx'];
  for (const f of files) {
    const code = fs.readFileSync(new URL(`../src/game/${f}.js`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random'), f);
  }
  const game = arena();
  const m = boss(game, 200);
  const real = Math.random;
  let calls = 0;
  Math.random = () => { calls += 1; return real(); };
  startDodge(game, { dx: 1 });
  spawnTelegraph(game, 'slam', { x: m.x, y: m.y, source: m });
  addStagger(game, m, 10);
  Math.random = real;
  assert.equal(calls, 0);
});
