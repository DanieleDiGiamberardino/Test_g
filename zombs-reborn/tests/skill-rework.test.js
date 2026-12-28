// Skill rework: colpi annunciati e caricati, 13 skill rifatte, stordimenti che aprono le combo
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resetWorld, restoreRandom, newGame, refill, castSkill, talentState, toggleAuto, damageHero, refreshHeroStats, config } from './helpers3b.js';
import { coopGame, openField, member } from './helpers-coop.js';

const { comboPreview } = await import('../src/game/ComboRules.js');
const { hasState } = await import('../src/game/ComboSystem.js');
const { getSkillPower, getVariant } = await import('../src/game/SkillSystem.js');
const { impactWeight } = await import('../src/game/Impacts.js');
const { SKILL_BY_ID, CLASS_SKILLS, CLASS_IDS } = config;
const DT = 1 / 60;

afterEach(restoreRandom);

// Eroe fermo senza attacco base, `spots` = scostamenti dei bersagli immobili e disarmati
function duel(classId, skills, spots = [[180, 0]], { hp = 1e9, speed = 0 } = {}) {
  resetWorld();
  const game = newGame(30);
  game.returnToMenu();
  game.deleteHero(2);
  game.createHero(2, { classId });
  game.hero.level = 30;
  game.nodes = [];
  game.nodeGrid.rebuild([]);
  Object.assign(game.hero, { x: 1440, y: 900, swingCooldown: 1e9 });
  game.equippedSkills = [...skills, null, null, null, null, null].slice(0, 5);
  refill(game);
  const proto = game.mobs.find((m) => !m.def.isBoss && !m.def.dummy);
  game.mobs = spots.map(([dx, dy], i) => {
    const at = { x: 1440 + dx, y: 900 + dy };
    return { ...proto, ...at, id: `t${i}`, homeX: at.x, homeY: at.y, hp, maxHp: hp, dead: false, state: speed ? 'chase' : 'idle', states: {}, bleed: null, stun: 0, def: { ...proto.def, speed, damage: 0, defense: 0, level: 30 } };
  });
  Object.assign(game, { packs: [], spawns: [] });
  game.mobGrid.rebuild(game.mobs);
  game.hero.attackTarget = game.mobs[0];
  return { game, mobs: game.mobs, hero: game.hero };
}
const run = (game, seconds, each = () => {}) => {
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    game.hero.swingCooldown = 1e9;
    game.update(DT);
    each((i + 1) * DT);
  }
};
const hurt = (m) => m.hp < m.maxHp;
const cast = (game, id) => assert.ok(castSkill(game, id, { manual: true }), id);

test('colpi annunciati: nessun danno prima del wind-up, danno e impatto nello stesso tick', () => {
  for (const [classId, id] of [['mage', 'meteor'], ['cleric', 'heavenjudgement'], ['cleric', 'divineverdict']]) {
    const { game, mobs } = duel(classId, [id]);
    cast(game, id);
    let at = null;
    run(game, 2, (t) => {
      if (at === null && hurt(mobs[0])) at = t;
      if (at === null) assert.equal(game.impacts.length, 0, id);
      else assert.ok(game.impacts.length, id);
    });
    assert.ok(Math.abs(at - SKILL_BY_ID[id].windup) <= DT + 1e-9, `${id}: ${at}`);
    assert.equal(game.areas.length, 0);
  }
});

test('l’eroe è libero di muoversi subito dopo il lancio, e la Meteora cade sul punto scelto', () => {
  for (const [classId, id] of [['mage', 'meteor'], ['cleric', 'heavenjudgement'], ['cleric', 'divineverdict'], ['archer', 'deadshot']]) {
    const { game, hero, mobs } = duel(classId, [id]);
    cast(game, id);
    const spot = { x: mobs[0].x, y: mobs[0].y };
    hero.attackTarget = null;
    game.keys = { a: true };
    const from = hero.x;
    run(game, 0.3);
    // Tranne il freno di chi colpisce da lontano (Mago e Arciere 20%)
    assert.ok(from - hero.x > hero.stats.speed * 0.3 * (1 - (config.CLASSES[classId].brake || 0)) * 0.9, `${id}: ${from - hero.x}`);
    if (id === 'meteor') assert.deepEqual({ x: game.areas[0].x, y: game.areas[0].y }, spot);
  }
});

