// Premi di fine spedizione e Riepilogo (`game.dungeonSummary`, mai salvato)
import { DUNGEON_REWARDS, EXPEDITION_BY_ID, MASTERY, CP_BANDS } from '../data/config.js';
import { createItem, dropItem, pickSetSlot } from './LootSystem.js';
import { stampClass } from './ClassLoot.js';
import { addItem, withFragmentBonus, shouldAutoSalvage, grantRecycle, isUpgrade } from './InventorySystem.js';
import { rollRelicDrop } from './RelicSystem.js';
import { gainXp } from './HeroSystem.js';
import { getXpForLevel } from '../data/hero.js';
import { pushItem, pushCurrency } from './LootFeedSystem.js';
import { earnedMastery, activeRatio } from './RunMetrics.js';
import { survivalBonuses } from './SurvivalSystem.js';

function rollRewardRarity(level, dropRate) {
  const entries = Object.entries(DUNGEON_REWARDS.weights(level))
    .map(([id, w]) => [id, id === 'rare' ? w : w * (1 + dropRate)]);
  let roll = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [id, w] of entries) {
    roll -= w;
    if (roll <= 0) return id;
  }
  return entries[0][0];
}

// A zaino pieno si ricicla il pezzo più debole; se sono tutti protetti il premio (protetto,
// quindi salvato) resta ai piedi dell'eroe
function store(game, item) {
  if (!addItem(game, item)) dropItem(game, game.hero, item);
}

function record(game, item) {
  const salvaged = shouldAutoSalvage(game, item);
  const upgrade = !salvaged && item.slot !== 'relic' && isUpgrade(game, item);
  pushItem(game, item, { salvaged });
  const { gold, fragments } = salvaged ? grantRecycle(game, item) : { gold: 0, fragments: 0 };
  if (!salvaged) store(game, item);
  return { item: { ...item }, salvaged, gold, fragments, upgrade };
}

const magicFind = (game) => game.hero.stats.dropRate + survivalBonuses(game.survival).mf;

export function rollItem(game, { level, setId, setChance }) {
  const dropRate = magicFind(game);
  const data = Math.random() < setChance * (1 + dropRate)
    ? { slot: pickSetSlot(game, setId, level), setId }
    : { rarity: rollRewardRarity(level, dropRate) };
  return stampClass(game, createItem(game, { ...data, level, fromDungeon: true }));
}

// Il sacco dei Bauli aperti, solo a spedizione vinta. Ritorna ciò che va nel Riepilogo
function cashSack(game) {
  const { sack } = game;
  game.sack = null;
  if (!sack) return { gold: 0, fragments: 0, drops: [] };
  game.gold += sack.gold;
  game.fragments += sack.fragments;
  pushCurrency(game, 'gold', sack.gold);
  pushCurrency(game, 'fragments', sack.fragments);
  return { gold: sack.gold, fragments: sack.fragments, drops: sack.items.map((item) => record(game, item)) };
}

// Accredita tutto subito. Ritorna ciò che il Riepilogo deve mostrare
export function grantRewards(game, expedition, metrics) {
  const sack = cashSack(game);
  const mastery = earnedMastery(metrics);
  const boost = mastery ? 1 + MASTERY.bonus : 1;
  const { goldPct, afkGoldPct } = game.hero.stats;
  const gold = Math.round(expedition.gold * (1 + goldPct + (game.auto.enabled ? afkGoldPct : 0)) * boost * (1 + survivalBonuses(game.survival).gold));
  const fragments = Math.round(withFragmentBonus(game, expedition.fragments) * boost);
  game.gold += gold;
  game.fragments += fragments;
  pushCurrency(game, 'gold', gold);
  pushCurrency(game, 'fragments', fragments);
  const drops = [...sack.drops];
  // Ogni pezzo entra subito nello zaino: il successivo non lo ripete
  for (let i = 0; i < DUNGEON_REWARDS.items; i++) drops.push(record(game, rollItem(game, expedition)));
  if (mastery) {
    // I pesi delle spedizioni partono da Raro
    const rarity = rollRewardRarity(expedition.level, magicFind(game));
    drops.push(record(game, stampClass(game, createItem(game, { rarity, level: expedition.level, fromDungeon: true }))));
  }
  const relic = rollRelicDrop(game, 'dungeon');
  if (relic) drops.push(record(game, relic));
  const xp = gainXp(game, getXpForLevel(expedition.level) * expedition.xpShare * (1 + survivalBonuses(game.survival).xp));
  return { gold: gold + sack.gold, fragments: fragments + sack.fragments, xp, drops, mastery };
}

const runStats = (metrics) => ({
  time: metrics.elapsed, ratio: activeRatio(metrics), perfectDodges: metrics.perfectDodges, parries: metrics.parries,
  interrupts: metrics.interrupts, breaks: metrics.breaks, avoided: metrics.avoided,
});

function freeze(value) {
  for (const v of Object.values(value)) if (v && typeof v === 'object') freeze(v);
  return Object.freeze(value);
}

export function victorySummary(game, id, metrics, rewards) {
  const { gold, fragments, xp, drops, mastery, sigils = 0 } = rewards;
  game.summarySeq += 1;
  game.dungeonSummary = freeze({
    seq: game.summarySeq, won: true, id, name: EXPEDITION_BY_ID[id].name, mastery, stats: runStats(metrics),
    totals: { gold: gold + drops.reduce((s, d) => s + d.gold, 0), fragments: fragments + drops.reduce((s, d) => s + d.fragments, 0), xp, sigils }, drops, cause: null,
  });
}

export function defeatSummary(game, id, metrics, { reason, wasAfk }) {
  const e = EXPEDITION_BY_ID[id];
  const safe = CP_BANDS.find((b) => b.id === 'afk').ratio;
  game.summarySeq += 1;
  game.dungeonSummary = freeze({
    seq: game.summarySeq, won: false, id, name: e.name, mastery: false, stats: runStats(metrics),
    totals: { gold: 0, fragments: 0, xp: 0 }, drops: [],
    cause: {
      reason, wasAfk, sack: Boolean(game.sack), hit: game.lastHit ? { ...game.lastHit } : null,
      cp: game.hero.stats.cp, safeCp: Math.round(e.recommendedCp * safe),
    },
  });
}
