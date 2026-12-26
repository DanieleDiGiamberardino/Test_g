// Rete di sicurezza della Tappa 5B: una spedizione e un tratto di campagna in Solo restano identici,
// tiro per tiro. `UPDATE_GOLDEN=1 node --test tests/coop-solo-golden.test.js` rigenera la fotografia
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { restoreRandom, seedRandom } from './helpers3b.js';
import { referenceGame, createBot, DT } from './helpers-tappa3.js';

const { EXPEDITION_BY_ID } = await import('../src/data/config.js');
const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { generateWorld } = await import('../src/game/WorldSystem.js');
const { initSpawns } = await import('../src/game/SpawnSystem.js');

const FIXTURE = new URL('./fixtures/solo-5b-golden.json', import.meta.url);
afterEach(restoreRandom);

const round = (v) => Math.round(v * 1000) / 1000;

function record(classId, id, mode, seconds) {
  const game = referenceGame(EXPEDITION_BY_ID[id], 1.1, 3, classId);
  seedRandom(1234);
  generateWorld(game);
  initSpawns(game);
  const random = Math.random;
  let calls = 0;
  Math.random = () => { calls += 1; return random(); };
  const bot = mode === 'manual' ? createBot() : null;
  if (mode === 'zone') Object.assign(game.hero, { x: 1440, y: 1500 });
  else assert.ok(enterDungeon(game, id));
  if (mode !== 'manual') toggleAuto(game, true);
  const frames = [];
  for (let i = 0; i < seconds * 60; i++) {
    bot?.(game);
    game.update(DT);
    if (i % 300 !== 299) continue;
    const h = game.hero;
    frames.push({
      calls, hero: [round(h.x), round(h.y), round(h.hp), round(h.mana), h.level, h.xp],
      mobs: game.mobs.length, mobHp: round(game.mobs.reduce((s, m) => s + m.hp, 0)),
      gold: game.gold, kills: game.kills, inventory: game.inventory.length,
    });
  }
  Math.random = random;
  return frames;
}

const snapshot = () => ({
  warrior: record('warrior', 'crypt', 'manual', 60),
  mage: record('mage', 'den', 'afk', 40),
  cleric: record('cleric', 'crypt', 'afk', 40),
  archer: record('archer', 'crypt', 'zone', 45),
});

test('Solo resta bit-identico: spedizioni e campagna, tiro per tiro', () => {
  const now = snapshot();
  if (process.env.UPDATE_GOLDEN) fs.writeFileSync(FIXTURE, `${JSON.stringify(now)}\n`);
  assert.deepEqual(now, JSON.parse(fs.readFileSync(FIXTURE, 'utf8')));
});
