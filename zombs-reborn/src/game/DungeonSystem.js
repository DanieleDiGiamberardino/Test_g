import { DUNGEON, DUNGEON_ENEMIES, DUNGEON_REWARDS, ENEMY_LEVEL_GROWTH, MYTHIC_BOSS, ENEMY_TYPES, RARITIES } from '../data/config.js';
import { getZone } from './ZoneSystem.js';
import { createMob } from './SpawnSystem.js';
import { createItem, dropItem, pickSetSlot, isJackpot } from './LootSystem.js';
import { addItem } from './InventorySystem.js';
import { gainXp, refreshHeroStats, freshCombatState } from './HeroSystem.js';
import { getDungeonModifiers, updateModifiers } from './DungeonModifiers.js';
import { clearEffects, spawnParticles } from './Effects.js';
import { saveGame } from './SaveSystem.js';
import { swapPop } from './gameUtils.js';

export function canEnterDungeon(game, tier) {
  return !game.dungeon && !game.hero.dead && !game.relicDraft && game.hero.level >= DUNGEON.unlockLevel
    && tier >= 1 && tier <= game.bestTier + 1;
}

export function scaleEnemy(base, tier) {
  const { hpGrowth, dmgGrowth, xpGrowth } = DUNGEON.scaling;
  const step = tier - 1;
  const levelMult = ENEMY_LEVEL_GROWTH ** (DUNGEON.level - 1);
  const { hp, damage } = DUNGEON_ENEMIES[base.id];
  return {
    ...base,
    level: DUNGEON.level,
    hp: Math.round(hp * levelMult * Math.pow(hpGrowth, step)),
    damage: Math.round(damage * levelMult * Math.pow(dmgGrowth, step)),
    xp: Math.round(base.xp * Math.pow(xpGrowth, step)),
    gold: [0, 0],
    dropChance: 0,
  };
}

function spawn(game, base, at, spread) {
  const pack = { x: at.x, y: at.y, alive: 0 };
  const x = at.x + (Math.random() - 0.5) * spread;
  const y = at.y + (Math.random() - 0.5) * spread;
  const mob = createMob(scaleEnemy(base, game.dungeon.tier), pack, x, y);
  mob.state = 'chase';
  game.mobs.push(mob);
  spawnParticles(game, x, y, '#c4b5fd', 6);
}

function spawnNext(game) {
  const d = game.dungeon;
  if (d.wave < DUNGEON.waves.length) {
    const at = DUNGEON.waveSpawns[d.wave % DUNGEON.waveSpawns.length];
    for (const [type, count] of DUNGEON.waves[d.wave]) {
      for (let i = 0; i < count; i++) spawn(game, ENEMY_TYPES[type], at, 170);
    }
    d.wave += 1;
  } else {
    d.boss = true;
    spawn(game, MYTHIC_BOSS, DUNGEON.bossSpawn, 0);
    game.pushBanner('boss', `TIER ${d.tier}`, MYTHIC_BOSS.name.toUpperCase(), '', null, 2200);
    game.sound.playRoar();
  }
  game.mobGrid.rebuild(game.mobs);
}

// Stato dell'eroe all'ingresso e all'uscita: pieno e senza ordini in corso
function resetHero(game, at) {
  const hero = game.hero;
  Object.assign(hero, {
    x: at.x, y: at.y, angle: -Math.PI / 2, dead: false, respawnTimer: 0,
    order: null, moveTarget: null, attackTarget: null, combatTimer: 0, ...freshCombatState(),
  });
  for (const id of Object.keys(game.skillCd)) game.skillCd[id] = 0;
  refreshHeroStats(game);
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
  game.camera = { x: hero.x, y: hero.y };
  game.auto.goal = null;
  game.auto.retreating = false;
  game.auto.hold = 0;
}

export function enterDungeon(game, tier) {
  if (!canEnterDungeon(game, tier)) return false;
  saveGame(game);
  const { mobs, packs, nodes, drops, hero } = game;
  game.dungeon = {
    tier,
    time: DUNGEON.duration,
    wave: 0,
    boss: false,
    modifiers: getDungeonModifiers(game.worldSeed, tier),
    hazards: [],
    poison: null,
    world: { mobs, packs, nodes, drops, x: hero.x, y: hero.y },
  };
  game.mobs = [];
  game.packs = [];
  game.nodes = [];
  game.drops = [];
  game.nodeGrid.rebuild(game.nodes);
  clearEffects(game);
  resetHero(game, DUNGEON.entry);
  game.panel = null;
  spawnNext(game);
  game.sound.playDawn();
  game.emitHud();
  return true;
}

