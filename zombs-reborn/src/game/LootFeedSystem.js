// Righe del Loot Feed (`game.lootFeed`, mai salvate): valute accorpate, oggetti rari da soli
import { RARITY_ORDER } from '../data/config.js';
import { isUpgrade } from './InventorySystem.js';
import { noteLook } from './WardrobeSystem.js';

export const FEED = { rows: 5, merge: 2.5, ttl: 4.5, longTtl: 6.5 };

export const createLootFeed = () => ({ seq: 0, entries: [] });

function push(game, entry) {
  const feed = game.lootFeed;
  feed.entries.push({ id: ++feed.seq, age: 0, life: entry.ttl ?? FEED.ttl, held: false, ...entry });
  while (feed.entries.length > FEED.rows) {
    const i = feed.entries.findIndex((e) => !e.held);
    feed.entries.splice(Math.max(0, i), 1);
  }
}

// Stessa voce entro 2,5s: si aggiorna il totale invece di aggiungere una riga
function merge(game, kind, amount) {
  const prev = game.lootFeed.entries.find((e) => e.kind === kind && e.age <= FEED.merge);
  if (!prev) return false;
  prev.amount += amount;
  prev.age = 0;
  prev.life = FEED.ttl;
  return true;
}

export function pushCurrency(game, kind, amount) {
  if (amount > 0 && !merge(game, kind, amount)) push(game, { kind, amount });
}

export function pushItem(game, item, { salvaged = false } = {}) {
  game.party?.onItem(item, salvaged);
  noteLook(game, item);
  const rare = item.slot === 'relic' || item.setId || RARITY_ORDER.indexOf(item.rarity) >= RARITY_ORDER.indexOf('rare');
  if (!rare) {
    if (!merge(game, 'junk', 1)) push(game, { kind: 'junk', amount: 1 });
    return;
  }
  const big = Boolean(item.setId) || item.rarity === 'legendary' || item.slot === 'relic';
  push(game, {
    kind: 'item', uid: item.uid, name: item.name, rarity: item.rarity, salvaged,
    upgrade: !salvaged && item.slot !== 'relic' && isUpgrade(game, item), ttl: big ? FEED.longTtl : FEED.ttl,
  });
}

// Sotto il cursore la riga non sbiadisce
export function holdEntry(game, id, held) {
  const entry = game.lootFeed.entries.find((e) => e.id === id);
  if (entry) entry.held = held;
}

export function updateLootFeed(game, dt) {
  const { entries } = game.lootFeed;
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    e.age += dt;
    if (!e.held) e.life -= dt;
    if (e.life <= 0) entries.splice(i, 1);
  }
}
