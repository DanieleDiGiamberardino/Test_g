import { emitCombatEvent } from './CombatEvents.js';
import {
  DUNGEON, DUNGEON_ENEMIES, DUNGEON_DEFENSE_PER_LEVEL, EXPEDITIONS, EXPEDITION_BY_ID, PARTY,
  ENEMY_LEVEL_GROWTH, ENEMY_XP_GROWTH, INVENTORY_SIZE,
} from '../data/config.js';
import { formatNumber } from '../core/format.js';
import { RNG } from '../core/RNG.js';
import { clearCommands } from './CommandQueue.js';
import { createDodgeState } from './DodgeSystem.js';
import { createRunMetrics, updateRunMetrics } from './RunMetrics.js';
import { grantRewards, victorySummary, defeatSummary } from './DungeonRewards.js';
import { getZone } from './ZoneSystem.js';
import { setupRooms, updateRooms, isDungeonWon } from './DungeonRooms.js';
import { layoutFor, pillarNodes } from './DungeonLayout.js';
import { updateTelegraphs } from './TelegraphSystem.js';
import { updateDebuffs } from './BossDirector.js';
import { isJackpot, dropItem, chime } from './LootSystem.js';
import { isProtected } from './InventorySystem.js';
import { refreshHeroStats, freshCombatState } from './HeroSystem.js';
import { clearBuffs } from './BuffSystem.js';
import { setupInteractables, updateChests, updateShrine, grantChestSigils } from './DungeonInteract.js';
import { updateModifiers } from './DungeonModifiers.js';
import { dropZoneEvent } from './ZoneEventState.js';
import { clearEffects, spawnParticles } from './Effects.js';
import { saveGame } from './SaveSystem.js';
import { swapPop } from './gameUtils.js';
import { partyHp, partyDamage } from '../data/coopMechanics.js';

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
  const { hp, damage, defense = base.defense || 0, xp = base.xp, speed = base.speed } = DUNGEON_ENEMIES[base.id];
  return {
    ...base,
    level,
    speed,
    hp: Math.round(hp * power * expedition.hpMult * (base.isBoss ? expedition.bossHpMult : expedition.mobHpMult) * partyHp(partySize, PARTY.hpPerMember)),
    damage: Math.round(damage * power * expedition.dmgMult * partyDamage(partySize, PARTY.dmgPerMember)),
    defense: Math.round(defense * (1 + DUNGEON_DEFENSE_PER_LEVEL * (level - 1))),
    xp: Math.round(xp * ENEMY_XP_GROWTH ** (level - 1) * DUNGEON.killXpFactor),
    gold: [0, 0],
    dropChance: 0,
  };
}

export const ABANDONED = 'ABBANDONATO';

// Stato dell'eroe all'ingresso e all'uscita: pieno e senza ordini in corso
export function resetHero(game, at) {
  const hero = game.hero;
  Object.assign(hero, {
    x: at.x, y: at.y, angle: -Math.PI / 2, dead: false, respawnTimer: 0,
    order: null, moveTarget: null, attackTarget: null, combatTimer: 0, ...freshCombatState(),
  });
  clearBuffs(game);
  game.dodgeState = createDodgeState();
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
  game.dungeonSummary = null;
  game.lastHit = null;
  game.sack = null;
  saveGame(game);
  dropZoneEvent(game);
  const { level, duration, modifiers } = EXPEDITION_BY_ID[id];
  const { mobs, packs, nodes, drops, hero } = game;
  game.dungeon = {
    id,
    level,
    partySize: Math.max(1, Math.min(PARTY.maxSize, Math.floor(partySize) || 1)),
    time: duration,
    // Flusso a parte per gli schemi nuovi: Math.random resta com'era
    rng: new RNG(game.worldSeed).fork(`dungeon:${id}:${game.dungeonAttempts++}`),
    wave: 0,
    boss: false,
    layout: layoutFor(id),
    // Barriera della Sala Boss
    open: false,
    modifiers: [...modifiers],
    hazards: [],
    telegraphs: [],
    pools: [],
    shots: [],
    corrosionTick: 1,
    metrics: createRunMetrics(),
    poison: null,
    world: { mobs, packs, nodes, drops, x: hero.x, y: hero.y, hpPct: hero.hp / hero.stats.maxHp },
  };
  game.mobs = [];
  game.packs = [];
  game.nodes = pillarNodes(game.dungeon.layout);
  game.drops = [];
  game.nodeGrid.rebuild(game.nodes);
  clearEffects(game);
  clearCommands(game);
  resetHero(game, game.dungeon.layout.entry);
  game.panel = null;
  setupInteractables(game);
  setupRooms(game);
  game.sound.playDawn();
  game.emitHud();
  return true;
}

