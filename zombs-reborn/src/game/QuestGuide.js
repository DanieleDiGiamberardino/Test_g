import { ENEMY_TYPES, ITEM_SLOTS, RARITIES, ZONES } from '../data/config.js';
import { getActiveQuest, getQuestExit, getQuestMobType } from './QuestSystem.js';
import { formatLevels } from './MapModel.js';

// Tipi di nemico che fanno avanzare la quest (nessuno per visita e livello)
export function getQuestTargets(game) {
  const q = getActiveQuest(game);
  if (q.type === 'multi') return Object.keys(q.targets).filter((t) => (game.quest.counts?.[t] || 0) < q.targets[t]);
  const type = getQuestMobType(game);
  return type ? [type] : [];
}

function objectives(game, q) {
  if (q.type !== 'multi') {
    return [{ label: q.desc, current: game.quest.progress, total: q.count, done: game.quest.progress >= q.count }];
  }
  return Object.entries(q.targets).map(([type, total]) => {
    const current = game.quest.counts?.[type] || 0;
    return { label: ENEMY_TYPES[type].name, current, total, done: current >= total };
  });
}

// Dove andare: una riga per zona e tipo di nemico
function places(game, q) {
  if (q.type === 'visit') return [{ zone: ZONES[q.target].name, areas: 'Raggiungi la zona', levels: ZONES[q.target].recommended }];
  return getQuestTargets(game).flatMap((type) => Object.values(ZONES).flatMap((zone) => {
    const spawns = zone.spawns.filter((s) => s.type === type);
    if (!spawns.length) return [];
    return [{
      zone: zone.name,
      areas: spawns.map((s) => s.name).join(', '),
      levels: formatLevels(spawns, ENEMY_TYPES[type], game),
    }];
  }));
}

export function getQuestGuide(game) {
  const q = getActiveQuest(game);
  const { xp, gold, item } = q.rewards;
  const slot = ITEM_SLOTS.find((s) => s.id === item.slot)?.name || 'Oggetto casuale';
  const rarity = RARITIES[item.rarity];
  return {
    id: q.id,
    title: q.title,
    desc: q.desc,
    progress: game.quest.progress,
    count: q.count,
    objectives: objectives(game, q),
    places: places(game, q),
    travel: getQuestExit(game)?.name || null,
    rewards: { xp, gold, item: `${slot} (${rarity.name})`, color: rarity.color },
  };
}
