// Scoperta dei Portali esplorando e teletrasporto rapido tra quelli scoperti
import { PORTAL_BY_ID } from './Portals.js';
import { getZone, travelTo } from './ZoneSystem.js';
import { resolveCollisions } from './WorldSystem.js';
import { freshCombatState } from './HeroSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { saveGame } from './SaveSystem.js';
import { spawnFx } from './VisualFx.js';

export const DISCOVER_RADIUS = 160;
// Si compare davanti all'arco, non dentro
const ARRIVAL_OFFSET = 64;

export const hasPortal = (game, id) => game.discoveredPortals.includes(id);

// Aggiunge il Portale all'eroe attivo; false se lo conosceva già
export function unlockPortal(game, id) {
  const portal = PORTAL_BY_ID[id];
  if (!portal || hasPortal(game, id)) return false;
  game.discoveredPortals = [...game.discoveredPortals, id];
  game.pushToast(`PORTALE SCOPERTO: ${portal.name}`, 'Ora puoi teletrasportarti qui dalla Mappa [N]');
  game.sound.playUpgrade();
  spawnFx(game, 'quest', portal.x, portal.y);
  saveGame(game);
  game.emitHud();
  return true;
}

// Passo di simulazione: chi arriva vicino scopre. In squadra vale per tutti i presenti
export function discoverPortals(game) {
  if (game.dungeon || game.hero.dead) return;
  for (const portal of getZone(game).waypoints) {
    if (Math.hypot(game.hero.x - portal.x, game.hero.y - portal.y) > DISCOVER_RADIUS) continue;
    if (game.party) game.party.onPortal(portal.id);
    else unlockPortal(game, portal.id);
  }
}

// Spostamento dentro la zona corrente: mob e loot restano dove sono
function relocate(game, at) {
  Object.assign(game.hero, { ...freshCombatState(), x: at.x, y: at.y, order: null, moveTarget: null, attackTarget: null });
  clearBuffs(game);
  game.camera = { x: at.x, y: at.y };
  game.auto.goal = null;
  game.auto.retreating = false;
  game.panel = null;
  game.party?.afterTravel(at, { sameZone: true });
  game.emitHud();
}

export function teleportToPortal(game, id) {
  const portal = PORTAL_BY_ID[id];
  if (!portal || !hasPortal(game, id) || game.dungeon || game.hero.dead) return false;
  if (game.party && !game.party.mayTravel()) return false;
  const at = { x: portal.x, y: portal.y + ARRIVAL_OFFSET, radius: game.hero.radius };
  if (portal.zone !== game.currentZone) return travelTo(game, portal.zone, { at });
  resolveCollisions(game, at);
  relocate(game, at);
  game.sound.playDawn();
  return true;
}
