// Skill rework in squadra: impatti, uccisioni e suoni coi loro autori, wind-up, cariche e cavalieri sul client
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from './helpers3b.js';
import { coopGame, openField, hero as coopHero, member, step, match } from './helpers-coop.js';

const { drainFx, fxFor } = await import('../server/fxRecorder.js');
const { createRecorder, soundsFor } = await import('../server/soundRecorder.js');
const { playFx } = await import('../src/net/viewFrame.js');
const { SKILL_BY_ID } = config;

test('PROTOCOL 9: impatti e uccisioni nel pacchetto, con l’autore; i suoni solo dai compagni vicini', () => {
  const game = coopGame();
  game.impacts.push({ x: 1440, y: 900, radius: 220, weight: 3, theme: 'sky', by: 'h1' });
  game.fx.push({ type: 'kill', x: 1440, y: 900, color: '#fff', by: 'h1' }, { type: 'crit', x: 0, y: 0 });
  openField(game);
  const fx = drainFx(game);
  assert.deepEqual([game.impacts.length, game.fx.length], [0, 0]);
  const own = fxFor(fx, game, member(game, 'h1')).filter(([k]) => 'ik'.includes(k));
  assert.deepEqual(own, [['i', 1440, 900, 220, 3, 'sky'], ['k', 1440, 900, '#fff']]);
  const mate = fxFor(fx, game, member(game, 'h2'));
  const quiet = [];
  const view = { floatingTexts: [], rings: [], impacts: [], fx: [], sound: { playAlly: (n) => quiet.push(n), playHeal: () => quiet.push('mio') } };
  playFx(view, { fx: mate, snd: [['playParry', 1], ['playHeal', 0]] });
  assert.ok(view.impacts[0].ally && view.fx[0].ally);
  assert.deepEqual(quiet, ['playParry', 'mio']);

  const sound = createRecorder();
  sound.game = game;
  const h2 = member(game, 'h2');
  const heard = () => soundsFor(sound.drain(), h2);
  game.party.runAs('h1', () => sound.playParry());
  assert.deepEqual(heard(), [['playParry', 1]]);
  game.party.runAs('h1', () => sound.playParry());
  game.party.runAs('h2', () => sound.playParry());
  assert.deepEqual(heard(), [['playParry', 0]]);
  coopHero(game, 'h1').x += 2000;
  game.party.runAs('h1', () => sound.playParry());
  assert.deepEqual(heard(), []);
});

test('snapshot: il compagno vede wind-up, carica e cavalieri con i tempi giusti', () => {
  const room = match([['mage', 30], ['warrior', 30]], { setup: { t: 'SETUP', activity: 'campaign' }, latency: 20, jitter: 0 });
  const { game, players } = room;
  openField(game);
  game.mobs = [];
  const [first, second] = [...game.party.members.keys()];
  const at = coopHero(game, first);
  game.areas.push({ x: at.x, y: at.y, radius: 220, time: 3.1, duration: 0.1, windup: 3, interval: 0.1, next: 3, hit: {}, mult: 0, color: '#ef4444', vfx: 'sky', owner: first });
  at.charge = { id: 'deadshot', time: 2, windup: 2, angle: 0, def: SKILL_BY_ID.deadshot, power: 1 };
  game.party.runAs(second, () => {
    game.projectiles.push({ x: at.x, y: at.y, vx: -20, vy: 0, angle: Math.PI, size: 30, left: 400, hits: new Set(), mult: 0, hit: {}, pierce: true, style: 'knight', vfx: 'knight', color: '#93c5fd', owner: second });
  });
  room.play(500);
  const mate = players[1].session.view;
  const area = mate.areas.find((a) => a.vfx === 'sky');
  assert.equal(area.windup, 3);
  assert.ok(area.ally && area.time - area.duration > 2 && area.time - area.duration < 3, String(area.time));
  const { charge } = mate.allies.get(first).hero;
  assert.equal(charge.id, 'deadshot');
  assert.ok(charge.time > 1 && charge.time < 2);
  const knight = players[0].session.view.projectiles.find((p) => p.style === 'knight');
  assert.ok(knight.ally && Math.abs(Math.abs(knight.angle) - Math.PI) < 1e-6);
  step(game, 0);
});
