// Quanto dura la strada dal Lv. 1 al 30, e quanto Oro lascia? Un eroe in AFK sceglie la regione adatta, riscatta
// tappe e Taglie, si equipaggia da solo e potenzia gli slot dal più economico.
//   node tools/progress-bench.mjs [strada|oro|all] [--class mage,cleric] [--to 30] [--json file]
// `strada`: 1→30 per classe, con account nuovo e da secondo eroe (Campo al massimo). `oro`: entrate orarie per fascia.
// Semi fissi, un processo per caso. L'AFK è un limite prudente: chi gioca a mano va più in fretta
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

const CLASSES = ['warrior', 'mage', 'archer', 'cleric'];
const STEP = 0.05;
// Livelli a cui si fa il punto
const MARKS = [4, 7, 10, 13, 16, 19, 22, 25, 28, 30];
const BANDS = [
  [4, 'lightshire', 'normal'], [12, 'valscura', 'normal'], [17, 'deserto', 'normal'], [23, 'tundra', 'normal'], [28, 'ossidiana', 'normal'],
  [35, 'deserto', 'heroic'], [50, 'deserto', 'nightmare'], [72, 'tundra', 'torment'],
];
const ROAD_LIMIT = 6 * 3600;
// Un eroe che non sale per tanto è fermo: inutile proseguire
const STALL = 40 * 60;
// Senza uccisioni per tanto si torna al villaggio, come farebbe chi gioca: a distanza l'AFK può inseguire
// all'infinito un nemico che al confine della tana rientra e si cura
const LOOP = 120;

