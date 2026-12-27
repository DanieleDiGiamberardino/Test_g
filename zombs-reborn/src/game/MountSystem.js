// Cavalcature: proprietà, sella, velocità. Nessuna casualità
import { ZONES } from '../data/config.js';
import { MOUNT, MOUNTS, MOUNT_BY_ID } from '../data/mounts.js';
import { updateAccount } from './AccountStore.js';
import { addFloatingText } from './Effects.js';
import { saveGame } from './SaveSystem.js';

// Quelli registrati sull'account più quelli che questo profilo sblocca da sé
export function ownedMounts({ level = 1, bestiary = {}, account = null }) {
  const saved = account?.mounts?.owned || [];
  return MOUNTS.filter((m) => saved.includes(m.id) || (m.level && level >= m.level)
    || (m.bestiary && bestiary[m.bestiary] > 0) || (m.difficulty && account?.unlocked?.includes(m.difficulty))).map((m) => m.id);
}

export const heroMounts = (game) => ownedMounts({ level: game.hero.level, bestiary: game.bestiary, account: game.camp });

// Scrive sull'account le cavalcature nuove, così valgono per ogni eroe
export function recordMounts(profile) {
  const known = profile.account?.mounts?.owned || [];
  const fresh = ownedMounts(profile).filter((id) => !known.includes(id));
  if (!fresh.length) return null;
  return updateAccount((a) => { a.mounts.owned = [...new Set([...a.mounts.owned, ...fresh])]; });
}

// La scelta è per eroe (slot); senza scelta vale la prima posseduta
export function selectedMount(game) {
  const owned = heroMounts(game);
  const chosen = game.camp?.mounts?.selected?.[game.saveSlot];
  return owned.includes(chosen) ? chosen : owned[0] || null;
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

export function buyMount(game, id) {
  const mount = MOUNT_BY_ID[id];
  if (!mount?.price || heroMounts(game).includes(id) || game.gold < mount.price) return false;
  const account = updateAccount((a) => {
    a.mounts.owned = [...new Set([...a.mounts.owned, id])];
    a.mounts.selected[game.saveSlot] = id;
  });
  if (!account) return false;
  game.camp = account;
  game.gold -= mount.price;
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
    const reason = refusal(game) || (id ? null : 'Nessun destriero: passa dal Falò');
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
  return base * (onRoad(game.currentZone, hero.x, hero.y) ? MOUNT.road : MOUNT.offRoad);
}
