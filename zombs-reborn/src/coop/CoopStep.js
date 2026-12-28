// Un passo della simulazione di squadra: stesso ordine di `Game.update`, con ogni eroe al suo turno
import { updateDummy } from '../game/DummySystem.js';
import { processCommands } from '../game/CommandQueue.js';
import { updateOrder } from '../game/InteractionSystem.js';
import { updateAutoPilot, holdAuto } from '../game/AutoPilot.js';
import { updateManualAutoCast } from '../game/ManualAutoCast.js';
import { updateHero } from '../game/HeroSystem.js';
import { updateBuffs } from '../game/BuffSystem.js';
import { updateCamp } from '../game/CampSystem.js';
import { discoverPortals } from '../game/PortalSystem.js';
import { trackHero } from '../game/HeroTrack.js';
import { updateMob, isHeroSafe } from '../game/MobAI.js';
import { updateBlasts } from '../game/MobAttacks.js';
import { updateProjectiles, updateAreas } from '../game/ProjectileSystem.js';
import { updateStatusEffects } from '../game/CombatEffects.js';
import { updateDrops } from '../game/LootSystem.js';
import { updateSpawns } from '../game/SpawnSystem.js';
import { updateThreat } from '../game/ThreatSystem.js';
import { updateZoneEvent } from '../game/ZoneEventSystem.js';
import { updateEffects } from '../game/Effects.js';
import { refreshHeroStats } from '../game/HeroStats.js';
import { pickTarget, updateFixate } from './Aggro.js';
import { crawl, updateRevive } from './Revive.js';
import { updateCoopDungeon } from './CoopDungeon.js';
import { syncFor, contentLevel } from './LevelSync.js';
import { scaleMobs } from './Scaling.js';
import { endTeleportGuard } from './Teleport.js';

// Ricalcola il Level Sync quando cambia il contenuto, conservando le quote di HP
function updateSync(game) {
  const { party } = game;
  const leader = party.members.get(party.leaderId);
  if (!leader) return;
  party.content = party.runAs(leader.id, () => contentLevel(game, game.hero, party.content));
  for (const ctx of party.members.values()) {
    const { classId, level } = ctx.hero;
    const key = `${party.content}|${level}`;
    if (ctx.syncKey === key) continue;
    ctx.syncKey = key;
    ctx.sync = party.size > 1 ? syncFor(classId, level, party.content) : null;
    party.runAs(ctx.id, () => {
      const pct = game.hero.hp / game.hero.stats.maxHp;
      refreshHeroStats(game);
      game.hero.hp = game.hero.stats.maxHp * pct;
    });
  }
}

function stepHero(game, ctx, dt) {
  if (ctx.down) {
    crawl(game, ctx, dt);
    return;
  }
  if (game.dungeon) game.auto.enabled = false;
  if (Object.values(game.keys).some(Boolean)) {
    ctx.idleSince = game.time;
    endTeleportGuard(ctx);
    game.lastManualInput = game.time;
    holdAuto(game);
  }
  updateOrder(game);
  updateAutoPilot(game, dt);
  updateManualAutoCast(game, dt);
  updateHero(game, dt);
  updateBuffs(game, dt);
  updateCamp(game, dt);
  discoverPortals(game);
  trackHero(game, dt);
}

function stepMobs(game, dt) {
  const { party } = game;
  const candidates = party.alive();
  for (const m of game.mobs) {
    if (m.dead) continue;
    updateFixate(m, dt);
    const id = pickTarget(m, candidates) ?? party.leaderId;
    party.runAs(id, () => updateMob(game, m, dt, !candidates.length || isHeroSafe(game)));
  }
}

// Ogni entità ha un numero stabile: serve agli snapshot
export function assignIds(game) {
  for (const list of [game.mobs, game.projectiles, game.areas, game.dungeon?.shots || game.shots, game.dungeon?.telegraphs || []]) {
    for (const o of list) o.id ??= (game.nextEntityId = (game.nextEntityId || 0) + 1);
  }
}

export function stepCoop(game, dt) {
  const { party } = game;
  if (!party.size) return;
  game.tick += 1;
  game.time += dt;
  const lead = party.leaderId;
  party.runAs(lead, () => updateDummy(game, dt));
  scaleMobs(game, game.dungeon ? game.dungeon.partySize : (game.scaledSize = party.size));
  game.mobGrid.rebuild(game.mobs);
  processCommands(game);
  for (const ctx of [...party.members.values()]) {
    if (ctx.connected) party.runAs(ctx.id, () => stepHero(game, ctx, dt));
  }
  updateSync(game);
  // Ciò che producono i nemici non è di nessun eroe: resta a piena intensità
  party.hostile = true;
  stepMobs(game, dt);
  party.runAs(lead, () => {
    updateBlasts(game, dt);
    party.tagFx();
    party.hostile = false;
    updateProjectiles(game, dt);
    updateAreas(game, dt);
    updateStatusEffects(game, dt);
  });
  party.eachAlive(() => updateDrops(game, dt));
  if (game.dungeon) updateCoopDungeon(game, dt);
  else {
    party.runAs(lead, () => {
      updateSpawns(game, dt);
      updateThreat(game);
      updateZoneEvent(game, dt);
    });
  }
  updateRevive(game, dt);
  party.lag.flush(game);
  party.runAs(lead, () => updateEffects(game, dt));
  assignIds(game);
}
