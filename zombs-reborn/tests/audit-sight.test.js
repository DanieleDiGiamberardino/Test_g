// Audit B3: muri e pilastri fermano mira e proiettili dell'eroe; l'AFK aggira i pilastri
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { resetWorld, restoreRandom, config, castSkill } from './helpers3b.js';
import { referenceGame, DT } from './helpers-tappa3.js';

const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { sees, allPillars, walkable, blockedAt } = await import('../src/game/DungeonLayout.js');
const { spawnProjectile } = await import('../src/game/ProjectileSystem.js');
const { updateBasicAttack } = await import('../src/game/BasicAttack.js');
const { nearestMob } = await import('../src/game/kits/kitUtils.js');
const { EXPEDITION_BY_ID: EXP } = config;
const CLASSES = ['warrior', 'mage', 'archer', 'cleric'];

beforeEach(resetWorld);
afterEach(restoreRandom);

// Un solo nemico fermo dall'altra parte del pilastro, eroe a `gap` px dal centro
function duel(id, classId, pillar, angle, gap = 90) {
  const game = referenceGame(EXP[id], 1.5, 3, classId);
  assert.ok(enterDungeon(game, id));
  const { layout } = game.dungeon;
  const p = allPillars(layout)[pillar];
  const side = (a) => ({ x: p.x + Math.cos(a) * gap, y: p.y + Math.sin(a) * gap });
  const [here, there] = [side(angle), side(angle + Math.PI)];
  if (![here, there].every((s) => walkable(layout, false, s.x, s.y, 30))) return null;
  const mob = game.mobs.find((m) => !m.def.guardian);
  Object.assign(mob, there, { homeX: there.x, homeY: there.y, hp: 1e9, maxHp: 1e9, state: 'chase', dormant: false, room: null, def: { ...mob.def, speed: 0, damage: 0 } });
  game.mobs = [mob];
  Object.assign(game.hero, here, { attackTarget: mob });
  game.mobGrid.rebuild(game.mobs);
  return { game, mob };
}

test('dietro un pilastro: niente attacco base né skill mirate, e il lancio rifiutato non costa', () => {
  const shots = { mage: 'fireball', archer: 'rapidshot', cleric: 'hammer' };
  for (const [classId, skill] of Object.entries(shots)) {
    const { game, mob } = duel('crypt', classId, 0, 0);
    assert.equal(sees(game, mob), false);
    updateBasicAttack(game, false);
    assert.equal(game.projectiles.length, 0, classId);
    game.equippedSkills[0] = skill;
    const { mana } = game.hero;
    assert.equal(Boolean(castSkill(game, skill, { manual: true })), false, skill);
    assert.equal(game.hero.mana, mana);
    assert.ok(!(game.skillCd[skill] > 0));
    assert.equal(nearestMob(game, 900), null);
    assert.equal(nearestMob(game, 900, { x: game.hero.x, y: game.hero.y }), mob, 'i rimbalzi restano liberi');
  }
});

test('i proiettili si fermano sul pilastro; gli esplosivi esplodono lì, il boomerang torna', () => {
  const fly = (extra) => {
    const { game, mob } = duel('crypt', 'mage', 0, 0);
    game.hero.attackTarget = null;
    let last = null;
    spawnProjectile(game, { angle: Math.PI, speed: 600, range: 500, size: 8, mult: 1, color: '#fff', hit: {}, ...extra });
    const [shot] = game.projectiles;
    for (let i = 0; i < 90 && game.projectiles.includes(shot); i++) {
      last = { x: shot.x, y: shot.y };
      game.hero.swingCooldown = 9;
      game.update(DT);
      assert.equal(blockedAt(game.dungeon.layout, false, shot.x, shot.y), false);
    }
    return { game, mob, last, shot };
  };
  const plain = fly({});
  assert.equal(plain.mob.hp, plain.mob.maxHp);
  assert.ok(plain.last.x > plain.mob.x + 60);
  const boom = fly({ explode: 60 });
  assert.ok(boom.game.rings.length > 0);
  assert.equal(boom.mob.hp, boom.mob.maxHp);
  const back = fly({ boomerang: true, pierce: true });
  assert.equal(back.shot.boomerang, false);
  assert.ok(Math.hypot(back.last.x - back.game.hero.x, back.last.y - back.game.hero.y) < 40);
});

test('fuori dalle spedizioni nulla copre il bersaglio', () => {
  const game = referenceGame(EXP.crypt, 1, 1, 'mage');
  assert.equal(sees(game, { x: 0, y: 0 }), true);
});

for (const classId of CLASSES) {
  test(`AFK ${classId}: aggira il pilastro e colpisce entro 4 s da ogni lato`, () => {
    let tried = 0;
    for (const id of ['crypt', 'den', 'forge', 'citadel']) {
      for (let k = 0; k < 12; k++) {
        const setup = duel(id, classId, 0, (k * Math.PI) / 6);
        if (!setup) continue;
        const { game, mob } = setup;
        tried += 1;
        toggleAuto(game, true);
        let t = 0;
        for (; t < 6 && mob.hp === mob.maxHp; t += DT) {
          game.update(DT);
          game.mobs = game.mobs.filter((m) => m === mob); // niente rinforzi evocati
        }
        assert.ok(t <= 4, `${id} da ${k * 30}°: ${t.toFixed(1)} s`);
      }
    }
    assert.ok(tried >= 24, `${tried} posizioni`);
  });
}
