import {
  WORLD_SIZE,
  TILE_SIZE,
  DAY_DURATION,
  NIGHT_DURATION,
  MAX_TIER,
  TIERS,
  BUILDINGS,
  ZOMBIE_TYPES,
  SHOP_ITEMS,
  POTION_CONFIG,
  HERO_ABILITIES,
  getBuildingStats,
  getUpgradeCost,
  getXpForLevel,
  getWaveDifficulty,
  WAVES_PER_CHAPTER,
  getChapterForWave,
} from '../data/config.js';
import { Sound } from './Sound.js';
import { Renderer } from './Renderer.js';
import { RNG } from '../core/RNG.js';
import { Save, MetaSave } from '../core/Save.js';
import { SpatialGrid } from '../core/SpatialGrid.js';
import { Progression } from '../systems/Progression.js';
import { ZombieAI } from '../systems/ZombieAI.js';

const MAX_PARTICLES = 260;
const MAX_DECALS = 70;
const MAX_ENTITY_PAD = 48;

function swapPop(arr, i) {
  const last = arr.length - 1;
  if (i !== last) arr[i] = arr[last];
  arr.pop();
}

export class Game {
  constructor(canvas, minimapCanvas, onHudUpdate) {
    this.canvas = canvas;
    this.onHudUpdate = onHudUpdate;

    this.sound = new Sound();
    this.renderer = new Renderer(canvas, minimapCanvas);
    this.prog = new Progression();
    this.zombieAI = new ZombieAI();
    this.relicRng = null;

    this.nodeGrid = new SpatialGrid(WORLD_SIZE, 192);
    this.zombieGrid = new SpatialGrid(WORLD_SIZE, 192);

    window.addEventListener('resize', () => this.resize());

    this.keys = {};
    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, down: false };
    this.nextUid = 1;
    this.bestWave = Save.getBestWave();
    this.saveStatusText = 'Auto-save attivo';
    this.autoSaveTimer = 0;

    this.inMenu = true;
    this.paused = false;
    this.shopOpen = false;
    this.relicDraft = null;
    this.relicDraftPool = null;
    this.bannerSeq = 0;
    this.lastBanner = null;

    this.bindInputs();
    if (!this.loadGame()) this.resetGame(false);

