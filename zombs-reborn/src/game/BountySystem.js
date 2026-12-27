// Taglie: tre contratti sempre attivi, Punti Taglia e Forziere della Gilda con scelta 1 su 3
import { CLASS_SKILLS, GEAR_SLOTS, GOLD_GROWTH, getClass } from '../data/config.js';
import { BOUNTIES, BOUNTY_BY_ID, BOUNTY_RULES, CHESTS, CHEST_TUNING } from '../data/bounties.js';
import { RNG } from '../core/RNG.js';
import { isDifficultyUnlocked, profileOf } from './DifficultySystem.js';
import { isSkillUnlocked } from './LoadoutRules.js';
import { createRelic, pickNewRelic } from './RelicSystem.js';
import { addItem, withFragmentBonus } from './InventorySystem.js';
import { dropItem } from './LootSystem.js';
import { canTravel } from './ZoneSystem.js';
import { grantItem } from './MilestoneSystem.js';
import { updateAccount } from './AccountStore.js';
import { saveGame } from './SaveSystem.js';

const hasParry = (game) => CLASS_SKILLS[getClass(game.hero.classId).id]
  .some((s) => s.shape === 'parry' && isSkillUnlocked(game.talents, game.hero.classId, s.id));

export function isOffered(game, { needs }) {
  if (needs.level && game.hero.level < needs.level) return false;
  if (needs.difficulty && !isDifficultyUnlocked(profileOf(game), needs.difficulty)) return false;
  // Almeno una delle regioni in cui si completa dev'essere aperta
  if (needs.zones && !needs.zones.some((id) => canTravel(game, id))) return false;
  return !needs.parry || hasParry(game);
}

const bountyRng = (game) => {
  game.bounties.rolls += 1;
  return new RNG(game.worldSeed).fork(`bounty_${game.bounties.rolls}`);
};

// Riempie i posti liberi con contratti diversi tra quelli adatti all'eroe
export function fillBounties(game) {
  const { active } = game.bounties;
  for (let i = active.length - 1; i >= 0; i--) if (!BOUNTY_BY_ID[active[i].id]) active.splice(i, 1);
  while (active.length < BOUNTY_RULES.active) {
    const pool = BOUNTIES.filter((b) => !active.some((a) => a.id === b.id) && isOffered(game, b));
    if (!pool.length) return;
    active.push({ id: bountyRng(game).pick(pool).id, progress: 0 });
  }
}

export const isComplete = (entry) => entry.progress >= BOUNTY_BY_ID[entry.id].goal;

// `data`: i fatti da confrontare con l'eventuale `where` della Taglia
export function advanceBounties(game, event, data = {}) {
  for (const entry of game.bounties.active) {
    const bounty = BOUNTY_BY_ID[entry.id];
    if (bounty?.event !== event || isComplete(entry)) continue;
    if (bounty.where && Object.entries(bounty.where).some(([key, value]) => data[key] !== value)) continue;
    entry.progress += 1;
    if (isComplete(entry)) {
      game.sound.playDawn();
      game.pushToast('Taglia completata', `${bounty.title}: riscattala dal tracker`);
    }
  }
}

export const bountyGold = (game) => Math.round(BOUNTY_RULES.gold * GOLD_GROWTH ** (game.hero.level - 1));
const boardMult = (game) => 1 + BOUNTY_RULES.boardBonus * (game.camp.stations.board - 1);

export function bountyReward(game, id) {
  const { points } = BOUNTY_BY_ID[id];
  return { points, gold: bountyGold(game) * points, sigils: Math.round(BOUNTY_RULES.sigilsPerPoint * points * boardMult(game)) };
}

function creditSigils(game, sigils) {
  const account = updateAccount((a) => { a.sigils += sigils; });
  if (account) game.camp = account;
  else game.pushToast('Campo Base illeggibile', 'Ricompensa non riscattata');
  return Boolean(account);
}

export function claimBounty(game, id) {
  const index = game.bounties.active.findIndex((b) => b.id === id);
  if (index < 0 || !isComplete(game.bounties.active[index])) return false;
  const { points, gold, sigils } = bountyReward(game, id);
  if (!creditSigils(game, sigils)) return false;
  game.gold += gold;
  game.bounties.points += points;
  game.bounties.active.splice(index, 1);
  fillBounties(game);
  game.sound.playUpgrade();
  game.pushToast(BOUNTY_BY_ID[id].title, `+${points} Punti Taglia • +${gold} Oro • +${sigils} Sigilli`);
  saveGame(game);
  game.emitHud();
  return true;
}

export const chestsReady = (game) => Math.max(0, Math.floor(game.bounties.points / BOUNTY_RULES.chestEvery) - game.bounties.chests);
export const chestProgress = (game) => Math.min(BOUNTY_RULES.chestEvery, game.bounties.points - game.bounties.chests * BOUNTY_RULES.chestEvery);

// Lo slot con il pezzo di livello e rarità peggiori (vuoto per primo)
function weakestSlot(game) {
  const score = ({ id }) => {
    const item = game.equipped[id];
    return item ? item.level * 10 + ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(item.rarity) : -1;
  };
  return [...GEAR_SLOTS].sort((a, b) => score(a) - score(b))[0].id;
}

const OPENERS = {
  gear(game, board) {
    return grantItem(game, { slot: weakestSlot(game), rarity: CHEST_TUNING.rarity[board - 1] }).name;
  },
  riches(game, board) {
    const gold = bountyGold(game) * (CHEST_TUNING.goldMult + board - 1);
    const fragments = withFragmentBonus(game, CHEST_TUNING.fragments * board);
    game.gold += gold;
    game.fragments += fragments;
    return `+${gold} Oro • +${fragments}◆`;
  },
  relic(game, board) {
    const rng = bountyRng(game);
    const relicId = rng.chance(CHEST_TUNING.relicChance + CHEST_TUNING.relicPerLevel * (board - 1)) && pickNewRelic(game, rng);
    if (!relicId) return null;
    const item = createRelic(game, relicId);
    game.relicSeen = true;
    if (!addItem(game, item)) dropItem(game, game.hero, item, { spread: 0 });
    return item.name;
  },
};

export function openChest(game, choice) {
  if (!chestsReady(game) || !CHESTS.some((c) => c.id === choice)) return false;
  const board = game.camp.stations.board;
  // I Sigilli si accreditano per primi: se il Campo non si scrive, il Forziere resta chiuso
  const sigils = choice === 'relic' ? Math.round(CHEST_TUNING.sigils * boardMult(game)) : 0;
  if (!creditSigils(game, sigils)) return false;
  game.bounties.chests += 1;
  const found = [OPENERS[choice](game, board), sigils && `+${sigils} Sigilli`].filter(Boolean).join(' • ');
  game.sound.playUpgrade();
  game.pushToast(CHESTS.find((c) => c.id === choice).name, found);
  saveGame(game);
  game.emitHud();
  return true;
}
