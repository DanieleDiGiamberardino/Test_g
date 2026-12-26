// Banco Tappa 3: eroe di riferimento a una Potenza data e un bot che gioca a mano
import { sound, seedRandom, refill, createItem, config, Game, store } from './helpers3b.js';

const { learnTalent } = await import('../src/game/TalentSystem.js');
const { castSkill, isSkillReady, getSkills } = await import('../src/game/SkillSystem.js');
const { enterDungeon } = await import('../src/game/DungeonSystem.js');
const { toggleAuto } = await import('../src/game/AutoPilot.js');
const { pushCommand } = await import('../src/game/CommandQueue.js');
const { roomCircle } = await import('../src/game/DungeonLayout.js');
const { routeStep, lineOfSight } = await import('../src/game/DungeonLayout.js');
const { nextRoom } = await import('../src/game/DungeonRooms.js');
const { shapeContains } = await import('../src/game/telegraphShapes.js');

export const DT = 1 / 60;
// Il bot vede un preavviso solo dopo questo ritardo
const REACTION = 0.2;

// Scala le stat piatte del gear finché la Potenza è quella voluta
function scaleGear(game, target) {
  const base = config.GEAR_SLOTS.map(({ id }) => ({ id, stats: { ...game.equipped[id].stats } }));
  let lo = 0.05;
  let hi = 8;
  for (let i = 0; i < 34; i++) {
    const k = (lo + hi) / 2;
    for (const { id, stats } of base) {
      for (const [key, v] of Object.entries(stats)) {
        if (key !== 'crit' && key !== 'speed') game.equipped[id].stats[key] = v * k;
      }
    }
    refill(game);
    if (game.hero.stats.cp < target) lo = k;
    else hi = k;
  }
}

