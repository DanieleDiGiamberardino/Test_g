// Banco di bilanciamento sulle 4 classi: spedizioni (a mano e AFK), Draghi, mob di bioma.
//   node tools/balance-bench.mjs [exp|dragon|mob|all|skills] [--runs 20] [--class mage,cleric] [--only crypt,frost_dragon]
//                                [--mode afk100,man80,man100] [--jobs 12] [--json file]
// `skills`: danno per lancio e DPS dei rami (--only accetta id di skill), un processo per classe
// Semi fissi: stesso codice, stessi numeri. Ogni caso gira in un processo a parte
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

const CLASSES = ['warrior', 'mage', 'archer', 'cleric'];
const EXPEDITIONS = ['crypt', 'den', 'forge', 'citadel', 'throne'];
const MODES = { man80: ['manual', 0.8], man100: ['manual', 1], afk100: ['afk', 1], afk115: ['afk', 1.15] };
const DRAGONS = [['dune_dragon', 19], ['frost_dragon', 25], ['obsidian_dragon', 30]];
const REGIONS = ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana'];
const STEP = 0.05;

const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : NaN);

async function worker() {
  console.error = () => {};
  const { playDungeon } = await import('../tests/helpers-tappa3.js');
  const H = await import('../tests/helpers3b.js');
  const { LAIRS } = await import('../tests/helpers-dragons.js');
  const { scaleToLevel, createMob } = await import('../src/game/SpawnSystem.js');
  const { travelTo } = await import('../src/game/ZoneSystem.js');
  const { isSkillReady, getSkills } = await import('../src/game/SkillSystem.js');
  const { isInTelegraph } = await import('../src/game/MobAttacks.js');
  const { toggleAuto } = await import('../src/game/AutoPilot.js');
  const { learnTalent } = await import('../src/game/TalentSystem.js');
  const { ENEMY_TYPES, GEAR_SLOTS, EXPEDITION_BY_ID, CLASSES: DATA } = H.config;

  // Campo aperto, equipaggiamento Raro +3 a pari livello, talenti nel primo ramo se richiesti
  function field(classId, level, zone, seed, talents) {
    H.seedRandom(seed * 7919 + 1);
    H.store.clear();
    const game = new H.Game({ sound: H.sound });
    game.startFromMenu(false, { classId });
    game.hero.level = 30;
    H.refill(game);
    if (zone !== game.currentZone) travelTo(game, zone);
    game.hero.level = level;
    for (const { id } of GEAR_SLOTS) game.equipped[id] = H.createItem(game, { slot: id, rarity: 'rare', level });
    for (const key in game.enhance) game.enhance[key] = 3;
    if (talents) for (let pass = 0; pass < 8; pass++) for (const id of DATA[classId].talents.branches[0].ids) learnTalent(game, id, 'a');
    H.refill(game);
    Object.assign(game, { nodes: [], packs: [] });
    game.nodeGrid.rebuild([]);
    Object.assign(game.hero, { x: 1340, y: 900 });
    return game;
  }

  const runs = {
    exp({ id, mode, classId }, seed) {
      const [how, ratio] = MODES[mode];
      const r = playDungeon(EXPEDITION_BY_ID[id], ratio, seed, how, classId);
      const asleep = !r.won && !r.dead;
      return { won: r.won, time: r.time, stall: asleep, cause: r.won ? null : asleep ? 'tempo' : r.hit || '?' };
    },
    // Schiva i preavvisi restando entro il guinzaglio del Drago
    dragon({ id, level, classId }, seed) {
      const game = field(classId, level, LAIRS[id], seed);
      const mob = createMob(scaleToLevel(ENEMY_TYPES[id], level), { spawn: { id: 'x', respawn: 99 }, alive: 1 }, 1440, 900);
      game.mobs = [mob];
      const h = game.hero;
      const walk = (angle) => { h.x += Math.cos(angle) * h.stats.speed * STEP; h.y += Math.sin(angle) * h.stats.speed * STEP; };
      const home = (x, y) => Math.hypot(x - 1440, y - 900);
      let t = 0;
      for (; t < 200 && !mob.dead && !h.dead; t += STEP) {
        const tg = mob.telegraph;
        h.attackTarget = mob;
        if (tg && isInTelegraph(tg, h)) {
          const out = Math.atan2(h.y - tg.y, h.x - tg.x);
          let angle = tg.shape === 'donut' ? out + Math.PI : out;
          if (tg.shape === 'cone' || tg.shape === 'line') {
            const side = (tg.angle || 0) + Math.PI / 2;
            const near = home(h.x + Math.cos(side) * 50, h.y + Math.sin(side) * 50) - home(h.x - Math.cos(side) * 50, h.y - Math.sin(side) * 50);
            const left = Math.abs(near) < 30 ? Math.sin(out - (tg.angle || 0)) >= 0 : near < 0;
            angle = left ? side : side + Math.PI;
          }
          walk(angle);
          h.attackTarget = null;
        } else if (home(h.x, h.y) > 330) walk(Math.atan2(900 - h.y, 1440 - h.x));
        const d = Math.hypot(mob.x - h.x, mob.y - h.y);
        for (const i of [3, 2, 1, 0]) {
          const s = getSkills(game)[i];
          if (!s || (s.id === 'charge' && d < 140)) continue;
          if ((s.id === 'whirlwind' || s.id === 'cleave' || s.shape === 'area') && d > (s.radius || s.range || 110)) continue;
          if (isSkillReady(game, s.id)) H.castSkill(game, s.id);
        }
        game.update(STEP);
      }
      return { won: mob.dead, time: t, hp: h.dead ? 0 : h.hp / h.stats.maxHp, stall: !mob.dead && !h.dead, cause: mob.dead ? null : 'drago' };
    },
    // Il branco com'è nella zona, già in caccia, contro l'AFK
    mob({ id, level, count, zone, hpMult, classId }, seed) {
      const game = field(classId, level, zone, seed, true);
      const pack = { spawn: { id: 'x', respawn: 99 }, alive: count };
      const def = ENEMY_TYPES[id].level === level ? ENEMY_TYPES[id] : scaleToLevel({ ...ENEMY_TYPES[id], hp: ENEMY_TYPES[id].hp * hpMult }, level);
      game.mobs = Array.from({ length: count }, (_, i) => Object.assign(createMob(def, pack, 1640 + (i % 2) * 50, 870 + (i >> 1) * 60), { state: 'chase' }));
      toggleAuto(game, true);
      let t = 0;
      for (; t < 90 && game.mobs.some((m) => !m.dead) && !game.hero.dead; t += STEP) game.update(STEP);
      const won = !game.hero.dead && !game.mobs.some((m) => !m.dead);
      return { won, time: t, hp: game.hero.dead ? 0 : game.hero.hp / game.hero.stats.maxHp, stall: !won && !game.hero.dead, cause: won ? null : id };
    },
  };

  process.on('message', ({ index, job, seeds }) => {
    process.send({ index, results: seeds.map((seed) => runs[job.kind](job, seed)) });
  });
  process.send({ ready: true });
}

