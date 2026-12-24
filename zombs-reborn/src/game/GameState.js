import { HERO, SKILLS, ITEM_SLOTS, ZONE, STARTER_ITEM } from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { createAutoState } from './AutoPilot.js';
import { createItem } from './LootSystem.js';
import { createEnhanceState } from './EnhanceSystem.js';
import { createPresets } from './PresetSystem.js';
import { refreshHeroStats } from './HeroSystem.js';
import { generateWorld } from './WorldSystem.js';
import { initSpawns } from './SpawnSystem.js';
import { clearEffects } from './Effects.js';

export function initState(game, seed = null) {
  game.worldSeed = seed ?? RNG.createSeed();
  game.time = 0;
  game.kills = 0;
  game.bossKills = 0;
  game.gold = 0;
  game.fragments = 0;
  game.nextUid = 1;
  game.inventory = [];
  game.equipped = Object.fromEntries(ITEM_SLOTS.map((s) => [s.id, null]));
  game.skillLevels = Object.fromEntries(SKILLS.map((s) => [s.id, 1]));
  game.skillCd = Object.fromEntries(SKILLS.map((s) => [s.id, 0]));
  game.quest = { index: 0, progress: 0 };
  game.drops = [];
  game.enhance = createEnhanceState();
  game.talents = {};
  game.paragon = { level: 0, ranks: {} };
  game.bestiary = {};
  game.bestTier = 0;
  game.dungeon = null;
  game.toasts = [];
  game.autoSalvage = { common: false, uncommon: false };
  game.presets = createPresets();
  game.overlay = null;
  game.auto = createAutoState();
  game.keys = {};
  game.relicDraft = null;
  game.pendingDrafts = 0;
  game.draftCount = 0;
  game.offlineSummary = null;
  game.lastBanner = null;
  game.panel = null;
  game.paused = false;
  game.prog.reset();

  game.hero = {
    x: ZONE.village.x,
    y: ZONE.village.y,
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
    buffTimer: 0,
    buffPower: 0,
    walkPhase: 0,
    moveTarget: null,
    attackTarget: null,
    dash: null,
    order: null,
    shield: 0,
    shieldTime: 0,
    shieldCd: 0,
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