    this.lastTime = performance.now();
    this.hudTick = 0;
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    this.renderer.resize();
  }

  isNightLocked() {
    return this.cycleStarted && this.isNight;
  }

  getCurrentChapter() {
    return getChapterForWave(this.dayNumber);
  }

  isUiBlocking() {
    return this.gameOver || this.inMenu || this.paused || this.shopOpen || Boolean(this.relicDraft);
  }

  // --- STATISTICHE, ARMERIA & RELIQUIE ---
  getPlayerMaxHp() {
    const aLv = this.gear.armor;
    const armorHp = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].bonusHp : 0;
    const base = 65 + armorHp + ((this.heroLevel || 1) - 1) * 4 + this.prog.getBonusHp();
    return Math.max(20, Math.round(base * (this.prog.getMods().hpMult || 1)));
  }

  getPlayerDamageReduction() {
    const aLv = this.gear.armor;
    const armorDr = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].dmgReduce : 0;
    return Math.min(0.45, armorDr);
  }

  getHeroDamageMult() {
    return (1 + (this.heroLevel - 1) * 0.03) * this.prog.getHeroDmgMult();
  }

  getBaseSafeRadius() {
    const stash = this.getStash();
    if (!stash) return 0;

    let maxReach = 240;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.id === 'stash' || b.def.isTrap) continue;
      const d = Math.hypot(b.cx - stash.cx, b.cy - stash.cy);
      if (d <= 560) {
        const extra = b.stats.lightRadius > 0 ? b.stats.lightRadius * 0.45 : Math.max(b.w, b.h) * 0.5 + 95;
        maxReach = Math.max(maxReach, d + extra);
      }
    }
    return Math.min(680, Math.round(maxReach));
  }

  isPlayerSafeInsideBase() {
    const stash = this.getStash();
    if (!stash) return true;
    const safeR = this.getBaseSafeRadius();
    const dx = this.player.x - stash.cx;
    const dy = this.player.y - stash.cy;
    return dx * dx + dy * dy <= safeR * safeR;
  }

  refreshHeroStats() {
    const oldMax = this.player.maxHp;
    this.player.maxHp = this.getPlayerMaxHp();
    if (this.player.maxHp > oldMax) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + (this.player.maxHp - oldMax));
    } else if (this.player.hp > this.player.maxHp) {
      this.player.hp = this.player.maxHp;
    }
    this.player.speed = Math.round((235 + (this.heroLevel - 1) * 2) * this.prog.getMoveSpeedMult());
  }

  rollHeroDamage(baseDmg) {
    const dmg = Math.max(1, Math.round(baseDmg * this.getHeroDamageMult()));
    return { dmg, isCrit: false };
  }

  toggleShop(forceState = null) {
    if (this.gameOver || this.inMenu || this.paused || this.relicDraft) return;
    const opening = forceState !== null ? forceState : !this.shopOpen;
    if (opening && this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Armeria aperta solo di giorno!', '#f87171');
      return;
    }
    this.shopOpen = opening;
    if (this.shopOpen) {
      this.mouse.down = false;
      this.selectedBuild = null;
    }
    this.emitHud();
  }

  openRelicDraft(pool = 'boss') {
    if (!this.relicRng) this.relicRng = new RNG(this.worldSeed).fork('relics');
    const choices = this.prog.rollRelicDraft(3, { rng: this.relicRng, pool });
    if (choices.length === 0) return;
    this.relicDraft = choices;
    this.relicDraftPool = pool;
    this.shopOpen = false;
    this.mouse.down = false;
    this.keys = {};
    this.emitHud();
  }

  rerollRelicDraft() {
    if (!this.relicDraft || !this.prog.consumeReroll()) return;
    if (!this.relicRng) this.relicRng = new RNG(this.worldSeed).fork('relics');
    const choices = this.prog.rollRelicDraft(3, { rng: this.relicRng, pool: this.relicDraftPool });
    if (choices.length > 0) this.relicDraft = choices;
    this.sound.playBuy();
    this.saveGame();
    this.emitHud();
  }

  pickRelic(relicId) {
    if (!this.relicDraft || !this.prog.addRelic(relicId)) return;
    this.relicDraft = null;
    this.relicDraftPool = null;
    MetaSave.discoverRelic(relicId);
    this.refreshHeroStats();
    this.sound.playLevelUp();
    this.spawnParticles(this.player.x, this.player.y, '#f59e0b', 22);

    if (this.prog.lastUnlockedTransformations.length > 0) {
      const tr = this.prog.lastUnlockedTransformations[0];
      this.pushBanner('chapter', 'TRASFORMAZIONE ATTIVA', tr.name.toUpperCase(), tr.desc, '#f59e0b', 4200);
    }

    this.saveGame();
    this.emitHud();
  }

  equipWeapon(weaponId) {
    if (weaponId !== 'pickaxe' && this.gear[weaponId] <= 0) return;
    this.activeWeapon = weaponId;
    this.selectedBuild = null;
    this.sound.playPlace();
    this.emitHud();
  }

  cycleWeapon(dir = 1) {
    const unlocked = ['pickaxe'];
    if (this.gear.sword > 0) unlocked.push('sword');
    if (this.gear.bow > 0) unlocked.push('bow');
    if (unlocked.length <= 1) return;
    const idx = unlocked.indexOf(this.activeWeapon);
    this.equipWeapon(unlocked[(idx + dir + unlocked.length) % unlocked.length]);
  }

  buyOrUpgradeGear(itemId) {
    const item = SHOP_ITEMS[itemId];
    if (!item) return;
    const curLv = this.gear[itemId] || 0;
    if (curLv >= item.levels.length) return;

    const nextDef = item.levels[curLv];
    if (this.resources.gold < nextDef.costGold) return;

    this.resources.gold -= nextDef.costGold;
    this.gear[itemId] = curLv + 1;

    if (itemId === 'armor') {
      this.refreshHeroStats();
    } else if (curLv === 0 && item.category === 'weapon') {
      this.activeWeapon = itemId;
    }

    this.sound.playBuy();
    this.spawnParticles(this.player.x, this.player.y, nextDef.color, 14);
    this.addFloatingText(this.player.x, this.player.y - 30, `${item.name} ${nextDef.tier}!`, nextDef.color);
    this.saveGame();
    this.emitHud();
  }

  buyPotion() {
    if (this.potions >= POTION_CONFIG.maxStack || this.resources.gold < POTION_CONFIG.costGold) return;
    this.resources.gold -= POTION_CONFIG.costGold;
    this.potions += 1;
    this.sound.playBuy();
    this.saveGame();
    this.emitHud();
  }

  usePotion() {
    if (this.gameOver || this.potions <= 0 || this.player.hp >= this.player.maxHp) return;
    this.potions -= 1;
    const heal = Math.round(this.player.maxHp * POTION_CONFIG.healPct);
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    this.sound.playPotion();
    this.spawnParticles(this.player.x, this.player.y, '#4ade80', 14);
    this.addFloatingText(this.player.x, this.player.y - 26, `+${heal} HP`, '#4ade80');
    this.saveGame();
    this.emitHud();
  }

  // --- SALVATAGGIO & RESET ---

  saveGame(label = null) {
    if (this.gameOver || (!this.hasStash() && this.dayNumber <= 1)) return;
    try {
      const payload = {
        v: 6,
        worldSeed: this.worldSeed,
        progression: this.prog.serialize(),
        heroLevel: this.heroLevel,
        heroXp: this.heroXp,
        kills: this.kills,
        resources: this.resources,
        gear: this.gear,
        activeWeapon: this.activeWeapon,
        potions: this.potions,
        player: {
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          hp: Math.round(this.player.hp),
          maxHp: this.player.maxHp,
        },
        cycleStarted: this.cycleStarted,
        isNight: this.isNight,
        dayNumber: this.dayNumber,
        phaseTimer: Number(this.phaseTimer.toFixed(2)),
        zombiesToSpawn: this.zombiesToSpawn,
        nodes: this.nodes.map((n) => ({
          type: n.type,
          x: Math.round(n.x),
          y: Math.round(n.y),
          radius: Math.round(n.radius),
          amount: Math.round(n.amount ?? (n.type === 'tree' ? 140 : 160)),
          maxAmount: n.maxAmount ?? (n.type === 'tree' ? 140 : 160),
          seed: Number(n.seed.toFixed(2)),
        })),
        buildings: this.buildings.map((b) => ({
          uid: b.uid,
          id: b.id,
          level: b.level,
          x: b.x,
          y: b.y,
          hp: Math.round(b.hp),
          invested: b.invested,
          targetMode: b.targetMode,
        })),
        zombies: this.zombies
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
      this.saveStatusText = label || `Salvato ${nowStr}`;
    } catch (e) {
      console.warn('Errore salvataggio:', e);
    }
  }


  loadGame() {
    try {
      const d = Save.load();
      if (!d) return false;

      this.worldSeed = d.worldSeed || RNG.createSeed();
      this.relicRng = new RNG(this.worldSeed).fork('relics');
      this.gameOver = false;
      this.gameOverReason = '';
      this.shopOpen = false;
      this.relicDraft = null;
      this.relicDraftPool = null;
      this.bannerSeq = 0;
      this.lastBanner = null;
      this.kills = d.kills || 0;
      this.selectedBuild = null;
      this.selectedEntity = null;

      this.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0, ...(d.gear || {}) };
      this.activeWeapon =
        d.activeWeapon && (d.activeWeapon === 'pickaxe' || this.gear[d.activeWeapon] > 0)
          ? d.activeWeapon
          : 'pickaxe';
      this.potions = d.potions || 0;

      this.initHeroProgress(d.heroLevel, d.heroXp);
      this.prog.load(d.progression);

      const maxHp = this.getPlayerMaxHp();
      this.player = {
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
      this.refreshHeroStats();
      this.camera = { x: this.player.x, y: this.player.y };

      this.resources = { ...d.resources };
      this.goldAccum = 0;
      this.woodAccum = 0;
      this.stoneAccum = 0;

      this.cycleStarted = Boolean(d.cycleStarted);
      this.isNight = Boolean(d.isNight);
      this.dayNumber = d.dayNumber || 1;
      this.renderer.setTheme(this.getCurrentChapter().theme);
      this.phaseTimer = typeof d.phaseTimer === 'number' ? d.phaseTimer : DAY_DURATION;
      this.nightAlpha = this.isNight ? 0.82 : 0;
      this.zombiesToSpawn = d.zombiesToSpawn || 0;
      this.spawnCooldown = 0.6;

      if (Array.isArray(d.nodes) && d.nodes.length > 0) {
        this.nodes = d.nodes.map((n) => {
          const defMax = n.type === 'tree' ? 140 : 160;
          return {
            ...n,
            amount: typeof n.amount === 'number' ? n.amount : defMax,
            maxAmount: typeof n.maxAmount === 'number' ? n.maxAmount : defMax,
            hitFlash: 0,
            wobble: 0,
          };
        });
        this.nodeGrid.rebuild(this.nodes);
        this.renderer.invalidateWorldCache();
      } else {
        this.nodes = [];
        this.generateWorld();
      }

      let maxUid = 0;
      this.buildings = [];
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
        b.targetNode = this.findHarvestNode(b);
        seenPos.set(posKey, b);
        this.buildings.push(b);
      }
      this.nextUid = maxUid + 1;

      this.zombies = (d.zombies || [])
        .filter((sz) => ZOMBIE_TYPES[sz.type])
        .map((sz) => {
          const def = ZOMBIE_TYPES[sz.type];
          return this.createZombie(def, sz.x, sz.y, sz.hp, sz.damage, def.speed, sz.maxHp);
        });

      this.clearTransientEffects();
      this.minedNodeInfo = null;
      this.zombieAI.markDirty();
      this.saveStatusText = 'Partita caricata';
      this.planWaveFronts();
      this.emitHud();
      return true;
    } catch (e) {
      console.warn('Errore caricamento salvataggio:', e);
      return false;
    }
  }

  clearSave() {
    Save.clear();
  }

  clearTransientEffects() {
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.explosions = [];
    this.slashes = [];
    this.particles = [];
    this.floatingTexts = [];
    this.decals = [];
    this.wasps = [];
    this.puddles = [];
    this.lightnings = [];
    this.orbitalAngle = 0;
    this.shake = 0;
  }

  resetGame(clearStorage = true, customSeed = null) {
    if (clearStorage) this.clearSave();

    this.gameOver = false;
    this.gameOverReason = '';
    this.shopOpen = false;
    this.relicDraft = null;
    this.relicDraftPool = null;
    this.bannerSeq = 0;
    this.lastBanner = null;
    this.kills = 0;
    this.selectedBuild = null;
    this.selectedEntity = null;
    this.saveStatusText = 'Auto-save attivo';

    this.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0 };
    this.activeWeapon = 'pickaxe';
    this.potions = 0;

    this.initHeroProgress(1, 0);
    this.prog.reset();

    this.player = {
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
    this.refreshHeroStats();
    this.camera = { x: this.player.x, y: this.player.y };

    this.resources = { wood: 35, stone: 25, gold: 50 };
    this.goldAccum = 0;
    this.woodAccum = 0;
    this.stoneAccum = 0;

    this.cycleStarted = true;
    this.minedNodeInfo = null;
    this.isNight = false;
    this.dayNumber = 1;
    this.renderer.setTheme(this.getCurrentChapter().theme);
    this.phaseTimer = DAY_DURATION;
    this.nightAlpha = 0;
    this.zombiesToSpawn = 0;
    this.spawnCooldown = 0;

    this.nodes = [];
    this.buildings = [];
    this.zombies = [];
    this.clearTransientEffects();

    this.worldSeed = customSeed !== null ? new RNG(customSeed).seed : RNG.createSeed();
    this.relicRng = new RNG(this.worldSeed).fork('relics');
    this.generateWorld();
    this.zombieAI.markDirty();
    this.planWaveFronts();
    this.emitHud();
  }


  generateWorld() {
    const rng = new RNG(this.worldSeed).fork('world');
    const center = WORLD_SIZE / 2;
    const treeRatio = this.getCurrentChapter().treeRatio;
    this.nodes = [];

    for (let i = 0; i < 135; i++) {
      const type = rng.next() < treeRatio ? 'tree' : 'stone';
      const radius = type === 'tree' ? 32 + rng.next() * 10 : 28 + rng.next() * 10;
      const maxAmount = type === 'tree' ? 140 : 160;

      let x = 0;
      let y = 0;
      let valid = false;
      for (let tries = 0; tries < 28; tries++) {
        x = 120 + rng.next() * (WORLD_SIZE - 240);
        y = 120 + rng.next() * (WORLD_SIZE - 240);
        const cdx = x - center;
        const cdy = y - center;
        if (cdx * cdx + cdy * cdy < 230 * 230) continue;

        valid = true;
        for (let j = 0; j < this.nodes.length; j++) {
          const n = this.nodes[j];
          const minD = radius + n.radius + 70;
          const ndx = x - n.x;
          const ndy = y - n.y;
          if (ndx * ndx + ndy * ndy < minD * minD) {
            valid = false;
            break;
          }
        }
        if (valid) break;
      }

      if (valid) {
        this.nodes.push({
          type,
          x,
          y,
          radius,
          amount: maxAmount,
          maxAmount,
          hitFlash: 0,
          wobble: 0,
          seed: rng.next() * Math.PI * 2,
        });
      }
    }

    this.nodeGrid.rebuild(this.nodes);
    this.renderer.invalidateWorldCache();
  }

  harvestNode(n, rawAmount) {
    if (!n || (n.amount ?? 1) <= 0) return 0;
    const taken = Math.min(n.amount, rawAmount);
    n.amount -= taken;
    if (n.amount <= 0) {
      const idx = this.nodes.indexOf(n);
      if (idx !== -1) this.nodes.splice(idx, 1);
      this.nodeGrid.rebuild(this.nodes);
      this.zombieAI.markDirty();
      this.renderer.invalidateWorldCache();
      this.spawnParticles(n.x, n.y, n.type === 'tree' ? '#4d7c0f' : '#94a3b8', 14);
      for (let i = 0; i < this.buildings.length; i++) {
        if (this.buildings[i].targetNode === n) {
          this.buildings[i].targetNode = this.findHarvestNode(this.buildings[i]);
        }
      }
    }
    return taken;
  }

  respawnNodes(count = 4) {
    if (this.nodes.length >= 135) return;
    const stash = this.getStash();
    const cx = stash ? stash.cx : WORLD_SIZE / 2;
    const cy = stash ? stash.cy : WORLD_SIZE / 2;
    const safeR = stash ? this.getBaseSafeRadius() + 90 : 280;
    const treeRatio = this.getCurrentChapter().treeRatio;
    let added = 0;

    for (let k = 0; k < count && this.nodes.length < 135; k++) {
      const type = Math.random() < treeRatio ? 'tree' : 'stone';
      const radius = type === 'tree' ? 32 + Math.random() * 10 : 28 + Math.random() * 10;
      const maxAmount = type === 'tree' ? 140 : 160;

      for (let tries = 0; tries < 24; tries++) {
        const x = 120 + Math.random() * (WORLD_SIZE - 240);
        const y = 120 + Math.random() * (WORLD_SIZE - 240);
        if ((x - cx) ** 2 + (y - cy) ** 2 < safeR * safeR) continue;

        let valid = true;
        for (let j = 0; j < this.nodes.length; j++) {
          const n = this.nodes[j];
          const minD = radius + n.radius + 70;
          if ((x - n.x) ** 2 + (y - n.y) ** 2 < minD * minD) { valid = false; break; }
        }
        if (!valid) continue;

        for (let j = 0; j < this.buildings.length; j++) {
          const b = this.buildings[j];
          if (this.circleRectOverlap(x, y, radius + 30, b.x, b.y, b.w, b.h)) { valid = false; break; }
        }
        if (!valid) continue;

        this.nodes.push({
          type, x, y, radius,
          amount: maxAmount, maxAmount,
          hitFlash: 0, wobble: 0,
          seed: Math.random() * Math.PI * 2,
        });
        added++;
        break;
      }
    }

    if (added > 0) {
      this.nodeGrid.rebuild(this.nodes);
      this.zombieAI.markDirty();
      this.renderer.invalidateWorldCache();
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.def.requiresNode && !b.targetNode) b.targetNode = this.findHarvestNode(b);
      }
    }
  }

  // --- INPUT ---
  bindInputs() {
    window.addEventListener('keydown', (e) => {
      this.sound.unlock();
      if (this.gameOver || this.inMenu) return;

      const k = e.key.toLowerCase();
      if (k === 'p') {
        this.togglePause();
        return;
      }
      if (k === 'escape') {
        if (this.relicDraft) return;
        if (this.shopOpen) { this.toggleShop(false); return; }
        if (this.selectedBuild || this.selectedEntity) {
          this.selectBuild(null);
          this.selectEntity(null);
          return;
        }
        this.togglePause();
        return;
      }

      if (this.paused || this.relicDraft) return;
      if (k === 'b') { this.toggleShop(); return; }
      if (k === 'tab') {
        e.preventDefault();
        if (!this.shopOpen) this.cycleWeapon(1);
        return;
      }

      if (this.shopOpen) return;
      if (k === 'shift') { this.triggerDash(); return; }
      if (e.code === 'Space') { e.preventDefault(); this.triggerShockwave(); return; }

      this.keys[k] = true;

      if (k === 'q') this.usePotion();
      else if (k === 'r') this.repairAllBuildings();
      else if (k === 'm') { this.sound.toggleMute(); this.emitHud(); }
      else if (k === 'e' && this.selectedEntity) this.upgradeBuilding(this.selectedEntity);
      else if (k === 'x' && this.selectedEntity) this.sellBuilding(this.selectedEntity);
      else {
        const match = Object.values(BUILDINGS).find((b) => b.key === k);
        if (match) this.selectBuild(this.selectedBuild === match.id ? null : match.id);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener('wheel', (e) => {
      if (this.isUiBlocking() || this.selectedBuild) return;
      this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.sound.unlock();
      if (this.isUiBlocking()) return;
      if (e.button === 2) {
        this.selectBuild(null);
        this.selectEntity(null);
        return;
      }
      if (e.button === 0) {
        this.mouse.down = true;
        if (this.selectedBuild) {
          this.tryPlaceBuilding();
          return;
        }
        const wm = this.getWorldMouse();
        const clicked = this.findBuildingAt(wm.x, wm.y);
        if (clicked) {
          this.selectEntity(this.selectedEntity === clicked ? null : clicked);
          this.mouse.down = false;
        } else if (this.selectedEntity) {
          this.selectEntity(null);
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('beforeunload', () => this.saveGame());
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { this.lastTime = performance.now(); return; }
      if (this.inMenu || this.gameOver) return;
      this.saveGame();
      if (!this.paused) this.togglePause(true);
    });
  }

  // --- EDIFICI, COSTRUZIONE & GESTIONE ---
  findBuildingAt(wx, wy) {
    for (let i = this.buildings.length - 1; i >= 0; i--) {
      const b = this.buildings[i];
      if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return b;
    }
    return null;
  }

  selectBuild(buildId) {
    if (buildId && this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Costruzione solo di giorno!', '#f87171');
      return;
    }
    if (buildId && !this.canSelectBuilding(buildId)) return;
    this.selectedBuild = buildId;
    if (buildId) this.selectedEntity = null;
    this.emitHud();
  }

  selectEntity(b) {
    this.selectedEntity = b;
    if (b) this.selectedBuild = null;
    this.emitHud();
  }

  getStash() {
    for (let i = 0; i < this.buildings.length; i++) {
      if (this.buildings[i].id === 'stash') return this.buildings[i];
    }
    return null;
  }

  getStashLevel() {
    const s = this.getStash();
    return s ? s.level : 0;
  }

  countBuildings(id) {
    let c = 0;
    for (let i = 0; i < this.buildings.length; i++) if (this.buildings[i].id === id) c++;
    return c;
  }

  hasStash() {
    return Boolean(this.getStash());
  }

  canSelectBuilding(id) {
    const def = BUILDINGS[id];
    if (!def) return false;
    if (id !== 'stash' && !this.hasStash()) return false;
    return this.countBuildings(id) < def.maxCount;
  }

  canAfford(cost) {
    return Boolean(
      cost &&
      this.resources.wood >= cost.wood &&
      this.resources.stone >= cost.stone &&
      this.resources.gold >= cost.gold
    );
  }

  spend(cost) {
    this.resources.wood -= cost.wood;
    this.resources.stone -= cost.stone;
    this.resources.gold -= cost.gold;
  }

  canUpgradeBuilding(b) {
    if (!b || b.level >= MAX_TIER) return { ok: false, reason: 'Livello massimo raggiunto' };
    if (this.isNightLocked()) return { ok: false, reason: 'Potenziamenti solo di giorno!' };
    const ch = this.getCurrentChapter();
    if (b.level >= ch.maxTier) {
      return { ok: false, reason: `Tier ${b.level + 1} sbloccabile nel Capitolo ${ch.id + 1}!` };
    }
    if (b.id !== 'stash' && b.level >= this.getStashLevel()) {
      return { ok: false, reason: `Potenzia prima il Gold Stash al Lv.${b.level + 1}!` };
    }
    const cost = getUpgradeCost(b.def, b.level);
    if (!this.canAfford(cost)) return { ok: false, reason: 'Risorse insufficienti', cost };
    return { ok: true, cost };
  }

  upgradeBuilding(b, silent = false) {
    if (this.isNightLocked()) {
      if (!silent) this.addFloatingText(this.player.x, this.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
      return false;
    }
    const check = this.canUpgradeBuilding(b);
    if (!check.ok) return false;

    this.spend(check.cost);
    b.invested.wood += check.cost.wood;
    b.invested.stone += check.cost.stone;
    b.invested.gold += check.cost.gold;

    b.level += 1;
    const stats = getBuildingStats(b.def, b.level);
    const hpGain = stats.maxHp - b.maxHp;
    b.maxHp = stats.maxHp;
    b.hp = Math.min(b.maxHp, b.hp + Math.max(hpGain, Math.round(b.maxHp * 0.35)));
    b.stats = stats;
    this.zombieAI.markDirty();

    this.spawnParticles(b.cx, b.cy, TIERS[b.level].trim, 12);
    if (!silent) {
      this.sound.playUpgrade();
      this.addFloatingText(b.cx, b.y - 8, `${b.def.name} Lv.${b.level}!`, TIERS[b.level].badge);
      this.saveGame();
      this.emitHud();
    }
    return true;
  }

  upgradeAllOfTypes(typeIds, label) {
    if (this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
      return 0;
    }
    const stashLv = this.getStashLevel();
    const cap = Math.min(MAX_TIER, this.getCurrentChapter().maxTier);
    const targets = this.buildings
      .filter((b) => typeIds.includes(b.id) && b.level < cap && (b.id === 'stash' || b.level < stashLv))
      .sort((a, b) => a.level - b.level);

    let count = 0;
    for (const b of targets) {
      if (this.upgradeBuilding(b, true)) count += 1;
    }
    if (count > 0) {
      this.sound.playUpgrade();
      this.addFloatingText(this.player.x, this.player.y - 30, `${count} ${label} potenziati!`, '#4ade80');
      this.saveGame();
      this.emitHud();
    }
    return count;
  }

  countUpgradeableOfTypes(typeIds) {
    const stashLv = this.getStashLevel();
    const cap = Math.min(MAX_TIER, this.getCurrentChapter().maxTier);
    let c = 0;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (typeIds.includes(b.id) && b.level < cap && (b.id === 'stash' || b.level < stashLv)) c++;
    }
    return c;
  }

  getSingleRepairCost(b) {
    const missing = Math.max(0, b.maxHp - b.hp);
    return missing > 0 ? Math.max(2, Math.ceil(missing * 0.08 * this.prog.getRepairCostMult())) : 0;
  }

  repairSingleBuilding(b) {
    if (this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Riparazione solo di giorno!', '#f87171');
      return;
    }
    const cost = this.getSingleRepairCost(b);
    if (cost <= 0 || this.resources.gold < cost) return;
    this.resources.gold -= cost;
    b.hp = b.maxHp;
    this.sound.playPlace();
    this.spawnParticles(b.cx, b.cy, '#4ade80', 8);
    this.addFloatingText(b.cx, b.y - 6, `Riparato (-${cost}G)`, '#4ade80');
    this.saveGame();
    this.emitHud();
  }

  getRepairAllCost() {
    let missing = 0;
    for (let i = 0; i < this.buildings.length; i++) {
      missing += Math.max(0, this.buildings[i].maxHp - this.buildings[i].hp);
    }
    return missing > 0 ? Math.max(5, Math.ceil(missing * 0.08 * this.prog.getRepairCostMult())) : 0;
  }

  repairAllBuildings() {
    if (this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
      return;
    }
    const cost = this.getRepairAllCost();
    if (cost <= 0 || this.resources.gold < cost) return;
    this.resources.gold -= cost;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.hp < b.maxHp) {
        b.hp = b.maxHp;
        this.spawnParticles(b.cx, b.cy, '#4ade80', 5);
      }
    }
    this.sound.playUpgrade();
    this.addFloatingText(this.player.x, this.player.y - 28, `Base riparata (-${cost}G)`, '#4ade80');
    this.saveGame();
    this.emitHud();
  }

  getSellRefund(b) {
    return {
      wood: Math.floor(b.invested.wood * 0.65),
      stone: Math.floor(b.invested.stone * 0.65),
      gold: Math.floor(b.invested.gold * 0.65),
    };
  }

  sellBuilding(b) {
    if (this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Gestione base solo di giorno!', '#f87171');
      return;
    }
    if (!b || b.id === 'stash') return;
    const idx = this.buildings.indexOf(b);
    if (idx === -1) return;

    const refund = this.getSellRefund(b);
    this.resources.wood += refund.wood;
    this.resources.stone += refund.stone;
    this.resources.gold += refund.gold;

    this.sound.playSell();
    this.spawnParticles(b.cx, b.cy, '#f87171', 10);
    this.addFloatingText(b.cx, b.y - 8, 'Venduto (65%)', '#fca5a5');
    this.buildings.splice(idx, 1);
    this.zombieAI.markDirty();

    if (this.selectedEntity === b) this.selectedEntity = null;
    this.saveGame();
    this.emitHud();
  }

  setTurretTargetMode(b, modeId) {
    if (!b || !b.def.turret) return;
    b.targetMode = modeId;
    this.sound.playPlace();
    this.saveGame();
    this.emitHud();
  }

  skipToNight() {
    if (!this.cycleStarted || this.isNight || this.gameOver) return;
    this.phaseTimer = 0.1;
  }

  getWorldMouse() {
    return {
      x: this.mouse.x + this.camera.x - this.canvas.width / 2,
      y: this.mouse.y + this.camera.y - this.canvas.height / 2,
    };
  }

  getPlacementPreview() {
    if (!this.selectedBuild) return null;
    const def = BUILDINGS[this.selectedBuild];
    const wm = this.getWorldMouse();
    const pxSize = def.size * TILE_SIZE;
    const gx = Math.floor((wm.x - pxSize / 2 + TILE_SIZE / 2) / TILE_SIZE) * TILE_SIZE;
    const gy = Math.floor((wm.y - pxSize / 2 + TILE_SIZE / 2) / TILE_SIZE) * TILE_SIZE;
    const cx = gx + pxSize / 2;
    const cy = gy + pxSize / 2;

    let valid = this.canAfford(def.cost) && this.canSelectBuilding(def.id);
    if (gx < TILE_SIZE || gy < TILE_SIZE || gx + pxSize > WORLD_SIZE - TILE_SIZE || gy + pxSize > WORLD_SIZE - TILE_SIZE) {
      valid = false;
    }
    const pdx = cx - this.player.x;
    const pdy = cy - this.player.y;
    if (pdx * pdx + pdy * pdy > 330 * 330) valid = false;

    if (!def.isDoor && !def.isTrap && this.circleRectOverlap(this.player.x, this.player.y, this.player.radius + 2, gx, gy, pxSize, pxSize)) {
      valid = false;
    }

    let hasRequiredNode = !def.requiresNode;
    const queryR = Math.max(pxSize, def.harvestRange || 0) + MAX_ENTITY_PAD;
    this.nodeGrid.forEachNear(cx, cy, queryR, (n) => {
      if (this.circleRectOverlap(n.x, n.y, n.radius * 0.62, gx, gy, pxSize, pxSize)) {
        valid = false;
      } else if (def.requiresNode && n.type === def.requiresNode) {
        const dx = cx - n.x;
        const dy = cy - n.y;
        const maxD = def.harvestRange + n.radius;
        if (dx * dx + dy * dy <= maxD * maxD) hasRequiredNode = true;
      }
    });
    if (!hasRequiredNode) valid = false;

    if (valid) {
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (gx < b.x + b.w && gx + pxSize > b.x && gy < b.y + b.h && gy + pxSize > b.y) {
          valid = false;
          break;
        }
      }
    }

    return { def, x: gx, y: gy, w: pxSize, h: pxSize, cx, cy, valid };
  }

  tryPlaceBuilding() {
    if (this.isNightLocked()) return;
    const p = this.getPlacementPreview();
    if (!p || !p.valid) return;

    this.spend(p.def.cost);
    const stats = getBuildingStats(p.def, 1);

    const b = {
      uid: this.nextUid++,
      id: p.def.id,
      level: 1,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      cx: p.cx,
      cy: p.cy,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      stats,
      def: p.def,
      invested: { ...p.def.cost },
      targetMode: 'closest',
      isOpen: false,
      angle: 0,
      fireCooldown: 0,
      recoil: 0,
      hitFlash: 0,
      veinCd: 0,
      overclockTimer: 0,
      targetNode: null,
      harvestTimer: 0.25,
      harvestSwing: 0,
    };
    b.targetNode = this.findHarvestNode(b);
    this.buildings.push(b);
    this.zombieAI.markDirty();

    this.sound.playPlace();
    this.spawnParticles(p.cx, p.cy, p.def.color, 10);

    if (p.def.id === 'stash') {
      this.cycleStarted = true;
      this.selectedBuild = null;
      this.sound.playUpgrade();
      this.addFloatingText(p.cx, p.y - 10, 'BASE ATTIVATA!', '#facc15');
    } else if (this.countBuildings(p.def.id) >= p.def.maxCount) {
      this.selectedBuild = null;
    }

    this.saveGame();
    this.emitHud();
  }

  findHarvestNode(b) {
    if (!b.def.requiresNode) return null;
    let best = null;
    let bestDistSq = Infinity;
    this.nodeGrid.forEachNear(b.cx, b.cy, b.def.harvestRange + MAX_ENTITY_PAD, (n) => {
      if (n.type !== b.def.requiresNode) return;
      const dx = n.x - b.cx;
      const dy = n.y - b.cy;
      const maxD = b.def.harvestRange + n.radius;
      const dSq = dx * dx + dy * dy;
      if (dSq <= maxD * maxD && dSq < bestDistSq) {
        bestDistSq = dSq;
        best = n;
      }
    });
    return best;
  }

  // --- COMBATTIMENTO, SINERGIE & DANNO UNIFICATO ---
  damagePlayer(rawDmg, deathMsg, particleColor = '#ef4444') {
    const finalDmg = Math.max(1, Math.round(rawDmg * (1 - this.getPlayerDamageReduction())));
    this.player.hp = Math.max(0, this.player.hp - finalDmg);
    this.player.hitFlash = 1.0;
    this.sound.playPlayerHurt();
    this.addShake(9);
    this.spawnParticles(this.player.x, this.player.y, particleColor, 6);
    if (this.player.hp <= 0) {
      this.triggerGameOver(deathMsg);
      return true;
    }
    return false;
  }

  damageBuilding(b, dmg, deathMsg, attacker = null) {
    b.hp -= dmg;
    b.hitFlash = 1.0;

    if (attacker && !attacker.dead) {
      const thorns = this.prog.getThornsPct();
      if (thorns > 0) this.damageZombie(attacker, Math.max(1, Math.round(dmg * thorns)), true);
    }

    // Vene di Sangue (stile Varicose Veins): il muro colpito spara dardi che ereditano i modificatori
    const veins = this.prog.getMods().wallBloodVeins || 0;
    if (veins > 0 && (!b.veinCd || b.veinCd <= 0)) {
      b.veinCd = 0.75;
      const baseAng = attacker ? Math.atan2(attacker.y - b.cy, attacker.x - b.cx) : Math.random() * Math.PI * 2;
      const veinDmg = Math.max(12, Math.round(18 * this.prog.getTurretDmgMult()));
      for (let k = 0; k < veins; k++) {
        const a = baseAng + (k * Math.PI * 2) / veins;
        this.spawnProjectileVolley({
          x: b.cx + Math.cos(a) * 20,
          y: b.cy + Math.sin(a) * 20,
          angle: a,
          speed: 520,
          damage: veinDmg,
          radius: 5,
          color: '#ef4444',
          life: 0.65,
          noSplit: true,
        });
      }
    }

    if (b.hp <= 0) {
      this.sound.playExplosion();
      this.spawnParticles(b.cx, b.cy, '#ef4444', 16);
      const wasStash = b.id === 'stash';
      if (this.selectedEntity === b) this.selectedEntity = null;
      const idx = this.buildings.indexOf(b);
      if (idx !== -1) this.buildings.splice(idx, 1);
      this.zombieAI.markDirty();
      if (wasStash) {
        this.triggerGameOver(deathMsg);
        return true;
      }
    }
    return false;
  }

  spawnProjectileVolley({
    x,
    y,
    angle,
    speed,
    damage,
    radius,
    color,
    splash = 0,
    slow = 0,
    slowDuration = 0,
    life = 1,
    isCrit = false,
    fromHero = false,
    isSubShot = false,
    noSplit = false,
  }) {
    if (this.projectiles.length > 180) return;
    const mods = this.prog.getMods();
    const totalShots = isSubShot || noSplit ? 1 : 1 + (mods.split || 0);
    const spreadStep = 0.16;
    const effSplash = splash > 0 ? splash + (mods.explodeRadiusAdd || 0) : 0;
    const effRadius = Math.max(3, Math.round(radius * (isSubShot ? 0.72 : mods.projSizeMult || 1)));

    for (let s = 0; s < totalShots; s++) {
      const offset = (s - (totalShots - 1) / 2) * spreadStep;
      const a = angle + offset;
      this.projectiles.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        speed,
        damage,
        isCrit,
        fromHero,
        isSubShot,
        radius: effRadius,
        color,
        splash: effSplash,
        slow,
        slowDuration,
        life,
        pierceLeft: effSplash > 0 ? 0 : (mods.pierce || 0),
        bounceLeft: mods.bounce || 0,
        homing: mods.homing || 0,
        teslaChain: mods.teslaChain || 0,
        solarHalo: mods.solarHalo || 0,
        haloTick: 0,
        knockback: mods.projKnockback || 0,
        clusterSplit: isSubShot ? 0 : (mods.clusterSplit || 0),
        hitIds: new Set(),
      });
    }
  }

  triggerGlitterBomb(x, y, radius) {
    if (!this.prog.getMods().glitterBombs || Math.random() >= 0.35) return;
    this.resources.gold += 6;
    this.addFloatingText(x, y - 16, '+6G', '#facc15');
    this.spawnParticles(x, y, '#fde047', 8);
    const rSq = (radius + 32) * (radius + 32);
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.def.isTrap || b.hp >= b.maxHp) continue;
      const dx = b.cx - x;
      const dy = b.cy - y;
      if (dx * dx + dy * dy <= rSq) {
        b.hp = Math.min(b.maxHp, b.hp + 8);
      }
    }
  }

  triggerTeslaChain(sourceZombie, baseDmg, maxJumps) {
    if (!maxJumps || maxJumps <= 0) return;
    const hit = new Set([sourceZombie]);
    let cur = sourceZombie;
    const jumpDmg = Math.max(4, Math.round(baseDmg * 0.55));
    const maxSq = 165 * 165;

    for (let j = 0; j < maxJumps; j++) {
      let next = null;
      let bestSq = maxSq;
      this.zombieGrid.forEachNear(cur.x, cur.y, 165 + MAX_ENTITY_PAD, (z) => {
        if (z.dead || hit.has(z)) return;
        const dx = z.x - cur.x;
        const dy = z.y - cur.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestSq) { bestSq = dSq; next = z; }
      });
      if (!next) break;
      hit.add(next);
      this.lightnings.push({ x1: cur.x, y1: cur.y, x2: next.x, y2: next.y, life: 0.16, maxLife: 0.16 });
      this.damageZombie(next, jumpDmg, true);
      cur = next;
    }
  }


  performAttack() {
    const atkSpd = this.prog.getHeroAtkSpeedMult();

    if (this.activeWeapon === 'bow' && this.gear.bow > 0) {
      const cfg = SHOP_ITEMS.bow.levels[this.gear.bow - 1];
      const { dmg, isCrit } = this.rollHeroDamage(cfg.damage);
      this.player.swingTimer = 0.16;
      this.player.swingCooldown = cfg.cooldown / atkSpd;
      this.player.slowMoveTimer = 0.28;
      this.sound.playArrow();
      this.spawnProjectileVolley({
        x: this.player.x + Math.cos(this.player.angle) * 24,
        y: this.player.y + Math.sin(this.player.angle) * 24,
        angle: this.player.angle,
        speed: cfg.speed,
        damage: dmg,
        isCrit,
        fromHero: true,
        radius: isCrit ? 7 : 5,
        color: isCrit ? '#facc15' : cfg.color,
        life: cfg.range / cfg.speed + 0.12,
      });
      return;
    }

    if (this.activeWeapon === 'sword' && this.gear.sword > 0) {
      const cfg = SHOP_ITEMS.sword.levels[this.gear.sword - 1];
      const mods = this.prog.getMods();
      this.player.swingTimer = 0.20;
      this.player.swingCooldown = cfg.cooldown / atkSpd;
      this.sound.playSwordSlash();
      this.slashes.push({
        x: this.player.x,
        y: this.player.y,
        angle: this.player.angle,
        radius: cfg.range,
        color: cfg.color,
        life: 0.16,
        maxLife: 0.16,
      });

      const halfArc = 0.40;
      const targets = [];
      this.zombieGrid.forEachNear(this.player.x, this.player.y, cfg.range + MAX_ENTITY_PAD, (z) => {
        if (z.dead) return;
        const dx = z.x - this.player.x;
        const dy = z.y - this.player.y;
        const maxD = cfg.range + z.radius;
        const dSq = dx * dx + dy * dy;
        if (dSq <= maxD * maxD) {
          let diff = Math.atan2(dy, dx) - this.player.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= halfArc) targets.push({ z, dSq, dx, dy });
        }
      });

      targets.sort((a, b) => a.dSq - b.dSq);
      const maxHits = (cfg.pierce || 2) + (mods.pierce || 0);
      for (let i = 0; i < Math.min(maxHits, targets.length); i++) {
        const { z, dx, dy } = targets[i];
        const kb = z.def.isBoss ? cfg.knockback * 0.22 : cfg.knockback;
        const ang = Math.atan2(dy, dx);
        z.x += Math.cos(ang) * kb;
        z.y += Math.sin(ang) * kb;
        const { dmg, isCrit } = this.rollHeroDamage(cfg.damage);
        this.damageZombie(z, dmg, false, { isCrit, fromHero: true });
        if (mods.teslaChain > 0) this.triggerTeslaChain(z, dmg, mods.teslaChain);
      }
      return;
    }

    // PICCONE: sovraccarico torrette (Incudine Rovente), riparazione d'emergenza, raccolta diurna
    const pick = SHOP_ITEMS.pickaxe.levels[this.gear.pickaxe - 1];
    const mods = this.prog.getMods();
    const yld = Math.round(pick.yield * this.prog.getHarvestMult() * this.getCurrentChapter().resourceMult);
    this.player.swingTimer = 0.22;
    this.player.swingCooldown = pick.cooldown;

    const hitX = this.player.x + Math.cos(this.player.angle) * 40;
    const hitY = this.player.y + Math.sin(this.player.angle) * 40;
    const hitRadius = 32;

    if (mods.anvilOverclock) {
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (!b.stats.turret) continue;
        if (this.circleRectOverlap(hitX, hitY, hitRadius + 4, b.x, b.y, b.w, b.h)) {
          const wasActive = (b.overclockTimer || 0) > 4.8;
          b.overclockTimer = 6.0;
          b.hitFlash = 0.65;
          if (!wasActive) {
            this.sound.playUpgrade();
            this.spawnParticles(b.cx, b.cy, '#f97316', 10);
            this.addFloatingText(b.cx, b.y - 8, 'SOVRACCARICO x2!', '#fb923c');
          }
          break;
        }
      }
    }

    let repairTarget = null;
    let bestMissing = 0;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.hp >= b.maxHp) continue;
      if (this.circleRectOverlap(hitX, hitY, hitRadius + 4, b.x, b.y, b.w, b.h)) {
        const missing = b.maxHp - b.hp;
        if (missing > bestMissing) {
          bestMissing = missing;
          repairTarget = b;
        }
      }
    }

    if (repairTarget) {
      let paid = Boolean(mods.freeManualRepair);
      if (!paid) {
        if (this.resources.wood >= 1) { this.resources.wood -= 1; paid = true; }
        else if (this.resources.stone >= 1) { this.resources.stone -= 1; paid = true; }
        else if (this.resources.gold >= 2) { this.resources.gold -= 2; paid = true; }
      }

      if (paid) {
        const rawHeal = (pick.repairHp || 16) * (mods.manualRepairMult || 1);
        const heal = Math.min(repairTarget.maxHp - repairTarget.hp, rawHeal);
        repairTarget.hp += heal;
        repairTarget.hitFlash = 0.55;
        this.sound.playPlace();
        this.spawnParticles(repairTarget.cx, repairTarget.cy, '#4ade80', 6);
        this.addFloatingText(repairTarget.cx, repairTarget.y - 6, `+${Math.round(heal)} HP`, '#4ade80');
        this.emitHud();
      } else {
        this.addFloatingText(this.player.x, this.player.y - 26, 'Servono 1L / 1P / 2G!', '#f87171');
      }
      return;
    }

    this.zombieGrid.forEachNear(hitX, hitY, hitRadius + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - hitX;
      const dy = z.y - hitY;
      const minD = z.radius + hitRadius;
      if (dx * dx + dy * dy < minD * minD) {
        const kb = z.def.isBoss ? 4 : 14;
        const ang = Math.atan2(z.y - this.player.y, z.x - this.player.x);
        z.x += Math.cos(ang) * kb;
        z.y += Math.sin(ang) * kb;
        const { dmg, isCrit } = this.rollHeroDamage(pick.damage);
        this.damageZombie(z, dmg, false, { isCrit, fromHero: true });
      }
    });

    if (!this.isNightLocked()) {
      const hitNodes = [];
      this.nodeGrid.forEachNear(hitX, hitY, hitRadius + MAX_ENTITY_PAD, (n) => {
        const dx = n.x - hitX;
        const dy = n.y - hitY;
        const minD = n.radius + hitRadius - 4;
        if (dx * dx + dy * dy < minD * minD) hitNodes.push(n);
      });

      for (let i = 0; i < hitNodes.length; i++) {
        const n = hitNodes[i];
        n.hitFlash = 1.0;
        n.wobble = 1.0;
        const got = this.harvestNode(n, yld);
        if (got <= 0) continue;
        this.minedNodeInfo = {
        type: n.type,
        amount: Math.max(0, Math.round(n.amount)),
        maxAmount: n.maxAmount || (n.type === 'tree' ? 140 : 160),
        timer: 2.6,
        };
        if (n.type === 'tree') {
          this.resources.wood += got;
          this.sound.playChop();
          this.spawnParticles(n.x, n.y, '#854d0e', 6);
          this.addFloatingText(n.x, n.y - n.radius * 0.6, `+${got} Legno`, '#fde047');
        } else {
          this.resources.stone += got;
          this.sound.playMine();
          this.spawnParticles(n.x, n.y, '#cbd5e1', 6);
          this.addFloatingText(n.x, n.y - n.radius * 0.6, `+${got} Pietra`, '#e2e8f0');
        }
        this.emitHud();
      }
    }
  }

  damageZombie(z, dmg, silent = false, opts = {}) {
    z.hp -= dmg;
    z.hitFlash = 1.0;
    if (opts.fromHero) z.provokedTimer = 2.2;

    if (opts.isCrit) {
      this.addFloatingText(z.x, z.y - 22, `CRIT ${dmg}!`, '#fb923c');
    }

    if (!silent) {
      this.sound.playHitZombie();
      this.spawnParticles(z.x, z.y, z.def.id === 'boss' ? '#c084fc' : '#84cc16', 4);
    }

    if (z.hp <= 0 && !z.dead) {
      const mods = this.prog.getMods();
      this.addDecal(z.x, z.y, z.def.isBoss ? 26 : 11 + Math.random() * 5, z.def.isBoss ? 'boss' : 'ichor');
      if (z.def.isBoss) this.addShake(16);
      z.dead = true;
      this.kills += 1;
      const gold = Math.round(z.def.goldDrop * this.prog.getGoldDropMult() * this.getCurrentChapter().goldMult);
      const xp = Math.round((z.def.isBoss ? 120 : Math.max(8, z.def.goldDrop * 2)) * this.prog.getXpMult());
      this.resources.gold += gold;
      this.gainXp(xp);

      const vamp = this.prog.getVampHeal();
      if (vamp > 0) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + (z.def.isBoss ? vamp * 2 : vamp));
      }

      if (mods.goldHealChance > 0 && this.player.hp < this.player.maxHp && Math.random() < mods.goldHealChance) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 4);
        this.spawnParticles(this.player.x, this.player.y, '#facc15', 6);
        this.addFloatingText(this.player.x, this.player.y - 24, '+4 HP', '#fde047');
      }

      // Tocco di Mida: bonus 2x oro e cura allo Stash se lo zombie era rallentato
      if (mods.midasSlowBonus && z.slowTimer > 0) {
        this.resources.gold += gold;
        const stash = this.getStash();
        if (stash && stash.hp < stash.maxHp) stash.hp = Math.min(stash.maxHp, stash.hp + 4);
      }

      // Alveare Necrotico / Signore del Sangue: genera Vespe d'Ossa autonome
      if (mods.waspOnKill > 0 && this.wasps.length < 18) {
        const waspDmg = Math.max(16, Math.round(28 * this.getHeroDamageMult()));
        for (let w = 0; w < mods.waspOnKill && this.wasps.length < 18; w++) {
          const a = Math.random() * Math.PI * 2;
          this.wasps.push({
            x: z.x + Math.cos(a) * 10,
            y: z.y + Math.sin(a) * 10,
            vx: Math.cos(a) * 90,
            vy: Math.sin(a) * 90,
            damage: waspDmg,
            life: 10,
          });
        }
      }

      // Catrame Nero: pozza rallentante sul terreno
      if (mods.tarOnKill) {
        if (this.puddles.length >= 22) this.puddles.shift();
        this.puddles.push({ x: z.x, y: z.y, radius: 42, life: 5.0, maxLife: 5.0 });
      }

      // Polvere Necrotica / Artigliere Folle: esplosione a catena alla morte
      const chainDepth = opts.chainDepth || 0;
      if (mods.explodeOnKillPct > 0 && chainDepth < 3) {
        const blastR = 82 + (mods.explodeRadiusAdd || 0);
        const blastDmg = Math.max(8, Math.round(z.maxHp * mods.explodeOnKillPct));
        if (chainDepth === 0) this.sound.playExplosion();
        this.addShake(chainDepth === 0 ? 7 : 4);
        this.explosions.push({ x: z.x, y: z.y, radius: blastR, color: '#fb923c', life: 0.28, maxLife: 0.28 });
        this.triggerGlitterBomb(z.x, z.y, blastR);
        this.spawnParticles(z.x, z.y, '#f97316', 14);
        this.zombieGrid.forEachNear(z.x, z.y, blastR + MAX_ENTITY_PAD, (oz) => {
          if (oz === z || oz.dead) return;
          const dx = oz.x - z.x;
          const dy = oz.y - z.y;
          const maxD = blastR + oz.radius;
          if (dx * dx + dy * dy <= maxD * maxD) {
            this.damageZombie(oz, blastDmg, true, { chainDepth: chainDepth + 1 });
          }
        });
      }

      this.spawnParticles(z.x, z.y, z.def.isBoss ? '#c084fc' : '#4d7c0f', z.def.isBoss ? 32 : 12);
      this.addFloatingText(
        z.x,
        z.y - 12,
        z.def.isBoss ? `BOSS SCONFITTO! +${gold}G` : `+${gold}G`,
        z.def.isBoss ? '#e9d5ff' : '#facc15'
      );
      if (z.def.isBoss) this.sound.playUpgrade();
    }
  }

  detonateBomber(z) {
    if (z.dead) return;
    z.dead = true;
    const rad = z.def.explodeRadius || 85;
    this.sound.playExplosion();
    this.addShake(15);
    this.addDecal(z.x, z.y, rad * 0.55, 'scorch');
    this.explosions.push({ x: z.x, y: z.y, radius: rad, color: '#ef4444', life: 0.34, maxLife: 0.34 });
    this.spawnParticles(z.x, z.y, '#fb923c', 22);

    const pdx = this.player.x - z.x;
    const pdy = this.player.y - z.y;
    const pMax = rad + this.player.radius;
    if (pdx * pdx + pdy * pdy <= pMax * pMax) {
      if (this.damagePlayer(z.damage * 0.7, 'Un Kamikaze ti ha fatto saltare in aria!')) return;
    }

    for (let i = this.buildings.length - 1; i >= 0; i--) {
      const b = this.buildings[i];
      if (!b.def.isTrap && this.circleRectOverlap(z.x, z.y, rad, b.x, b.y, b.w, b.h)) {
        if (this.damageBuilding(b, z.damage, 'Un Kamikaze ha distrutto il tuo Gold Stash!')) return;
      }
    }
  }

  createZombie(def, x, y, hp, damage, speed, maxHp = hp) {
    return {
      x,
      y,
      radius: def.radius,
      hp,
      maxHp,
      speed,
      damage,
      angle: 0,
      attackCooldown: 0,
      spitCooldown: 0.8 + Math.random() * 0.8,
      roarCooldown: 5.5,
      rallyTimer: 0,
      provokedTimer: 0,
      huntingExposed: false,
      retargetTimer: Math.random() * 0.35,
      targetX: x,
      targetY: y,
      flankSign: Math.random() < 0.5 ? -1 : 1,
      fused: false,
      slowTimer: 0,
      slowFactor: 0,
      hitFlash: 0,
      animSeed: Math.random() * Math.PI * 2,
      dead: false,
      def,
      targetIsAttack: false,
      attackAnim: 0,
      spitAnim: 0,
    };
  }

  spawnBoss() {
    const stash = this.getStash();
    if (!stash) return;
    if (!this.waveAngles || this.waveAngles.length === 0) this.planWaveFronts();

    const def = ZOMBIE_TYPES.boss;
    const bossTier = Math.max(1, Math.floor(this.dayNumber / WAVES_PER_CHAPTER));
    const hp = Math.round(def.hp * (1 + (bossTier - 1) * 0.85));
    const dmg = Math.round(def.damage * (1 + (bossTier - 1) * 0.35));
    const angle = this.waveAngles[0];
    const x = Math.max(80, Math.min(WORLD_SIZE - 80, stash.cx + Math.cos(angle) * 680));
    const y = Math.max(80, Math.min(WORLD_SIZE - 80, stash.cy + Math.sin(angle) * 680));
    this.zombies.push(this.createZombie(def, x, y, hp, dmg, def.speed));
  }

  spawnOneZombie() {
    const stash = this.getStash();
    if (!stash) return;
    if (!this.waveAngles || this.waveAngles.length === 0) this.planWaveFronts();

    let typeKey = 'walker';
    const r = Math.random();
    if (this.dayNumber >= 5 && r < 0.14) typeKey = 'bomber';
    else if (this.dayNumber >= 4 && r < 0.28) typeKey = 'spitter';
    else if (this.dayNumber >= 3 && r < 0.44) typeKey = 'brute';
    else if (this.dayNumber >= 2 && r < 0.68) typeKey = 'runner';

    const def = ZOMBIE_TYPES[typeKey];
    const diff = getWaveDifficulty(this.dayNumber);

    const frontAngle = this.waveAngles[Math.floor(Math.random() * this.waveAngles.length)];
    const angle = frontAngle + (Math.random() - 0.5) * 0.65;
    const dist = 560 + Math.random() * 200;
    const x = Math.max(50, Math.min(WORLD_SIZE - 50, stash.cx + Math.cos(angle) * dist));
    const y = Math.max(50, Math.min(WORLD_SIZE - 50, stash.cy + Math.sin(angle) * dist));

    this.zombies.push(
      this.createZombie(
        def,
        x,
        y,
        Math.round(def.hp * diff.hpMult),
        Math.round(def.damage * diff.dmgMult),
        Math.round(def.speed * diff.speedMult)
      )
    );
  }

  planWaveFronts() {
    const fronts = this.dayNumber <= 2 ? 1 : this.dayNumber <= 5 ? 2 : 3;
    const base = Math.random() * Math.PI * 2;
    this.waveAngles = [];
    for (let i = 0; i < fronts; i++) {
      const spread = (i * Math.PI * 2) / fronts + (Math.random() - 0.5) * 0.55;
      this.waveAngles.push(base + spread);
    }
  }

  ensureStashPlaced() {
    if (this.hasStash()) return;
    const def = BUILDINGS.stash;
    const pxSize = def.size * TILE_SIZE;
    const baseGx = Math.floor(this.player.x / TILE_SIZE) * TILE_SIZE;
    const baseGy = Math.floor(this.player.y / TILE_SIZE) * TILE_SIZE;

    let gx = baseGx;
    let gy = baseGy;
    let found = false;

    for (let ring = 0; ring <= 6 && !found; ring++) {
      for (let ox = -ring; ox <= ring && !found; ox++) {
        for (let oy = -ring; oy <= ring && !found; oy++) {
          const tx = Math.max(TILE_SIZE, Math.min(WORLD_SIZE - TILE_SIZE - pxSize, baseGx + ox * TILE_SIZE));
          const ty = Math.max(TILE_SIZE, Math.min(WORLD_SIZE - TILE_SIZE - pxSize, baseGy + oy * TILE_SIZE));
          const blocked = this.buildings.some(
            (b) => tx < b.x + b.w && tx + pxSize > b.x && ty < b.y + b.h && ty + pxSize > b.y
          );
          if (!blocked) { gx = tx; gy = ty; found = true; }
        }
      }
    }

    const stats = getBuildingStats(def, 1);
    const b = {
      uid: this.nextUid++,
      id: 'stash',
      level: 1,
      x: gx,
      y: gy,
      w: pxSize,
      h: pxSize,
      cx: gx + pxSize / 2,
      cy: gy + pxSize / 2,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      stats,
      def,
      invested: { wood: 0, stone: 0, gold: 0 },
      targetMode: 'closest',
      isOpen: false,
      angle: 0,
      fireCooldown: 0,
      recoil: 0,
      hitFlash: 0,
      veinCd: 0,
      overclockTimer: 0,
      targetNode: null,
      harvestTimer: 0,
      harvestSwing: 0,
    };
    this.buildings.push(b);
    this.zombieAI.markDirty();
    this.spawnParticles(b.cx, b.cy, '#facc15', 16);
    this.addFloatingText(b.cx, b.y - 12, 'STASH PIAZZATO D’EMERGENZA!', '#facc15');
  }

  startNightWave() {
    this.ensureStashPlaced();
    this.shopOpen = false;
    this.selectedBuild = null;
    this.selectedEntity = null;

    if (this.activeWeapon === 'pickaxe') {
      if (this.gear.sword > 0) this.activeWeapon = 'sword';
      else if (this.gear.bow > 0) this.activeWeapon = 'bow';
    }

    const isBoss = this.dayNumber % WAVES_PER_CHAPTER === 0;
    this.isNight = true;
    this.phaseTimer = NIGHT_DURATION + (isBoss ? 12 : 0);
    this.zombiesToSpawn = getWaveDifficulty(this.dayNumber).zombieCount;
    this.spawnCooldown = 0.6;

    const diff = getWaveDifficulty(this.dayNumber);
    const ch = this.getCurrentChapter();
    if (isBoss) {
      this.spawnBoss();
      this.sound.playBossSpawn();
      this.addShake(12);
      this.pushBanner(
        'boss',
        `CAPITOLO ${ch.id} • ONDATA ${this.dayNumber}`,
        'BOSS IN ARRIVO',
        `Difendi il Gold Stash • Minaccia x${diff.threat.toFixed(1)}`,
        null,
        3800
      );
    } else {
      this.sound.playNightAlarm();
      this.pushBanner(
        'night',
        `CAPITOLO ${ch.id} • ONDATA ${this.dayNumber}`,
        'CALA LA NOTTE',
        `${diff.zombieCount} Zombie in arrivo • Minaccia x${diff.threat.toFixed(1)}`,
        null,
        2600
      );
    }
    this.saveGame();
  }


  updateZombies(dt) {
    const stash = this.getStash();
    if (!stash) return;

    this.zombieAI.update(dt, this, stash);

    if (this.isNight && this.zombiesToSpawn > 0) {
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this.spawnOneZombie();
        this.zombiesToSpawn -= 1;
        this.spawnCooldown = getWaveDifficulty(this.dayNumber).spawnInterval;
      }
    }

    this.zombieGrid.rebuild(this.zombies);

    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.dead) { swapPop(this.zombies, i); continue; }

      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt * 6);
      if (z.attackAnim > 0) z.attackAnim = Math.max(0, z.attackAnim - dt * 4.5);
      if (z.spitAnim > 0) z.spitAnim = Math.max(0, z.spitAnim - dt * 3.5);
      if (z.attackCooldown > 0) z.attackCooldown -= dt;
      if (z.spitCooldown > 0) z.spitCooldown -= dt;
      if (z.provokedTimer > 0) z.provokedTimer = Math.max(0, z.provokedTimer - dt);
      if (z.slowTimer > 0) {
        z.slowTimer = Math.max(0, z.slowTimer - dt);
        if (z.slowTimer === 0) z.slowFactor = 0;
      }
      if (z.rallyTimer > 0) z.rallyTimer = Math.max(0, z.rallyTimer - dt);

      if (z.def.isBoss && this.isNight) {
        z.roarCooldown -= dt;
        if (z.roarCooldown <= 0) {
          this.sound.playRoar();
          z.roarCooldown = 7.2;
          this.addShake(6);
          this.explosions.push({ x: z.x, y: z.y, radius: 220, color: '#c084fc', life: 0.4, maxLife: 0.4 });
          this.zombieGrid.forEachNear(z.x, z.y, 240, (ally) => {
            if (!ally.dead && ally !== z) ally.rallyTimer = 2.6;
          });
        }
      }

      if (!this.isNight) {
        z.hp -= (z.def.isBoss ? 120 : 45) * dt;
        if (Math.random() < dt * 8) this.spawnParticles(z.x, z.y, '#f97316', 2);
        if (z.hp <= 0) {
          this.spawnParticles(z.x, z.y, '#fb923c', 8);
          swapPop(this.zombies, i);
          continue;
        }
      }

      z.retargetTimer -= dt;
      if (z.retargetTimer <= 0) {
        z.retargetTimer = 0.25 + Math.random() * 0.18;
        const tgt = this.zombieAI.chooseTarget(z, this, stash);
        z.targetX = tgt.x;
        z.targetY = tgt.y;
        z.targetIsPlayer = tgt.isPlayer;
        z.huntingExposed = Boolean(tgt.huntingExposed);
        z.targetIsAttack = Boolean(tgt.isAttackTarget);
      }

      const tdx = z.targetX - z.x;
      const tdy = z.targetY - z.y;
      const tDistSq = tdx * tdx + tdy * tdy;

      z.angle = Math.atan2(tdy, tdx);

      z.fused = Boolean(z.def.explodeRadius && tDistSq < 155 * 155);
      const speedBonus = (z.rallyTimer > 0 ? 1.3 : 1) * (z.fused ? 1.32 : 1) * (z.huntingExposed ? 1.25 : 1);
      const effSpeed = z.speed * speedBonus * (1 - (z.slowFactor || 0));

      // Anti-stuck: se resta incastrato tra alberi/rocce inverte lato e aggira
      z.stuckCheckTimer = (z.stuckCheckTimer || 0.45) - dt;
      if (z.stuckCheckTimer <= 0) {
        z.stuckCheckTimer = 0.45;
        const movedSq = (z.x - (z.lastX ?? z.x)) ** 2 + (z.y - (z.lastY ?? z.y)) ** 2;
        if (movedSq < 64 && z.attackCooldown <= 0 && !z.def.spitRange) {
          z.flankSign = -(z.flankSign || 1);
          z.unstuckTimer = 0.65;
        }
        z.lastX = z.x;
        z.lastY = z.y;
      }

      if (z.unstuckTimer > 0) {
        z.unstuckTimer = Math.max(0, z.unstuckTimer - dt);
        const sidestep = z.angle + z.flankSign * 1.15;
        z.x += Math.cos(sidestep) * effSpeed * 0.85 * dt;
        z.y += Math.sin(sidestep) * effSpeed * 0.85 * dt;
      } else if (z.def.spitRange && z.targetIsAttack && tDistSq <= z.def.spitRange * z.def.spitRange) {
        if (z.spitCooldown <= 0) {
          z.spitCooldown = z.def.attackRate;
          z.spitAnim = 1.0;
          this.sound.playSpit();
          this.enemyProjectiles.push({
            x: z.x + Math.cos(z.angle) * (z.radius + 6),
            y: z.y + Math.sin(z.angle) * (z.radius + 6),
            vx: Math.cos(z.angle) * 340,
            vy: Math.sin(z.angle) * 340,
            damage: z.damage,
            radius: 6,
            life: 1.05,
          });
        } else if (z.targetIsPlayer && tDistSq < 135 * 135) {
          z.x -= Math.cos(z.angle) * effSpeed * 0.55 * dt;
          z.y -= Math.sin(z.angle) * effSpeed * 0.55 * dt;
        } else {
          const strafeAng = z.angle + z.flankSign * (Math.PI / 2);
          z.x += Math.cos(strafeAng) * effSpeed * 0.35 * dt;
          z.y += Math.sin(strafeAng) * effSpeed * 0.35 * dt;
        }
      } else {
        const moveAng = z.def.id === 'runner' && tDistSq > 110 * 110 ? z.angle + z.flankSign * 0.24 : z.angle;
        z.x += Math.cos(moveAng) * effSpeed * dt;
        z.y += Math.sin(moveAng) * effSpeed * dt;
      }

      this.zombieGrid.forEachNear(z.x, z.y, z.radius + MAX_ENTITY_PAD, (o) => {
        if (o === z || o.dead) return;
        const dx = z.x - o.x;
        const dy = z.y - o.y;
        const minD = z.radius + o.radius;
        const dSq = dx * dx + dy * dy;
        if (dSq < minD * minD && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const push = (minD - d) * 0.5;
          const nx = dx / d;
          const ny = dy / d;
          z.x += nx * push;
          z.y += ny * push;
          o.x -= nx * push;
          o.y -= ny * push;
        }
      });

      this.nodeGrid.forEachNear(z.x, z.y, z.radius + MAX_ENTITY_PAD, (n) => {
        const dx = z.x - n.x;
        const dy = z.y - n.y;
        const minD = z.radius + n.radius * 0.65;
        const dSq = dx * dx + dy * dy;
        if (dSq < minD * minD && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const ny = dy / d;
          const push = minD - d;
          z.x += nx * push;
          z.y += ny * push;
          const slide = effSpeed * 0.45 * dt * z.flankSign;
          z.x += -ny * slide;
          z.y += nx * slide;
        }
      });

      const px = z.x - this.player.x;
      const py = z.y - this.player.y;
      const pMin = z.radius + this.player.radius;
      const pDistSq = px * px + py * py;
      if (pDistSq < pMin * pMin && pDistSq > 0.0001) {
        if (z.def.explodeRadius) {
          this.detonateBomber(z);
          if (this.gameOver) return;
          continue;
        }
        const pDist = Math.sqrt(pDistSq);
        const push = pMin - pDist;
        z.x += (px / pDist) * push;
        z.y += (py / pDist) * push;
        if (this.dashTimer <= 0 && z.attackCooldown <= 0) {
          z.attackCooldown = z.def.attackRate;
          z.attackAnim = 1.0;
          if (this.damagePlayer(z.damage, 'Sei stato sopraffatto dall’orda di zombie!')) return;
        }
      }

      const zRadSq = z.radius * z.radius;
      for (let bIdx = this.buildings.length - 1; bIdx >= 0; bIdx--) {
        const b = this.buildings[bIdx];
        const closestX = Math.max(b.x, Math.min(z.x, b.x + b.w));
        const closestY = Math.max(b.y, Math.min(z.y, b.y + b.h));
        const dx = z.x - closestX;
        const dy = z.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < zRadSq) {
          if (b.def.isTrap) {
            this.damageZombie(z, b.stats.trapDps * dt, true);
            z.slowTimer = Math.max(z.slowTimer, 0.25);
            z.slowFactor = Math.max(z.slowFactor, 0.25);
            b.hp -= (z.def.isBoss ? 18 : 6) * dt;
            if (Math.random() < dt * 5) this.spawnParticles(z.x, z.y, '#cbd5e1', 1);
            if (b.hp <= 0) {
              if (this.selectedEntity === b) this.selectedEntity = null;
              this.buildings.splice(bIdx, 1);
              this.zombieAI.markDirty();
            }
            if (z.dead) break;
            continue;
          }

          if (z.def.explodeRadius) {
            this.detonateBomber(z);
            if (this.gameOver) return;
            break;
          }

          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = z.radius - dist;
            z.x += (dx / dist) * push;
            z.y += (dy / dist) * push;
          }
          if (z.attackCooldown <= 0) {
            z.attackCooldown = z.def.attackRate;
            z.attackAnim = 1.0;
            this.spawnParticles(closestX, closestY, b.def.color, 5);
            if (this.damageBuilding(b, z.damage, 'Il tuo Gold Stash è stato distrutto!', z)) return;
          }
        }
      }
    }

    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx * dt;
      ep.y += ep.vy * dt;
      ep.life -= dt;

      let hit = false;
      const pdx = this.player.x - ep.x;
      const pdy = this.player.y - ep.y;
      const pRad = this.player.radius + ep.radius;
      if (pdx * pdx + pdy * pdy < pRad * pRad) {
        hit = true;
        if (this.damagePlayer(ep.damage, 'Sei stato sciolto dall’acido di uno Sputatore!', '#a3e635')) return;
      }

      if (!hit) {
        for (let bIdx = this.buildings.length - 1; bIdx >= 0; bIdx--) {
          const b = this.buildings[bIdx];
          if (!b.def.isTrap && this.circleRectOverlap(ep.x, ep.y, ep.radius, b.x, b.y, b.w, b.h)) {
            hit = true;
            this.spawnParticles(ep.x, ep.y, '#a3e635', 6);
            if (this.damageBuilding(b, ep.damage, 'Gli Sputatori hanno distrutto il tuo Gold Stash!')) return;
            break;
          }
        }
      }

      if (hit || ep.life <= 0) swapPop(this.enemyProjectiles, i);
    }
  }

  // --- TORRETTE & PROIETTILI ---
  pickTurretTarget(b) {
    const range = b.stats.turret.range;
    const rangeSq = range * range;
    let best = null;
    let bestScore = -Infinity;

    this.zombieGrid.forEachNear(b.cx, b.cy, range + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - b.cx;
      const dy = z.y - b.cy;
      const dSq = dx * dx + dy * dy;
      if (dSq > rangeSq) return;

      let score = -dSq;
      if (b.targetMode === 'strongest') score = z.hp * 10000 - dSq * 0.001;
      else if (b.targetMode === 'weakest') score = -z.hp * 10000 - dSq * 0.001;
      else if (b.targetMode === 'fastest') score = z.speed * 10000 - dSq * 0.001;
      if (b.id === 'frost' && z.slowTimer <= 0.2) score += 220000;

      if (score > bestScore) {
        bestScore = score;
        best = z;
      }
    });
    return best;
  }

  updateTurrets(dt) {
    this.zombieGrid.rebuild(this.zombies);

    const mods = this.prog.getMods();
    const tDmgMult = this.prog.getTurretDmgMult();
    const tSpdMult = this.prog.getTurretSpeedMult();
    const doorSq = 68 * 68;
    const repairRangeSq = 120 * 120;

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
      if (b.recoil > 0) b.recoil = Math.max(0, b.recoil - dt * 5);
      if (b.veinCd > 0) b.veinCd = Math.max(0, b.veinCd - dt);
      if (b.overclockTimer > 0) b.overclockTimer = Math.max(0, b.overclockTimer - dt);

      if (b.def.isDoor) {
        const dx = this.player.x - b.cx;
        const dy = this.player.y - b.cy;
        b.isOpen = dx * dx + dy * dy < doorSq;
      }
      if (b.harvestSwing > 0) b.harvestSwing = Math.max(0, b.harvestSwing - dt * 4.5);
      if (b.targetNode) {
        b.angle = Math.atan2(b.targetNode.y - b.cy, b.targetNode.x - b.cx);
        if (this.isNight) {
          b.harvestTimer -= dt;
          if (b.harvestTimer <= 0) {
          const node = b.targetNode;
          node.wobble = 0.85;
          node.hitFlash = 0.7;
          const hitX = node.x - Math.cos(b.angle) * (node.radius * 0.75);
          const hitY = node.y - Math.sin(b.angle) * (node.radius * 0.75);
          this.spawnParticles(hitX, hitY, b.id === 'lumber' ? '#b45309' : '#cbd5e1', 4);
          this.harvestNode(node, 2);
        }
        }
      }
      if (!b.stats.turret) continue;

      // Mastro Fabbro: le torrette riparano lentamente le mura adiacenti durante la notte
      if (this.isNight && mods.turretAutoRepair > 0) {
        const healAmt = mods.turretAutoRepair * dt;
        for (let j = 0; j < this.buildings.length; j++) {
          const adj = this.buildings[j];
          if (adj.def.isTrap || adj.hp >= adj.maxHp) continue;
          const dx = adj.cx - b.cx;
          const dy = adj.cy - b.cy;
          if (dx * dx + dy * dy <= repairRangeSq) {
            adj.hp = Math.min(adj.maxHp, adj.hp + healAmt);
            if (Math.random() < dt * 2.2) this.spawnParticles(adj.cx, adj.cy, '#4ade80', 1);
          }
        }
      }

      if (b.fireCooldown > 0) b.fireCooldown -= dt;
      const target = this.pickTurretTarget(b);
      if (target) {
        b.angle = Math.atan2(target.y - b.cy, target.x - b.cx);
        if (b.fireCooldown <= 0) {
          const t = b.stats.turret;
          const ocMult = b.overclockTimer > 0 ? 2.0 : 1.0;
          b.fireCooldown = t.fireRate / (tSpdMult * ocMult);
          b.recoil = 1.0;

          if (b.id === 'cannon') this.sound.playCannon();
          else if (b.id === 'frost') this.sound.playFrost();
          else this.sound.playArrow();

          this.spawnProjectileVolley({
            x: b.cx + Math.cos(b.angle) * 26,
            y: b.cy + Math.sin(b.angle) * 26,
            angle: b.angle,
            speed: t.projSpeed,
            damage: Math.max(1, Math.round(t.damage * tDmgMult * (b.overclockTimer > 0 ? 1.25 : 1))),
            radius: t.projRadius,
            color: b.overclockTimer > 0 ? '#fb923c' : b.id === 'frost' ? '#7dd3fc' : b.level >= 5 ? TIERS[b.level].trim : t.projColor,
            splash: t.splash,
            slow: t.slow || 0,
            slowDuration: t.slowDuration || 0,
            life: t.range / t.projSpeed + 0.15,
          });
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];

      // Homing (Occhio del Cercatore / Arcimago): curva in volo verso lo zombie più vicino
      if (pr.homing > 0) {
        let nearest = null;
        let bestSq = 250 * 250;
        this.zombieGrid.forEachNear(pr.x, pr.y, 250 + MAX_ENTITY_PAD, (z) => {
          if (z.dead || (pr.hitIds && pr.hitIds.has(z))) return;
          const dx = z.x - pr.x;
          const dy = z.y - pr.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestSq) { bestSq = dSq; nearest = z; }
        });
        if (nearest) {
          const curAng = Math.atan2(pr.vy, pr.vx);
          const wantAng = Math.atan2(nearest.y - pr.y, nearest.x - pr.x);
          let diff = wantAng - curAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const maxTurn = (3.5 + pr.homing * 5.5) * dt;
          const newAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
          const spd = pr.speed || Math.hypot(pr.vx, pr.vy);
          pr.vx = Math.cos(newAng) * spd;
          pr.vy = Math.sin(newAng) * spd;
        }
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      // Halo Solare (stile Godhead): brucia gli zombie vicini lungo il volo
      if (pr.solarHalo > 0) {
        pr.haloTick = (pr.haloTick || 0) - dt;
        if (pr.haloTick <= 0) {
          pr.haloTick = 0.12;
          const haloR = pr.radius + 40;
          const haloDmg = Math.max(4, Math.round(pr.damage * 0.24));
          this.zombieGrid.forEachNear(pr.x, pr.y, haloR + MAX_ENTITY_PAD, (z) => {
            if (z.dead) return;
            const dx = z.x - pr.x;
            const dy = z.y - pr.y;
            const maxD = haloR + z.radius;
            if (dx * dx + dy * dy <= maxD * maxD) {
              this.damageZombie(z, haloDmg, true);
            }
          });
        }
      }

      let hitTarget = null;
      this.zombieGrid.forEachNear(pr.x, pr.y, pr.radius + MAX_ENTITY_PAD, (z) => {
        if (hitTarget || z.dead || (pr.hitIds && pr.hitIds.has(z))) return;
        const dx = z.x - pr.x;
        const dy = z.y - pr.y;
        const minD = z.radius + pr.radius;
        if (dx * dx + dy * dy < minD * minD) hitTarget = z;
      });

      if (hitTarget) {
        if (pr.hitIds) pr.hitIds.add(hitTarget);

        if (pr.splash > 0) {
          const isFrost = pr.slow > 0;
          if (!isFrost) {
            this.sound.playExplosion();
            this.addShake(6);
            this.addDecal(pr.x, pr.y, pr.splash * 0.32, 'scorch');
            this.triggerGlitterBomb(pr.x, pr.y, pr.splash);
          }
          this.explosions.push({
            x: pr.x,
            y: pr.y,
            radius: pr.splash,
            color: isFrost ? '#38bdf8' : '#fb923c',
            life: 0.28,
            maxLife: 0.28,
          });
          this.spawnParticles(pr.x, pr.y, isFrost ? '#bae6fd' : '#fb923c', isFrost ? 10 : 14);
          this.zombieGrid.forEachNear(pr.x, pr.y, pr.splash + MAX_ENTITY_PAD, (oz) => {
            if (oz.dead) return;
            const dx = oz.x - pr.x;
            const dy = oz.y - pr.y;
            const maxD = pr.splash + oz.radius;
            if (dx * dx + dy * dy <= maxD * maxD) {
              if (isFrost) {
                const bossResist = oz.def.isBoss ? 0.5 : 1;
                oz.slowTimer = Math.max(oz.slowTimer, pr.slowDuration * bossResist);
                oz.slowFactor = Math.max(oz.slowFactor, pr.slow * bossResist);
              }
              this.damageZombie(oz, pr.damage);
            }
          });
        } else {
          this.damageZombie(hitTarget, pr.damage, false, { isCrit: pr.isCrit, fromHero: pr.fromHero });
        }

        if (pr.knockback > 0 && !hitTarget.dead) {
          const kb = hitTarget.def.isBoss ? pr.knockback * 0.2 : pr.knockback;
          const spd = pr.speed || Math.hypot(pr.vx, pr.vy) || 1;
          hitTarget.x += (pr.vx / spd) * kb;
          hitTarget.y += (pr.vy / spd) * kb;
        }
        if (pr.teslaChain > 0) {
          this.triggerTeslaChain(hitTarget, pr.damage, pr.teslaChain);
        }

        // Sinergie post-impatto: Perforazione -> Rimbalzo -> Schegge a Grappolo
        if (pr.pierceLeft > 0) {
          pr.pierceLeft -= 1;
          this.spawnParticles(pr.x, pr.y, '#e2e8f0', 3);
        } else if (pr.bounceLeft > 0) {
          let nextTarget = null;
          let bestSq = 230 * 230;
          this.zombieGrid.forEachNear(pr.x, pr.y, 230 + MAX_ENTITY_PAD, (oz) => {
            if (oz.dead || (pr.hitIds && pr.hitIds.has(oz))) return;
            const dx = oz.x - pr.x;
            const dy = oz.y - pr.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < bestSq) { bestSq = dSq; nextTarget = oz; }
          });

          if (nextTarget) {
            pr.bounceLeft -= 1;
            const ang = Math.atan2(nextTarget.y - pr.y, nextTarget.x - pr.x);
            const spd = pr.speed || Math.hypot(pr.vx, pr.vy);
            pr.vx = Math.cos(ang) * spd;
            pr.vy = Math.sin(ang) * spd;
            pr.life = Math.max(pr.life, 0.45);
            this.spawnParticles(pr.x, pr.y, '#c084fc', 5);
          } else {
            if (pr.clusterSplit > 0) this.spawnClusterShards(pr);
            swapPop(this.projectiles, i);
          }
        } else {
          if (pr.clusterSplit > 0) this.spawnClusterShards(pr);
          swapPop(this.projectiles, i);
        }
      } else if (pr.life <= 0) {
        swapPop(this.projectiles, i);
      }
    }

    for (let i = this.explosions.length - 1; i >= 0; i--) {
      this.explosions[i].life -= dt;
      if (this.explosions[i].life <= 0) swapPop(this.explosions, i);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) swapPop(this.slashes, i);
    }
  }

  spawnClusterShards(pr) {
    const baseA = Math.atan2(pr.vy, pr.vx);
    const subDmg = Math.max(5, Math.round(pr.damage * 0.45));
    for (let c = 0; c < pr.clusterSplit; c++) {
      const a = baseA + (c * Math.PI * 2) / pr.clusterSplit + 0.5;
      this.spawnProjectileVolley({
        x: pr.x,
        y: pr.y,
        angle: a,
        speed: (pr.speed || 500) * 0.85,
        damage: subDmg,
        radius: Math.max(3, pr.radius * 0.7),
        color: pr.color,
        life: 0.38,
        isSubShot: true,
      });
    }
  }

  updateRelicEntities(dt) {
    const mods = this.prog.getMods();

    // 1) Pozze di Catrame Nero
    for (let i = this.puddles.length - 1; i >= 0; i--) {
      const pd = this.puddles[i];
      pd.life -= dt;
      if (pd.life <= 0) { swapPop(this.puddles, i); continue; }
      this.zombieGrid.forEachNear(pd.x, pd.y, pd.radius + MAX_ENTITY_PAD, (z) => {
        if (z.dead) return;
        const dx = z.x - pd.x;
        const dy = z.y - pd.y;
        const maxD = pd.radius + z.radius;
        if (dx * dx + dy * dy <= maxD * maxD) {
          z.slowTimer = Math.max(z.slowTimer, 0.3);
          z.slowFactor = Math.max(z.slowFactor, 0.45);
          this.damageZombie(z, 6 * dt, true);
        }
      });
    }

    // 2) Vespe d'Ossa (Alveare Necrotico / Signore del Sangue)
    for (let i = this.wasps.length - 1; i >= 0; i--) {
      const w = this.wasps[i];
      w.life -= dt;
      if (w.life <= 0) { swapPop(this.wasps, i); continue; }

      let target = null;
      let bestSq = 460 * 460;
      this.zombieGrid.forEachNear(w.x, w.y, 460 + MAX_ENTITY_PAD, (z) => {
        if (z.dead) return;
        const dx = z.x - w.x;
        const dy = z.y - w.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestSq) { bestSq = dSq; target = z; }
      });

      if (target) {
        const ang = Math.atan2(target.y - w.y, target.x - w.x);
        w.vx += (Math.cos(ang) * 340 - w.vx) * Math.min(1, dt * 7);
        w.vy += (Math.sin(ang) * 340 - w.vy) * Math.min(1, dt * 7);
      } else {
        const ang = Math.atan2(this.player.y - w.y, this.player.x - w.x) + 0.9;
        w.vx += (Math.cos(ang) * 190 - w.vx) * Math.min(1, dt * 4);
        w.vy += (Math.sin(ang) * 190 - w.vy) * Math.min(1, dt * 4);
      }

      w.x += w.vx * dt;
      w.y += w.vy * dt;

      if (target) {
        const dx = target.x - w.x;
        const dy = target.y - w.y;
        const hitD = target.radius + 9;
        if (dx * dx + dy * dy <= hitD * hitD) {
          this.damageZombie(target, w.damage, false, { fromHero: true });
          this.spawnParticles(w.x, w.y, '#ef4444', 6);
          swapPop(this.wasps, i);
        }
      }
    }

    // 3) Scudo Orbitale (stile Psy Fly): intercetta sputi acidi e danneggia al contatto
    const orbCount = mods.orbitals || 0;
    if (orbCount > 0) {
      this.orbitalAngle = (this.orbitalAngle || 0) + dt * 3.1;
      const orbR = 54;
      for (let o = 0; o < orbCount; o++) {
        const a = this.orbitalAngle + (o * Math.PI * 2) / orbCount;
        const ox = this.player.x + Math.cos(a) * orbR;
        const oy = this.player.y + Math.sin(a) * orbR;

        for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
          const ep = this.enemyProjectiles[i];
          const dx = ep.x - ox;
          const dy = ep.y - oy;
          if (dx * dx + dy * dy <= (ep.radius + 14) * (ep.radius + 14)) {
            this.spawnParticles(ep.x, ep.y, '#38bdf8', 8);
            swapPop(this.enemyProjectiles, i);
          }
        }

        this.zombieGrid.forEachNear(ox, oy, 20 + MAX_ENTITY_PAD, (z) => {
          if (z.dead) return;
          const dx = z.x - ox;
          const dy = z.y - oy;
          const minD = z.radius + 11;
          if (dx * dx + dy * dy <= minD * minD) {
            this.damageZombie(z, 36 * dt, true);
          }
        });
      }
    }

    // 4) Archi elettrici Tesla
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) swapPop(this.lightnings, i);
    }
  }

  // --- FISICA, EFFETTI & LOOP ---
  triggerGameOver(reason) {
    this.gameOver = true;
    this.shopOpen = false;
    this.relicDraft = null;
    this.relicDraftPool = null;
    this.gameOverReason = reason;
    this.selectedBuild = null;
    this.selectedEntity = null;
    MetaSave.recordRunEnd({ wave: this.dayNumber, kills: this.kills, won: false, seed: this.worldSeed });
    this.clearSave();
    this.sound.playNightAlarm();
    this.emitHud();
  }

  spawnParticles(x, y, color, count) {
    const room = MAX_PARTICLES - this.particles.length;
    if (room <= 0) return;
    const n = count < room ? count : room;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 115;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 4,
        color,
        life: 0.32 + Math.random() * 0.25,
        maxLife: 0.58,
      });
    }
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
  }

  pushBanner(kind, eyebrow, title, sub = '', accent = null, duration = 3200) {
    this.lastBanner = {
      seq: ++this.bannerSeq,
      kind,
      eyebrow,
      title,
      sub,
      accent,
      duration,
    };
    this.emitHud();
  }

  addShake(amount) {
    this.shake = Math.min(20, Math.max(this.shake || 0, amount));
  }

  addDecal(x, y, radius, type = 'ichor') {
    if (this.decals.length >= MAX_DECALS) this.decals.shift();
    this.decals.push({ x, y, radius, type, life: 12 });
  }

  circleRectOverlap(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  resolvePlayerCollisions() {
    const p = this.player;
    p.x = Math.max(p.radius, Math.min(WORLD_SIZE - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(WORLD_SIZE - p.radius, p.y));

    this.nodeGrid.forEachNear(p.x, p.y, p.radius + MAX_ENTITY_PAD, (n) => {
      const dx = p.x - n.x;
      const dy = p.y - n.y;
      const minD = p.radius + n.radius * 0.82;
      const dSq = dx * dx + dy * dy;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = minD - d;
        p.x += (dx / d) * push;
        p.y += (dy / d) * push;
      }
    });

    const pRadSq = p.radius * p.radius;
    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.def.isDoor || b.def.isTrap) continue;
      const closestX = Math.max(b.x, Math.min(p.x, b.x + b.w));
      const closestY = Math.max(b.y, Math.min(p.y, b.y + b.h));
      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const dSq = dx * dx + dy * dy;
      if (dSq < pRadSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const push = p.radius - d;
        p.x += (dx / d) * push;
        p.y += (dy / d) * push;
      }
    }
  }

  update(dt) {
    if (this.gameOver || this.inMenu || this.paused || this.relicDraft) return;

    if (!this.shopOpen) {
      let mx = 0;
      let my = 0;
      if (this.keys['w'] || this.keys['arrowup']) my -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) my += 1;
      if (this.keys['a'] || this.keys['arrowleft']) mx -= 1;
      if (this.keys['d'] || this.keys['arrowright']) mx += 1;

      if (this.player.slowMoveTimer > 0) {
        this.player.slowMoveTimer = Math.max(0, this.player.slowMoveTimer - dt);
      }

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        const moveMult = this.player.slowMoveTimer > 0 ? 0.65 : 1;
        this.player.x += (mx / len) * this.player.speed * moveMult * dt;
        this.player.y += (my / len) * this.player.speed * moveMult * dt;
        this.player.walkPhase = (this.player.walkPhase || 0) + dt * 13 * moveMult;
      }

      this.resolvePlayerCollisions();
      this.updateHeroAbilities(dt);

      const wm = this.getWorldMouse();
      this.player.angle = Math.atan2(wm.y - this.player.y, wm.x - this.player.x);

      if (this.mouse.down && this.selectedBuild && BUILDINGS[this.selectedBuild]?.draggable) {
        this.tryPlaceBuilding();
      }
      if (this.mouse.down && !this.selectedBuild && this.player.swingCooldown <= 0) {
        this.performAttack();
      }
    }

    // Miasma notturno: fuori dalle mura / torce di notte subisci danno continuo
    if (this.isNight && this.cycleStarted && !this.isPlayerSafeInsideBase()) {
      this.miasmaTimer = (this.miasmaTimer || 0) + dt;
      if (this.miasmaTimer >= 1.1) {
        this.miasmaTimer = 0;
        this.addFloatingText(this.player.x, this.player.y - 34, 'MIASMA — RIENTRA IN BASE!', '#c084fc');
        if (this.damagePlayer(7, 'Il Miasma Notturno ti ha consumato fuori dalle mura!', '#a855f7')) return;
      }
    } else {
      this.miasmaTimer = 0;
    }

    if (this.player.hp < this.player.maxHp && !this.isNight) {
      const dayRegen = 5 * this.prog.getDayRegenMult();
      if (dayRegen > 0) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + dayRegen * dt);
      }
    }

    if (this.player.hitFlash > 0) this.player.hitFlash = Math.max(0, this.player.hitFlash - dt * 5);
    if (this.player.swingCooldown > 0) this.player.swingCooldown -= dt;
    if (this.player.swingTimer > 0) this.player.swingTimer = Math.max(0, this.player.swingTimer - dt);

    this.camera.x += (this.player.x - this.camera.x) * Math.min(1, dt * 10);
    this.camera.y += (this.player.y - this.camera.y) * Math.min(1, dt * 10);


    // Night-only farm production
    if (this.isNight) {
      const ch = this.getCurrentChapter();
      const ecoMult = this.prog.getEcoMult();
      const goldMult = this.prog.getGoldDropMult();
      let goldRate = 0;
      let woodRate = 0;
      let stoneRate = 0;

      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.stats.goldPerSec > 0) goldRate += b.stats.goldPerSec * ecoMult * goldMult * ch.goldMult;
        if (b.stats.woodPerSec > 0 && b.targetNode) woodRate += b.stats.woodPerSec * ecoMult * ch.resourceMult;
        if (b.stats.stonePerSec > 0 && b.targetNode) stoneRate += b.stats.stonePerSec * ecoMult * ch.resourceMult;
      }
      if (goldRate > 0) {
        this.goldAccum += goldRate * dt;
        const g = Math.floor(this.goldAccum);
        if (g >= 1) { this.resources.gold += g; this.goldAccum -= g; }
      }
      if (woodRate > 0) {
        this.woodAccum += woodRate * dt;
        const w = Math.floor(this.woodAccum);
        if (w >= 1) { this.resources.wood += w; this.woodAccum -= w; }
      }
      if (stoneRate > 0) {
        this.stoneAccum += stoneRate * dt;
        const s = Math.floor(this.stoneAccum);
        if (s >= 1) { this.resources.stone += s; this.stoneAccum -= s; }
      }
    }


    // Day / Night cycle
    if (this.cycleStarted) {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        if (!this.isNight) {
          this.startNightWave();
        } else {
          this.isNight = false;
          const clearedNight = this.dayNumber;
          this.dayNumber += 1;
          this.planWaveFronts();
          if (this.dayNumber > this.bestWave) {
            this.bestWave = this.dayNumber;
            Save.setBestWave(this.bestWave);
          }
          this.phaseTimer = DAY_DURATION;
          this.sound.playDawn();
          this.respawnNodes(4);

          if (this.prog.getMods().dawnReroll > 0) {
            this.prog.addRerolls(this.prog.getMods().dawnReroll);
          }

          const leftover = this.zombies.length + this.zombiesToSpawn;
          this.zombiesToSpawn = 0;
          const dawnGold = Math.round((12 + clearedNight * 6) * this.prog.getGoldDropMult() * (leftover === 0 ? 1 : 0.5));
          this.resources.gold += dawnGold;
          this.player.hp = this.player.maxHp;
          this.addFloatingText(
            this.player.x,
            this.player.y - 56,
            `${leftover === 0 ? 'ONDATA ANNIENTATA' : 'SOPRAVVISSUTI'} +${dawnGold}G`,
            '#facc15'
          );

          if (clearedNight % WAVES_PER_CHAPTER === 0) {
            this.advanceChapter();
          } else {
            this.addFloatingText(this.player.x, this.player.y - 34, `ALBA — GIORNO ${this.dayNumber}`, '#fde047');
            this.saveGame();
            this.pushBanner(
              'dawn',
              `GIORNO ${this.dayNumber}`,
              'ALBA SULLA BASE',
              'Costruisci, ripara e potenzia le difese',
              null,
              2800
            );
          }

          if (clearedNight === 1 || clearedNight % 2 === 0 || clearedNight % WAVES_PER_CHAPTER === 0) {
            this.openRelicDraft('boss');
          }
        }
      }
    }

    const targetDark = this.isNight ? 0.82 : 0;
    this.nightAlpha += (targetDark - this.nightAlpha) * Math.min(1, dt * 1.4);

    // Trasformazione Signore del Sangue: impulso vitale attorno all'eroe
    if (this.isNight && this.prog.getMods().bloodAura) {
      this.bloodAuraTimer = (this.bloodAuraTimer || 0) - dt;
      if (this.bloodAuraTimer <= 0) {
        this.bloodAuraTimer = 0.65;
        const auraR = 135;
        const auraDmg = Math.round(14 * this.getHeroDamageMult());
        let hitAny = false;
        this.zombieGrid.forEachNear(this.player.x, this.player.y, auraR + MAX_ENTITY_PAD, (z) => {
          if (z.dead) return;
          const dx = z.x - this.player.x;
          const dy = z.y - this.player.y;
          const maxD = auraR + z.radius;
          if (dx * dx + dy * dy <= maxD * maxD) {
            hitAny = true;
            this.damageZombie(z, auraDmg, true, { fromHero: true });
          }
        });
        if (hitAny) {
          this.explosions.push({ x: this.player.x, y: this.player.y, radius: auraR, color: '#ef4444', life: 0.25, maxLife: 0.25 });
          this.spawnParticles(this.player.x, this.player.y, '#ef4444', 8);
        }
      }
    }

    this.updateZombies(dt);
    this.updateTurrets(dt);
    this.updateRelicEntities(dt);

    this.autoSaveTimer += dt;
    if (this.autoSaveTimer >= 10) {
      this.autoSaveTimer = 0;
      this.saveGame();
    }

    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (n.hitFlash > 0) n.hitFlash = Math.max(0, n.hitFlash - dt * 5);
      if (n.wobble > 0) n.wobble = Math.max(0, n.wobble - dt * 6);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      pt.life -= dt;
      if (pt.life <= 0) swapPop(this.particles, i);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) swapPop(this.floatingTexts, i);
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 36);
    for (let i = this.decals.length - 1; i >= 0; i--) {
      this.decals[i].life -= dt;
      if (this.decals[i].life <= 0) swapPop(this.decals, i);
    }

    this.hudTick += dt;
    if (this.minedNodeInfo) {
    this.minedNodeInfo.timer -= dt;
    if (this.minedNodeInfo.timer <= 0) this.minedNodeInfo = null;
    }
    if (this.hudTick >= 0.15) {
      this.hudTick = 0;
      this.emitHud();
    }
  }

  emitHud() {
    const isBoss = this.dayNumber % WAVES_PER_CHAPTER === 0;
    const duration = this.isNight ? NIGHT_DURATION + (isBoss ? 12 : 0) : DAY_DURATION;
    const stash = this.getStash();
    const activeBoss = this.zombies.find((z) => !z.dead && z.def.isBoss) || null;
    this.sound.setAmbience(
      this.inMenu || this.paused ? 'menu' : activeBoss ? 'boss' : this.isNight ? 'night' : 'day'
    );

    this.onHudUpdate({
      banner: this.lastBanner,
      chapter: this.getCurrentChapter(),
      relics: this.prog.relics,
      rerolls: this.prog.rerolls,
      transformations: this.prog.getActiveTransformations(),
      relicDraft: this.relicDraft,
      seedCode: RNG.formatSeed(this.worldSeed),
      inMenu: this.inMenu,
      paused: this.paused,
      hasSave: Save.hasSave(),
      threat: getWaveDifficulty(this.dayNumber).threat,
      isBossWave: isBoss,
      heroLevel: this.heroLevel,
      heroXp: this.heroXp,
      heroXpNext: getXpForLevel(this.heroLevel),
      dashCd: this.dashCd,
      shockwaveCd: this.shockwaveCd,
      resources: this.resources,
      gear: this.gear,
      activeWeapon: this.activeWeapon,
      potions: this.potions,
      shopOpen: this.shopOpen,
      playerHp: Math.ceil(this.player.hp),
      playerMaxHp: this.player.maxHp,
      stashHp: stash ? Math.ceil(stash.hp) : null,
      stashMaxHp: stash ? stash.maxHp : null,
      stashLevel: stash ? stash.level : 0,
      boss: activeBoss ? { name: activeBoss.def.name, hp: Math.ceil(activeBoss.hp), maxHp: activeBoss.maxHp } : null,
      repairCost: this.getRepairAllCost(),
      upWallsCount: this.countUpgradeableOfTypes(['wall', 'door', 'trap']),
      upMinesCount: this.countUpgradeableOfTypes(['mine', 'lumber', 'quarry']),
      upTurretsCount: this.countUpgradeableOfTypes(['arrow', 'cannon', 'frost']),
      cycleStarted: this.cycleStarted,
      isNight: this.isNight,
      dayNumber: this.dayNumber,
      bestWave: this.bestWave,
      zombiesAlive: this.zombies.length + this.zombiesToSpawn,
      phasePct: this.cycleStarted ? Math.max(0, (this.phaseTimer / duration) * 100) : 100,
      phaseSec: Math.ceil(this.phaseTimer),
      selectedBuild: this.selectedBuild,
      selectedEntity: this.selectedEntity,
      hasStash: Boolean(stash),
      muted: this.sound.muted,
      saveStatus: this.saveStatusText,
      gameOver: this.gameOver,
      gameOverReason: this.gameOverReason,
      kills: this.kills,
      wavesPerChapter: WAVES_PER_CHAPTER,
      minedNode: this.minedNodeInfo
      ? {
          type: this.minedNodeInfo.type,
          amount: this.minedNodeInfo.amount,
          maxAmount: this.minedNodeInfo.maxAmount,
        }
      : null,
    });
  }

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    this.renderer.render(this);
  }

  // --- XP & ABILITA ATTIVE ---
  initHeroProgress(level = 1, xp = 0) {
    this.heroLevel = Math.max(1, level || 1);
    this.heroXp = Math.max(0, xp || 0);
    this.dashCd = 0;
    this.dashTimer = 0;
    this.dashDir = { x: 1, y: 0 };
    this.shockwaveCd = 0;
    this.shockwaves = [];
  }

  gainXp(amount) {
    this.heroXp += amount;
    let needed = getXpForLevel(this.heroLevel);
    let leveled = false;

    while (this.heroXp >= needed) {
      this.heroXp -= needed;
      this.heroLevel += 1;
      leveled = true;
      needed = getXpForLevel(this.heroLevel);
      this.refreshHeroStats();
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
    }

    if (leveled) {
      this.sound.playLevelUp();
      this.spawnParticles(this.player.x, this.player.y, '#38bdf8', 24);
      const unlockMsg =
        this.heroLevel === HERO_ABILITIES.shockwave.unlockLevel
          ? ' — ONDA D’URTO [SPAZIO] SBLOCCATA!'
          : '';
      this.addFloatingText(this.player.x, this.player.y - 38, `LEVEL UP! LV.${this.heroLevel}${unlockMsg}`, '#38bdf8');
      this.saveGame();
      this.emitHud();
    }
  }

  triggerDash() {
    if (this.isUiBlocking() || this.dashCd > 0) return;

    let dx = 0;
    let dy = 0;
    if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
    if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
    if (this.keys['d'] || this.keys['arrowright']) dx += 1;

    if (dx === 0 && dy === 0) {
      dx = Math.cos(this.player.angle);
      dy = Math.sin(this.player.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    this.dashDir = { x: dx, y: dy };
    this.dashTimer = HERO_ABILITIES.dash.duration;
    this.dashCd = HERO_ABILITIES.dash.cooldown * this.prog.getCooldownMult();
    this.sound.playDash();
    this.spawnParticles(this.player.x, this.player.y, '#bae6fd', 10);
    this.emitHud();
  }

  triggerShockwave() {
    const cfg = HERO_ABILITIES.shockwave;
    if (this.isUiBlocking() || this.heroLevel < cfg.unlockLevel || this.shockwaveCd > 0) return;

    this.shockwaveCd = cfg.cooldown * this.prog.getCooldownMult();
    this.sound.playShockwave();
    this.addShake(10);
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: cfg.radius,
      life: 0.32,
      maxLife: 0.32,
    });

    const dmg = Math.round((cfg.baseDamage + this.heroLevel * cfg.damagePerLevel) * this.getHeroDamageMult());
    this.zombieGrid.forEachNear(this.player.x, this.player.y, cfg.radius + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - this.player.x;
      const dy = z.y - this.player.y;
      const maxD = cfg.radius + z.radius;
      const dSq = dx * dx + dy * dy;
      if (dSq <= maxD * maxD) {
        const push = z.def.isBoss ? cfg.knockback * 0.2 : cfg.knockback;
        const ang = dSq > 0.0001 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
        z.x += Math.cos(ang) * push;
        z.y += Math.sin(ang) * push;
        z.slowTimer = Math.max(z.slowTimer, 1.2);
        z.slowFactor = Math.max(z.slowFactor, 0.45);
        this.damageZombie(z, dmg);
      }
    });
    this.spawnParticles(this.player.x, this.player.y, '#38bdf8', 20);
    this.emitHud();
  }

  updateHeroAbilities(dt) {
    if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - dt);
    if (this.shockwaveCd > 0) this.shockwaveCd = Math.max(0, this.shockwaveCd - dt);

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      const spd = this.player.speed * HERO_ABILITIES.dash.speedMult;
      this.player.x += this.dashDir.x * spd * dt;
      this.player.y += this.dashDir.y * spd * dt;
      this.resolvePlayerCollisions();
      if (Math.random() < dt * 45) this.spawnParticles(this.player.x, this.player.y, '#7dd3fc', 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].life -= dt;
      if (this.shockwaves[i].life <= 0) swapPop(this.shockwaves, i);
    }
  }

  // --- MENU & PAUSA ---
  togglePause(forceState = null) {
    if (this.gameOver || this.inMenu) return;
    this.paused = forceState !== null ? forceState : !this.paused;
    if (this.paused) {
      this.mouse.down = false;
      this.shopOpen = false;
      this.keys = {};
    }
    this.emitHud();
  }

  startFromMenu(continueSave = false, customSeed = null) {
    this.sound.unlock();
    if (!continueSave) this.resetGame(true, customSeed);
    this.inMenu = false;
    this.paused = false;
    this.emitHud();
  }

  returnToMenu() {
    this.saveGame('Salvato');
    this.paused = false;
    this.shopOpen = false;
    this.selectedBuild = null;
    this.selectedEntity = null;
    this.inMenu = true;
    this.emitHud();
  }

  advanceChapter() {
    const ch = this.getCurrentChapter();
    let rWood = 0;
    let rStone = 0;
    let rGold = 0;

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      rWood += Math.floor((b.invested.wood || 0) * 0.8);
      rStone += Math.floor((b.invested.stone || 0) * 0.8);
      rGold += Math.floor((b.invested.gold || 0) * 0.8);
    }

    this.resources.wood += rWood;
    this.resources.stone += rStone;
    this.resources.gold += rGold;

    this.buildings = [];
    this.zombies = [];
    this.zombiesToSpawn = 0;
    this.selectedBuild = null;
    this.selectedEntity = null;
    this.clearTransientEffects();

    this.cycleStarted = true;
    this.minedNodeInfo = null;
    this.isNight = false;
    this.nightAlpha = 0;
    this.phaseTimer = DAY_DURATION;

    this.player.x = WORLD_SIZE / 2;
    this.player.y = WORLD_SIZE / 2;
    this.player.hp = this.player.maxHp;
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;

    this.worldSeed = new RNG(this.worldSeed).fork(`chapter_${ch.id}`).seed;
    this.renderer.setTheme(ch.theme);
    this.generateWorld();
    this.zombieAI.markDirty();

    this.sound.playLevelUp();
    this.addFloatingText(this.player.x, this.player.y - 54, `CAPITOLO ${ch.id}: ${ch.name.toUpperCase()}!`, ch.accent);
    if (rWood + rStone + rGold > 0) {
      this.addFloatingText(this.player.x, this.player.y - 28, `RIMBORSO 80%: +${rWood}L +${rStone}P +${rGold}G`, '#fde047');
    }
    this.pushBanner(
      'chapter',
      `CAPITOLO ${ch.id} SBLOCCATO`,
      ch.name,
      `Max Tier ${ch.maxTier} • Risorse x${ch.resourceMult} • Rimborso 80%: +${rWood}L +${rStone}P +${rGold}G`,
      ch.accent,
      4600
    );
    this.planWaveFronts();
    this.saveGame(`Cap.${ch.id} — ${ch.name}`);
    this.emitHud();
  }
}