import {
  ITEM_SLOTS, RARITIES, RARITY_ORDER, SLOT_STATS, ITEM_NAMES, ITEM_LEVEL_SCALING, QUEST_ITEMS,
} from '../data/config.js';
import { swapPop } from './gameUtils.js';
import { addFloatingText, spawnParticles } from './Effects.js';
import { addItem } from './InventorySystem.js';
import { needsQuestDrop, onQuestItem } from './QuestSystem.js';

const MAGNET_RANGE = 120;
const PICKUP_RANGE = 24;

export function createItem(game, { slot = null, rarity = 'common', level = 1 }) {
  const slotId = slot || ITEM_SLOTS[Math.floor(Math.random() * ITEM_SLOTS.length)].id;
  const rar = RARITIES[rarity];
  const scale = rar.mult * (1 + ITEM_LEVEL_SCALING * (level - 1));
  const stats = {};
  for (const [key, base] of Object.entries(SLOT_STATS[slotId])) {
    const value = base * scale * (0.9 + Math.random() * 0.2);
    // Il critico è una frazione e la velocità non scala con il livello
    if (key === 'crit') stats[key] = Math.round(base * rar.mult * 1000) / 1000;
    else if (key === 'speed') stats[key] = Math.round(base * rar.mult);
    else stats[key] = Math.max(1, Math.round(value));
  }
  return {
    uid: game.nextUid++,
    slot: slotId,
    rarity,
    level,
    name: ITEM_NAMES[slotId][RARITY_ORDER.indexOf(rarity)],
    stats,
  };
}

export function rollRarity(minRarity = 'common') {
  const pool = RARITY_ORDER.slice(RARITY_ORDER.indexOf(minRarity));
  let roll = Math.random() * pool.reduce((s, id) => s + RARITIES[id].weight, 0);
  for (const id of pool) {
    roll -= RARITIES[id].weight;
    if (roll <= 0) return id;
  }
  return pool[pool.length - 1];
}

function pushDrop(game, mob, data) {
  const a = Math.random() * Math.PI * 2;
  const r = 12 + Math.random() * 20;
  game.drops.push({ x: mob.x + Math.cos(a) * r, y: mob.y + Math.sin(a) * r, life: 90, ...data });
}

export function dropLoot(game, mob) {
  const { def } = mob;
  if (def.questDrop && needsQuestDrop(game, def.questDrop.id) && Math.random() < def.questDrop.chance) {
    pushDrop(game, mob, { kind: 'quest', id: def.questDrop.id, color: QUEST_ITEMS[def.questDrop.id].color });
  }
  if (Math.random() >= def.dropChance) return;
  for (let i = 0; i < (def.dropCount || 1); i++) {
    const item = createItem(game, { rarity: rollRarity(def.minRarity), level: def.level });
    pushDrop(game, mob, { kind: 'item', item, color: RARITIES[item.rarity].color });
  }
}

function collect(game, drop) {
  const hero = game.hero;
  if (drop.kind === 'quest') {
    addFloatingText(game, hero.x, hero.y - 34, `+1 ${QUEST_ITEMS[drop.id].name}`, drop.color);
    onQuestItem(game, drop.id);
  } else {
    addFloatingText(game, hero.x, hero.y - 34, drop.item.name, drop.color);
    addItem(game, drop.item);
  }
  spawnParticles(game, drop.x, drop.y, drop.color, 8);
  game.sound.playPlace();
}

export function updateDrops(game, dt) {
  const hero = game.hero;
  for (let i = game.drops.length - 1; i >= 0; i--) {
    const drop = game.drops[i];
    drop.life -= dt;
    const d = Math.hypot(hero.x - drop.x, hero.y - drop.y);
    if (!hero.dead && d < PICKUP_RANGE) {
      swapPop(game.drops, i);
      collect(game, drop);
      continue;
    }
    if (!hero.dead && d < MAGNET_RANGE) {
      const step = Math.min(d, 420 * dt);
      drop.x += ((hero.x - drop.x) / d) * step;
      drop.y += ((hero.y - drop.y) / d) * step;
    }
    if (drop.life <= 0) swapPop(game.drops, i);
  }
}
