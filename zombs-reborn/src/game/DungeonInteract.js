// Bauli e Santuario di una spedizione: stato in `game.dungeon.chests` / `.shrine`, apertura istantanea,
// premi a tutti i presenti. Il contenuto va nel sacco (`game.sack`) e si incassa solo vincendo
import { EXPEDITION_BY_ID, ENEMY_TYPES } from '../data/config.js';
import { CHESTS, GUARDIAN, SHRINES, SHRINE_IDS, SHRINE_DURATION, shrineBuff, SACK_NOTICE } from '../data/dungeonInteractables.js';
import { ELITE_AFFIXES } from '../data/elites.js';
import { RNG } from '../core/RNG.js';
import { scaleEnemy } from './DungeonSystem.js';
import { rollItem } from './DungeonRewards.js';
import { makeElite } from './EliteSystem.js';
import { roomAt } from './DungeonLayout.js';
import { withFragmentBonus } from './InventorySystem.js';
import { applyBuff, hasBuff, flushBuffs } from './BuffSystem.js';
import { healHero } from './HeroSystem.js';
import { addFloatingText, spawnParticles } from './Effects.js';
import { emitCombatEvent } from './CombatEvents.js';
import { updateAccount } from './AccountStore.js';

export const CHEST_RANGE = 70;

export function setupInteractables(game) {
  const d = game.dungeon;
  const { spots } = d.layout;
  const rng = new RNG(d.rng.seed).fork('interactables');
  const at = (spot) => ({ x: spot.x, y: spot.y, room: roomAt(d.layout, spot.x, spot.y).id });
  d.chests = [
    { id: 'chest', kind: 'ordinary', ...at(spots.chest), open: false, locked: true },
    { id: 'treasure', kind: 'treasure', ...at(spots.treasure), open: false, locked: true },
  ];
  d.shrine = { id: SHRINE_IDS[rng.int(0, SHRINE_IDS.length - 1)], ...at(spots.shrine), used: false };
  d.chestSigils = 0;
  d.lootRng = rng;
}

// Il Guardiano non lascia nulla di suo: il premio è il Baule
export function guardianDef(game) {
  const d = game.dungeon;
  const expedition = EXPEDITION_BY_ID[d.id];
  const strongest = expedition.waves.flat().map(([type]) => ENEMY_TYPES[type])
    .reduce((best, e) => (!best || e.hp > best.hp ? e : best), null);
  const elite = makeElite(scaleEnemy(strongest, expedition, d.partySize), GUARDIAN.affixes.filter((a) => ELITE_AFFIXES[a]), {});
  return { ...elite, name: GUARDIAN.name, guardian: true, gold: [0, 0], dropChance: 0, dropCount: 0 };
}

export const chestAt = (game, chest) => Math.hypot(chest.x - game.hero.x, chest.y - game.hero.y) <= CHEST_RANGE;

// Ciò che si può ancora cliccare
export function interactables(game) {
  const d = game.dungeon;
  return [
    ...(d.chests || []).filter((c) => !c.open).map((target) => ({ kind: 'chest', target })),
    ...(d.shrine && !d.shrine.used ? [{ kind: 'shrine', target: d.shrine }] : []),
  ];
}

const present = (game, fn) => {
  if (!game.party) return fn();
  return game.party.each((ctx) => { if (ctx.connected) fn(); });
};

const emptySack = () => ({ gold: 0, fragments: 0, items: [], sigils: false });

// Si tira tutto all'apertura e si accredita in `cashSack`
function fillSack(game, chest) {
  const def = CHESTS[chest.kind];
  const base = EXPEDITION_BY_ID[game.dungeon.id];
  const expedition = game.party ? { ...base, level: game.party.rewardLevel(base.level) } : base;
  const gold = Math.round(expedition.gold * def.goldShare * (1 + game.hero.stats.goldPct));
  const fragments = Math.round(withFragmentBonus(game, expedition.fragments) * def.fragmentShare);
  const sack = (game.sack ||= emptySack());
  sack.gold += gold;
  sack.fragments += fragments;
  if (def.item) sack.items.push(rollItem(game, expedition));
  if (def.sigils) sack.sigils = true;
  game.pushToast(def.name, SACK_NOTICE);
}

export function openChest(game, chest) {
  if (chest.open) return false;
  if (chest.locked) {
    addFloatingText(game, chest.x, chest.y - 40, CHESTS[chest.kind].locked, '#fca5a5', 1.6);
    return false;
  }
  chest.open = true;
  const def = CHESTS[chest.kind];
  present(game, () => {
    fillSack(game, chest);
    if (chest.kind === 'treasure') emitCombatEvent(game, 'treasure');
  });
  if (def.sigils) game.dungeon.chestSigils += game.dungeon.lootRng.int(...def.sigils);
  spawnParticles(game, chest.x, chest.y, '#facc15', 18);
  addFloatingText(game, chest.x, chest.y - 40, def.name, '#facc15', 1.6);
  game.sound.playUpgrade();
  game.emitHud();
  return true;
}

export function useShrine(game) {
  const { shrine } = game.dungeon;
  if (!shrine || shrine.used) return false;
  shrine.used = true;
  const def = SHRINES[shrine.id];
  const bless = () => {
    if (game.hero.dead) return;
    applyBuff(game, shrineBuff(def.id), { duration: SHRINE_DURATION, mods: def.mods });
    if (def.shieldPct) {
      game.hero.shield = Math.max(game.hero.shield, Math.round(game.hero.stats.maxHp * def.shieldPct));
      game.hero.shieldTime = Math.max(game.hero.shieldTime, SHRINE_DURATION);
    }
    flushBuffs(game);
  };
  present(game, bless);
  spawnParticles(game, shrine.x, shrine.y, def.color, 24);
  addFloatingText(game, shrine.x, shrine.y - 60, def.name.toUpperCase(), def.color, 2);
  game.sound.playUpgrade();
  game.emitHud();
  return true;
}

// Un Baule si apre a sala ripulita (per il Tesoro: Guardiano sconfitto); in AFK quello sul percorso si apre passando
export function updateChests(game) {
  const d = game.dungeon;
  const guarded = game.mobs.some((m) => !m.dead && m.def.guardian);
  for (const chest of d.chests) chest.locked = !d.rooms[chest.room].cleared || (chest.kind === 'treasure' && guarded);
  const plain = d.chests.find((c) => c.kind === 'ordinary');
  if (!plain.open && !plain.locked && !game.party && game.auto.enabled && game.auto.hold <= 0 && chestAt(game, plain)) openChest(game, plain);
}

// Per ciascun eroe: la rigenerazione dell'Egida
export function updateShrine(game, dt) {
  const { regenPct } = SHRINES.aegis;
  if (hasBuff(game, shrineBuff('aegis'))) healHero(game, game.hero.stats.maxHp * regenPct * dt, { show: false });
}

// Il Baule che l'AFK va a prendere: quello sul percorso, una volta ripulita la sua sala
export const afkChest = (game) => game.dungeon.chests?.find((c) => c.kind === 'ordinary' && !c.open && game.dungeon.rooms[c.room].cleared);

// Sigilli del Tesoro, solo a spedizione vinta. In squadra li accredita il client
export function grantChestSigils(game, sigils) {
  if (!sigils) return 0;
  if (game.party) {
    const ctx = game.party.current();
    ctx.out.sigils = (ctx.out.sigils || 0) + sigils;
    return sigils;
  }
  const account = updateAccount((a) => { a.sigils += sigils; });
  if (!account) return 0;
  game.camp = account;
  return sigils;
}
