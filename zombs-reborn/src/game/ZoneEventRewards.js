// Premi degli Eventi di Zona: una volta ogni 10 minuti reali per regione e per account, come i Draghi.
// Cambiare eroe, scheda o stanza non azzera l'attesa. In squadra li chiama il client (`applyRewards`)
import { ZONES } from '../data/config.js';
import { ZONE_EVENTS, EVENT_REWARDS } from '../data/zoneEvents.js';
import { readAccount, updateAccount } from './AccountStore.js';
import { dragonClock, TOLERANCE } from './DragonRewards.js';
import { bountyGold } from './BountySystem.js';
import { emitCombatEvent } from './CombatEvents.js';
import { createItem, dropItem, rollRarity } from './LootSystem.js';
import { stampClass } from './ClassLoot.js';
import { addItem, grantRecycle, shouldAutoSalvage, withFragmentBonus } from './InventorySystem.js';
import { pushCurrency, pushItem } from './LootFeedSystem.js';
import { formatNumber } from '../core/format.js';
import { saveGame } from './SaveSystem.js';

// Secondi che mancano al prossimo premio della regione, mai più dell'attesa intera
export function zoneEventWait(zoneId, account = readAccount()) {
  const left = ((account?.events[zoneId] || 0) - dragonClock.now()) / 1000;
  return Math.max(0, Math.min(EVENT_REWARDS.wait, left));
}

export const waitMessage = (seconds) => `Premio di questa regione già riscosso (attesa ${Math.max(1, Math.ceil(seconds / 60))}m) — valido nelle altre regioni`;

// Segna l'attesa e accredita i Sigilli in una sola scrittura. false = già riscosso
export function claimZoneEvent(game, zoneId) {
  if (!Object.hasOwn(ZONES, zoneId)) return false;
  const account = updateAccount((a) => {
    if (zoneEventWait(zoneId, a) > TOLERANCE) return false;
    a.sigils += EVENT_REWARDS.sigils;
    a.events[zoneId] = dragonClock.now() + EVENT_REWARDS.wait * 1000;
    return true;
  });
  if (account) game.camp = account;
  return Boolean(account);
}

// Solo: stesso percorso di un drop raccolto; senza posto resta ai piedi dell'eroe
function deliverSolo(game, item, salvaged) {
  pushItem(game, item, { salvaged });
  if (!salvaged && !addItem(game, item)) dropItem(game, game.hero, item, { spread: 0 });
}

function eventItem(game, minRarity, level) {
  const at = Math.max(1, Math.min(game.hero.level, Math.floor(level) || 1));
  return stampClass(game, createItem(game, { rarity: rollRarity(minRarity, game.hero.stats.dropRate), level: at }), { own: true });
}

// `deliver(game, item, riciclato)` consegna l'oggetto del Rituale. Ritorna true se il premio è stato incassato
export function payZoneEvent(game, { zone, event, level }, deliver = deliverSolo) {
  const def = Object.hasOwn(ZONE_EVENTS, event) ? ZONE_EVENTS[event] : null;
  if (!def || !Object.hasOwn(ZONES, zone)) return false;
  if (!claimZoneEvent(game, zone)) {
    const account = readAccount();
    if (account) game.camp = account;
    game.pushToast(`${def.name}: evento completato`, account ? waitMessage(zoneEventWait(zone, account)) : 'Campo Base illeggibile: premio non riscosso', 7000);
    return false;
  }
  const gold = bountyGold(game) * EVENT_REWARDS.goldPoints;
  const fragments = withFragmentBonus(game, EVENT_REWARDS.fragments);
  game.gold += gold;
  game.fragments += fragments;
  pushCurrency(game, 'gold', gold);
  pushCurrency(game, 'fragments', fragments);
  const parts = [`+${formatNumber(gold)} Oro`, `+${fragments}◆`, `+${EVENT_REWARDS.sigils} Sigilli`];
  const minRarity = EVENT_REWARDS.item[event];
  if (minRarity) {
    const item = eventItem(game, minRarity, level);
    const salvaged = shouldAutoSalvage(game, item);
    if (salvaged) {
      const value = grantRecycle(game, item);
      pushCurrency(game, 'gold', value.gold);
      pushCurrency(game, 'fragments', value.fragments);
    }
    deliver(game, item, salvaged);
    parts.push(salvaged ? `${item.name} (riciclato)` : item.name);
  }
  game.sound.playUpgrade();
  game.pushToast(`${def.name}: evento completato`, parts.join(' • '), 6000);
  emitCombatEvent(game, 'zoneEvent', { event });
  saveGame(game);
  return true;
}
