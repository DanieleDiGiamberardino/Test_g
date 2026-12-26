// Le sale di una spedizione: chi ci aspetta, quando si sveglia, la barriera del Boss e la vittoria.
// Stato in `game.dungeon.rooms`; vale per Solo e squadra
import { EXPEDITION_BY_ID, ENEMY_TYPES, DUNGEON_BOSSES, WAVE_ARCHETYPES } from '../data/config.js';
import { BOSS_ROOM } from '../data/dungeonLayouts.js';
import { scaleEnemy } from './DungeonSystem.js';
import { spawnDungeonMob, archetypeDef } from './MinionSystem.js';
import { roomById, roomCircle, inShape, roomAt } from './DungeonLayout.js';
import { guardianDef } from './DungeonInteract.js';

// Distanza dal bordo della sala a cui i suoi nemici si accorgono degli eroi
const WAKE_MARGIN = 60;
const BOSS_SPAWN = { x: BOSS_ROOM.x, y: BOSS_ROOM.y - 180 };

const heroes = (game) => (game.party ? game.party.alive().map((m) => m.hero) : [game.hero]).filter((h) => !h.dead);

const spawn = (game, base, at, spread) => {
  const { id, partySize } = game.dungeon;
  return spawnDungeonMob(game, scaleEnemy(base, EXPEDITION_BY_ID[id], partySize), at, spread);
};

// Un solo branco per sala: colpirne uno sveglia tutti
function place(game, room, mob) {
  const state = game.dungeon.rooms[room.id];
  mob.room = room.id;
  mob.pack = state;
  mob.dormant = !state.active;
  mob.state = state.active ? 'chase' : 'idle';
  state.spawned += 1;
}

function spawnWave(game, room) {
  const state = game.dungeon.rooms[room.id];
  const index = state.queue.shift();
  const { x, y, radius } = roomCircle(room.shape);
  const spread = Math.min(170, radius * 1.2);
  const before = game.mobs.length;
  for (const [type, count] of EXPEDITION_BY_ID[game.dungeon.id].waves[index]) {
    for (let i = 0; i < count; i++) spawn(game, ENEMY_TYPES[type], { x, y }, spread);
  }
  for (const key of WAVE_ARCHETYPES[index] || []) spawnDungeonMob(game, archetypeDef(game, key), { x, y }, spread, () => game.dungeon.rng.next());
  for (let i = before; i < game.mobs.length; i++) place(game, room, game.mobs[i]);
}

export function setupRooms(game) {
  const d = game.dungeon;
  d.rooms = Object.fromEntries(d.layout.rooms.map((r) => [r.id, {
    queue: [...(r.waves || [])], spawned: 0, active: false, cleared: false,
  }]));
  for (const room of d.layout.rooms) if (d.rooms[room.id].queue.length && !room.ambush) spawnWave(game, room);
  postGuardian(game);
  game.mobGrid.rebuild(game.mobs);
}

// Il Guardiano aspetta nell'alcova del Tesoro, un passo davanti al Baule
function postGuardian(game) {
  const { layout } = game.dungeon;
  const { treasure } = layout.spots;
  const room = roomAt(layout, treasure.x, treasure.y);
  const center = roomCircle(room.shape);
  const at = { x: (treasure.x + center.x) / 2, y: (treasure.y + center.y) / 2 };
  place(game, room, spawnDungeonMob(game, guardianDef(game), at, 0, () => 0.5));
}

function openBarrier(game) {
  const d = game.dungeon;
  d.open = true;
  d.boss = true;
  const boss = DUNGEON_BOSSES[d.id];
  const mob = spawn(game, boss, BOSS_SPAWN, 0);
  place(game, roomById(d.layout, 'boss'), mob);
  game.pushBanner('boss', 'BARRIERA SPEZZATA', boss.name.toUpperCase(), '', null, 2200);
  game.sound.playRoar();
}

function wake(game, room, state) {
  state.active = true;
  for (const m of game.mobs) {
    if (m.room !== room.id) continue;
    m.dormant = false;
    m.state = 'chase';
  }
}

export function updateRooms(game) {
  const d = game.dungeon;
  const near = heroes(game);
  const before = game.mobs.length;
  for (const room of d.layout.rooms) {
    const state = d.rooms[room.id];
    const alive = game.mobs.filter((m) => !m.dead && m.room === room.id);
    if (!state.active) {
      const margin = room.ambush ? -40 : room.boss ? 0 : -WAKE_MARGIN;
      // Si sveglia se qualcuno si avvicina o se è stata colpita
      const hit = state.spawned > 0 && (alive.length < state.spawned || alive.some((m) => m.state === 'chase'));
      if (hit || near.some((h) => inShape(room.shape, h.x, h.y, margin))) wake(game, room, state);
    }
    if (!state.active) continue;
    if (state.queue.length && !alive.length) spawnWave(game, room);
    else state.cleared = !state.queue.length && !alive.length;
  }
  d.wave = d.layout.rooms.filter((r) => r.critical && d.rooms[r.id].cleared).length;
  if (!d.open && d.layout.rooms.every((r) => !r.critical || d.rooms[r.id].cleared)) openBarrier(game);
  if (game.mobs.length !== before) game.mobGrid.rebuild(game.mobs);
}

// Basta il Boss coi suoi rinforzi (senza sala): l'alcova può restare piena
export const isDungeonWon = (game) => game.dungeon.boss && !game.mobs.some((m) => !m.dead && (!m.room || m.room === 'boss'));

// La prima sala del percorso ancora da ripulire, poi quella del Boss: la seguono AFK e guide
export function nextRoom(game) {
  const d = game.dungeon;
  return d.layout.rooms.find((r) => r.critical && !d.rooms?.[r.id].cleared) || roomById(d.layout, 'boss');
}
