// Tappa 2: bucket, tetti e bilanciamento a Lv. 80 delle 12 specializzazioni
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { near, resetWorld, restoreRandom, refreshHeroStats, talentState, emptyTalents, config } from './helpers3b.js';
import { benchGame, measureDps, measureEhp } from './helpers-tappa2.js';

const Talents = await import('../src/game/TalentSystem.js');
const { applyBuff } = await import('../src/game/BuffSystem.js');
const { createRelic } = await import('../src/game/RelicSystem.js');
const { healHero } = await import('../src/game/HeroSystem.js');
const { CLASSES, CLASS_IDS, STAT_CAPS, RELICS, RELIC_GRADES } = config;

beforeEach(resetWorld);
afterEach(restoreRandom);

const CRIT_BRANCHES = ['berserker', 'pyro', 'storm', 'sniper', 'volley', 'inquisitor'];

function withTalents(game, ...ids) {
  game.talents = talentState(...ids);
  refreshHeroStats(game);
  return game.hero.stats;
}
const affix = (game, slot, key, value) => {
  game.equipped[slot] = { ...game.equipped[slot], affixes: [{ key, value }] };
};

test('Bonus%: talenti, Reliquia e proc si sommano nello stesso bucket', () => {
  const game = benchGame('warrior', 11);
  const base = withTalents(game);
  const id = Object.keys(RELICS).find((r) => RELICS[r].effects(RELIC_GRADES.mult[0]).heroDmgBonus);
  game.equipped.relic = createRelic(game, id, 1);
  const relic = withTalents(game);
  const both = withTalents(game, 'warlord_1a:4');
  const talentPct = CLASSES.warrior.talents.byId.warlord_1a.effects[0].per.attackPct * 4;
  near(both.damagePct, relic.damagePct + talentPct);
  assert.ok(Math.abs(both.attack - Math.round(both.baseAttack * (1 + both.damagePct))) <= 1);
  assert.equal(both.baseAttack, base.baseAttack);
});

test('Critico al 75%: oltre il tetto diventa Danno Critico solo nei sei rami Crit', () => {
  const owners = [];
  for (const id of CLASS_IDS) {
    for (const node of CLASSES[id].talents.nodes) {
      if (node.effects?.some((e) => e.kind === 'overcap')) owners.push(node.branch);
    }
  }
  assert.deepEqual(owners.sort(), [...CRIT_BRANCHES].sort());

  const game = benchGame('warrior', 11);
  applyBuff(game, 'focus', { duration: 600, mods: { crit: 0.5 } });
  const plain = withTalents(game);
  assert.equal(plain.crit, STAT_CAPS.crit);
  assert.equal(plain.overcapDamage, 0);
  const over = withTalents(game, 'berserker_4a:3');
  assert.equal(over.crit, STAT_CAPS.crit);
  assert.ok(over.overcapDamage > 0);
  near(over.critDamage - over.overcapDamage, plain.critDamage);
  const raw = game.hero.stats.overcapDamage / 1.5 + STAT_CAPS.crit;
  assert.ok(raw > STAT_CAPS.crit + 0.1);
  // Il CP conta solo il Critico permanente del nodo (+12%), mai la conversione
  near(over.cp - plain.cp, 0.12 * 500);
});

test('tetti: CDR 40% e Rubavita 10% anche con affissi oltre misura', () => {
  const game = benchGame('archer', 11);
  affix(game, 'weapon', 'cdr', 0.9);
  affix(game, 'armor', 'lifesteal', 0.9);
  const stats = withTalents(game, 'ranger_1a:4');
  near(stats.lifesteal, STAT_CAPS.lifesteal);
  near(stats.cooldownMult, 1 - STAT_CAPS.cdr);
});

test('riduzioni di ricarica piatte: sempre con un intervallo, o una volta a lancio o uccisione', () => {
  for (const id of CLASS_IDS) {
    for (const node of CLASSES[id].talents.nodes) {
      const effects = node.choices ? [...node.choices.a.effects, ...node.choices.b.effects] : node.effects;
      for (const e of effects.filter((x) => x.act === 'cdr')) {
        if (e.on === 'crit' || e.on === 'combo') assert.ok(e.icd >= 0.8, node.id);
      }
    }
  }
});

test('cura in eccesso: scudo mai oltre il 35% degli HP', () => {
  const game = benchGame('cleric', 11);
  withTalents(game, 'priest_4a:3', 'priest_key');
  for (let i = 0; i < 10; i++) healHero(game, game.hero.stats.maxHp);
  assert.ok(game.hero.shield > 0);
  assert.ok(game.hero.shield <= Math.ceil(game.hero.stats.maxHp * 0.35));
});

// Guadagni attesi a Lv. 80 rispetto a 0 talenti: [DPS min, max] e [EHP min, max], in %
const PURE = { dps: [65, 85] };
const HYBRID = { dps: [55, 73], ehp: [20, 42] };
const DEFENSIVE = { dps: [28, 46], ehp: [60, 75] };
const ROLES = {
  berserker: PURE, pyro: PURE, storm: PURE, sniper: PURE, volley: PURE, inquisitor: PURE,
  warlord: HYBRID, cryo: HYBRID, ranger: HYBRID, herald: HYBRID,
  bulwark: DEFENSIVE, priest: DEFENSIVE,
};
const gain = (value, base) => (value / base - 1) * 100;
const within = (value, [min, max], label) => assert.ok(value >= min && value <= max, `${label}: ${value.toFixed(1)}% fuori da ${min}..${max}`);

for (const classId of CLASS_IDS) {
  test(`bilanciamento Lv. 80: ${CLASSES[classId].name}, tre specializzazioni 25+5 e ibride 21+9`, () => {
    const dps = measureDps(classId);
    const ehp = measureEhp(classId);
    const { branches } = CLASSES[classId].talents;
    branches.forEach((branch, i) => {
      const points = [[i, 25], [(i + 1) % 3, 5]];
      const role = ROLES[branch.id];
      within(gain(measureDps(classId, { points }), dps), role.dps, `${branch.name} DPS`);
      if (role.ehp) within(gain(measureEhp(classId, { points }), ehp), role.ehp, `${branch.name} EHP`);
      // Le ibride rinunciano al Keystone pieno: utili, mai sopra una specializzazione pura
      const hybrid = [[i, 21], [(i + 1) % 3, 9]];
      within(gain(measureDps(classId, { points: hybrid }), dps), [15, 85], `${branch.name} 21+9 DPS`);
    });
  });
}

test('+Skill al tetto: il gear si somma ai talenti senza farli esplodere', () => {
  for (const classId of CLASS_IDS) {
    const dps = measureDps(classId);
    const gear = gain(measureDps(classId, { gearSkill: 8 }), dps);
    const both = gain(measureDps(classId, { gearSkill: 8, points: [[0, 25], [1, 5]] }), dps);
    within(gear, [3, 30], `${classId} +8`);
    within(both, [gear + 50, 130], `${classId} +8 e talenti`);
  }
});

test('nessun talento: il banco è ripetibile', () => {
  const game = benchGame('mage', 11);
  assert.deepEqual(game.talents, emptyTalents);
  assert.equal(Talents.getBuildName(game), Talents.getBuildName(benchGame('mage', 23)));
  near(measureDps('mage'), measureDps('mage'));
});
