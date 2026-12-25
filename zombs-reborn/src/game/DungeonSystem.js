import { rollRelicDrop } from './RelicSystem.js';
import {
  DUNGEON, DUNGEON_ENEMIES, DUNGEON_DEFENSE_PER_LEVEL, DUNGEON_REWARDS, DUNGEON_BOSSES, EXPEDITIONS, EXPEDITION_BY_ID, PARTY,
  ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, ENEMY_TYPES, RARITIES, INVENTORY_SIZE,
} from '../data/config.js';
import { formatNumber } from '../core/format.js';
import { getZone } from './ZoneSystem.js';
import { createMob } from './SpawnSystem.js';
import { createItem, dropItem, pickSetSlot, isJackpot } from './LootSystem.js';
import { addItem, withFragmentBonus, shouldAutoSalvage, getSalvageValue } from './InventorySystem.js';
import { gainXp, refreshHeroStats, freshCombatState } from './HeroSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { updateModifiers } from './DungeonModifiers.js';
import { getXpForLevel } from '../data/hero.js';
import { clearEffects, spawnParticles } from './Effects.js';
import { saveGame } from './SaveSystem.js';
import { swapPop } from './gameUtils.js';

export const isCleared = (game, id) => (game.dungeonClears[id] || 0) > 0;

// Si apre completando la spedizione precedente, o raggiungendo il suo livello
export function isUnlocked(game, id) {
  const index = EXPEDITIONS.findIndex((e) => e.id === id);
  if (index < 0 || game.hero.level < DUNGEON.unlockLevel) return false;
  return index === 0 || isCleared(game, EXPEDITIONS[index - 1].id) || game.hero.level >= EXPEDITIONS[index].level;
}

export function canEnterDungeon(game, id) {
  return !game.dungeon && !game.hero.dead && isUnlocked(game, id);
}

export function scaleEnemy(base, expedition, partySize = 1) {
  const { level } = expedition;
  const power = ENEMY_LEVEL_GROWTH ** (level - 1);
  const extra = partySize - 1;
  const { hp, damage } = DUNGEON_ENEMIES[base.id];
  return {
    ...base,
    level,
    hp: Math.round(hp * power * expedition.hpMult * (1 + PARTY.hpPerMember * extra)),
    damage: Math.round(damage * power * expedition.dmgMult * (1 + PARTY.dmgPerMember * extra)),
    defense: Math.round((base.defense || 0) * (1 + DUNGEON_DEFENSE_PER_LEVEL * (level - 1))),
    xp: Math.round(base.xp * ENEMY_XP_GROWTH ** (level - 1) * DUNGEON.killXpFactor),
    gold: [0, 0],
    dropChance: 0,
  };
}

function spawn(game, base, at, spread) {
  const { id, partySize } = game.dungeon;
  const pack = { x: at.x, y: at.y, alive: 0 };
  const x = at.x + (Math.random() - 0.5) * spread;
  const y = at.y + (Math.random() - 0.5) * spread;
  const mob = createMob(scaleEnemy(base, EXPEDITION_BY_ID[id], partySize), pack, x, y);
  mob.state = 'chase';
  game.mobs.push(mob);
  spawnParticles(game, x, y, EXPEDITION_BY_ID[id].theme.accent, 6);
}