// Rimette al suo posto il mondo della zona e riporta l'eroe al villaggio
function leaveDungeon(game) {
  const { mobs, packs, nodes, drops } = game.dungeon.world;
  // Un pezzo di valore preso da un Baule a zaino pieno non resta nella spedizione
  const left = game.drops.filter((d) => d.kind === 'item' && isProtected(d.item)).map((d) => d.item);
  Object.assign(game, { mobs, packs, nodes, drops, dungeon: null });
  game.nodeGrid.rebuild(game.nodes);
  game.mobGrid.rebuild(game.mobs);
  clearEffects(game);
  resetHero(game, getZone(game).village);
  for (const item of left) dropItem(game, game.hero, item, { spread: 40, silent: true });
}

function fail(game, reason, { summary = true } = {}) {
  const { id, metrics } = game.dungeon;
  const { name } = EXPEDITION_BY_ID[id];
  const wasAfk = game.auto.enabled && game.auto.hold <= 0;
  // Caduto in AFK: il Ripeti si ferma, senza perdite
  if (game.hero.dead && wasAfk) {
    game.dungeonRepeat = false;
    game.rerun = null;
  }
  const { hpPct } = game.dungeon.world;
  leaveDungeon(game);
  // Scappare non cura: si esce con la vita con cui si era entrati
  if (reason === ABANDONED) game.hero.hp = Math.max(1, Math.round(game.hero.stats.maxHp * hpPct));
  if (summary) defeatSummary(game, id, metrics, { reason, wasAfk });
  game.pushBanner('boss', `${name.toUpperCase()}: FALLITO`, reason, game.sack ? 'Bottino del sacco perduto' : 'Nessuna perdita', null, 3000);
  game.sack = null;
  saveGame(game);
  game.emitHud();
}

export function abandonDungeon(game) {
  game.rerun = null;
  if (game.dungeon) fail(game, ABANDONED, { summary: false });
}

// Con lo zaino pieno il Ripeti si ferma, per non perdere bottino: la spunta resta
function pauseIfFull(game) {
  if (game.inventory.length < INVENTORY_SIZE) return false;
  game.pushToast('Ripeti in pausa', `Zaino pieno (${INVENTORY_SIZE}/${INVENTORY_SIZE}): libera spazio e rientra.`);
  return true;
}

function win(game) {
  const { id, partySize, metrics, chestSigils } = game.dungeon;
  const expedition = EXPEDITION_BY_ID[id];
  leaveDungeon(game);
  const first = !isCleared(game, id);
  game.dungeonClears[id] = (game.dungeonClears[id] || 0) + 1;
  const rewards = grantRewards(game, expedition, metrics);
  rewards.sigils = grantChestSigils(game, chestSigils);
  emitCombatEvent(game, 'expedition');
  victorySummary(game, id, metrics, rewards);
  const { gold, fragments, xp, drops } = rewards;
  const items = drops.map((d) => d.item);
  const best = items.find((i) => i.setId) || items.find(isJackpot);
  if (best) chime(game, best);
  const next = EXPEDITIONS[EXPEDITIONS.findIndex((e) => e.id === id) + 1];
  game.pushBanner('dawn', `${expedition.name.toUpperCase()} COMPLETATA`, first && next ? `${next.name.toUpperCase()} SBLOCCATA` : 'VITTORIA',
    `+${formatNumber(gold)} Oro • +${formatNumber(fragments)} ◆ • +${formatNumber(xp)} XP`, null, first ? 4200 : 2200);
  game.sound.playDawn();
  // Chi ha giocato a mano ha più tempo per guardare il bottino prima del rientro
  const timer = metrics.active > 0 ? DUNGEON.summaryDelay : DUNGEON.repeatDelay;
  if (game.dungeonRepeat && !pauseIfFull(game)) game.rerun = { id, partySize, zone: game.currentZone, timer };
  // Tutto è già accreditato e scritto prima che il Riepilogo compaia
  saveGame(game);
  game.emitHud();
}

// "Ripeti Dungeon" dal Riepilogo: stesso conto alla rovescia, annullabile, senza cambiare modalità
export function repeatFromSummary(game) {
  const summary = game.dungeonSummary;
  if (!summary || game.dungeon || pauseIfFull(game)) return false;
  game.rerun = { id: summary.id, partySize: 1, zone: game.currentZone, timer: DUNGEON.repeatDelay, keepMode: true };
  game.emitHud();
  return true;
}

export function closeSummary(game) {
  game.dungeonSummary = null;
  game.rerun = null;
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
  if (enterDungeon(game, rerun.id, { partySize: rerun.partySize }) && !rerun.keepMode) game.auto.enabled = true;
}

export function updateDungeon(game, dt) {
  const d = game.dungeon;
  for (let i = game.mobs.length - 1; i >= 0; i--) {
    if (game.mobs[i].dead) swapPop(game.mobs, i);
  }
  if (isDungeonWon(game)) { win(game); return; }
  if (game.hero.dead) { fail(game, 'SEI CADUTO'); return; }
  d.time -= dt;
  if (d.time <= 0) { fail(game, 'TEMPO SCADUTO'); return; }
  updateRunMetrics(game, dt);
  updateModifiers(game, dt);
  updateTelegraphs(game, dt);
  updateDebuffs(game, dt);
  if (game.hero.dead) return;
  updateShrine(game, dt);
  updateRooms(game);
  updateChests(game);
}
