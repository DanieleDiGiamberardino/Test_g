import {
  GEAR_SLOTS, RARITIES, RARITY_ORDER, SLOT_STATS, ITEM_NAMES, ITEM_LEVEL_SCALING, QUEST_ITEMS,
  BASE_ROLL, ITEM_SETS, DROP_LIFE, PRECIOUS_DROP_LIFE, endgameScale, getClass, AFFIXES,
} from '../data/config.js';
import { swapPop } from './gameUtils.js';
import { formatNumber } from '../core/format.js';
import { rollAffixes } from './AffixSystem.js';
import { addFloatingText, spawnParticles } from './Effects.js';
import { addItem, canAcceptItem, isProtected, shouldAutoSalvage, grantRecycle } from './InventorySystem.js';
import { needsQuestDrop, onQuestItem } from './QuestSystem.js';
import { pushItem, pushCurrency } from './LootFeedSystem.js';

const MAGNET_RANGE = 120;
const PICKUP_RANGE = 24;

export const isJackpot = (item) => item.rarity === 'legendary' || Boolean(item.setId);

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

export function createItem(game, { slot = null, rarity = 'common', level = 1, setId = null, fromDungeon = false }) {
  const set = setId ? ITEM_SETS[setId] : null;
  const slotId = slot || pickRandom(set ? Object.keys(set.pieces) : GEAR_SLOTS.map((s) => s.id));
  if (set) rarity = set.rarity;
  const rar = RARITIES[rarity];
  const scale = rar.mult * (1 + ITEM_LEVEL_SCALING * (level - 1));
  const stats = {};
  for (const [key, base] of Object.entries(SLOT_STATS[slotId])) {
    const growth = key === 'hp' || key === 'attack' ? endgameScale(level) : 1;
    const value = base * scale * growth * (BASE_ROLL.min + Math.random() * BASE_ROLL.spread);
    // Il critico è una frazione e la velocità non scala con il livello
    if (key === 'crit') stats[key] = Math.round(base * rar.mult * 1000) / 1000;
    else if (key === 'speed') stats[key] = Math.round(base * rar.mult);
    else stats[key] = Math.max(1, Math.round(value));
  }
  const cls = getClass(game.hero?.classId);
  const names = (slotId === 'weapon' && cls.weaponNames) || ITEM_NAMES[slotId];
  const affixes = rollAffixes(rar.affixes, rarity, fromDungeon);
  // La classe che l'ha trovato serve al badge del Baule sugli affissi +Skill
  const hasSkill = affixes.some((a) => AFFIXES[a.key].skill);
  return {
    uid: game.nextUid++,
    slot: slotId,
    rarity,
    level,
    name: set ? set.pieces[slotId] : names[RARITY_ORDER.indexOf(rarity)],
    stats,
    affixes,
    ...(hasSkill ? { originClass: cls.id } : {}),
    locked: false,
    ...(fromDungeon ? { fromDungeon: true } : {}),
    ...(set ? { setId } : {}),
  };
}

// Il Magic Find aumenta il peso delle rarità da Raro in su
export function rollRarity(minRarity = 'common', magicFind = 0, mults = null) {
  const pool = RARITY_ORDER.slice(RARITY_ORDER.indexOf(minRarity));
  const weight = (id) => RARITIES[id].weight * (RARITY_ORDER.indexOf(id) >= 2 ? 1 + magicFind : 1) * (mults?.[id] || 1);
  let roll = Math.random() * pool.reduce((s, id) => s + weight(id), 0);
  for (const id of pool) {
    roll -= weight(id);
    if (roll <= 0) return id;
  }
  return pool[pool.length - 1];
}

function pushDrop(game, pos, data, spread = 20) {
  const a = Math.random() * Math.PI * 2;
  const r = spread ? 12 + Math.random() * spread : 0;
  game.drops.push({ x: pos.x + Math.cos(a) * r, y: pos.y + Math.sin(a) * r, life: DROP_LIFE, ...data });
}

