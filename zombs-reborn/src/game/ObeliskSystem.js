// Obelischi Corrotti di Incubo e Tormento: potenziano i nemici vicini finché sono integri
import { OBELISK } from '../data/variants.js';
import { ENEMY_TYPES } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { getDifficulty, scaleMob, variantRng, areaLevels } from './DifficultySystem.js';
import { createMob } from './SpawnSystem.js';
import { withFragmentBonus } from './InventorySystem.js';
import { pushCurrency } from './LootFeedSystem.js';
import { addFloatingText, addRing, spawnParticles } from './Effects.js';
import { emitCombatEvent } from './CombatEvents.js';

export function spawnObelisk(game, pack) {
  const [, top] = areaLevels(game, pack.spawn.ref);
  const def = { ...scaleMob(OBELISK.def, top, getDifficulty(game)), buffRadius: OBELISK.buffRadius, fragments: OBELISK.fragments };
  const mob = createMob(def, pack, pack.x, pack.y);
  pack.alive += 1;
  game.mobs.push(mob);
}

// Nelle tane esterne più lontane dall'area sicura
export function initObelisks(game) {
  if (!getDifficulty(game).obelisks) return;
  const zone = getZone(game);
  const far = (s) => Math.hypot(s.x - zone.village.x, s.y - zone.village.y);
  const rand = variantRng(game);
  const spots = zone.spawns.filter((s) => !ENEMY_TYPES[s.type].isBoss).sort((a, b) => far(b) - far(a)).slice(0, OBELISK.perZone);
  for (const ref of spots) {
    const a = rand() * Math.PI * 2;
    const spawn = { id: `obelisk_${ref.id}`, respawn: OBELISK.respawn, obelisk: true, ref };
    const pack = { spawn, x: ref.x + Math.cos(a) * ref.radius * 0.35, y: ref.y + Math.sin(a) * ref.radius * 0.35, alive: 0, timer: 0 };
    game.packs.push(pack);
    spawnObelisk(game, pack);
  }
}

export const obeliskNear = (game, m) => game.mobs.some((o) => o.def.obelisk && !o.dead && o !== m
  && Math.hypot(o.x - m.x, o.y - m.y) <= o.def.buffRadius);

export function destroyObelisk(game, m) {
  const fragments = withFragmentBonus(game, m.def.fragments);
  game.fragments += fragments;
  pushCurrency(game, 'fragments', fragments);
  addFloatingText(game, m.x, m.y - 30, `OBELISCO DISTRUTTO +${fragments}◆`, '#f43f5e', 1.6);
  addRing(game, m.x, m.y, m.def.buffRadius, '#f43f5e', 0.6);
  spawnParticles(game, m.x, m.y, '#f43f5e', 24);
  game.sound.playExplosion();
  emitCombatEvent(game, 'obelisk', { mob: m });
}
