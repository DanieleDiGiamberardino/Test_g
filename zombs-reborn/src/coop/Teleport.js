// TP sull'alleato (Campagna): arrivo a 80 px senza incastrarsi, ricarica, invulnerabilità fino alla prima azione manuale
import { TEAM_TP } from '../data/config.js';
import { resolveCollisions } from '../game/WorldSystem.js';
import { addRing } from '../game/Effects.js';
import { holdAuto } from '../game/AutoPilot.js';

const STRIKES = ['CAST_SKILL', 'CAST_COMBO', 'PARRY', 'BASIC_TARGET', 'DODGE'];

export const teleportWait = (game, ctx) => Math.max(0, (ctx.tpReady || 0) - game.time);

// Il primo punto attorno al bersaglio che le collisioni non spostano
function landing(game, hero, target) {
  let fallback = null;
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 4;
    const spot = { x: target.x + Math.cos(angle) * TEAM_TP.distance, y: target.y + Math.sin(angle) * TEAM_TP.distance };
    const probe = { x: spot.x, y: spot.y, radius: hero.radius };
    resolveCollisions(game, probe);
    if (Math.hypot(probe.x - spot.x, probe.y - spot.y) < 1) return spot;
    fallback ||= { x: probe.x, y: probe.y };
  }
  return fallback;
}

export function teleport(game, ctx, targetId) {
  const target = game.party.members.get(targetId);
  if (game.dungeon || !target || target === ctx || !target.connected) return false;
  if (ctx.down || target.down || ctx.hero.dead || target.hero.dead || teleportWait(game, ctx) > 0) return false;
  const { hero } = ctx;
  const spot = landing(game, hero, target.hero);
  Object.assign(hero, { x: spot.x, y: spot.y, order: null, moveTarget: null, attackTarget: null, dash: null, dodge: null, guard: TEAM_TP.guard });
  ctx.tpReady = game.time + TEAM_TP.cooldown;
  ctx.tpGuard = true;
  game.party.lag.drop(ctx.id);
  holdAuto(game);
  addRing(game, spot.x, spot.y, 50, '#38bdf8', 0.5);
  return true;
}

// La protezione del TP finisce col primo attacco, skill o passo comandati a mano
export function endTeleportGuard(ctx) {
  if (!ctx.tpGuard) return;
  ctx.tpGuard = false;
  ctx.hero.guard = 0;
}

export function onManualCommand(ctx, type, payload) {
  if (STRIKES.includes(type) || (type === 'MOVE_VEC' && Math.hypot(payload.x || 0, payload.y || 0) > 0.1)) endTeleportGuard(ctx);
}
