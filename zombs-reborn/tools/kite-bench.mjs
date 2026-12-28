// Quanto costa girare in tondo? Per ogni mob: colpi subiti in 60 s da un eroe che
//   `tondo`   corre in cerchio senza mai fermarsi
//   `inverte` corre in cerchio e gira i tacchi quando un preavviso lo copre
//   `fuga`    corre sempre dritto, via dal branco
//   `passo`   alterna 0,8 s di corsa e 0,45 s fermo a tirare (stutter-step)
//   `mischia` sta addosso al branco come un Guerriero
// Uso: node tools/kite-bench.mjs [--only sun_priest,wolf] [--json file]. Semi fissi, nemici immortali
import { writeFileSync } from 'node:fs';

const H = await import('../tests/helpers3b.js');
const { scaleToLevel, createMob } = await import('../src/game/SpawnSystem.js');
const { travelTo, getZone } = await import('../src/game/ZoneSystem.js');
const { isInTelegraph } = await import('../src/game/MobAttacks.js');
const { ENEMY_TYPES, ZONES } = H.config;

const args = process.argv.slice(2);
const option = (name) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : null);
const only = option('only')?.split(',');
const DT = 1 / 60;
const SECONDS = 60;
const REACTION = 0.2;
// Un giro diverso per seme: raggio dell'orbita e punto di partenza
const SEEDS = [[77, 210, 0], [78, 230, 2.1], [79, 250, 4.2]];
const HUGE = 1e12;

function arena(type, zone, level, count, classId, seed) {
  H.seedRandom(seed * 7919);
  H.store.clear();
  const game = new H.Game({ sound: H.sound });
  game.startFromMenu(false, { classId });
  game.hero.level = 30;
  H.refill(game);
  if (zone !== game.currentZone) travelTo(game, zone);
  game.hero.level = level;
  H.refill(game);
  Object.assign(game, { nodes: [], packs: [] });
  game.nodeGrid.rebuild([]);
  const base = ENEMY_TYPES[type];
  const def = base.level === level ? base : scaleToLevel(base, level);
  // Lontano dall'area sicura, dove i nemici non inseguono
  const { village } = getZone(game);
  const at = { x: village.x < 1000 ? 2000 : 1440, y: 1000 };
  const pack = { spawn: { id: 'x', respawn: 99 }, alive: count };
  game.mobs = Array.from({ length: count }, (_, i) => Object.assign(createMob(def, pack, at.x + i * 40, at.y), { state: 'chase', hp: HUGE, maxHp: HUGE }));
  return { game, at };
}

// Gli orbitatori si muovono coi tasti, come chi gioca: 8 direzioni
function steer(game, dx, dy) {
  const len = Math.hypot(dx, dy) || 1;
  game.keys = { d: dx / len > 0.38, a: dx / len < -0.38, s: dy / len > 0.38, w: dy / len < -0.38 };
}

// Campo senza bordi: se la corsa si allontana si riporta tutto al centro, senza che nessuno se ne accorga
function recenter(game, at) {
  const dx = at.x - game.hero.x;
  const dy = at.y - game.hero.y;
  if (Math.hypot(dx, dy) < 380) return;
  const moved = [game.hero, game.hero.track, ...game.mobs, ...game.mobs.map((m) => m.telegraph), ...game.shots, ...game.pools, ...game.blasts];
  for (const o of new Set(moved.filter(Boolean))) { o.x += dx; o.y += dy; }
}

function play(type, zone, level, count, mode, [seed, RING, start]) {
  const { game, at } = arena(type, zone, level, count, mode === 'mischia' ? 'warrior' : 'archer', seed);
  const { hero } = game;
  Object.assign(hero, { x: at.x + Math.cos(start) * (mode === 'mischia' ? 45 : RING), y: at.y + Math.sin(start) * (mode === 'mischia' ? 45 : RING) });
  let hits = 0;
  let casts = 0;
  let dir = 1;
  let turnAt = 0;
  const seen = new Map();
  for (let i = 0; i < SECONDS / DT; i++) {
    // Il centro del giro segue il branco, come fa chi kitta
    const cx = game.mobs.reduce((s, m) => s + m.x, 0) / count;
    const cy = game.mobs.reduce((s, m) => s + m.y, 0) / count;
    for (const m of game.mobs) if (m.telegraph && !seen.has(m.telegraph)) { seen.set(m.telegraph, game.time); casts += 1; }
    if (mode === 'mischia') {
      const d = Math.hypot(cx - hero.x, cy - hero.y);
      if (d > 60) steer(game, cx - hero.x, cy - hero.y);
      else game.keys = {};
    } else {
      if (mode === 'inverte' && game.time >= turnAt) {
        const ahead = { x: hero.x + (hero.vx || 0) * 0.5, y: hero.y + (hero.vy || 0) * 0.5, radius: hero.radius + 14 };
        const danger = game.mobs.some((m) => {
          const t = m.telegraph;
          if (!t || game.time - seen.get(t) < REACTION || seen.get(t) === -1) return false;
          if (t.shape === 'fan') return true;
          return isInTelegraph(t, ahead) || isInTelegraph(t, { ...ahead, x: hero.x, y: hero.y });
        });
        if (danger) { dir = -dir; turnAt = game.time + 0.9; }
      }
      const out = Math.atan2(hero.y - cy, hero.x - cx);
      const gap = Math.hypot(hero.x - cx, hero.y - cy);
      const a = out + dir * (Math.PI / 2 + Math.max(-0.9, Math.min(0.9, (gap - RING) / 90)));
      if (mode === 'fuga') steer(game, hero.x - cx, hero.y - cy);
      else if (mode === 'passo' && game.time % 1.25 > 0.8) game.keys = {};
      else steer(game, Math.cos(a), Math.sin(a));
    }
    const was = { x: hero.x, y: hero.y };
    Object.assign(hero, { hp: HUGE, attackTarget: null, dead: false });
    hero.stats.maxHp = HUGE;
    game.lastHit = null;
    for (const m of game.mobs) Object.assign(m, { homeX: m.x, homeY: m.y, stun: 0 });
    game.update(DT);
    if (game.lastHit) hits += 1;
    Object.assign(hero, { vx: (hero.x - was.x) / DT, vy: (hero.y - was.y) / DT });
    recenter(game, at);
  }
  return { hits, casts };
}

const rows = {};
const done = new Set();
for (const zone of Object.values(ZONES)) {
  for (const { type, levels, packSize } of zone.spawns) {
    const def = ENEMY_TYPES[type];
    if (def.isBoss || done.has(type) || (only && !only.includes(type))) continue;
    done.add(type);
    const level = levels ? levels[0] : def.level;
    const row = { branco: packSize };
    for (const mode of ['tondo', 'inverte', 'fuga', 'passo', 'mischia']) {
      const list = SEEDS.map((seed) => play(type, zone.id, level, packSize, mode, seed));
      row[mode] = Math.round(list.reduce((s, r) => s + r.hits, 0) / list.length * 10) / 10;
      if (mode === 'tondo') row.preavvisi = Math.round(list.reduce((s, r) => s + r.casts, 0) / list.length);
    }
    rows[type] = row;
  }
}
console.log(`Colpi subiti in ${SECONDS} s (media di ${SEEDS.length} semi)`);
console.table(rows);
if (option('json')) writeFileSync(option('json'), JSON.stringify(rows, null, 1));