function spawnNext(game) {
  const d = game.dungeon;
  const { waves, name } = EXPEDITION_BY_ID[d.id];
  if (d.wave < waves.length) {
    const at = DUNGEON.waveSpawns[d.wave % DUNGEON.waveSpawns.length];
    for (const [type, count] of waves[d.wave]) {
      for (let i = 0; i < count; i++) spawn(game, ENEMY_TYPES[type], at, 170);
    }
    d.wave += 1;
  } else {
    d.boss = true;
    const boss = DUNGEON_BOSSES[d.id];
    spawn(game, boss, DUNGEON.bossSpawn, 0);
    game.pushBanner('boss', name.toUpperCase(), boss.name.toUpperCase(), '', null, 2200);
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
  clearBuffs(game);
  for (const id of Object.keys(game.skillCd)) game.skillCd[id] = 0;
  refreshHeroStats(game);
  hero.hp = hero.stats.maxHp;
  hero.mana = hero.stats.maxMana;
  game.camera = { x: hero.x, y: hero.y };
  game.auto.goal = null;
  game.auto.retreating = false;
  game.auto.hold = 0;
}

// `partySize` è pronto per il co-op: oggi si entra da soli
export function enterDungeon(game, id, { partySize = 1 } = {}) {
  if (!canEnterDungeon(game, id)) return false;
  game.rerun = null;
  saveGame(game);
  const { level, duration, modifiers } = EXPEDITION_BY_ID[id];
  const { mobs, packs, nodes, drops, hero } = game;
  game.dungeon = {
    id,
    level,
    partySize: Math.max(1, Math.min(PARTY.maxSize, Math.floor(partySize) || 1)),
    time: duration,
    wave: 0,
    boss: false,
    modifiers: [...modifiers],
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

// Rimette al suo posto il mondo della zona e riporta l'eroe al villaggio
function leaveDungeon(game) {
  const { mobs, packs, nodes, drops } = game.dungeon.world;
  Object.assign(game, { mobs, packs, nodes, drops, dungeon: null });
  game.nodeGrid.rebuild(game.nodes);
  game.mobGrid.rebuild(game.mobs);
  clearEffects(game);
  resetHero(game, getZone(game).village);
}

function fail(game, reason) {
  const { name } = EXPEDITION_BY_ID[game.dungeon.id];
  leaveDungeon(game);
  game.pushBanner('boss', `${name.toUpperCase()}: FALLITO`, reason, 'Nessuna perdita', null, 3000);
  saveGame(game);
  game.emitHud();
}

export function abandonDungeon(game) {
  game.rerun = null;
  if (game.dungeon) fail(game, 'ABBANDONATO');
}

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

function rewardItems(game, { level, setId, setChance }) {
  const { dropRate } = game.hero.stats;
  const items = [];
  for (let i = 0; i < DUNGEON_REWARDS.items; i++) {
    const data = Math.random() < setChance * (1 + dropRate)
      ? { slot: pickSetSlot(game, setId, level), setId }
      : { rarity: rollRewardRarity(level, dropRate) };
    items.push(createItem(game, { ...data, level, fromDungeon: true }));
    if (shouldAutoSalvage(game, items[i])) game.fragments += getSalvageValue(game, items[i]);
    // Il pezzo appena ottenuto non deve uscire di nuovo nello stesso bottino
    else if (!addItem(game, items[i])) dropItem(game, game.hero, items[i]);
  }
  return items;
}

// Con lo zaino pieno il Ripeti si ferma, per non perdere bottino: la spunta resta
function pauseIfFull(game) {
  if (game.inventory.length < INVENTORY_SIZE) return false;
  game.pushToast('Ripeti in pausa', `Zaino pieno (${INVENTORY_SIZE}/${INVENTORY_SIZE}): libera spazio e rientra.`);
  return true;
}

function win(game) {
  const { id, partySize } = game.dungeon;
  const expedition = EXPEDITION_BY_ID[id];
  leaveDungeon(game);
  const first = !isCleared(game, id);
  game.dungeonClears[id] = (game.dungeonClears[id] || 0) + 1;
  const { goldPct, afkGoldPct } = game.hero.stats;
  const gold = Math.round(expedition.gold * (1 + goldPct + (game.auto.enabled ? afkGoldPct : 0)));
  const fragments = withFragmentBonus(game, expedition.fragments);
  game.gold += gold;
  game.fragments += fragments;
  // Zaino pieno di oggetti protetti: la ricompensa resta ai piedi dell'eroe
  const items = rewardItems(game, expedition);
  const relic = rollRelicDrop(game, 'dungeon');
  if (relic && !addItem(game, relic)) dropItem(game, game.hero, relic);
  if (items.some(isJackpot)) game.sound.playLegendaryDrop();
  const xp = gainXp(game, getXpForLevel(expedition.level) * expedition.xpShare);
  const next = EXPEDITIONS[EXPEDITIONS.findIndex((e) => e.id === id) + 1];
  game.pushBanner('dawn', `${expedition.name.toUpperCase()} COMPLETATA`, first && next ? `${next.name.toUpperCase()} SBLOCCATA` : 'VITTORIA',
    `+${formatNumber(gold)} Oro • +${formatNumber(fragments)} ◆ • +${formatNumber(xp)} XP`, null, first ? 4200 : 2200);
  game.pushToast(items.some(isJackpot) ? '★ BOTTINO LEGGENDARIO ★' : 'Bottino della spedizione',
    items.map((i) => `${i.name} (${RARITIES[i.rarity].name}${shouldAutoSalvage(game, i) ? ', smontato' : ''})`).join(', '));
  game.sound.playDawn();
  if (game.dungeonRepeat && !pauseIfFull(game)) game.rerun = { id, partySize, zone: game.currentZone, timer: DUNGEON.repeatDelay };
  saveGame(game);
  game.emitHud();
}

export function toggleRepeat(game) {
  game.dungeonRepeat = !game.dungeonRepeat;
  if (!game.dungeonRepeat) game.rerun = null;
  saveGame(game);
  game.emitHud();
}

const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'];

// Attesa prima di rientrare: un ordine o un movimento manuale la annulla
export function updateRerun(game, dt) {
  const { rerun, hero } = game;
  if (!rerun) return;
  if (hero.dead || hero.order || rerun.zone !== game.currentZone || MOVE_KEYS.some((k) => game.keys[k])) {
    game.rerun = null;
    return;
  }
  rerun.timer -= dt;
  if (rerun.timer > 0) return;
  game.rerun = null;
  if (pauseIfFull(game)) return;
  if (enterDungeon(game, rerun.id, { partySize: rerun.partySize })) game.auto.enabled = true;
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
