import { QUEST_CHAIN, QUEST_ITEMS, ZONES, ENEMY_TYPES, getRepeatableQuest } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { gainXp } from './HeroSystem.js';
import { createItem, dropItem } from './LootSystem.js';
import { addItem } from './InventorySystem.js';
import { saveGame } from './SaveSystem.js';
import { spawnFx } from './VisualFx.js';

export function getActiveQuest(game) {
  return QUEST_CHAIN[game.quest.index] || getRepeatableQuest(game.quest.index - QUEST_CHAIN.length, game.quest.level);
}

const spawnsOf = (type) => Object.values(ZONES).flatMap((z) => z.spawns.filter((s) => s.type === type));
const minLevel = (type) => Math.min(...spawnsOf(type).map((s) => s.levels?.[0] ?? ENEMY_TYPES[type].level));

// Per la quest multipla: il bersaglio ancora aperto più forte che l'eroe può affrontare
function multiTarget(game, q) {
  const open = Object.keys(q.targets).filter((t) => (game.quest.counts?.[t] || 0) < q.targets[t]);
  // Niente di affrontabile: nessun bersaglio, così l'AFK non va a morire dai più forti
  return open.filter((t) => minLevel(t) <= game.hero.level).at(-1) || null;
}

// Tipo di nemico che fa avanzare la quest attiva (null per visita e livello)
export function getQuestMobType(game) {
  const q = getActiveQuest(game);
  if (q.type === 'collect') return QUEST_ITEMS[q.target].from;
  if (q.type === 'multi') return multiTarget(game, q);
  return q.type === 'kill' ? q.target : null;
}

const nearestTo = (hero, list) => [...list].sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y))[0];

export function getQuestSpawn(game) {
  const type = getQuestMobType(game);
  return nearestTo(game.hero, getZone(game).spawns.filter((s) => s.type === type));
}

// Varco da prendere se l'obiettivo è in un'altra zona
export function getQuestExit(game) {
  const q = getActiveQuest(game);
  // La quest multipla indica il varco anche se il livello non basta ancora
  const type = q.type === 'multi' ? Object.keys(q.targets)[0] : getQuestMobType(game);
  const zone = q.type === 'visit' ? q.target
    : Object.values(ZONES).find((z) => z.spawns.some((s) => s.type === type))?.id;
  if (!zone || zone === game.currentZone) return null;
  return getZone(game).exits.find((e) => e.to === zone) || null;
}

// Avanzamento per bersaglio della quest multipla
export function getQuestDetail(game) {
  const q = getActiveQuest(game);
  if (q.type !== 'multi') return q.desc;
  return Object.entries(q.targets)
    .map(([t, n]) => `${ENEMY_TYPES[t].name} ${game.quest.counts?.[t] || 0}/${n}`).join(' • ');
}

export function needsQuestDrop(game, itemId) {
  const q = getActiveQuest(game);
  if (q.type !== 'collect' || q.target !== itemId) return false;
  const onGround = game.drops.filter((d) => d.kind === 'quest' && d.id === itemId).length;
  return game.quest.progress + onGround < q.count;
}

function complete(game, q) {
  const { xp, gold, item } = q.rewards;
  game.quest = { index: game.quest.index + 1, progress: 0, level: game.hero.level };
  game.gold += gold;
  const reward = createItem(game, { ...item, level: game.hero.level });
  // Zaino pieno di oggetti protetti: la ricompensa resta ai piedi dell'eroe
  if (!addItem(game, reward)) dropItem(game, game.hero, reward, { spread: 0 });
  game.sound.playDawn();
  spawnFx(game, 'quest', game.hero.x, game.hero.y);
  game.pushBanner('dawn', 'QUEST COMPLETATA', q.title.toUpperCase(), `+${xp} XP • +${gold} Oro • ${reward.name}`, null, 3400);
  gainXp(game, xp);
  checkQuestState(game);
  saveGame(game);
}

// Obiettivi che non dipendono da un'uccisione: possono essere già soddisfatti
export function checkQuestState(game) {
  const q = getActiveQuest(game);
  if (q.type === 'level') {
    game.quest.progress = Math.min(game.hero.level, q.target);
    if (game.hero.level >= q.target) complete(game, q);
  } else if (q.type === 'visit' && game.currentZone === q.target) complete(game, q);
}

function advance(game, q) {
  game.quest.progress += 1;
  if (game.quest.progress >= q.count) complete(game, q);
  game.emitHud();
}

export function onMobKilled(game, type) {
  const q = getActiveQuest(game);
  if (q.type === 'kill' && q.target === type) advance(game, q);
  if (q.type !== 'multi' || !q.targets[type]) return;
  const counts = (game.quest.counts ||= {});
  if ((counts[type] || 0) >= q.targets[type]) return;
  counts[type] = (counts[type] || 0) + 1;
  advance(game, q);
}

export function onQuestItem(game, itemId) {
  const q = getActiveQuest(game);
  if (q.type === 'collect' && q.target === itemId) advance(game, q);
}