export function dropItem(game, pos, item, { spread = 20, silent = false } = {}) {
  const precious = isProtected(item);
  pushDrop(game, pos, {
    kind: 'item',
    item,
    color: RARITIES[item.rarity].color,
    ...(precious ? { life: PRECIOUS_DROP_LIFE } : {}),
  }, spread);
  if (silent) return;
  if (isJackpot(item)) game.sound.playLegendaryDrop();
  else if (precious) game.sound.playRareDrop();
}

// Prima i pezzi del set che il giocatore non possiede ancora
export function pickSetSlot(game, setId, level = 0) {
  const slots = Object.keys(ITEM_SETS[setId].pieces);
  const owned = [...game.inventory, ...Object.values(game.equipped), ...game.drops.map((d) => d.item)];
  // Un pezzo di livello più basso conta come mancante: la spedizione più alta lo migliora
  const missing = slots.filter((slot) => !owned.some((i) => i?.setId === setId && i.slot === slot && i.level >= level));
  return pickRandom(missing.length ? missing : slots);
}

export function dropLoot(game, mob) {
  const { def } = mob;
  if (def.questDrop && needsQuestDrop(game, def.questDrop.id) && Math.random() < def.questDrop.chance) {
    pushDrop(game, mob, { kind: 'quest', id: def.questDrop.id, color: QUEST_ITEMS[def.questDrop.id].color });
  }
  const { dropRate } = game.hero.stats;
  if (def.setDrop && Math.random() < def.setDrop.chance * (def.setMult || 1) * (1 + dropRate)) {
    const { setId } = def.setDrop;
    dropItem(game, mob, createItem(game, { slot: pickSetSlot(game, setId), level: def.level, setId }));
  }
  if (Math.random() >= def.dropChance * (1 + dropRate)) return;
  for (let i = 0; i < (def.dropCount || 1); i++) {
    dropItem(game, mob, createItem(game, { rarity: rollRarity(def.minRarity, dropRate, def.rarityMult), level: def.level }));
  }
}

// Zaino pieno di oggetti protetti: il drop resta a terra
export function canCollect(game, drop) {
  if (drop.kind === 'quest') return true;
  return shouldAutoSalvage(game, drop.item) || canAcceptItem(game, drop.item);
}

function collect(game, drop) {
  const hero = game.hero;
  if (drop.kind === 'quest') {
    addFloatingText(game, hero.x, hero.y - 34, `+1 ${QUEST_ITEMS[drop.id].name}`, drop.color);
    onQuestItem(game, drop.id);
  } else if (drop.item.slot === 'relic') {
    addFloatingText(game, hero.x, hero.y - 34, drop.item.name, drop.color, 1.8);
    pushItem(game, drop.item);
    addItem(game, drop.item);
  } else if (shouldAutoSalvage(game, drop.item)) {
    const { gold, fragments } = grantRecycle(game, drop.item);
    pushItem(game, drop.item, { salvaged: true });
    pushCurrency(game, 'gold', gold);
    pushCurrency(game, 'fragments', fragments);
    addFloatingText(game, hero.x, hero.y - 34, `Riciclato +${formatNumber(gold)}G +${formatNumber(fragments)}◆`, '#c084fc');
  } else {
    addFloatingText(game, hero.x, hero.y - 34, drop.item.name, drop.color);
    pushItem(game, drop.item);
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
    const near = !hero.dead && d < MAGNET_RANGE && canCollect(game, drop);
    if (!near && !hero.dead && d < PICKUP_RANGE && !drop.warned) {
      drop.warned = true;
      addFloatingText(game, hero.x, hero.y - 34, 'Zaino pieno!', '#f87171', 1.8);
    }
    if (near && d < PICKUP_RANGE) {
      swapPop(game.drops, i);
      collect(game, drop);
      continue;
    }
    if (near) {
      const step = Math.min(d, 420 * dt);
      drop.x += ((hero.x - drop.x) / d) * step;
      drop.y += ((hero.y - drop.y) / d) * step;
    }
    if (drop.life <= 0) swapPop(game.drops, i);
  }
}
