// Nemici delle spedizioni: nascita, archetipi e attacchi propri
import { MINION_ARCHETYPES, TELEGRAPHS, HOSTILE_SHOT, ENEMY_TYPES, EXPEDITION_BY_ID } from '../data/config.js';
import { createMob } from './SpawnSystem.js';
import { scaleEnemy } from './DungeonSystem.js';
import { spawnTelegraph, spawnShot, cancelCasts, mechanicDamage } from './TelegraphSystem.js';
import { dungeonShot } from './MobMoves.js';
import { updateBoss } from './BossDirector.js';
import { lineOfSight } from './DungeonLayout.js';
import { createStagger } from './StaggerSystem.js';
import { spawnParticles } from './Effects.js';

export function archetypeDef(game, key) {
  const a = MINION_ARCHETYPES[key];
  const { id, partySize } = game.dungeon;
  const def = scaleEnemy(ENEMY_TYPES[a.base], EXPEDITION_BY_ID[id], partySize);
  const { name, speed, radius, color, accent, keepRange = 0, aura, heal } = a;
  return {
    ...def, archetype: key, name, speed, radius, color, accent, keepRange, aura, heal,
    hp: Math.round(def.hp * a.hpMult), cast: undefined, slam: undefined, cone: undefined,
  };
}

// I Cultisti sparano dardi invece del cerchio sotto i piedi
function prepare(def) {
  return def.id === 'shadow_cultist' && !def.archetype ? { ...def, cast: undefined, shot: HOSTILE_SHOT } : def;
}

// `rand` è Math.random per le ondate base, il flusso della spedizione per tutto il resto
export function spawnDungeonMob(game, def, at, spread, rand = Math.random) {
  const pack = { x: at.x, y: at.y, alive: 0 };
  const x = at.x + (rand() - 0.5) * spread;
  const y = at.y + (rand() - 0.5) * spread;
  const mob = createMob(prepare(def), pack, x, y);
  mob.state = 'chase';
  mob.cast = null;
  if (def.isBoss) mob.stagger = createStagger();
  const move = def.archetype ? MINION_ARCHETYPES[def.archetype] : null;
  mob.moveTimer = move ? move.first : HOSTILE_SHOT.cooldown * rand();
  game.mobs.push(mob);
  spawnParticles(game, x, y, EXPEDITION_BY_ID[game.dungeon.id].theme.accent, 6);
  return mob;
}

// Vero se il nemico è impegnato e non deve muoversi né colpire
export function updateDungeonMob(game, m, dist, dt) {
  if (m.def.isBoss) return updateBoss(game, m, dt);
  if (m.cast) return true;
  const { hero } = game;
  const angle = Math.atan2(hero.y - m.y, hero.x - m.x);
  const { layout, open } = game.dungeon;
  const sees = () => lineOfSight(layout, open, m, hero);
  m.moveTimer -= dt;
  if (m.def.shot) {
    if (m.moveTimer <= 0 && dist <= m.def.shot.range && sees()) {
      m.moveTimer = m.def.shot.cooldown;
      // Chi scappa in tondo riceve un dardo annunciato e anticipato, con lo stesso danno
      const aimed = m.telegraph ? null : dungeonShot(game, m, mechanicDamage(game, m.def.shot.mult));
      if (aimed) m.telegraph = aimed;
      else spawnShot(game, m, angle);
    }
    return false;
  }
  const a = m.def.archetype && MINION_ARCHETYPES[m.def.archetype];
  if (!a || m.moveTimer > 0 || dist > a.range || !sees()) return false;
  const at = TELEGRAPHS[a.move].at === 'hero' ? hero : m;
  const cast = spawnTelegraph(game, a.move, { x: at.x, y: at.y, angle, source: m });
  m.moveTimer = cast ? a.cooldown : 0.3;
  m.angle = angle;
  return Boolean(cast);
}

// Uno stordimento ferma il lancio
export function onMobStunned(game, m) {
  if (m.cast) cancelCasts(game, m);
}
