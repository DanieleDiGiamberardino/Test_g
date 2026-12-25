import { SKILL_BY_ID } from '../data/config.js';
import { castSkill, isSkillReady, getWhirlwindRadius, getSkills } from './SkillSystem.js';

// Quando usare le abilità in AFK: il Guerriero ha le sue regole, le altre classi seguono `ai` della skill
const LOW_HP = 0.65;
const CAST_ORDER = [3, 1, 2, 0, 4];

const around = (game, center, radius) => game.mobs.filter((m) => !m.dead && !(game.auto.enabled && m.def.dummy) && Math.hypot(m.x - center.x, m.y - center.y) - m.radius < radius);

const WANTS = {
  target: ({ d, def }) => d < def.range,
  nova: ({ game, def }) => around(game, game.hero, (def.radius || def.range) * 0.9).length > 0,
  cluster: ({ game, d, def, target }) => d < def.range && (around(game, target, def.radius).length >= 2 || target.def.isBoss),
  heal: ({ game, def, hpPct }) => hpPct < LOW_HP || around(game, game.hero, def.radius).length >= 3,
  buff: ({ game, d, target, hpPct }) => d < 340 && (hpPct < LOW_HP || target.def.isBoss || around(game, game.hero, 260).length >= 3),
  escape: ({ game, target }) => around(game, game.hero, 100).length > 0 || target.def.isBoss,
  melee: ({ d, def }) => d < def.range,
  // Solo di reazione, dopo un colpo già preso: mai in anticipo sui preavvisi
  parry: ({ game }) => game.hero.hitFlash > 0.5,
};

function warriorCast(game, target, d) {
  const hero = game.hero;
  const spinRadius = getWhirlwindRadius(game);
  const spun = game.mobs.filter((m) => !m.dead && Math.hypot(m.x - hero.x, m.y - hero.y) < spinRadius);

  if (isSkillReady(game, 'warcry') && d < 160 && (hero.hp < hero.stats.maxHp * LOW_HP || target.def.isBoss)) castSkill(game, 'warcry');
  if (isSkillReady(game, 'charge') && d > 140 && d < SKILL_BY_ID.charge.range) castSkill(game, 'charge');
  if (isSkillReady(game, 'whirlwind') && (spun.length >= 3 || spun.some((m) => m.def.isBoss))) castSkill(game, 'whirlwind');
  if (isSkillReady(game, 'cleave') && d < SKILL_BY_ID.cleave.range) castSkill(game, 'cleave');
}

export function autoCast(game) {
  const hero = game.hero;
  const target = hero.attackTarget;
  if (!target || hero.dodge) return;
  const d = Math.hypot(target.x - hero.x, target.y - hero.y);
  const warrior = hero.classId === 'warrior';
  if (warrior) warriorCast(game, target, d);
  const skills = getSkills(game);
  for (const slot of CAST_ORDER) {
    const def = skills[slot];
    // Le Base del Guerriero hanno le regole qui sopra
    if (!def || (warrior && !def.spec) || !isSkillReady(game, def.id)) continue;
    if (WANTS[def.ai]({ game, def, target, d, hpPct: hero.hp / hero.stats.maxHp })) castSkill(game, def.id);
  }
}
