// Barra Minaccia di zona: si riempie con uccisioni (Tormento) e Obelischi (anche Incubo).
// Piena, in Tormento, chiama il Cacciatore del Vuoto
import { WORLD_SIZE } from '../data/config.js';
import { THREAT, HUNTER, HUNTER_SETS, HUNTER_SET_CHANCE } from '../data/variants.js';
import { getZone } from './ZoneSystem.js';
import { getDifficulty, scaleMob, variantRng, zoneLevels } from './DifficultySystem.js';
import { createMob } from './SpawnSystem.js';
import { isInVillage } from './WorldSystem.js';
import { createStagger } from './StaggerSystem.js';

const DISTANCE = 420;

export const getThreat = (game) => game.threat[game.currentZone] || 0;
export const findHunter = (game) => game.mobs.find((m) => m.def.hunter && !m.dead) || null;

export function addThreat(game, amount) {
  if (game.dungeon || findHunter(game)) return;
  game.threat[game.currentZone] = Math.min(THREAT.max, getThreat(game) + amount);
}

export function threatFromKill(game, mob) {
  if (game.difficulty !== 'torment' || mob.def.hunter) return;
  addThreat(game, mob.def.isBoss ? THREAT.boss : mob.def.elite ? THREAT.elite : THREAT.kill);
}

export const resetThreat = (game) => { game.threat[game.currentZone] = 0; };

function spawnHunter(game) {
  const rand = variantRng(game);
  const [, top] = zoneLevels(game, getZone(game));
  const def = {
    ...scaleMob(HUNTER, top, getDifficulty(game)),
    setDrop: { setId: HUNTER_SETS[game.currentZone], chance: HUNTER_SET_CHANCE },
  };
  const angle = rand() * Math.PI * 2;
  const clamp = (v) => Math.max(100, Math.min(WORLD_SIZE - 100, v));
  const x = clamp(game.hero.x + Math.cos(angle) * DISTANCE);
  const y = clamp(game.hero.y + Math.sin(angle) * DISTANCE);
  // Branco fuori da `game.packs`: il Cacciatore non ricompare da solo
  const mob = createMob(def, { spawn: { id: HUNTER.id, respawn: 0 }, x, y, alive: 1 }, x, y);
  mob.stagger = createStagger();
  mob.state = 'chase';
  game.mobs.push(mob);
  game.pushBanner('boss', 'MINACCIA AL MASSIMO', 'IL CACCIATORE DEL VUOTO', 'Ti sta dando la caccia', null, 2800);
  game.sound.playRoar();
}

export function updateThreat(game) {
  if (game.dungeon || game.difficulty !== 'torment' || getThreat(game) < THREAT.max) return;
  if (game.hero.dead || isInVillage(game, game.hero.x, game.hero.y) || findHunter(game)) return;
  spawnHunter(game);
}
