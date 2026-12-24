import {
  WORLD_SIZE,
  TILE_SIZE,
  DAY_DURATION,
  BUILDINGS,
  ZOMBIE_TYPES,
  getBuildingStats,
} from '../data/config.js';
import { RNG } from '../core/RNG.js';
import { Save } from '../core/Save.js';

export function saveGame(game, label = null) {
  if (game.gameOver || (!game.hasStash() && game.dayNumber <= 1)) return;
  try {
    const payload = {
      v: 6,
      worldSeed: game.worldSeed,
      progression: game.prog.serialize(),
      heroLevel: game.heroLevel,
      heroXp: game.heroXp,
      kills: game.kills,
      resources: game.resources,
      gear: game.gear,
      activeWeapon: game.activeWeapon,
      potions: game.potions,
      player: {
        x: Math.round(game.player.x),
        y: Math.round(game.player.y),
        hp: Math.round(game.player.hp),
        maxHp: game.player.maxHp,
      },
      cycleStarted: game.cycleStarted,
      isNight: game.isNight,
      dayNumber: game.dayNumber,
      phaseTimer: Number(game.phaseTimer.toFixed(2)),
      zombiesToSpawn: game.zombiesToSpawn,
      nodes: game.nodes.map((n) => ({
        type: n.type,
        x: Math.round(n.x),
        y: Math.round(n.y),
        radius: Math.round(n.radius),
        amount: Math.round(n.amount ?? (n.type === 'tree' ? 140 : 160)),
        maxAmount: n.maxAmount ?? (n.type === 'tree' ? 140 : 160),
        seed: Number(n.seed.toFixed(2)),
      })),
      buildings: game.buildings.map((b) => ({
        uid: b.uid,
        id: b.id,
        level: b.level,
        x: b.x,
        y: b.y,
        hp: Math.round(b.hp),
        invested: b.invested,
        targetMode: b.targetMode,
      })),
      zombies: game.zombies
        .filter((z) => !z.dead)
        .map((z) => ({
          type: z.def.id,
          x: Math.round(z.x),
          y: Math.round(z.y),
          hp: Math.round(z.hp),
          maxHp: z.maxHp,
          damage: z.damage,
        })),
    };
    if (!Save.save(payload)) return;
    const nowStr = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    game.saveStatusText = label || `Salvato ${nowStr}`;
  } catch (e) {
    console.warn('Errore salvataggio:', e);
  }
}