test('Sentenza: due colpi a 0,4 e 1,1 s; lo Stagger e l’interruzione valgono una volta', () => {
  const { game, mobs } = duel('cleric', ['divineverdict']);
  cast(game, 'divineverdict');
  const hits = [];
  let hp = mobs[0].hp;
  run(game, 2, (t) => { if (mobs[0].hp < hp) { hits.push(t); hp = mobs[0].hp; } });
  assert.equal(hits.length, 2);
  assert.ok(Math.abs(hits[0] - 0.4) < 0.03 && Math.abs(hits[1] - 1.1) < 0.05, hits.join(' '));
});

test('colpi caricati: partono alla fine, uno alla volta, e la morte li annulla', () => {
  for (const id of ['deadshot', 'chargedshot']) {
    const { game, hero, mobs } = duel('archer', [id]);
    cast(game, id);
    assert.equal(hero.charge.id, id);
    run(game, SKILL_BY_ID[id].charge - 0.05);
    assert.equal(game.projectiles.length, 0);
    run(game, 0.6);
    assert.equal(hero.charge, null);
    assert.ok(hurt(mobs[0]), id);
  }
  const two = duel('archer', ['deadshot', 'chargedshot']);
  cast(two.game, 'deadshot');
  const { mana } = two.hero;
  assert.equal(castSkill(two.game, 'chargedshot'), false, 'il secondo aspetta');
  assert.equal(two.hero.mana, mana);
  assert.equal(two.game.skillCd.chargedshot, 0);
  assert.equal(two.hero.charge.id, 'deadshot');
  damageHero(two.game, 1e12);
  assert.ok(two.hero.dead);
  assert.equal(two.hero.charge, null);
  run(two.game, 1);
  assert.ok(!hurt(two.mobs[0]));
});

test('bersaglio morto durante la carica: il colpo parte lo stesso nell’ultima direzione', () => {
  const { game, mobs } = duel('archer', ['deadshot']);
  cast(game, 'deadshot');
  mobs[0].dead = true;
  let flew = false;
  run(game, 1, () => { flew ||= game.projectiles.length > 0; });
  assert.ok(flew);
});

test('AFK: i colpi annunciati prendono il bersaglio in movimento almeno 9 volte su 10', () => {
  for (const [classId, id] of [['mage', 'meteor'], ['cleric', 'heavenjudgement'], ['cleric', 'divineverdict'], ['archer', 'deadshot'], ['archer', 'chargedshot']]) {
    let casts = 0;
    let hits = 0;
    for (let i = 0; i < 20; i++) {
      const a = i * 0.31;
      const { game, mobs } = duel(classId, [id], [[Math.cos(a) * 260, Math.sin(a) * 260], [Math.cos(a + 0.2) * 280, Math.sin(a + 0.2) * 280], [Math.cos(a - 0.2) * 290, Math.sin(a - 0.2) * 290]], { speed: 95 });
      toggleAuto(game, true);
      let fired = false;
      // Si aspetta il lancio, poi la caduta: chi lancia tardi non è un colpo mancato
      for (let t = 0; t < 8 && !fired; t += DT) run(game, DT, () => { fired ||= game.skillCd[id] > 0; });
      run(game, 1.6);
      casts += fired ? 1 : 0;
      hits += fired && mobs.some(hurt) ? 1 : 0;
    }
    assert.equal(casts, 20, id);
    assert.ok(hits / casts >= 0.9, `${id}: ${hits}/${casts}`);
  }
});

test('Bastione: scudo subito, esplode a 2,5 s e cresce col danno assorbito fino a +60%', () => {
  const blast = (absorbed) => {
    const { game, hero, mobs } = duel('warrior', ['unbreakable'], [[60, 0]]);
    cast(game, 'unbreakable');
    assert.ok(hero.shield > 0);
    hero.absorbed += hero.stats.maxHp * absorbed;
    Math.random = () => 0.5;
    run(game, 2.4);
    assert.ok(!hurt(mobs[0]));
    run(game, 0.3);
    assert.ok(mobs[0].stun > 0);
    return mobs[0].maxHp - mobs[0].hp;
  };
  const [none, full, over] = [blast(0), blast(0.4), blast(5)];
  assert.ok(Math.abs(full / none - 1.6) < 0.01, String(full / none));
  assert.equal(over, full);
});

