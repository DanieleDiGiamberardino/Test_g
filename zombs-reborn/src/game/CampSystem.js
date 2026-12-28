// Campo Base: apertura delle stazioni, potenziamenti condivisi e Calore del Falò. Nessuna casualità
import { STATIONS, FACILITIES, STATION_COSTS, WARMTH } from '../data/camp.js';
import { STATION_MAX, updateAccount } from './AccountStore.js';
import { getZone } from './ZoneSystem.js';
import { canOpenStash } from './StashSystem.js';
import { refreshHeroStats } from './HeroStats.js';
import { saveGame } from './SaveSystem.js';

// Come il Baule: solo nell'area sicura, fuori dalle spedizioni
export const canUseCamp = canOpenStash;

export const stationLevel = (game, id) => game.camp?.stations[id] || 1;
export const upgradeCost = (game, id) => STATION_COSTS[stationLevel(game, id) - 1] || null;

export const canUpgradeStation = (game, id) => {
  const cost = upgradeCost(game, id);
  return Boolean(cost) && stationLevel(game, id) < STATION_MAX && game.gold >= cost.gold && game.camp.sigils >= cost.sigils;
};

export const warmthBonus = (level) => ({ xpPct: WARMTH.xpPct[level - 1], goldPct: WARMTH.goldPct[level - 1] });

export function applyWarmth(game) {
  const cold = !(game.warmth > 0);
  // Il rinnovo continuo accanto al fuoco non riempie lo schermo di avvisi
  const stale = cold || game.warmth < WARMTH.duration - 30;
  game.warmth = WARMTH.duration;
  if (cold) refreshHeroStats(game);
  if (!stale) return;
  const { xpPct, goldPct } = warmthBonus(stationLevel(game, 'fire'));
  game.pushToast(cold ? 'Calore del Falò' : 'Calore rinnovato', `+${Math.round(xpPct * 100)}% XP • +${Math.round(goldPct * 1000) / 10}% Oro`, 2200);
  game.sound.playPlace();
}

export function updateCamp(game, dt) {
  if (!canUseCamp(game)) {
    game.fireTimer = 0;
    if (game.panel === 'camp') game.panel = null;
    // Il calore si consuma solo fuori dal villaggio
    if (game.warmth > 0 && !game.hero.dead) {
      game.warmth = Math.max(0, game.warmth - dt);
      if (!game.warmth) refreshHeroStats(game);
    }
    return;
  }
  const fire = getZone(game).camp.fire;
  const near = Math.hypot(game.hero.x - fire.x, game.hero.y - fire.y) <= WARMTH.radius;
  game.fireTimer = near ? (game.fireTimer || 0) + dt : 0;
  if (game.fireTimer >= WARMTH.linger) applyWarmth(game);
}

export function openStation(game, id) {
  if (!(STATIONS[id] || FACILITIES[id]) || !canUseCamp(game)) return false;
  if (id === 'fire') applyWarmth(game);
  game.panel = 'camp';
  game.campTab = id;
  game.overlay = null;
  game.batch = null;
  game.emitHud();
  return true;
}

export function upgradeStation(game, id) {
  if (!canUseCamp(game) || !canUpgradeStation(game, id)) return false;
  const level = stationLevel(game, id);
  const cost = upgradeCost(game, id);
  // Si ricontrolla sulla copia appena letta: un'altra scheda può aver speso i Sigilli
  const account = updateAccount((a) => {
    if (a.stations[id] !== level || a.sigils < cost.sigils) return false;
    a.sigils -= cost.sigils;
    a.stations[id] += 1;
    return true;
  });
  if (!account) return false;
  game.camp = account;
  game.gold -= cost.gold;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  game.pushToast(STATIONS[id].name, `Potenziata al Lv. ${level + 1}`);
  saveGame(game);
  game.emitHud();
  return true;
}