export function loadGame(game) {
  try {
    const d = Save.load();
    if (!d) return false;

    game.worldSeed = d.worldSeed || RNG.createSeed();
    game.relicRng = new RNG(game.worldSeed).fork('relics');
    game.gameOver = false;
    game.gameOverReason = '';
    game.shopOpen = false;
    game.relicDraft = null;
    game.relicDraftPool = null;
    game.bannerSeq = 0;
    game.lastBanner = null;
    game.kills = d.kills || 0;
    game.selectedBuild = null;
    game.selectedEntity = null;

    game.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0, ...(d.gear || {}) };
    game.activeWeapon =
      d.activeWeapon && (d.activeWeapon === 'pickaxe' || game.gear[d.activeWeapon] > 0)
        ? d.activeWeapon
        : 'pickaxe';
    game.potions = d.potions || 0;

    game.initHeroProgress(d.heroLevel, d.heroXp);
    game.prog.load(d.progression);

    const maxHp = game.getPlayerMaxHp();
    game.player = {
      x: d.player.x,
      y: d.player.y,
      radius: 20,
      speed: 235,
      angle: 0,
      hp: Math.min(maxHp, d.player.hp),
      maxHp,
      hitFlash: 0,
      swingTimer: 0,
      swingCooldown: 0,
      slowMoveTimer: 0,
    };
    game.refreshHeroStats();
    game.camera = { x: game.player.x, y: game.player.y };

    game.resources = { ...d.resources };
    game.goldAccum = 0;
    game.woodAccum = 0;
    game.stoneAccum = 0;

    game.cycleStarted = Boolean(d.cycleStarted);
    game.isNight = Boolean(d.isNight);
    game.dayNumber = d.dayNumber || 1;
    game.renderer.setTheme(game.getCurrentChapter().theme);
    game.phaseTimer = typeof d.phaseTimer === 'number' ? d.phaseTimer : DAY_DURATION;
    game.nightAlpha = game.isNight ? 0.82 : 0;
    game.zombiesToSpawn = d.zombiesToSpawn || 0;
    game.spawnCooldown = 0.6;

    if (Array.isArray(d.nodes) && d.nodes.length > 0) {
      game.nodes = d.nodes.map((n) => {
        const defMax = n.type === 'tree' ? 140 : 160;
        return {
          ...n,
          amount: typeof n.amount === 'number' ? n.amount : defMax,
          maxAmount: typeof n.maxAmount === 'number' ? n.maxAmount : defMax,
          hitFlash: 0,
          wobble: 0,
        };
      });
      game.nodeGrid.rebuild(game.nodes);
      game.renderer.invalidateWorldCache();
    } else {
      game.nodes = [];
      game.generateWorld();
    }

    let maxUid = 0;
    game.buildings = [];
    const seenPos = new Map();

    for (const sb of d.buildings || []) {
      const def = BUILDINGS[sb.id];
      if (!def) continue;
      const posKey = `${sb.id}:${sb.x},${sb.y}`;
      const prev = seenPos.get(posKey);
      if (prev) {
        if ((sb.level || 1) > prev.level) {
          prev.level = sb.level || 1;
          prev.stats = getBuildingStats(def, prev.level);
          prev.maxHp = prev.stats.maxHp;
          prev.hp = Math.min(prev.maxHp, sb.hp);
          prev.invested = sb.invested || prev.invested;
        }
        continue;
      }

      const stats = getBuildingStats(def, sb.level || 1);
      const w = def.size * TILE_SIZE;
      const h = def.size * TILE_SIZE;
      if (sb.uid > maxUid) maxUid = sb.uid;
      const b = {
        uid: sb.uid,
        id: sb.id,
        level: sb.level || 1,
        x: sb.x,
        y: sb.y,
        w,
        h,
        cx: sb.x + w / 2,
        cy: sb.y + h / 2,
        hp: Math.min(stats.maxHp, sb.hp),
        maxHp: stats.maxHp,
        stats,
        def,
        invested: sb.invested || { ...def.cost },
        targetMode: sb.targetMode || 'closest',
        isOpen: false,
        angle: 0,
        fireCooldown: 0,
        recoil: 0,
        hitFlash: 0,
        veinCd: 0,
        overclockTimer: 0,
        targetNode: null,
        harvestTimer: Math.random() * 0.6,
        harvestSwing: 0,
      };
      b.targetNode = game.findHarvestNode(b);
      seenPos.set(posKey, b);
      game.buildings.push(b);
    }
    game.nextUid = maxUid + 1;

    game.zombies = (d.zombies || [])
      .filter((sz) => ZOMBIE_TYPES[sz.type])
      .map((sz) => {
        const def = ZOMBIE_TYPES[sz.type];
        return game.createZombie(def, sz.x, sz.y, sz.hp, sz.damage, def.speed, sz.maxHp);
      });

    game.clearTransientEffects();
    game.minedNodeInfo = null;
    game.zombieAI.markDirty();
    game.saveStatusText = 'Partita caricata';
    game.planWaveFronts();
    game.emitHud();
    return true;
  } catch (e) {
    console.warn('Errore caricamento salvataggio:', e);
    return false;
  }
}

export function resetGame(game, clearStorage = true, customSeed = null) {
  if (clearStorage) Save.clear();

  game.gameOver = false;
  game.gameOverReason = '';
  game.shopOpen = false;
  game.relicDraft = null;
  game.relicDraftPool = null;
  game.bannerSeq = 0;
  game.lastBanner = null;
  game.kills = 0;
  game.selectedBuild = null;
  game.selectedEntity = null;
  game.saveStatusText = 'Auto-save attivo';

  game.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0 };
  game.activeWeapon = 'pickaxe';
  game.potions = 0;

  game.initHeroProgress(1, 0);
  game.prog.reset();

  game.player = {
    x: WORLD_SIZE / 2,
    y: WORLD_SIZE / 2,
    radius: 20,
    speed: 235,
    angle: 0,
    hp: 65,
    maxHp: 65,
    hitFlash: 0,
    swingTimer: 0,
    swingCooldown: 0,
    slowMoveTimer: 0,
  };
  game.refreshHeroStats();
  game.camera = { x: game.player.x, y: game.player.y };

  game.resources = { wood: 35, stone: 25, gold: 50 };
  game.goldAccum = 0;
  game.woodAccum = 0;
  game.stoneAccum = 0;

  game.cycleStarted = true;
  game.minedNodeInfo = null;
  game.isNight = false;
  game.dayNumber = 1;
  game.renderer.setTheme(game.getCurrentChapter().theme);
  game.phaseTimer = DAY_DURATION;
  game.nightAlpha = 0;
  game.zombiesToSpawn = 0;
  game.spawnCooldown = 0;

  game.nodes = [];
  game.buildings = [];
  game.zombies = [];
  game.clearTransientEffects();

  game.worldSeed = customSeed !== null ? new RNG(customSeed).seed : RNG.createSeed();
  game.relicRng = new RNG(game.worldSeed).fork('relics');
  game.generateWorld();
  game.zombieAI.markDirty();
  game.planWaveFronts();
  game.emitHud();
}