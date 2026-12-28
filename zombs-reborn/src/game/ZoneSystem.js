import { ZONES, getChapter } from '../data/config.js';
import { PORTALS } from './Portals.js';
import { generateWorld } from './WorldSystem.js';
import { initSpawns } from './SpawnSystem.js';
import { freshCombatState, refreshHeroStats } from './HeroSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { saveGame } from './SaveSystem.js';
import { zoneLevels } from './DifficultySystem.js';
import { dropZoneEvent } from './ZoneEventState.js';
import { clearEffects } from './Effects.js';

export const getZone = (game) => ZONES[game.currentZone] || ZONES.lightshire;

export function canTravel(game, id) {
  const zone = ZONES[id];
  if (!zone) return false;
  const { unlock } = zone;
  // Basta un requisito: il livello, uno qualsiasi dei Boss indicati, o un Portale già scoperto laggiù
  return !unlock || game.hero.level >= unlock.level || [unlock.bestiary].flat().some((b) => (game.bestiary[b] || 0) > 0)
    || PORTALS.some((p) => p.zone === id && game.discoveredPortals?.includes(p.id));
}

// Carica la zona corrente: quella già visitata si riprende com'era, altrimenti si genera
export function loadZone(game) {
  const saved = game.zoneState[game.currentZone];
  game.chapter = getChapter(getZone(game).chapterId);
  if (saved) {
    Object.assign(game, saved);
    delete game.zoneState[game.currentZone];
    game.nodeGrid.rebuild(game.nodes);
    game.mobGrid.rebuild(game.mobs);
  } else {
    game.drops = [];
    generateWorld(game);
    initSpawns(game);
  }
}

// `viaGate`: si arriva accanto al varco di ritorno; `point`: davanti a un Portale scoperto (che vale da
// accesso); altrimenti nell'area sicura
export function travelTo(game, id, { viaGate = false, at: point = null } = {}) {
  if (id === game.currentZone || game.dungeon || game.hero.dead || !(point ? ZONES[id] : canTravel(game, id))) return false;
  // In squadra viaggia solo il Leader
  if (game.party && !game.party.mayTravel()) return false;
  dropZoneEvent(game);
  const from = game.currentZone;
  const { mobs, packs, nodes, drops, hero } = game;
  // I branchi in caccia tornano a casa: al rientro non devono stare addosso all'eroe
  for (const m of mobs) if (!m.dead && m.state === 'chase') m.state = 'return';
  game.zoneState[from] = { mobs, packs, nodes, drops };
  game.currentZone = id;
  loadZone(game);

  const zone = getZone(game);
  const at = point || (viaGate && zone.exits.find((e) => e.to === from)?.arrive) || zone.village;
  // Si attraversa il varco restando in sella
  Object.assign(hero, { ...freshCombatState(), mount: hero.mount, x: at.x, y: at.y, order: null, moveTarget: null, attackTarget: null });
  clearBuffs(game);
  refreshHeroStats(game);
  game.camera = { x: at.x, y: at.y };
  game.auto.goal = null;
  game.auto.retreating = false;
  game.panel = null;
  clearEffects(game);
  game.party?.afterTravel(at);
  game.onWorldChange();
  game.pushBanner('chapter', `LIVELLO CONSIGLIATO ${zoneLevels(game, zone).join('–')}`, zone.name.toUpperCase(), '', game.chapter.accent, 2600);
  game.sound.playDawn();
  saveGame(game);
  game.emitHud();
  return true;
}