async function worker() {
  console.error = () => {};
  const H = await import('../tests/helpers3b.js');
  const { updateAccount } = await import('../src/game/AccountStore.js');
  const { toggleAuto } = await import('../src/game/AutoPilot.js');
  const { applyAutoEquip } = await import('../src/game/AutoEquipSystem.js');
  const { canEnhance, enhanceSlot } = await import('../src/game/EnhanceSystem.js');
  const { MILESTONES } = await import('../src/data/milestones.js');
  const M = await import('../src/game/MilestoneSystem.js');
  const B = await import('../src/game/BountySystem.js');
  const { learnTalent } = await import('../src/game/TalentSystem.js');
  const { areaLevels, setDifficulty } = await import('../src/game/DifficultySystem.js');
  const { travelTo, canTravel } = await import('../src/game/ZoneSystem.js');
  const { ZONES, ENEMY_TYPES, GEAR_SLOTS, getEnhanceCost, getXpForLevel, CLASSES: DATA } = H.config;

  function start(classId, account, seed) {
    H.seedRandom(seed);
    H.store.clear();
    if (account === 'secondo') updateAccount((a) => { for (const id in a.stations) a.stations[id] = 5; a.blessings[1] = 'hunter'; });
    const game = new H.Game({ sound: H.sound });
    game.startFromMenu(false, { classId });
    for (const rarity in game.autoSalvage) game.autoSalvage[rarity] = rarity !== 'legendary';
    toggleAuto(game, true);
    return game;
  }

  const isBoss = (s) => Boolean(ENEMY_TYPES[s.type].isBoss);
  // La regione della tappa quando si è pronti per il suo Boss, altrimenti quella coi nemici più alti alla portata
  function bestZone(game) {
    const { level } = game.hero;
    const open = Object.values(ZONES).filter((z) => canTravel(game, z.id));
    const stone = M.currentMilestone(game);
    const lair = stone?.boss && open.find((z) => z.spawns.some((s) => s.type === stone.boss && level >= areaLevels(game, s)[0]));
    if (lair && !(game.hero.level <= game.auto.bossBanLevel)) return lair.id;
    const reach = (z) => Math.max(0, ...z.spawns.filter((s) => !isBoss(s) && areaLevels(game, s)[0] <= level).map((s) => areaLevels(game, s)[0]));
    return open.reduce((best, z) => (reach(z) > reach(best) ? z : best)).id;
  }

  const claims = (game, log) => {
    for (const m of MILESTONES) {
      if (M.milestoneState(game, m.id) !== 'claimable') continue;
      const at = game.hero.level + game.hero.xp / getXpForLevel(game.hero.level);
      M.claimMilestone(game, m.id);
      log.push([m.id, at, game.hero.level + game.hero.xp / getXpForLevel(game.hero.level)]);
    }
    for (const b of [...game.bounties.active]) if (B.isComplete(b)) B.claimBounty(game, b.id);
    while (B.chestsReady(game)) B.openChest(game, 'riches');
  };

  // Oro speso in Enhance, sempre dallo slot più indietro
  function spend(game) {
    let gold = 0;
    for (;;) {
      const slot = GEAR_SLOTS.map((s) => s.id).filter((id) => canEnhance(game, id)).sort((a, b) => game.enhance[a] - game.enhance[b])[0];
      if (!slot) return gold;
      gold += getEnhanceCost(game.enhance[slot]).gold;
      enhanceSlot(game, slot);
    }
  }

  function road({ classId, account, to, seed }) {
    const game = start(classId, account, seed);
    const marks = {};
    const log = [];
    const perLevel = {};
    let deaths = 0;
    let dead = false;
    let spent = 0;
    let next = 0;
    let t = 0;
    let risen = 0;
    let lastKill = 0;
    let restarts = 0;
    for (; t < ROAD_LIMIT && t - risen < STALL && game.hero.level < to; t += STEP) {
      const { level } = game.hero;
      const { kills } = game;
      game.update(STEP);
      perLevel[level] = (perLevel[level] || 0) + game.kills - kills;
      if (game.hero.dead && !dead) deaths += 1;
      dead = game.hero.dead;
      if (game.hero.level > level) risen = t;
      if (game.kills > kills) lastKill = t;
      if (t - lastKill > LOOP) {
        lastKill = t;
        restarts += 1;
        game.auto.bossBanLevel = level;
        game.auto.goal = null;
        const { x, y } = ZONES[game.currentZone].village;
        Object.assign(game.hero, { x, y, attackTarget: null, moveTarget: null, order: null });
      }
      if (account === 'secondo') game.warmth = 600;
      if (t >= next) {
        next = t + 5;
        if (!dead) {
          claims(game, log);
          for (const id of DATA[classId].talents.branches[0].ids) learnTalent(game, id, 'a');
          applyAutoEquip(game);
          spent += spend(game);
          const zone = bestZone(game);
          if (zone !== game.currentZone) travelTo(game, zone);
        }
      }
      for (const mark of MARKS) {
        if (game.hero.level < mark || marks[mark]) continue;
        const levels = Object.values(game.enhance);
        marks[mark] = {
          min: Math.round(t / 6) / 10, zona: game.currentZone, uccisioni: game.kills, speso: spent, oro: Math.round(game.gold), fram: game.fragments,
          enhance: Math.round(levels.reduce((a, b) => a + b, 0) / levels.length * 10) / 10, morti: deaths,
        };
      }
    }
    const near = game.auto.goal?.mob?.def;
    return { marks, log, perLevel, level: game.hero.level, min: t / 60, ripartenze: restarts, fermo: `${game.currentZone} ${near ? `${near.id} Lv. ${near.level}` : ''}` };
  }

  // Entrate orarie a livello fisso: 10 minuti di gioco
  function income({ classId, account, level, zone, difficulty }) {
    const game = start(classId, account, 104729 + level);
    game.hero.level = 80;
    Object.assign(game.bestiary, { ratkin_king: 1, ash_lord: 1, dune_dragon: 1, frost_dragon: 1, obsidian_dragon: 1 });
    if (zone !== game.currentZone) travelTo(game, zone);
    if (difficulty !== 'normal') setDifficulty(game, difficulty);
    game.hero.level = level;
    game.hero.xp = 0;
    for (const { id } of GEAR_SLOTS) game.equipped[id] = H.createItem(game, { slot: id, rarity: level < 10 ? 'uncommon' : level > 35 ? 'epic' : 'rare', level });
    for (const id in game.enhance) game.enhance[id] = level < 10 ? 2 : level > 35 ? 8 : 4;
    H.refill(game);
    game.gold = 0;
    game.fragments = 0;
    let xp = 0;
    let bounty = 0;
    let t = 0;
    for (; t < 600; t += STEP) {
      game.update(STEP);
      if (account === 'secondo') game.warmth = 600;
      while (game.hero.level > level) { game.hero.level -= 1; xp += getXpForLevel(game.hero.level); }
      const before = game.gold;
      for (const b of [...game.bounties.active]) if (B.isComplete(b)) B.claimBounty(game, b.id);
      while (B.chestsReady(game)) B.openChest(game, 'riches');
      bounty += game.gold - before;
    }
    return { oro: (game.gold - bounty) * 6, taglie: bounty * 6, fram: game.fragments * 6, livelli: (xp + game.hero.xp) / getXpForLevel(level) * 6 };
  }

  process.on('message', ({ index, job }) => process.send({ index, result: job.kind === 'strada' ? road(job) : income(job) }));
  process.send({ ready: true });
}