async function main() {
  const args = process.argv.slice(2);
  const option = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
  const list = (name, fallback) => option(name, null)?.split(',') || fallback;
  const what = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
  const runs = Number(option('runs', 20));
  const classes = list('class', CLASSES);
  const only = list('only', null);
  const wanted = (id) => !only || only.includes(id);
  if (what === 'skills') {
    const { measureParallel } = await import('./skill-bench.mjs');
    const result = await measureParallel({ classes, only });
    console.log('Danno per lancio (× Attacco): 1 e 4 bersagli, poi con stati e vita al 20%');
    console.table(result.casts);
    console.log('DPS (× Attacco) contro un boss e tre nemici, 60 s');
    console.table(result.branches);
    if (option('json', null)) writeFileSync(option('json'), JSON.stringify(result, null, 1));
    return;
  }
  const jobs = [];
  if (what === 'exp' || what === 'all') {
    for (const mode of list('mode', ['man80', 'man100', 'afk100'])) for (const id of only || EXPEDITIONS) for (const classId of classes) if (what === 'exp' || EXPEDITIONS.includes(id)) jobs.push({ kind: 'exp', group: mode, id, mode, classId });
  }
  if (what === 'dragon' || what === 'all') for (const [id, level] of DRAGONS) if (wanted(id)) for (const classId of classes) jobs.push({ kind: 'dragon', group: 'Draghi', id, level, classId });
  if (what === 'mob' || what === 'all') {
    const { ZONES, ENEMY_TYPES } = await import('../src/data/config.js');
    for (const zone of REGIONS) {
      for (const { type, levels, packSize, hpMult = 1 } of ZONES[zone].spawns) {
        if (ENEMY_TYPES[type].isBoss || !wanted(type)) continue;
        // I mob di Lightshire hanno un livello fisso, con statistiche già scritte per quello
        const level = levels ? Math.round((levels[0] + levels[1]) / 2) : ENEMY_TYPES[type].level;
        for (const classId of classes) jobs.push({ kind: 'mob', group: 'Mob di bioma', id: type, level, count: packSize, zone, hpMult, classId });
      }
    }
  }

  // Spezzati in blocchi piccoli: un caso lento non tiene ferma tutta la coda
  const parts = jobs.flatMap((job, index) => {
    const seeds = Array.from({ length: runs }, (_, i) => i + 1);
    const out = [];
    while (seeds.length) out.push({ index, job, seeds: seeds.splice(0, 4) });
    return out;
  });
  const results = jobs.map(() => []);
  const count = Math.min(Number(option('jobs', Math.max(1, availableParallelism() - 4))), parts.length);
  await Promise.all(Array.from({ length: count }, () => new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), ['--worker']);
    child.on('error', reject);
    child.on('exit', (code) => (code ? reject(new Error(`processo uscito con ${code}`)) : resolve()));
    child.on('message', (m) => {
      if (m.results) results[m.index].push(...m.results);
      const next = parts.shift();
      if (next) child.send(next);
      else child.disconnect();
    });
  })));

  const table = {};
  const summary = jobs.map((job, i) => {
    const r = results[i];
    const won = r.filter((x) => x.won);
    const causes = {};
    for (const x of r) if (x.cause) causes[x.cause] = (causes[x.cause] || 0) + 1;
    return { ...job, runs: r.length, wins: won.length, stalls: r.filter((x) => x.stall).length, time: mean(won.map((x) => x.time)), hp: mean(won.map((x) => x.hp)), causes };
  });
  for (const s of summary) {
    const row = `${s.id}${s.level ? ` Lv.${s.level}` : ''}${s.count ? ` ×${s.count}` : ''}`;
    const cell = `${s.wins}/${s.runs} ${s.wins ? `${Math.round(s.time)}s${s.hp ? ` ${Math.round(s.hp * 100)}%` : ''}` : '—'}${s.stalls ? ` (${s.stalls} stalli)` : ''}`;
    ((table[s.group] ||= {})[row] ||= {})[s.classId] = cell;
  }
  console.log('vittorie/prove, tempo medio, HP finali medi (non nelle spedizioni: all’uscita la vita torna piena)');
  for (const [group, rows] of Object.entries(table)) {
    console.log(`\n${group}`);
    console.table(rows);
  }
  for (const classId of classes) {
    for (const group of new Set(jobs.filter((j) => j.kind === 'exp').map((j) => j.group))) {
      const own = summary.filter((s) => s.classId === classId && s.group === group);
      console.log(`${classId} ${group}: ${own.reduce((a, s) => a + s.wins, 0)}/${own.reduce((a, s) => a + s.runs, 0)}`);
    }
  }
  if (option('json', null)) writeFileSync(option('json'), JSON.stringify(summary, null, 1));
}

if (process.argv.includes('--worker')) await worker();
else await main();