export function referenceGame(expedition, ratio, seed, classId = 'warrior') {
  seedRandom(seed * 7919 + 13);
  store.clear();
  const game = new Game({ sound });
  game.startFromMenu(false, { classId });
  game.worldSeed = seed * 104729;
  game.hero.level = expedition.level;
  for (const { id } of config.GEAR_SLOTS) {
    game.equipped[id] = createItem(game, { slot: id, rarity: 'epic', level: expedition.level });
    game.equipped[id].affixes = [];
    game.enhance[id] = 8;
  }
  const { branches } = config.CLASSES[classId].talents;
  for (let pass = 0; pass < 12; pass++) for (const branch of branches.slice(0, 2)) for (const id of branch.ids) learnTalent(game, id, 'a');
  refill(game);
  scaleGear(game, expedition.recommendedCp * ratio);
  return game;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const PRIORITY = { shielder: 0, sniper: 1, hazard_placer: 2, detonator: 3 };

function setKeys(game, dx, dy) {
  const len = Math.hypot(dx, dy) || 1;
  game.keys = dx || dy ? { d: dx / len > 0.35, a: dx / len < -0.35, s: dy / len > 0.35, w: dy / len < -0.35 } : {};
}

// Direzione più corta fuori dalla forma
function escape(t, hero) {
  const dx = hero.x - t.x;
  const dy = hero.y - t.y;
  const d = Math.hypot(dx, dy) || 1;
  if (t.shape === 'line' || t.shape === 'cone') {
    const side = dy * t.ux - dx * t.uy >= 0 ? 1 : -1;
    return { dx: -t.uy * side, dy: t.ux * side };
  }
  if (t.shape === 'donut') return { dx: -dx / d, dy: -dy / d };
  return { dx: dx / d, dy: dy / d };
}

// Con 8 direzioni si può restare puntati contro lo spigolo di un corridoio: dopo mezzo secondo
// senza avanzare si scivola lungo l'asse più corto, alternando i lati
const STUCK = 0.5;
const SLIDE = 0.35;
function unstick(track, game, move) {
  const { hero } = game;
  const wants = Math.hypot(move.dx, move.dy) > 1;
  if (!wants || !track.at || Math.hypot(hero.x - track.at.x, hero.y - track.at.y) > 12) {
    track.at = { x: hero.x, y: hero.y };
    track.since = game.time;
  } else if (game.time - track.since > STUCK) {
    track.until = game.time + SLIDE;
    track.flip = !track.flip;
    track.since = game.time + SLIDE;
  }
  if (!(game.time < track.until)) return move;
  const minor = Math.abs(move.dx) < Math.abs(move.dy) ? { dx: Math.sign(move.dx) || 1, dy: 0 } : { dx: 0, dy: Math.sign(move.dy) || 1 };
  return track.flip ? minor : { dx: -minor.dx, dy: -minor.dy };
}

export function createBot() {
  const seen = new WeakMap();
  const track = { until: 0 };
  return (game) => {
    const d = game.dungeon;
    const { hero } = game;
    if (!d || hero.dead) return;
    const aware = (o) => {
      if (!seen.has(o)) seen.set(o, game.time);
      return game.time - seen.get(o) >= REACTION - 1e-9;
    };
    // Solo chi è nella prossima sala del percorso o ha già visto l'eroe
    const room = nextRoom(game);
    const mobs = game.mobs.filter((m) => !m.dead && (m.state === 'chase' || !m.room || m.room === room.id));
    const walk = (to) => {
      const step = routeStep(d.layout, d.open, hero, to, hero.radius);
      return { dx: step.x - hero.x, dy: step.y - hero.y };
    };
    if (!mobs.length) {
      const move = unstick(track, game, walk(roomCircle(room.shape)));
      setKeys(game, move.dx, move.dy);
      return;
    }
    const rank = (m) => PRIORITY[m.def.archetype] ?? 4;
    const target = mobs.reduce((best, m) => (!best || rank(m) < rank(best) || (rank(m) === rank(best) && dist(m, hero) < dist(best, hero)) ? m : best), null);
    hero.attackTarget = target;
    const reach = hero.classId === 'warrior' ? 55 : 200;
    let move = dist(target, hero) - target.radius > reach || !lineOfSight(d.layout, d.open, hero, target) ? walk(target) : { dx: 0, dy: 0 };

    move = unstick(track, game, move);

    // Lancio da interrompere: si spende la prima skill pronta. Senza skill si esce dal cerchio come da ogni altro
    const casting = mobs.find((m) => m.cast?.interruptible && aware(m.cast));
    const canStop = getSkills(game).some((s) => s && isSkillReady(game, s.id));
    const threats = d.telegraphs.filter((t) => t.shape !== 'none' && !t.soak && aware(t) && !(canStop && t.source === casting && t.interruptible));
    const inside = threats.filter((t) => shapeContains(t, hero.x, hero.y, -12)).sort((a, b) => a.time - b.time)[0];
    const soak = d.telegraphs.find((t) => t.soak && aware(t));
    const pool = d.pools.find((p) => dist(p, hero) < p.radius + 6);
    if (pool) move = { dx: hero.x - pool.x || 1, dy: hero.y - pool.y };
    if (soak) {
      const tower = soak.towers[0];
      move = dist(tower, hero) > 20 ? { dx: tower.x - hero.x, dy: tower.y - hero.y } : { dx: 0, dy: 0 };
    }
    if (inside) {
      const away = escape(inside, hero);
      // Schivata all'ultimo (vale come Perfetta); senza cariche si cammina fuori per tempo
      if (game.dodgeState.charges < 1) move = away;
      else if (inside.time <= 0.13) pushCommand(game, 'dodge', away);
      else move = { dx: 0, dy: 0 };
    }
    setKeys(game, move.dx, move.dy);
    if (hero.dodge) return;

    const skills = getSkills(game);
    const aim = casting || target;
    const gap = dist(aim, hero) - aim.radius;
    hero.attackTarget = aim;
    const order = hero.classId === 'warrior' ? [3, 1, 2, 0] : [3, 2, 1, 0];
    for (const slot of order) {
      const s = skills[slot];
      if (!isSkillReady(game, s.id)) continue;
      // Il Grido serve quando cala la vita o sul Boss; la Carica da lontano
      if (s.id === 'warcry' && !(hero.hp < hero.stats.maxHp * 0.7 || target.def.isBoss)) continue;
      if (s.id === 'charge' && (gap < 120 || gap > 320)) continue;
      if ((s.id === 'cleave' && gap > 90) || (s.id === 'whirlwind' && gap > 110)) continue;
      hero.angle = Math.atan2(aim.y - hero.y, aim.x - hero.x);
      if (castSkill(game, s.id, { manual: true })) break;
    }
  };
}

// Gioca una spedizione: `mode` = 'afk' o 'manual'
export function playDungeon(expedition, ratio, seed, mode, classId = 'warrior') {
  const game = referenceGame(expedition, ratio, seed, classId);
  if (!enterDungeon(game, expedition.id)) throw new Error(`ingresso ${expedition.id}`);
  if (mode === 'afk') toggleAuto(game, true);
  const bot = mode === 'manual' ? createBot() : null;
  let metrics = game.dungeon.metrics;
  let bossAt = null;
  for (let i = 0; game.dungeon && i < (expedition.duration + 5) * 60; i++) {
    bot?.(game);
    game.update(DT);
    if (game.dungeon?.boss && bossAt === null) bossAt = game.dungeon.metrics.elapsed;
  }
  return {
    won: Boolean(game.dungeonClears[expedition.id]), time: metrics.elapsed, bossAt, metrics, game,
    dead: game.dungeonSummary?.cause?.reason === 'SEI CADUTO', hit: game.lastHit?.label, hpLeft: game.hero.hp / game.hero.stats.maxHp,
  };
}
