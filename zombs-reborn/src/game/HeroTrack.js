// Come si sta muovendo l'eroe: velocità e curvatura recenti, e dove sarà tra poco. Nessun tiro casuale
import { WORLD_SIZE } from '../data/config.js';
import { LEAD, BRAKE } from '../data/mobMoves.js';
import { getClass } from '../data/classes.js';
import { keyAxis } from './HeroMovement.js';
import { moveSpeed } from './MountSystem.js';
import { roomAt, inShape, lineOfSight } from './DungeonLayout.js';
import { isInVillage } from './WorldSystem.js';

// Media lunga per la mira (comprende le brevi soste di chi tira), corta per capire se sta correndo
const SMOOTH = 0.35;
const FAST = 0.08;
const TURN_SMOOTH = 1.2;
// Un passo più lungo è un viaggio, non una corsa
const JUMP = 60;

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, max) => Math.max(-max, Math.min(max, v));

const createTrack = (hero) => ({ x: hero.x, y: hero.y, vx: 0, vy: 0, now: 0, turn: 0, heading: null, still: 0, lastMove: -Infinity, lastChase: -Infinity, flee: 0 });

// Il passo a mano porta via dal nemico in caccia più vicino? Conta solo per chi tira da lontano
function runsAway(game) {
  const { hero } = game;
  if (!getClass(hero.classId).brake || hero.mount) return false;
  const { x, y } = keyAxis(game.keys);
  if (!x && !y) return false;
  let near = null;
  let best = BRAKE.radius;
  for (const m of game.mobs) {
    if (m.dead || m.def.dummy || m.state !== 'chase') continue;
    const d = Math.hypot(m.x - hero.x, m.y - hero.y);
    if (d < best) { best = d; near = m; }
  }
  return Boolean(near) && Math.abs(wrap(Math.atan2(y, x) - Math.atan2(hero.y - near.y, hero.x - near.x))) <= BRAKE.angle;
}

// Una volta per passo e per eroe, prima dei nemici
export function trackHero(game, dt) {
  const { hero } = game;
  const t = (hero.track ||= createTrack(hero));
  const dx = hero.x - t.x;
  const dy = hero.y - t.y;
  const step = Math.hypot(dx, dy);
  if (step > JUMP) {
    hero.track = createTrack(hero);
    return;
  }
  Object.assign(t, { x: hero.x, y: hero.y });
  // Lo scatto della Schivata non dice dove si sta andando
  if (hero.dodging) return;
  t.flee = runsAway(game) ? t.flee + dt : 0;
  const k = 1 - Math.exp(-dt / SMOOTH);
  t.vx += (dx / dt - t.vx) * k;
  t.vy += (dy / dt - t.vy) * k;
  t.now += (step / dt - t.now) * (1 - Math.exp(-dt / FAST));
  t.still = step / dt < 20 ? t.still + dt : 0;
  const speed = Math.hypot(t.vx, t.vy);
  if (speed < 40) {
    t.heading = null;
    t.turn *= Math.exp(-dt / TURN_SMOOTH);
    return;
  }
  const heading = Math.atan2(t.vy, t.vx);
  if (t.heading !== null) t.turn += (clamp(wrap(heading - t.heading) / dt, LEAD.turn * 2) - t.turn) * (1 - Math.exp(-dt / TURN_SMOOTH));
  t.heading = heading;
}

// Quota della propria velocità piena
export const paceOf = (game) => (game.hero.track ? game.hero.track.now / Math.max(1, moveSpeed(game)) : 0);

function allowed(game, x, y) {
  const { hero, dungeon } = game;
  if (!dungeon) return x > 0 && y > 0 && x < WORLD_SIZE && y < WORLD_SIZE && !isInVillage(game, x, y);
  // Dentro la sala in cui si trova (o il suo corridoio), senza muri né pilastri in mezzo
  const room = roomAt(dungeon.layout, hero.x, hero.y);
  return (!room || inShape(room.shape, x, y, hero.radius)) && lineOfSight(dungeon.layout, dungeon.open, hero, { x, y });
}

// Dove sarà l'eroe tra `seconds`, curvando come sta curvando. Tempo, distanza e angolo hanno un tetto
export function predictHero(game, seconds) {
  const { hero } = game;
  const t = hero.track;
  const speed = t ? Math.hypot(t.vx, t.vy) : 0;
  if (speed < 40) return { x: hero.x, y: hero.y };
  const time = Math.min(seconds, LEAD.time, LEAD.distance / speed);
  const turn = clamp(clamp(t.turn, LEAD.turn), LEAD.angle / time);
  // La media è in ritardo sulla curva: si recupera
  const from = Math.atan2(t.vy, t.vx) + turn * SMOOTH;
  const at = (s) => {
    const a = turn * s;
    // Corda dell'arco
    const chord = Math.abs(a) < 1e-3 ? speed * s : (2 * speed * Math.sin(a / 2)) / turn;
    return { x: hero.x + Math.cos(from + a / 2) * chord, y: hero.y + Math.sin(from + a / 2) * chord };
  };
  for (const share of [1, 0.75, 0.5, 0.25]) {
    const p = at(time * share);
    if (allowed(game, p.x, p.y)) return p;
  }
  return { x: hero.x, y: hero.y };
}

// Punto d'incontro di un dardo: attesa del lancio più volo, in due passate
export function interceptHero(game, from, windup, speed) {
  let p = predictHero(game, windup);
  for (let i = 0; i < 3; i++) p = predictHero(game, windup + Math.hypot(p.x - from.x, p.y - from.y) / speed);
  return p;
}
