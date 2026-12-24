import { QUEST_CHAIN, QUEST_ITEMS, ZONE, getRepeatableQuest } from '../data/config.js';
import { gainXp } from './HeroSystem.js';
import { createItem, dropItem } from './LootSystem.js';
import { addItem } from './InventorySystem.js';
import { saveGame } from './SaveSystem.js';

export function getActiveQuest(game) {
  return QUEST_CHAIN[game.quest.index] || getRepeatableQuest(game.quest.index - QUEST_CHAIN.length);
}

// Tipo di nemico che fa avanzare la quest attiva
export function getQuestMobType(game) {
  const q = getActiveQuest(game);
  return q.type === 'collect' ? QUEST_ITEMS[q.target].from : q.target;
}

export function getQuestSpawn(game) {
  const type = getQuestMobType(game);
  const spawns = ZONE.spawns.filter((s) => s.type === type);
  const hero = game.hero;
  return spawns.sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y))[0];
}

export function needsQuestDrop(game, itemId) {
  const q = getActiveQuest(game);
  if (q.type !== 'collect' || q.target !== itemId) return false;
  const onGround = game.drops.filter((d) => d.kind === 'quest' && d.id === itemId).length;
  return game.quest.progress + onGround < q.count;
}

function complete(game, q) {
  const { xp, gold, item } = q.rewards;
  game.quest.index += 1;
  game.quest.progress = 0;
  game.gold += gold;
  const reward = createItem(game, { ...item, level: game.hero.level });
  // Zaino pieno di oggetti protetti: la ricompensa resta ai piedi dell'eroe
  if (!addItem(game, reward)) dropItem(game, game.hero, reward, { spread: 0 });
  game.sound.playDawn();
  game.pushBanner('dawn', 'QUEST COMPLETATA', q.title.toUpperCase(), `+${xp} XP • +${gold} Oro • ${reward.name}`, null, 3400);
  gainXp(game, xp);
  saveGame(game);
}

function advance(game, q) {
  game.quest.progress += 1;
  if (game.quest.progress >= q.count) complete(game, q);
  game.emitHud();
}

export function onMobKilled(game, type) {
  const q = getActiveQuest(game);
  if (q.type === 'kill' && q.target === type) advance(game, q);
}

export function onQuestItem(game, itemId) {
  const q = getActiveQuest(game);
  if (q.type === 'collect' && q.target === itemId) advance(game, q);
}
