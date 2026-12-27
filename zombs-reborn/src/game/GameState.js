import { createMeter } from './DpsMeter.js';
import { HERO, ITEM_SLOTS, ZONES, STARTER_ITEM, getChapter, getClass } from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { createAutoState } from './AutoPilot.js';
import { createItem } from './LootSystem.js';
import { createEnhanceState } from './EnhanceSystem.js';
import { createPresets } from './PresetSystem.js';
import { refreshHeroStats, freshCombatState } from './HeroSystem.js';
import { createSkillVariants, createCooldowns } from './SkillSystem.js';
import { createLoadout } from './LoadoutRules.js';
import { generateWorld } from './WorldSystem.js';
import { initSpawns } from './SpawnSystem.js';
import { clearEffects } from './Effects.js';
import { createBuffState } from './BuffSystem.js';
import { createTalentState } from './TalentRules.js';
import { createDodgeState } from './DodgeSystem.js';
import { createLootFeed } from './LootFeedSystem.js';
import { createHeroExtras } from './MigrationTappa4.js';
import { sanitizePortals } from './Portals.js';
import { loadAccount } from './AccountStore.js';
import { createZoneEvents } from './ZoneEventState.js';
import { newHeroUid } from './heroUid.js';

export function initState(game, seed = null, classId = 'warrior') {
  const cls = getClass(classId);
  game.heroName = cls.name;
  game.heroUid = newHeroUid();
  game.saveWarned = false;
  // `lastSavedAt` dell'ultima lettura o scrittura di questa partita; null = mai salvata
  game.savedAt = null;
  game.worldSeed = seed ?? RNG.createSeed();
  game.time = 0;
  game.tick = 0;
  game.accumulator = 0;
  game.commands = [];
  game.skillSource = {};
  game.dungeonAttempts = 0;
  game.hitstopSeq = 0;
  game.dodgeState = createDodgeState();
  game.lastManualInput = -Infinity;
  game.aim = null;
  game.lastHit = null;
  game.lootFeed = createLootFeed();
  game.dungeonSummary = null;
  game.sack = null;
  game.summarySeq = 0;
  game.kills = 0;
  game.bossKills = 0;
  game.gold = 0;
  game.fragments = 0;
  game.nextUid = 1;
  game.inventory = [];
  game.equipped = Object.fromEntries(ITEM_SLOTS.map((s) => [s.id, null]));
  game.skillVariants = createSkillVariants(cls.id);
  game.equippedSkills = createLoadout(cls.id);
  game.skillCombos = [[], []];
  game.skillCd = createCooldowns(cls.id);
  game.quest = { index: 0, progress: 0 };
  game.drops = [];
  game.difficulty = 'normal';
  game.variantRolls = 0;
  Object.assign(game, { meter: createMeter(), dummyMode: 'normal', dummyPractice: false, practiceTimer: 0 });
  Object.assign(game, createHeroExtras());
  loadAccount(game);
  game.bossHold = {};
  game.enhance = createEnhanceState();
  game.talents = createTalentState();
  game.paragon = { level: 0, ranks: {}, xp: 0 };
  game.bestiary = {};
  game.dungeonClears = {};
  game.dungeonRepeat = false;
  game.rerun = null;
  game.dungeon = null;
  game.currentZone = 'lightshire';
  game.discoveredPortals = sanitizePortals();
  game.zoneState = {};
  Object.assign(game, createZoneEvents());
  game.chapter = getChapter(ZONES.lightshire.chapterId);
  game.toasts = [];
  game.autoSalvage = { common: false, uncommon: false, rare: false, epic: false };
  game.presets = createPresets();
  game.overlay = null;
  game.auto = createAutoState();
  game.keys = {};
  game.relicSeen = false;
  game.relicRolls = 0;
  game.offlineSummary = null;
  game.skillAutoCast = [false, false, false, false, false];
  createBuffState(game);
  game.manualCastHold = 0;
  game.batch = null;
  game.lastBanner = null;
  game.panel = null;
  game.paused = false;

  game.hero = {
    classId: cls.id,
    x: ZONES.lightshire.village.x,
    y: ZONES.lightshire.village.y,
    radius: HERO.radius,
    angle: -Math.PI / 2,
    level: 1,
    xp: 0,
    hp: 1,
    mana: 0,
    stats: null,
    dead: false,
    respawnTimer: 0,
    hitFlash: 0,
    swingTimer: 0,
    swingCooldown: 0,
    combatTimer: 0,
    walkPhase: 0,
    moveTarget: null,
    attackTarget: null,
    order: null,
    ...freshCombatState(),
  };
  game.equipped.weapon = createItem(game, STARTER_ITEM);
  refreshHeroStats(game);
  game.hero.hp = game.hero.stats.maxHp;
  game.hero.mana = game.hero.stats.maxMana;
  game.camera = { x: game.hero.x, y: game.hero.y };

  clearEffects(game);
  generateWorld(game);
  initSpawns(game);
}
