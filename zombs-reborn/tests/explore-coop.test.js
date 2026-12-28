// Nebbia in squadra: calcolata dal client, condivisa col compagno, salvata sul profilo
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound, Game } from './helpers3b.js';
import { match } from './helpers-coop.js';

const { createCoopExplore } = await import('../src/ui/coop/coopExplore.js');
const { isKnown, isPartSeen } = await import('../src/game/ExploreSystem.js');
const { PROTOCOL } = await import('../src/net/protocol.js');
const DT = 1 / 60;

test('Duo in campagna: ognuno svela anche ciò che vede il compagno, senza toccare il protocollo', () => {
  assert.equal(PROTOCOL, 9);
  const { players, play, game } = match([['warrior', 30], ['archer', 30]], { setup: { t: 'SETUP', activity: 'campaign', zone: 'lightshire' } });
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  const profile = new Game({ sound });
  profile.startFromMenu(false, { classId: 'warrior' });
  const { view } = players[0].session;
  const explore = createCoopExplore(profile);
  play(1000, () => explore(view, DT));
  assert.ok(!isKnown(view, 2130, 1130));
  const mate = [...game.party.members.values()][1].hero;
  Object.assign(mate, { x: 2130, y: 1130 });
  play(1500, () => explore(view, DT));
  assert.ok(isKnown(view, 2130, 1130), 'visto dal compagno');
  assert.ok(!isKnown(view, 300, 300));
  assert.equal(view.explored, profile.explored);
  assert.ok(profile.explored.lightshire.some(Boolean));
  assert.ok(!JSON.stringify(players[0].session.room).includes('explored'));
});

test('Duo in spedizione: le sale scoperte dal compagno valgono per entrambi', () => {
  const { players, play, game } = match([['warrior', 30], ['archer', 30]]);
  for (const m of game.party.members.values()) m.hero.guard = 1e9;
  const profile = new Game({ sound });
  profile.startFromMenu(false, { classId: 'warrior' });
  const { view } = players[0].session;
  const explore = createCoopExplore(profile);
  play(1000, () => explore(view, DT));
  const hall = view.dungeon.layout.rooms.find((r) => r.id === 'hall');
  assert.ok(!isPartSeen(view, hall));
  Object.assign([...game.party.members.values()][1].hero, { x: 1440, y: 2340 });
  play(1500, () => explore(view, DT));
  assert.ok(isPartSeen(view, hall));
  assert.deepEqual(profile.dungeon, null);
});
