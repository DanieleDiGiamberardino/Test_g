// Pietre Miliari: una volta raggiunte restano tali; la ricompensa si riscatta una volta sola
import { ENHANCE, CLASS_SKILLS, getClass, getXpForLevel } from '../data/config.js';
import { MILESTONES, MILESTONE_BY_ID } from '../data/milestones.js';
import { isDifficultyUnlocked } from './DifficultySystem.js';
import { isSkillUnlocked } from './LoadoutRules.js';
import { createItem, dropItem } from './LootSystem.js';
import { stampClass } from './ClassLoot.js';
import { addItem, withFragmentBonus } from './InventorySystem.js';
import { createRelic, pickNewRelic, relicRng } from './RelicSystem.js';
import { gainXp } from './HeroSystem.js';
import { updateAccount } from './AccountStore.js';
import { saveGame } from './SaveSystem.js';
import { spawnFx } from './VisualFx.js';

const CHECKS = {
  bestiary: (game, id) => (game.bestiary[id] || 0) > 0,
  awaken: (game) => Object.values(game.enhance).some((level) => level >= ENHANCE.awakeningEvery),
  evolved: (game) => CLASS_SKILLS[getClass(game.hero.classId).id]
    .some((s) => s.spec && isSkillUnlocked(game.talents, game.hero.classId, s.id)),
  clears: (game) => Object.values(game.dungeonClears).some((n) => n > 0),
  unlock: (game, id) => isDifficultyUnlocked({ level: game.hero.level, bestiary: game.bestiary, dungeonClears: game.dungeonClears }, id),
  seen: (game, id) => game.milestones.seen[id] === true,
};

export const isMet = (game, milestone) => Object.entries(milestone.check).some(([kind, arg]) => CHECKS[kind](game, arg));

export const milestoneState = (game, id) => (game.milestones.claimed[id] ? 'claimed' : game.milestones.done[id] ? 'claimable' : 'open');

// Segna le tappe appena raggiunte. `silent`: al caricamento, senza avvisi
export function refreshMilestones(game, { silent = false } = {}) {
  for (const m of MILESTONES) {
    if (game.milestones.done[m.id] || !isMet(game, m)) continue;
    game.milestones.done[m.id] = true;
    if (silent) continue;
    game.sound.playDawn();
    spawnFx(game, 'quest', game.hero.x, game.hero.y);
    game.pushBanner('dawn', 'PIETRA MILIARE', m.title.toUpperCase(), 'Riscatta la ricompensa dal tracker', null, 3000);
  }
}

// La prossima cosa da fare: prima ciò che si può riscattare, poi la prima tappa aperta
export const currentMilestone = (game) => MILESTONES.find((m) => milestoneState(game, m.id) === 'claimable')
  || MILESTONES.find((m) => milestoneState(game, m.id) === 'open') || null;

// XP della tappa per questo eroe; niente a chi l'aveva già incassata con la vecchia quest
export function milestoneXp(game, { id, rewards: { xpShare = 0, xpLevel } }) {
  if (!xpShare || game.milestones.seen[`noxp_${id}`]) return 0;
  return Math.round(xpShare * getXpForLevel(Math.min(game.hero.level, xpLevel)));
}

export function grantItem(game, data) {
  const item = stampClass(game, createItem(game, { ...data, level: game.hero.level }), { own: true });
  // Zaino pieno di oggetti protetti: resta ai piedi dell'eroe
  if (!addItem(game, item)) dropItem(game, game.hero, item, { spread: 0 });
  return item;
}

export function claimMilestone(game, id) {
  const milestone = MILESTONE_BY_ID[id];
  if (!milestone || milestoneState(game, id) !== 'claimable') return false;
  const { gold = 0, fragments = 0, sigils = 0, item, relic } = milestone.rewards;
  const account = updateAccount((a) => { a.sigils += sigils; });
  if (!account) {
    game.pushToast('Campo Base illeggibile', 'Ricompensa non riscattata');
    game.emitHud();
    return false;
  }
  game.camp = account;
  game.milestones.claimed[id] = true;
  game.gold += gold;
  if (fragments) game.fragments += withFragmentBonus(game, fragments);
  const parts = [gold && `+${gold} Oro`, fragments && `+${fragments}◆`, sigils && `+${sigils} Sigilli`];
  if (item) parts.push(grantItem(game, item).name);
  // La Reliquia garantita arriva già dal Boss: qui solo a chi non ne ha mai vista una
  if (relic && !game.relicSeen) {
    const relicId = pickNewRelic(game, relicRng(game));
    if (relicId) {
      game.relicSeen = true;
      const found = createRelic(game, relicId);
      if (!addItem(game, found)) dropItem(game, game.hero, found, { spread: 0 });
      parts.push(found.name);
    }
  }
  const xp = milestoneXp(game, milestone);
  if (xp) parts.unshift(`+${xp} XP`);
  game.sound.playUpgrade();
  game.pushToast(milestone.title, parts.filter(Boolean).join(' • '));
  if (xp) gainXp(game, xp);
  saveGame(game);
  game.emitHud();
  return true;
}