const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const round1 = (v) => Math.round(v * 10) / 10;

async function main() {
  const args = process.argv.slice(2);
  const option = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
  const what = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
  const classes = option('class', CLASSES.join()).split(',');
  const to = Number(option('to', 30));
  const seed = Number(option('seed', 7919));
  const jobs = [];
  for (const account of ['nuovo', 'secondo']) {
    if (what !== 'oro') for (const classId of classes) jobs.push({ kind: 'strada', classId, account, to, seed });
    if (what !== 'strada') for (const [level, zone, difficulty] of BANDS) for (const classId of classes) jobs.push({ kind: 'oro', classId, account, level, zone, difficulty });
  }
  const results = [];
  const queue = jobs.map((job, index) => ({ job, index }));
  const count = Math.min(jobs.length, Math.max(1, availableParallelism() - 4));
  await Promise.all(Array.from({ length: count }, () => new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), ['--worker']);
    child.on('error', reject);
    child.on('exit', (code) => (code ? reject(new Error(`processo uscito con ${code}`)) : resolve()));
    child.on('message', (m) => {
      if (m.result) results[m.index] = m.result;
      const next = queue.shift();
      if (next) child.send(next);
      else child.disconnect();
    });
  })));

  const done = jobs.map((job, i) => ({ ...job, ...results[i] }));
  for (const account of ['nuovo', 'secondo']) {
    const roads = done.filter((d) => d.kind === 'strada' && d.account === account);
    if (roads.length) {
      console.log(`\nStrada 1→${to}, account ${account}: minuti di gioco (Enhance medio, morti)`);
      const table = {};
      for (const mark of MARKS.filter((m) => m <= to)) {
        table[`Lv. ${mark}`] = Object.fromEntries(roads.map((r) => [r.classId, r.marks[mark]
          ? `${r.marks[mark].min}m +${r.marks[mark].enhance} ${r.marks[mark].morti}† ${r.marks[mark].zona.slice(0, 5)}` : `fermo al ${r.level}`]));
      }
      console.table(table);
      console.log(`Ripartenze dal villaggio (AFK in un giro a vuoto): ${roads.map((r) => `${r.classId} ${r.ripartenze}`).join(' · ')}`);
      const wallet = {};
      for (const mark of MARKS.filter((m) => m <= to)) {
        const list = roads.map((r) => r.marks[mark]).filter(Boolean);
        if (list.length) wallet[`Lv. ${mark}`] = Object.fromEntries(['uccisioni', 'speso', 'oro', 'fram'].map((k) => [k, Math.round(mean(list.map((m) => m[k])))]));
      }
      console.log('Media delle classi: uccisioni, Oro speso in Enhance, Oro e ◆ rimasti');
      console.table(wallet);
      const levels = Array.from({ length: to - 1 }, (_, i) => i + 1);
      console.log(`Uccisioni per livello: ${levels.map((l) => `${l}:${Math.round(mean(roads.map((r) => r.perLevel[l] || 0)))}`).join(' ')}`);
      const jumps = {};
      for (const [id, from, at] of roads.flatMap((r) => r.log)) (jumps[id] ||= []).push([from, at]);
      console.log(`Tappe (livello al riscatto → dopo): ${Object.entries(jumps).map(([id, l]) => `${id} ${round1(mean(l.map((x) => x[0])))}→${round1(mean(l.map((x) => x[1])))}`).join(' · ')}`);
    }
    const wages = done.filter((d) => d.kind === 'oro' && d.account === account);
    if (!wages.length) continue;
    const table = {};
    for (const [level, zone, difficulty] of BANDS) {
      const list = wages.filter((w) => w.level === level && w.zone === zone);
      const row = Object.fromEntries(['oro', 'taglie', 'fram'].map((k) => [`${k}/h`, Math.round(mean(list.map((w) => w[k])))]));
      table[`Lv. ${level} ${zone}${difficulty === 'normal' ? '' : ` (${difficulty})`}`] = { ...row, 'livelli/h': round1(mean(list.map((w) => w.livelli))) };
    }
    console.log(`\nEntrate orarie, account ${account} (media delle classi)`);
    console.table(table);
  }
  if (option('json', null)) writeFileSync(option('json'), JSON.stringify(done, null, 1));
}

if (process.argv.includes('--worker')) await worker();
else await main();
