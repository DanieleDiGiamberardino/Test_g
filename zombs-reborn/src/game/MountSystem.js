// Cavalcature: proprietà, sella, velocità. Nessuna casualità
import { ZONES } from '../data/config.js';
import { MOUNT, MOUNTS, MOUNT_BY_ID, LEGACY_UNLOCKS, LEGACY_HEROIC } from '../data/mounts.js';
import { readAccount, updateAccount } from './AccountStore.js';
import { canUseCamp } from './CampSystem.js';
import { addFloatingText } from './Effects.js';
import { saveGame } from './SaveSystem.js';

export const heroMounts = (game) => MOUNTS.filter((m) => game.camp?.mounts?.owned.includes(m.id)).map((m) => m.id);

// Ciò che un eroe aveva con le regole di prima della Stalla
export function legacyMounts({ level = 1, bestiary = {} }, unlocked = []) {
  const slain = (id) => bestiary[id] > 0;
  const heroic = level >= LEGACY_HEROIC.level || slain(LEGACY_HEROIC.bestiary);
  return Object.entries(LEGACY_UNLOCKS).filter(([, u]) => level >= u.level || slain(u.bestiary)
    || unlocked.includes(u.difficulty) || (u.difficulty === 'heroic' && heroic)).map(([id]) => id);
}

// Una volta per account, all'avvio: nessuno perde un destriero che montava. Un account vecchio importato la ripete
export function seedMounts(profiles) {
  if (readAccount()?.mounts.seeded) return;
  updateAccount((a) => {
    a.mounts.owned = [...new Set([...a.mounts.owned, ...profiles.flatMap((p) => legacyMounts(p, a.unlocked))])];
    a.mounts.seeded = true;
  });
}

// La scelta è per eroe (slot); senza scelta vale il più veloce
export function selectedMount(game) {
  const owned = heroMounts(game);
  const chosen = game.camp?.mounts?.selected?.[game.saveSlot];
  return owned.includes(chosen) ? chosen : owned.at(-1) || null;
}

export function selectMount(game, id) {
  if (!heroMounts(game).includes(id)) return false;
  const account = updateAccount((a) => { a.mounts.selected[game.saveSlot] = id; });
  if (!account) return false;
  game.camp = account;
  if (game.hero.mount) game.hero.mount = id;
  game.sound.playPlace();
  game.emitHud();
  return true;
}

// Il requisito lo soddisfa l'eroe che compra
export function mountReady(game, { need }) {
  const tests = [game.hero.level >= need.level, game.bestiary[need.bestiary] > 0];
  return need.any ? tests.some(Boolean) : tests.every(Boolean);
}

export const canBuyMount = (game, mount) => mountReady(game, mount) && game.gold >= mount.gold && game.camp.sigils >= mount.sigils;

export function buyMount(game, id) {
  const mount = MOUNT_BY_ID[id];
  if (!mount || !canUseCamp(game) || heroMounts(game).includes(id) || !canBuyMount(game, mount)) return false;
  // Si ricontrolla sulla copia appena letta: un'altra scheda può averlo comprato o aver speso i Sigilli
  const account = updateAccount((a) => {
    if (a.mounts.owned.includes(id) || a.sigils < mount.sigils) return false;
    a.sigils -= mount.sigils;
    a.mounts.owned.push(id);
    a.mounts.selected[game.saveSlot] = id;
    return true;
  });
  if (!account) return false;
  game.camp = account;
  game.gold -= mount.gold;
  game.pushToast(mount.name, 'È tuo: premi H per montare');
  game.sound.playUpgrade();
  saveGame(game);
  game.emitHud();
  return true;
}

export const dismount = (game) => { game.hero.mount = null; };

const refusal = (game) => {
  const { hero } = game;
  if (game.dungeon) return 'Niente destrieri nelle spedizioni';
  if (hero.mountLock > 0) return 'Sei in combattimento';
  return null;
};

// `H`: scendere si può sempre, risalire senza ricariche quando non si è sotto tiro
export function toggleMount(game) {
  const { hero } = game;
  if (hero.dead || game.isBlocked()) return false;
  if (hero.mount) {
    dismount(game);
  } else {
    const id = selectedMount(game);
    const reason = refusal(game) || (id ? null : 'Nessun destriero: passa dalla Stalla');
    if (reason) {
      addFloatingText(game, hero.x, hero.y - 46, reason, '#fca5a5', 1.2);
      return false;
    }
    // Salendo si lascia il bersaglio, o il primo attacco farebbe subito scendere
    Object.assign(hero, { mount: id, attackTarget: null, parry: null, charge: null });
    if (hero.order?.kind === 'attack') hero.order = null;
  }
  game.sound.playPlace();
  game.emitHud();
  return true;
}

function nearSegment(x, y, [ax, ay], [bx, by], reach) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= reach * reach;
}

export function onRoad(zoneId, x, y) {
  const zone = ZONES[zoneId] || ZONES.lightshire;
  return [...zone.roads, ...(zone.trails || []), ...(zone.gateTrails || [])]
    .some((line) => line.some((p, i) => i > 0 && nearSegment(x, y, line[i - 1], p, MOUNT.roadHalf)));
}

// Velocità di passo dell'eroe: la usano simulazione e predizione, che devono coincidere
export function moveSpeed(game, hero = game.hero) {
  const base = hero.stats.speed;
  if (!hero.mount || game.dungeon) return base;
  const { road, offRoad } = MOUNT_BY_ID[hero.mount] || MOUNTS[0];
  return base * (onRoad(game.currentZone, hero.x, hero.y) ? road : offRoad);
}