test('Carneficina: un’uccisione dimezza la ricarica una volta sola, anche con più morti', () => {
  const total = (hp, spots) => {
    const { game } = duel('warrior', ['carnagestrike'], spots, { hp });
    cast(game, 'carnagestrike');
    return game.skillCd.carnagestrike;
  };
  const whole = total(1e9, [[50, 0]]);
  assert.ok(Math.abs(total(1, [[50, 0]]) - whole / 2) < 1e-9);
  assert.ok(Math.abs(total(1, [[50, 0], [50, 30], [50, -30]]) - whole / 2) < 1e-9);
});

test('Scarica torna una volta su chi ha già colpito; Catena no', () => {
  const dealt = (id, spots) => {
    const { game, mobs } = duel('mage', [id], spots);
    Math.random = () => 0.5;
    cast(game, id);
    const unit = game.hero.stats.baseAttack * getSkillPower(game, id);
    return mobs.map((m) => (m.maxHp - m.hp) / unit);
  };
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.03, `${a} ≠ ${b}`);
  near(dealt('discharge', [[180, 0]])[0], 1.47 * 1.5);
  near(dealt('chain', [[180, 0]])[0], 1.8);
  // Quattro nemici, sette colpi: tutti presi, tre una seconda volta
  const four = dealt('discharge', [[180, 0], [210, 30], [210, -30], [240, 0]]);
  assert.ok(four.every((v) => v > 1.4 && v < 2.3));
  near(four.reduce((a, b) => a + b), 1.47 * 5.5);
});

test('Lancia di Gelo: le tre lance prendono lo stesso bersaglio; Castigo esplode sul gruppo', () => {
  const ice = duel('mage', ['icelance'], [[180, 0]]);
  Math.random = () => 0.5;
  cast(ice.game, 'icelance');
  run(ice.game, 1);
  const unit = ice.hero.stats.baseAttack * getSkillPower(ice.game, 'icelance');
  assert.ok(Math.abs((ice.mobs[0].maxHp - ice.mobs[0].hp) / unit - 2.4) < 0.05);
  const smite = duel('cleric', ['holysmite'], [[180, 0], [220, 40], [220, -40]]);
  cast(smite.game, 'holysmite');
  run(smite.game, 1);
  assert.ok(smite.mobs.every(hurt));
});

test('Preghiera: metà cura subito, il resto in 4 s, anche camminando', () => {
  const { game, hero } = duel('cleric', ['healingprayer'], [[600, 0]]);
  hero.stats.maxHp *= 10;
  hero.hp = 1;
  const start = hero.hp;
  const heal = getVariant(game, 'healingprayer').set.heal * getSkillPower(game, 'healingprayer') * hero.stats.maxHp;
  cast(game, 'healingprayer');
  const now = hero.hp - start;
  assert.ok(Math.abs(now / heal - 0.5) < 0.01, String(now / heal));
  hero.attackTarget = null;
  game.keys = { a: true };
  run(game, 4.2);
  assert.ok(Math.abs((hero.hp - start) / heal - 1) < 0.02, String((hero.hp - start) / heal));
});

test('Inno: la riduzione delle ricariche resta il 15% a ogni livello di efficacia', () => {
  const { game, hero } = duel('cleric', ['fervorhymn']);
  const before = hero.stats.cooldownMult;
  hero.stats.skillBonus.fervorhymn = 8;
  cast(game, 'fervorhymn');
  assert.ok(Math.abs(hero.stats.cooldownMult / before - 0.85) < 1e-9);
  assert.equal(hero.stats.damagePct, 0);
});

test('Ordine di Carica: tre cavalieri in linea, e i compagni vicini ricevono il potenziamento', () => {
  const { game, mobs } = duel('warrior', ['chargeorder'], [[120, 0], [240, 0]]);
  cast(game, 'chargeorder');
  assert.deepEqual(game.projectiles.map((p) => [p.style, p.vfx]), Array(3).fill(['knight', 'knight']));
  run(game, 1);
  assert.ok(mobs.every(hurt));

  const squad = coopGame([['warrior', 30], ['cleric', 30]]);
  openField(squad);
  squad.mobs = [];
  member(squad, 'h1').equippedSkills[4] = 'chargeorder';
  squad.party.runAs('h1', () => {
    refreshHeroStats(squad);
    squad.hero.mana = squad.hero.stats.maxMana;
    cast(squad, 'chargeorder');
  });
  const ally = member(squad, 'h2').buffs.chargeorder;
  assert.ok(ally.mods.damagePct > 0 && ally.mods.speedPct > 0);
});

