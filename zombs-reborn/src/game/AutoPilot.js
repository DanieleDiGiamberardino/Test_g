import { ENEMY_TYPES, HERO, LEVEL_DELTA } from '../data/config.js';
import { steerToward, isInVillage } from './WorldSystem.js';
import { autoCast } from './AutoCast.js';
import { nextRoom } from './DungeonRooms.js';
import { afkChest } from './DungeonInteract.js';
import { roomCircle } from './DungeonLayout.js';
import { findKitePoint } from './Kiting.js';
import { getZone } from './ZoneSystem.js';
import { canCollect } from './LootSystem.js';
import { areaLevels } from './DifficultySystem.js';
import { getObjectiveMobType, getObjectiveSpawn } from './ObjectiveGuide.js';

// Secondi in cui l'AFK lascia il comando dopo un input manuale
const MANUAL_HOLD = 2.2;
const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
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
  const questType = getObjectiveMobType(game);
  const dist = (o) => Math.hypot(o.x - hero.x, o.y - hero.y);
  const nearest = (list) => list.reduce((best, m) => (!best || dist(m) < dist(best) ? m : best), null);
  if (game.dungeon) {
    // Prima chi ci ha visto, poi la prossima sala del percorso; l'alcova resta a chi gioca
    const room = nextRoom(game);
    const foes = game.mobs.filter((m) => !m.dead && !m.def.dummy);
    const hunter = nearest(foes.filter((m) => m.state === 'chase' || !m.room));
    if (hunter) return { mob: hunter };
    const chest = afkChest(game);
    if (chest) return { point: chest };
    const foe = nearest(foes.filter((m) => m.room === room.id));
    return foe ? { mob: foe } : { point: roomCircle(room.shape) };
  }
  const boss = getZone(game).spawns.find((s) => ENEMY_TYPES[s.type].isBoss);
  const bossOk = Boolean(boss) && canFightBoss(game, areaLevels(game, boss)[0]);
  // Da solo non va a cercare nemici troppo forti; chi aggredisce viene comunque affrontato
  const reachable = (m) => m.state === 'chase' || m.def.level <= hero.level + LEVEL_DELTA.grace;
  const mobs = game.mobs.filter((m) => !m.dead && !m.def.dummy && (m.def.isBoss ? bossOk : reachable(m)));

  // Chi ci sta addosso ha la precedenza, poi i drop vicini, poi la quest
  const threat = nearest(mobs.filter((m) => m.state === 'chase' && dist(m) < 130));
  if (threat) return { mob: threat };
  const drop = nearest(game.drops.filter((d) => dist(d) < 260 && canCollect(game, d)));
  if (drop) return { point: drop };

  const questMob = nearest(mobs.filter((m) => m.def.id === questType));
  if (questMob) return { mob: questMob };

  const blockedBoss = ENEMY_TYPES[questType]?.isBoss && !bossOk;
  if (!blockedBoss) {
    const spawn = getObjectiveSpawn(game);
    if (spawn && dist(spawn) > spawn.radius) return { point: spawn };
  }
  const any = nearest(mobs.filter((m) => !m.def.isBoss));
  return any ? { mob: any } : null;
}

export function updateAutoPilot(game, dt) {
  const { auto, hero } = game;
  hero.kite = null;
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
  // Tasto di movimento tenuto premuto: il comando resta al giocatore
  if (MOVE_KEYS.some((k) => game.keys[k])) holdAuto(game);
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
  const stale = !auto.goal || auto.goal.mob?.dead || (!game.dungeon && auto.goal.point && !game.drops.includes(auto.goal.point));
  if (auto.retarget <= 0 || stale) {
    auto.retarget = 0.35;
    auto.goal = pickGoal(game);
    hero.attackTarget = auto.goal?.mob || null;
    const p = auto.goal?.point;
    hero.moveTarget = p ? { x: p.x, y: p.y } : null;
  }
  hero.kite = findKitePoint(game);
  if (hero.attackTarget && Math.hypot(hero.attackTarget.x - hero.x, hero.attackTarget.y - hero.y) < HERO.attackRange * 6) autoCast(game);
}