// Rimette al suo posto il mondo di Lightshire e riporta l'eroe al villaggio
function leaveDungeon(game) {
  const { mobs, packs, nodes, drops } = game.dungeon.world;
  Object.assign(game, { mobs, packs, nodes, drops, dungeon: null });
  game.nodeGrid.rebuild(game.nodes);
  game.mobGrid.rebuild(game.mobs);
  clearEffects(game);
  resetHero(game, getZone(game).village);
}

function fail(game, reason) {
  const { tier } = game.dungeon;
  leaveDungeon(game);
  game.pushBanner('boss', `DUNGEON TIER ${tier} FALLITO`, reason, 'Nessuna perdita', null, 3000);
  saveGame(game);
  game.emitHud();
}

export function abandonDungeon(game) {
  if (game.dungeon) fail(game, 'ABBANDONATO');
}

function rollRewardRarity(tier, dropRate) {
  const entries = Object.entries(DUNGEON_REWARDS.weights(tier))
    .map(([id, w]) => [id, id === 'rare' ? w : w * (1 + dropRate)]);
  let roll = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [id, w] of entries) {
    roll -= w;
    if (roll <= 0) return id;
  }
  return entries[0][0];
}

function rewardItems(game, tier) {
  const { dropRate } = game.hero.stats;
  const level = Math.max(DUNGEON_REWARDS.minItemLevel, game.hero.level);
  return Array.from({ length: DUNGEON_REWARDS.items }, () => {
    if (Math.random() < DUNGEON_REWARDS.setChance(tier) * (1 + dropRate)) {
      const { setIds } = DUNGEON_REWARDS;
      const setId = setIds[Math.floor(Math.random() * setIds.length)];
      return createItem(game, { slot: pickSetSlot(game, setId), setId, level });
    }
    return createItem(game, { rarity: rollRewardRarity(tier, dropRate), level });
  });
}

function win(game) {
  const { tier } = game.dungeon;
  leaveDungeon(game);
  game.bestTier = Math.max(game.bestTier, tier);
  const gold = DUNGEON_REWARDS.gold(tier);
  const fragments = DUNGEON_REWARDS.fragments(tier);
  const xp = DUNGEON_REWARDS.xp(tier);
  game.gold += gold;
  game.fragments += fragments;
  const items = rewardItems(game, tier);
  let jackpot = false;
  for (const item of items) {
    // Zaino pieno di oggetti protetti: la ricompensa resta ai piedi dell'eroe
    if (!addItem(game, item)) dropItem(game, game.hero, item);
    else if (isJackpot(item)) jackpot = true;
  }
  if (jackpot) game.sound.playLegendaryDrop();
  const names = items.map((i) => `${i.name} (${RARITIES[i.rarity].name})`).join(', ');
  game.pushBanner('dawn', `DUNGEON TIER ${tier} COMPLETATO`, `TIER ${tier + 1} SBLOCCATO`, `+${gold} Oro • +${fragments} ◆ • +${xp} XP`, null, 4200);
  game.pushToast(jackpot ? '★ BOTTINO LEGGENDARIO ★' : 'Bottino del dungeon', names);
  game.sound.playDawn();
  gainXp(game, xp);
  saveGame(game);
  game.emitHud();
}

export function updateDungeon(game, dt) {
  const d = game.dungeon;
  for (let i = game.mobs.length - 1; i >= 0; i--) {
    if (game.mobs[i].dead) swapPop(game.mobs, i);
  }
  const cleared = game.mobs.length === 0;
  if (cleared && d.boss) { win(game); return; }
  if (game.hero.dead) { fail(game, 'SEI CADUTO'); return; }
  d.time -= dt;
  if (d.time <= 0) { fail(game, 'TEMPO SCADUTO'); return; }
  updateModifiers(game, dt);
  if (cleared) spawnNext(game);
}