test('Folgorazione: il Martello stordisce chi trapassa', () => {
  const { game, mobs } = duel('cleric', ['hammer']);
  game.talents = talentState('inquisitor_3a:a');
  const node = config.CLASSES.cleric.talents.nodes.find((n) => n.choices?.a.effects.some((e) => e.kind === 'skillStun'));
  game.talents = talentState(`${node.id}:a`);
  refreshHeroStats(game);
  cast(game, 'hammer');
  let stunned = false;
  run(game, 0.6, () => { stunned ||= mobs[0].stun > 0; });
  assert.ok(stunned);
});

test('ogni stordimento Evoluto apre la Frantumazione, senza detonarsi da solo', () => {
  const { game, mobs } = duel('warrior', ['shieldslam', 'cleave'], [[60, 0]]);
  cast(game, 'shieldslam');
  assert.ok(hasState(mobs[0], 'stun'));
  const shatter = () => game.floatingTexts.some((t) => t.text === 'FRANTUMAZIONE!');
  assert.ok(!shatter());
  cast(game, 'cleave');
  assert.ok(shatter());
  const trap = duel('archer', ['blasttrap'], [[20, 0]]);
  cast(trap.game, 'blasttrap');
  run(trap.game, 0.1);
  assert.ok(hasState(trap.mobs[0], 'stun'));
});

test('anteprima Combo: vede stati, stordimenti e detonatori propri', () => {
  const names = (classId, ids) => comboPreview(duel(classId, ids).game, ids).synergies.map((s) => [s.state, s.name]);
  assert.deepEqual(names('mage', ['flamewave', 'discharge']), [['Bruciato', 'DETONAZIONE!']]);
  assert.deepEqual(names('warrior', ['shieldslam', 'cleave']), [['Stordito', 'FRANTUMAZIONE!']]);
  assert.deepEqual(names('warrior', ['warcry', 'charge']), [['Marchiato', 'BRECCIA!']]);
  // Queste due consumano lo stato da sole: mai la promessa di una Breccia o Detonazione che non arriva
  assert.deepEqual(names('warrior', ['warcry', 'coordinated']), [['Marchiato', 'DANNO ×2,2']]);
  assert.deepEqual(names('mage', ['fireball', 'combustionburst']), [['Bruciato', 'DANNO ×2,5']]);
});

test('testi: soglie, durate e ricariche citate sono quelle della runa attiva', () => {
  for (const classId of CLASS_IDS) {
    for (const s of CLASS_SKILLS[classId]) {
      const variant = s.variants[0];
      const d = { ...s, ...variant, ...variant.set };
      const expect = (re, value) => {
        const m = s.desc.match(re);
        if (m) assert.equal(Number(m[1].replace(',', '.')), value, `${s.id}: ${s.desc}`);
      };
      expect(/sotto il (\d+)% HP/, Math.round((d.execute?.threshold || 0) * 100));
      expect(/Stordisce per ([\d,]+)s/, d.stun);
      expect(/Ricariche -([\d,]+)s/, d.cdr);
      expect(/Tendi l’arco per ([\d,]+)s/, d.charge);
      expect(/la mira per ([\d,]+)s/, d.charge);
      expect(/dopo ([\d,]+)s esplode/, d.windup);
      expect(/ti segue per ([\d,]+)s/, d.duration);
      expect(/fino a \+(\d+)%/, Math.round((d.absorb || 0) * 100));
      expect(/ricariche ridotte del (\d+)%/, Math.round((d.effect?.mods.cdr || 0) * 100));
      expect(/ciascuno, al (\d+)%/, Math.round((d.rebound || 0) * 100));
      if (/ti segue per/.test(s.desc)) assert.ok(d.follow, s.id);
    }
  }
});

test('impatti: peso per grado e Stagger, tetto fisso, si spengono, nessun Math.random', () => {
  assert.equal(impactWeight('meteor'), 3);
  assert.equal(impactWeight('shieldslam'), 2);
  assert.equal(impactWeight('ragingrend'), 1);
  const { game } = duel('mage', ['meteor']);
  cast(game, 'meteor');
  run(game, 0.95);
  assert.equal(game.impacts.length, 1);
  assert.equal(game.impacts[0].weight, 3);
  run(game, 3.1);
  assert.equal(game.impacts.length, 0);
  for (const f of ['Impacts.js', 'ChargedCast.js', 'render/vfx/windup.js']) {
    const code = fs.readFileSync(new URL(`../src/game/${f}`, import.meta.url), 'utf8');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur'), f);
  }
});
