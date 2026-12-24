import { ENEMY_TYPES, HERO, SKILL_BY_ID, LEVEL_DELTA } from '../data/config.js';
import { steerToward, isInVillage } from './WorldSystem.js';
import { castSkill, isSkillReady, getWhirlwindRadius } from './SkillSystem.js';
import { getZone } from './ZoneSystem.js';
import { canCollect } from './LootSystem.js';
import { getQuestMobType, getQuestSpawn } from './QuestSystem.js';

const MANUAL_HOLD = 1.5;
const RETREAT_HP = 0.25;
const DEFEAT_WINDOW = 120;

export function createAutoState() {
  return { enabled: false, hold: 0, retreating: false, retarget: 0, goal: null, defeats: [], bossBanLevel: 0 };
}

export function toggleAuto(game, force = null) {
  const auto = game.auto;
  auto.enabled = force ?? !auto.enabled;
  auto.hold = 0;
  auto.goal = null;
  auto.retreating = false;
  game.hero.order = null;
  game.hero.moveTarget = null;
  game.hero.attackTarget = null;
  game.emitHud();
}

export function holdAuto(game) {
  game.auto.hold = MANUAL_HOLD;
  game.auto.goal = null;
}

// Il boss si affronta solo se il livello basta e non ci ha appena battuto
function canFightBoss(game, bossLevel) {
  const { auto, hero, time } = game;
  auto.defeats = auto.defeats.filter((t) => time - t < DEFEAT_WINDOW);
  if (auto.defeats.length >= 2) {
    auto.bossBanLevel = hero.level;
    auto.defeats = [];
  }
  return hero.level >= bossLevel - 1 && hero.level > auto.bossBanLevel;
}

function pickGoal(game) {
  const hero = game.hero;
  const questType = getQuestMobType(game);
  const dist = (o) => Math.hypot(o.x - hero.x, o.y - hero.y);
  const nearest = (list) => list.reduce((best, m) => (!best || dist(m) < dist(best) ? m : best), null);
  if (game.dungeon) {
    const foe = nearest(game.mobs.filter((m) => !m.dead));
    return foe ? { mob: foe } : null;
  }
  const boss = getZone(game).spawns.map((s) => ENEMY_TYPES[s.type]).find((def) => def.isBoss);
  const bossLevel = getZone(game).spawns.find((s) => s.type === boss?.id)?.levels?.[0] ?? boss?.level;
  const bossOk = Boolean(boss) && canFightBoss(game, bossLevel);
  // Da solo non va a cercare nemici troppo forti; chi aggredisce viene comunque affrontato
  const reachable = (m) => m.state === 'chase' || m.def.level <= hero.level + LEVEL_DELTA.grace;
  const mobs = game.mobs.filter((m) => !m.dead && (m.def.isBoss ? bossOk : reachable(m)));

  // Chi ci sta addosso ha la precedenza, poi i drop vicini, poi la quest
  const threat = nearest(mobs.filter((m) => m.state === 'chase' && dist(m) < 130));
  if (threat) return { mob: threat };
  const drop = nearest(game.drops.filter((d) => dist(d) < 260 && canCollect(game, d)));
  if (drop) return { point: drop };

  const questMob = nearest(mobs.filter((m) => m.def.id === questType));
  if (questMob) return { mob: questMob };

  const blockedBoss = ENEMY_TYPES[questType]?.isBoss && !bossOk;
  if (!blockedBoss) {
    const spawn = getQuestSpawn(game);
    if (spawn && dist(spawn) > spawn.radius) return { point: spawn };
  }
  const any = nearest(mobs.filter((m) => !m.def.isBoss));
  return any ? { mob: any } : null;
}

function autoCast(game) {
  const hero = game.hero;
  const target = hero.attackTarget;
  if (!target) return;
  const d = Math.hypot(target.x - hero.x, target.y - hero.y);
  const around = game.mobs.filter((m) => !m.dead && Math.hypot(m.x - hero.x, m.y - hero.y) < getWhirlwindRadius(game));

  if (isSkillReady(game, 'warcry') && d < 160 && (hero.hp < hero.stats.maxHp * 0.65 || target.def.isBoss)) castSkill(game, 'warcry');
  if (isSkillReady(game, 'charge') && d > 140 && d < SKILL_BY_ID.charge.range) castSkill(game, 'charge');
  if (isSkillReady(game, 'whirlwind') && (around.length >= 3 || around.some((m) => m.def.isBoss))) castSkill(game, 'whirlwind');
  if (isSkillReady(game, 'cleave') && d < SKILL_BY_ID.cleave.range) castSkill(game, 'cleave');
}

export function updateAutoPilot(game, dt) {
  const { auto, hero } = game;
  if (!auto.enabled || hero.dead) {
    auto.goal = null;
    auto.retreating = false;
    return;
  }
  // Ordine da clic in corso: l'AFK aspetta, ma continua a usare le abilità sul bersaglio
  if (hero.order) {
    auto.goal = null;
    if (hero.order.kind === 'attack') autoCast(game);
    return;
  }
  if (auto.hold > 0) {
    auto.hold -= dt;
    return;
  }

  const hpPct = hero.hp / hero.stats.maxHp;
  if (!game.dungeon && !auto.retreating && hpPct < RETREAT_HP && !isInVillage(game, hero.x, hero.y)) {
    auto.retreating = true;
    if (hero.attackTarget?.def.isBoss) auto.defeats.push(game.time);
  }
  if (auto.retreating) {
    if (hpPct > 0.9) auto.retreating = false;
    else {
      hero.attackTarget = null;
      hero.moveTarget = null;
      const camp = getZone(game).village;
      if (!isInVillage(game, hero.x, hero.y, -60)) steerToward(game, hero, camp.x, camp.y, hero.stats.speed, dt);
      return;
    }
  }

  auto.retarget -= dt;
  const stale = !auto.goal || auto.goal.mob?.dead || (auto.goal.point && !game.drops.includes(auto.goal.point));
  if (auto.retarget <= 0 || stale) {
    auto.retarget = 0.35;
    auto.goal = pickGoal(game);
    hero.attackTarget = auto.goal?.mob || null;
    const p = auto.goal?.point;
    hero.moveTarget = p ? { x: p.x, y: p.y } : null;
  }
  if (hero.attackTarget && Math.hypot(hero.attackTarget.x - hero.x, hero.attackTarget.y - hero.y) < HERO.attackRange * 6) autoCast(game);
}
