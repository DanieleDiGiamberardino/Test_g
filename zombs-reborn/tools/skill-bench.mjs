// Banco delle skill, usato da `balance-bench.mjs skills`: danno per lancio e DPS dei rami.
// Danno per lancio: Lv. 30, senza talenti, critici né attacco base, in moltiplicatori d'Attacco
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const STEP = 1 / 60;
const SEEDS = Array.from({ length: 16 }, (_, i) => 11 + i * 12);
const SPOTS = [[0, 0], [34, -30], [34, 30], [58, 0]];
// Chi tira da lontano ha il branco a 180 px: da vicino un ventaglio colpirebbe sempre con tutto
const reachOf = (skill) => (skill.id === 'charge' ? 200 : (skill.range || 0) >= 300 && skill.shape !== 'dash' ? 180 : 70);

// Una classe per processo: quattro in parallelo
export async function measureParallel({ classes, only }) {
  const parts = await Promise.all(classes.map((classId) => new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), [JSON.stringify({ classes: [classId], only })]);
    let result = null;
    child.on('message', (m) => { result = m; });
    child.on('error', reject);
    child.on('exit', (code) => (result ? resolve(result) : reject(new Error(`${classId}: processo uscito con ${code}`))));
  })));
  return { casts: Object.assign({}, ...parts.map((p) => p.casts)), branches: Object.assign({}, ...parts.map((p) => p.branches)) };
}

async function measureSkills({ classes, only }) {
  console.error = () => {};
  const H = await import('../tests/helpers3b.js');
  const { benchGame, damageRun } = await import('../tests/helpers-tappa2.js');
  const { getSkillPower } = await import('../src/game/SkillSystem.js');
  const { learnTalent } = await import('../src/game/TalentSystem.js');
  const { CLASS_SKILLS, CLASSES } = H.config;

  function field(classId, count, skill, primed) {
    H.seedRandom(7);
    H.store.clear();
    const game = new H.Game({ sound: H.sound });
    game.startFromMenu(false, { classId });
    game.hero.level = 30;
    game.nodes = [];
    game.nodeGrid.rebuild([]);
    Object.assign(game.hero, { x: 1440, y: 900, swingCooldown: 1e9 });
    game.equippedSkills = [skill.id, null, null, null, null];
    H.refill(game);
    const proto = game.mobs.find((m) => !m.def.isBoss && !m.def.dummy);
    const near = reachOf(skill);
    const hp = primed ? 2e8 : 1e9;
    game.mobs = SPOTS.slice(0, count).map(([dx, dy], i) => {
      const at = { x: 1440 + near + dx, y: 900 + dy };
      const states = primed ? { burn: 9, frozen: 9, mark: 9, consecrated: 9 } : {};
      return { ...proto, ...at, id: `t${i}`, homeX: at.x, homeY: at.y, hp, maxHp: 1e9, dead: false, state: 'idle', states, bleed: null, stun: 0, def: { ...proto.def, speed: 0, damage: 0, defense: 0, level: 30 } };
    });
    Object.assign(game, { packs: [], spawns: [], shots: [] });
    game.mobGrid.rebuild(game.mobs);
    game.hero.attackTarget = game.mobs[0];
    return { game, hp };
  }

  // `primed`: bersagli al 20% di vita con tutti gli stati addosso (detonazioni ed esecuzioni)
  function perCast(classId, skill, count, primed = false) {
    const { game, hp } = field(classId, count, skill, primed);
    const power = getSkillPower(game, skill.id);
    // Mai critico e tiro medio
    Math.random = () => 0.5;
    if (!H.castSkill(game, skill.id, { manual: true })) return NaN;
    const attack = game.hero.stats.baseAttack;
    for (let t = 0; t < 14; t += STEP) {
      game.hero.swingCooldown = 1e9;
      game.update(STEP);
    }
    return game.mobs.reduce((s, m) => s + hp - m.hp, 0) / (attack * power);
  }

  const casts = {};
  for (const classId of classes) {
    for (const skill of CLASS_SKILLS[classId]) {
      if (skill.shape === 'parry' || (only && !only.includes(skill.id))) continue;
      const cell = (count, primed) => Math.round(perCast(classId, skill, count, primed) * 100) / 100;
      casts[skill.id] = { classe: classId, grado: skill.tier ? `${skill.spec} T${skill.tier}` : 'Base', uno: cell(1), quattro: cell(4), 'uno+stati': cell(1, true), 'quattro+stati': cell(4, true) };
    }
  }

  // Il ramo spinto fino alla Keystone (21 punti al Lv. 50, 25+5 all'80), con le sue skill sulla barra
  function branchDps(classId, index, level, evolved) {
    const branch = CLASSES[classId].talents.branches[index];
    const runs = SEEDS.map((seed) => {
      const game = benchGame(classId, seed, { level });
      const key = branch.ids.at(-1);
      let left = level >= 80 ? 25 : 21;
      for (let pass = 0; pass < 3 && left > 1; pass++) for (const id of branch.ids) while (id !== key && left > 1 && learnTalent(game, id, 'a')) left -= 1;
      if (!learnTalent(game, key, 'a')) throw new Error(`Keystone di ${branch.id}`);
      const own = CLASS_SKILLS[classId].filter((s) => s.spec === branch.id && s.shape !== 'parry').map((s) => s.id);
      const base = CLASSES[classId].skills.map((s) => s.id);
      game.equippedSkills = evolved ? [...own, base[0]] : [...base, null];
      game.skillAutoCast = [true, true, true, true, true];
      H.refill(game);
      return damageRun(game) / 60 / game.hero.stats.baseAttack;
    });
    return Math.round((runs.reduce((a, b) => a + b, 0) / runs.length) * 100) / 100;
  }
  const branches = {};
  if (!only) for (const classId of classes) {
    CLASSES[classId].talents.branches.forEach((b, i) => {
      branches[b.id] = { classe: classId, 'Lv50 barra Base': branchDps(classId, i, 50, false), 'Lv50 barra del ramo': branchDps(classId, i, 50, true), 'Lv80 barra Base': branchDps(classId, i, 80, false), 'Lv80 barra del ramo': branchDps(classId, i, 80, true) };
    });
  }
  H.restoreRandom();
  return { casts, branches };
}

if (process.send) process.send(await measureSkills(JSON.parse(process.argv[2])));
