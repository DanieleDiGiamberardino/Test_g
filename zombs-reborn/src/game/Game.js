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
import { Save } from '../core/Save.js';
import { SpatialGrid } from '../core/SpatialGrid.js';
import { Progression } from '../systems/Progression.js';
import { LootSystem } from '../systems/LootSystem.js';

const MAX_PARTICLES = 260;
const MAX_DECALS = 70;
const MAX_ENTITY_PAD = 48; // Max radius padding for center-indexed spatial queries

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
    this.loot = new LootSystem();
    this.lootBonuses = this.loot.getTotalBonuses();
    this.autoDig = false;
    this.autoDigTimer = 0;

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
    this.skillsOpen = false;
    this.relicDraft = null;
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
    return this.gameOver || this.inMenu || this.paused || this.shopOpen || this.skillsOpen || Boolean(this.relicDraft);
  }

  // --- STATISTICHE, ARMERIA & ABILITA ---
getPlayerMaxHp() {
    const aLv = this.gear.armor;
    const armorHp = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].bonusHp : 0;
    return 100 + armorHp + ((this.heroLevel || 1) - 1) * 12 + this.prog.getBonusHp() + (this.lootBonuses?.maxHp || 0);
  }

  getPlayerDamageReduction() {
    const aLv = this.gear.armor;
    const armorDr = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].dmgReduce : 0;
    return Math.min(0.75, armorDr + (this.lootBonuses?.damageReduction || 0));
  }

  getHeroDamageMult() {
    return (1 + (this.heroLevel - 1) * 0.06) * this.prog.getHeroDmgMult();
  }

  rollHeroDamage(baseDmg) {
    const flatBonus = this.lootBonuses?.attackDamage || 0;
    const critChance = this.lootBonuses?.critChance || 0;
    const isCrit = Math.random() < critChance;
    const dmg = Math.round((baseDmg + flatBonus) * this.getHeroDamageMult() * (isCrit ? 1.75 : 1));
    return { dmg, isCrit };
  }

refreshHeroStats() {
    this.lootBonuses = this.loot.getTotalBonuses();
    const oldMax = this.player.maxHp;
    this.player.maxHp = this.getPlayerMaxHp();
    if (this.player.maxHp > oldMax) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + (this.player.maxHp - oldMax));
    } else if (this.player.hp > this.player.maxHp) {
      this.player.hp = this.player.maxHp;
    }
    this.player.speed = Math.round(
      (255 + (this.heroLevel - 1) * 5 + (this.lootBonuses?.moveSpeed || 0)) * this.prog.getMoveSpeedMult()
    );
  }

// --- SISTEMA SCAVO & LOOT (DIG-DIG RUSH) ---
  toggleAutoDig() {
    this.autoDig = !this.autoDig;
    this.autoDigTimer = 0.25;
    this.sound.playPlace();
    this.emitHud();
  }

  digLoot() {
    if (this.gameOver || this.inMenu || this.paused || this.relicDraft) return null;
    const item = this.loot.dig(this.heroLevel);
    if (!item) return null;

    this.sound.playMine();
    this.spawnParticles(this.player.x, this.player.y, item.color, 14);
    this.addFloatingText(this.player.x, this.player.y - 34, `${item.rarityName}: ${item.name}!`, item.color);
    this.emitHud();
    return item;
  }

  equipPendingLoot() {
    const res = this.loot.equipPending();
    if (!res) return null;

    if (res.goldGained > 0) this.resources.gold += res.goldGained;
    this.refreshHeroStats();

    if (res.leveledUp) {
      this.sound.playLevelUp();
      this.addFloatingText(this.player.x, this.player.y - 46, `TRIVELLA LV.${this.loot.drillLevel}!`, '#facc15');
    } else {
      this.sound.playUpgrade();
    }
    this.spawnParticles(this.player.x, this.player.y, res.equipped.color, 16);
    this.autoDigTimer = 0.45;
    this.saveGame();
    this.emitHud();
    return res;
  }

  recyclePendingLoot() {
    const res = this.loot.recyclePending();
    if (!res) return null;

    this.resources.gold += res.goldGained;
    if (res.leveledUp) {
      this.sound.playLevelUp();
      this.addFloatingText(this.player.x, this.player.y - 46, `TRIVELLA LV.${this.loot.drillLevel}!`, '#facc15');
    } else {
      this.sound.playSell();
    }
    this.addFloatingText(this.player.x, this.player.y - 26, `+${res.goldGained}G  +${res.xpGained} XP Trivella`, '#fde047');
    this.autoDigTimer = 0.45;
    this.saveGame();
    this.emitHud();
    return res;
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
      this.skillsOpen = false;
      this.mouse.down = false;
      this.selectedBuild = null;
    }
    this.emitHud();
  }

  toggleSkills(forceState = null) {
    if (this.gameOver || this.inMenu || this.paused || this.relicDraft) return;
    const opening = forceState !== null ? forceState : !this.skillsOpen;
    if (opening && this.isNightLocked()) {
      this.addFloatingText(this.player.x, this.player.y - 34, 'Abilità modificabili solo di giorno!', '#f87171');
      return;
    }
    this.skillsOpen = opening;
    if (this.skillsOpen) {
      this.shopOpen = false;
      this.mouse.down = false;
      this.selectedBuild = null;
    }
    this.emitHud();
  }

  buySkill(skillId) {
    const res = this.prog.upgradeSkill(skillId);
    if (!res) return;
    this.refreshHeroStats();
    this.sound.playBuy();
    this.spawnParticles(this.player.x, this.player.y, '#38bdf8', 12);
    this.addFloatingText(this.player.x, this.player.y - 30, `${res.skill.name} Lv.${res.rank}`, '#38bdf8');
    this.saveGame();
    this.emitHud();
  }

  openRelicDraft() {
    const choices = this.prog.rollRelicDraft(3);
    if (choices.length === 0) return;
    this.relicDraft = choices;
    this.shopOpen = false;
    this.skillsOpen = false;
    this.mouse.down = false;
    this.keys = {};
    this.emitHud();
  }

  pickRelic(relicId) {
    if (!this.relicDraft || !this.prog.addRelic(relicId)) return;
    this.relicDraft = null;
    this.refreshHeroStats();
    this.sound.playLevelUp();
    this.spawnParticles(this.player.x, this.player.y, '#f59e0b', 22);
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
        v: 5,
        worldSeed: this.worldSeed,
        progression: this.prog.serialize(),
        loot: this.loot.serialize(),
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
      this.gameOver = false;
      this.gameOverReason = '';
      this.shopOpen = false;
      this.skillsOpen = false;
      this.relicDraft = null;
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
      this.prog.load(d.progression, this.heroLevel);
      this.loot.deserialize(d.loot);
      this.lootBonuses = this.loot.getTotalBonuses();

      const maxHp = this.getPlayerMaxHp();
      this.player = {
        x: d.player.x,
        y: d.player.y,
        radius: 20,
        speed: 255,
        angle: 0,
        hp: Math.min(maxHp, d.player.hp),
        maxHp,
        hitFlash: 0,
        swingTimer: 0,
        swingCooldown: 0,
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
        this.nodes = d.nodes.map((n) => ({ ...n, hitFlash: 0, wobble: 0 }));
        this.nodeGrid.rebuild(this.nodes);
        this.renderer.invalidateWorldCache();
      } else {
        this.nodes = [];
        this.generateWorld();
      }

      let maxUid = 0;
      this.buildings = [];

      this.buildings = [];
      const seenPos = new Map();

      for (const sb of d.buildings || []) {
        const def = BUILDINGS[sb.id];
        if (!def) continue;
        const posKey = `${sb.id}:${sb.x},${sb.y}`;
        const prev = seenPos.get(posKey);
        if (prev) {
          // If a duplicate exists on the same tile, keep the highest level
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
          targetNode: null,
          harvestTimer: Math.random() * 0.6,
          harvestSwing: 0,
        };
        b.targetNode = this.findHarvestNode(b);
        seenPos.set(posKey, b);
        this.buildings.push(b);
      }
      this.nextUid = maxUid + 1;


      this.nextUid = maxUid + 1;

      this.zombies = (d.zombies || [])
        .filter((sz) => ZOMBIE_TYPES[sz.type])
        .map((sz) => {
          const def = ZOMBIE_TYPES[sz.type];
          return this.createZombie(def, sz.x, sz.y, sz.hp, sz.damage, def.speed, sz.maxHp);
        });

      this.clearTransientEffects();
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
    this.shake = 0;
  }

resetGame(clearStorage = true) {
    if (clearStorage) this.clearSave();

    this.gameOver = false;
    this.gameOverReason = '';
    this.shopOpen = false;
    this.skillsOpen = false;
    this.relicDraft = null;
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
    this.loot.reset();
    this.lootBonuses = this.loot.getTotalBonuses();
    this.autoDig = false;
    this.autoDigTimer = 0;

    this.player = {
      x: WORLD_SIZE / 2,
      y: WORLD_SIZE / 2,
      radius: 20,
      speed: 255,
      angle: 0,
      hp: 100,
      maxHp: 100,
      hitFlash: 0,
      swingTimer: 0,
      swingCooldown: 0,
    };
    this.refreshHeroStats();
    this.camera = { x: this.player.x, y: this.player.y };

    this.resources = { wood: 35, stone: 25, gold: 50 };
    this.goldAccum = 0;
    this.woodAccum = 0;
    this.stoneAccum = 0;

    this.cycleStarted = false;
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

    this.worldSeed = RNG.createSeed();
    this.generateWorld();
    this.planWaveFronts();
    this.emitHud();
  }

  generateWorld() {
    const rng = new RNG(this.worldSeed);
    const center = WORLD_SIZE / 2;
    const treeRatio = this.getCurrentChapter().treeRatio;
    this.nodes = [];

    for (let i = 0; i < 135; i++) {
      const type = rng.next() < treeRatio ? 'tree' : 'stone';
      const radius = type === 'tree' ? 32 + rng.next() * 10 : 28 + rng.next() * 10;

      let x = 0;
      let y = 0;
      let valid = false;
      for (let tries = 0; tries < 25; tries++) {
        x = 120 + rng.next() * (WORLD_SIZE - 240);
        y = 120 + rng.next() * (WORLD_SIZE - 240);
        const cdx = x - center;
        const cdy = y - center;
        if (cdx * cdx + cdy * cdy < 230 * 230) continue;

        valid = true;
        for (let j = 0; j < this.nodes.length; j++) {
          const n = this.nodes[j];
          const minD = radius + n.radius + 28;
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
          hitFlash: 0,
          wobble: 0,
          seed: rng.next() * Math.PI * 2,
        });
      }
    }

    this.nodeGrid.rebuild(this.nodes);
    this.renderer.invalidateWorldCache();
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
        if (this.skillsOpen) { this.toggleSkills(false); return; }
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
      if (k === 'c') { this.toggleSkills(); return; }
      if (k === 'b') { this.toggleShop(); return; }
      if (k === 'tab') {
        e.preventDefault();
        if (!this.shopOpen && !this.skillsOpen) this.cycleWeapon(1);
        return;
      }

      if (this.shopOpen || this.skillsOpen) return;
      if (k === 'shift') { this.triggerDash(); return; }
      if (e.code === 'Space') { e.preventDefault(); this.triggerShockwave(); return; }

      this.keys[k] = true;

      if (k === 'q') this.usePotion();
      else if (k === 'f') this.digLoot();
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
      targetNode: null,
      harvestTimer: 0.25,
      harvestSwing: 0,
    };
    b.targetNode = this.findHarvestNode(b);
    this.buildings.push(b);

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

  // --- COMBATTIMENTO & DANNO UNIFICATO ---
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

    if (b.hp <= 0) {
      this.sound.playExplosion();
      this.spawnParticles(b.cx, b.cy, '#ef4444', 16);
      const wasStash = b.id === 'stash';
      if (this.selectedEntity === b) this.selectedEntity = null;
      const idx = this.buildings.indexOf(b);
      if (idx !== -1) this.buildings.splice(idx, 1);
      if (wasStash) {
        this.triggerGameOver(deathMsg);
        return true;
      }
    }
    return false;
  }

performAttack() {

  const atkSpdMult = 1 + (this.lootBonuses?.attackSpeed || 0);

    if (this.activeWeapon === 'bow' && this.gear.bow > 0) {
      const cfg = SHOP_ITEMS.bow.levels[this.gear.bow - 1];

      const { dmg, isCrit } = this.rollHeroDamage(cfg.damage);
      this.player.swingTimer = 0.16;

      this.player.swingCooldown = cfg.cooldown / atkSpdMult;
      this.sound.playArrow();
      this.projectiles.push({
        x: this.player.x + Math.cos(this.player.angle) * 24,
        y: this.player.y + Math.sin(this.player.angle) * 24,
        vx: Math.cos(this.player.angle) * cfg.speed,
        vy: Math.sin(this.player.angle) * cfg.speed,
        damage: dmg,
        isCrit,
        fromHero: true,
        radius: isCrit ? 7 : 5,

        color: isCrit ? '#facc15' : cfg.color,
        splash: 0,
        slow: 0,
        slowDuration: 0,
        life: cfg.range / cfg.speed + 0.1,
      });
      return;
    }

    if (this.activeWeapon === 'sword' && this.gear.sword > 0) {
      const cfg = SHOP_ITEMS.sword.levels[this.gear.sword - 1];
      this.player.swingTimer = 0.22;
      this.player.swingCooldown = cfg.cooldown / atkSpdMult;
      this.sound.playSwordSlash();
      this.slashes.push({
        x: this.player.x,
        y: this.player.y,
        angle: this.player.angle,
        radius: cfg.range,
        color: cfg.color,
        life: 0.18,
        maxLife: 0.18,
      });

      const halfArc = 1.15;
      this.zombieGrid.forEachNear(this.player.x, this.player.y, cfg.range + MAX_ENTITY_PAD, (z) => {
        if (z.dead) return;
        const dx = z.x - this.player.x;
        const dy = z.y - this.player.y;
        const maxD = cfg.range + z.radius;
        if (dx * dx + dy * dy <= maxD * maxD) {
          let diff = Math.atan2(dy, dx) - this.player.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= halfArc) {
            const kb = z.def.isBoss ? cfg.knockback * 0.2 : cfg.knockback;
            const ang = Math.atan2(dy, dx);
            z.x += Math.cos(ang) * kb;
            z.y += Math.sin(ang) * kb;
            const { dmg, isCrit } = this.rollHeroDamage(cfg.damage);
            this.damageZombie(z, dmg, false, { isCrit, fromHero: true });
          }
        }
      });
      return;
    }

    const pick = SHOP_ITEMS.pickaxe.levels[this.gear.pickaxe - 1];
    const yld = Math.round(pick.yield * this.prog.getHarvestMult() * this.getCurrentChapter().resourceMult);
    this.player.swingTimer = 0.22;
    this.player.swingCooldown = pick.cooldown / atkSpdMult;

    const hitX = this.player.x + Math.cos(this.player.angle) * 36;
    const hitY = this.player.y + Math.sin(this.player.angle) * 36;
    const hitRadius = 30;

    this.zombieGrid.forEachNear(hitX, hitY, hitRadius + MAX_ENTITY_PAD, (z) => {
      if (z.dead) return;
      const dx = z.x - hitX;
      const dy = z.y - hitY;
      const minD = z.radius + hitRadius;
      if (dx * dx + dy * dy < minD * minD) {
        const kb = z.def.isBoss ? 4 : 18;
        const ang = Math.atan2(z.y - this.player.y, z.x - this.player.x);
        z.x += Math.cos(ang) * kb;
        z.y += Math.sin(ang) * kb;
        const { dmg, isCrit } = this.rollHeroDamage(pick.damage);
        this.damageZombie(z, dmg, false, { isCrit, fromHero: true });
      }
    });

    if (!this.isNightLocked()) {
      this.nodeGrid.forEachNear(hitX, hitY, hitRadius + MAX_ENTITY_PAD, (n) => {
        const dx = n.x - hitX;
        const dy = n.y - hitY;
        const minD = n.radius + hitRadius - 4;
        if (dx * dx + dy * dy < minD * minD) {
          n.hitFlash = 1.0;
          n.wobble = 1.0;
          if (n.type === 'tree') {
            this.resources.wood += yld;
            this.sound.playChop();
            this.spawnParticles(n.x, n.y, '#854d0e', 6);
            this.addFloatingText(n.x, n.y - n.radius * 0.6, `+${yld} Legno`, '#fde047');
          } else {
            this.resources.stone += yld;
            this.sound.playMine();
            this.spawnParticles(n.x, n.y, '#cbd5e1', 6);
            this.addFloatingText(n.x, n.y - n.radius * 0.6, `+${yld} Pietra`, '#e2e8f0');
          }
          this.emitHud();
        }
      });
    }
  }

damageZombie(z, dmg, silent = false, opts = {}) {
    z.hp -= dmg;
    z.hitFlash = 1.0;

    if (opts.isCrit) {
      this.addFloatingText(z.x, z.y - 22, `CRIT ${dmg}!`, '#fb923c');
    }
    if (opts.fromHero && this.lootBonuses?.lifesteal > 0 && this.player.hp < this.player.maxHp) {
      const heal = Math.max(1, Math.round(dmg * this.lootBonuses.lifesteal));
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    }

    if (!silent) {
      this.sound.playHitZombie();
      this.spawnParticles(z.x, z.y, z.def.id === 'boss' ? '#c084fc' : '#84cc16', 4);
    }

    if (z.hp <= 0 && !z.dead) {
      this.addDecal(z.x, z.y, z.def.isBoss ? 26 : 11 + Math.random() * 5, z.def.isBoss ? 'boss' : 'ichor');
      if (z.def.isBoss) this.addShake(16);
      z.dead = true;
      this.kills += 1;
      const gold = Math.round(z.def.goldDrop * this.prog.getGoldDropMult() * this.getCurrentChapter().goldMult);
      const xp = Math.round((z.def.isBoss ? 120 : Math.max(8, z.def.goldDrop * 2)) * this.prog.getXpMult());
      this.resources.gold += gold;
      this.gainXp(xp);

      if (z.def.isBoss) {
        this.loot.addDigCharges(3);
        this.addFloatingText(z.x, z.y - 32, '+3 SCAVI!', '#38bdf8');
      } else if (Math.random() < 0.14) {
        this.loot.addDigCharges(1);
        this.addFloatingText(z.x, z.y - 28, '+1 SCAVO', '#38bdf8');
      }

      if (this.prog.hasRelic('vampirism')) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + (z.def.isBoss ? 8 : 4));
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

    // Spawn in a tactical cone around one of the planned attack fronts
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
      // Spread multiple fronts cleanly around the base with slight organic jitter
      const spread = (i * Math.PI * 2) / fronts + (Math.random() - 0.5) * 0.55;
      this.waveAngles.push(base + spread);
    }
  }

  startNightWave() {
    this.shopOpen = false;
    this.skillsOpen = false;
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

  pickZombieTarget(z, stash) {
    const id = z.def.id;
    const dpx = this.player.x - z.x;
    const dpy = this.player.y - z.y;
    const pDistSq = dpx * dpx + dpy * dpy;

    // Player aggro radius varies by class (Brutes/Bosses focus the base)
    const aggroR = id === 'runner' ? 235 : id === 'spitter' ? 260 : id === 'brute' || z.def.isBoss ? 105 : 175;
    if (pDistSq < aggroR * aggroR) {
      return { x: this.player.x, y: this.player.y, isPlayer: true };
    }

    // Spitter prioritizes nearby turrets
    if (id === 'spitter') {
      let best = null;
      let bestSq = 460 * 460;
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (!b.stats.turret) continue;
        const dx = b.cx - z.x;
        const dy = b.cy - z.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestSq) { bestSq = dSq; best = b; }
      }
      if (best) return { x: best.cx, y: best.cy, isPlayer: false };
    }

    // Runner exploits damaged walls or exposed economy buildings
    if (id === 'runner') {
      let best = null;
      let bestScore = Infinity;
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.def.isTrap) continue;
        const isEco = b.id === 'mine' || b.id === 'lumber' || b.id === 'quarry';
        const isBreach = (b.id === 'wall' || b.id === 'door') && b.hp < b.maxHp * 0.72;
        if (!isEco && !isBreach) continue;
        const dx = b.cx - z.x;
        const dy = b.cy - z.y;
        const dSq = dx * dx + dy * dy;
        if (dSq > 340 * 340) continue;
        const score = dSq * (isBreach ? 0.6 : 0.85);
        if (score < bestScore) { bestScore = score; best = b; }
      }
      if (best) return { x: best.cx, y: best.cy, isPlayer: false };
    }

    // Bomber aims for turrets/walls nearby to maximize blast value
    if (id === 'bomber') {
      let best = null;
      let bestSq = 280 * 280;
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.def.isTrap) continue;
        const dx = b.cx - z.x;
        const dy = b.cy - z.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestSq) { bestSq = dSq; best = b; }
      }
      if (best) return { x: best.cx, y: best.cy, isPlayer: false };
    }

    return { x: stash.cx, y: stash.cy, isPlayer: false };
  }

  updateZombies(dt) {
    const stash = this.getStash();
    if (!stash) return;

    if (this.isNight && this.zombiesToSpawn > 0) {
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this.spawnOneZombie();
        this.zombiesToSpawn -= 1;
        this.spawnCooldown = getWaveDifficulty(this.dayNumber).spawnInterval;
      }
    }

    // Build spatial grid once for O(1)-avg zombie separation
    this.zombieGrid.rebuild(this.zombies);

    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.dead) { swapPop(this.zombies, i); continue; }

      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt * 6);
      if (z.attackCooldown > 0) z.attackCooldown -= dt;
      if (z.spitCooldown > 0) z.spitCooldown -= dt;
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
      }z.retargetTimer -= dt;
      if (z.retargetTimer <= 0) {
        z.retargetTimer = 0.28 + Math.random() * 0.2;
        const tgt = this.pickZombieTarget(z, stash);
        z.targetX = tgt.x;
        z.targetY = tgt.y;
        z.targetIsPlayer = tgt.isPlayer;
      }

      const tdx = z.targetX - z.x;
      const tdy = z.targetY - z.y;
      const tDistSq = tdx * tdx + tdy * tdy;

      z.angle = Math.atan2(tdy, tdx);

      // Bomber lights fuse and sprints when close to target
      z.fused = Boolean(z.def.explodeRadius && tDistSq < 155 * 155);
      const speedBonus = (z.rallyTimer > 0 ? 1.3 : 1) * (z.fused ? 1.32 : 1);
      const effSpeed = z.speed * speedBonus * (1 - (z.slowFactor || 0));

      if (z.def.spitRange && tDistSq <= z.def.spitRange * z.def.spitRange) {
        if (z.spitCooldown <= 0) {
          z.spitCooldown = z.def.attackRate;
          this.sound.playSpit();
          this.enemyProjectiles.push({
            x: z.x + Math.cos(z.angle) * (z.radius + 4),
            y: z.y + Math.sin(z.angle) * (z.radius + 4),
            vx: Math.cos(z.angle) * 320,
            vy: Math.sin(z.angle) * 320,
            damage: z.damage,
            radius: 6,
            life: 1.0,
          });
        } else if (z.targetIsPlayer && tDistSq < 130 * 130) {
          // Spitter kites slightly backward if player rushes it
          z.x -= Math.cos(z.angle) * effSpeed * 0.55 * dt;
          z.y -= Math.sin(z.angle) * effSpeed * 0.55 * dt;
        }
      } else {
        // Runners add subtle lateral flanking weave while approaching
        const moveAng = z.def.id === 'runner' && tDistSq > 110 * 110 ? z.angle + z.flankSign * 0.24 : z.angle;
        z.x += Math.cos(moveAng) * effSpeed * dt;
        z.y += Math.sin(moveAng) * effSpeed * dt;
      }

      // Spatial-grid zombie separation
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

            // Spatial-grid tree/stone collision
      this.nodeGrid.forEachNear(z.x, z.y, z.radius + MAX_ENTITY_PAD, (n) => {
              const dx = z.x - n.x;
              const dy = z.y - n.y;
              const minD = z.radius + n.radius * 0.78;
              const dSq = dx * dx + dy * dy;
              if (dSq < minD * minD && dSq > 0.0001) {
                const d = Math.sqrt(dSq);
                const nx = dx / d;
                const ny = dy / d;
                const push = minD - d;
                z.x += nx * push;
                z.y += ny * push;
                // Slide smoothly around obstacle tangent
                const slide = effSpeed * 0.45 * dt * z.flankSign;
                z.x += -ny * slide;
                z.y += nx * slide;
              }
            });

      // Player collision & attack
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
          if (this.damagePlayer(z.damage, 'Sei stato sopraffatto dall’orda di zombie!')) return;
        }
      }

      // Building & Trap collision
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
            this.spawnParticles(closestX, closestY, b.def.color, 5);
            if (this.damageBuilding(b, z.damage, 'Il tuo Gold Stash è stato distrutto!', z)) return;
          }
        }
      }
    }

    // Enemy acid projectiles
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

  // --- TORRETTE ---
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
    // Refresh grid after zombie movement so turrets/projectiles see exact positions
    this.zombieGrid.rebuild(this.zombies);

    const tDmgMult = this.prog.getTurretDmgMult() * (1 + (this.lootBonuses?.turretDamageBonus || 0));
    const tSpdMult = this.prog.getTurretSpeedMult();
    const doorSq = 68 * 68;

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
      if (b.recoil > 0) b.recoil = Math.max(0, b.recoil - dt * 5);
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
            b.harvestTimer = Math.max(0.4, 0.92 - (b.level - 1) * 0.07);
            b.harvestSwing = 1.0;
            b.targetNode.wobble = 0.85;
            b.targetNode.hitFlash = 0.7;
            const hitX = b.targetNode.x - Math.cos(b.angle) * (b.targetNode.radius * 0.75);
            const hitY = b.targetNode.y - Math.sin(b.angle) * (b.targetNode.radius * 0.75);
            this.spawnParticles(hitX, hitY, b.id === 'lumber' ? '#b45309' : '#cbd5e1', 4);
          }
        }
      }
      if (!b.stats.turret) continue;

      if (b.fireCooldown > 0) b.fireCooldown -= dt;
      const target = this.pickTurretTarget(b);
      if (target) {
        b.angle = Math.atan2(target.y - b.cy, target.x - b.cx);
        if (b.fireCooldown <= 0) {
          const t = b.stats.turret;
          b.fireCooldown = t.fireRate / tSpdMult;
          b.recoil = 1.0;

          if (b.id === 'cannon') this.sound.playCannon();
          else if (b.id === 'frost') this.sound.playFrost();
          else this.sound.playArrow();

          this.projectiles.push({
            x: b.cx + Math.cos(b.angle) * 26,
            y: b.cy + Math.sin(b.angle) * 26,
            vx: Math.cos(b.angle) * t.projSpeed,
            vy: Math.sin(b.angle) * t.projSpeed,
            damage: Math.round(t.damage * tDmgMult),
            radius: t.projRadius,
            color: b.id === 'frost' ? '#7dd3fc' : b.level >= 5 ? TIERS[b.level].trim : t.projColor,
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
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      let hitTarget = null;
      this.zombieGrid.forEachNear(pr.x, pr.y, pr.radius + MAX_ENTITY_PAD, (z) => {
        if (hitTarget || z.dead) return;
        const dx = z.x - pr.x;
        const dy = z.y - pr.y;
        const minD = z.radius + pr.radius;
        if (dx * dx + dy * dy < minD * minD) hitTarget = z;
      });

      if (hitTarget) {
        if (pr.splash > 0) {
          const isFrost = pr.slow > 0;
          if (!isFrost) {
            this.sound.playExplosion();
            this.addShake(6);
            this.addDecal(pr.x, pr.y, pr.splash * 0.32, 'scorch');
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
        swapPop(this.projectiles, i);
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

  // --- FISICA, EFFETTI & LOOP ---
  triggerGameOver(reason) {
    this.gameOver = true;
    this.shopOpen = false;
    this.skillsOpen = false;
    this.relicDraft = null;
    this.gameOverReason = reason;
    this.selectedBuild = null;
    this.selectedEntity = null;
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

    if (!this.shopOpen && !this.skillsOpen) {
      let mx = 0;
      let my = 0;
      if (this.keys['w'] || this.keys['arrowup']) my -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) my += 1;
      if (this.keys['a'] || this.keys['arrowleft']) mx -= 1;
      if (this.keys['d'] || this.keys['arrowright']) mx += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        this.player.x += (mx / len) * this.player.speed * dt;
        this.player.y += (my / len) * this.player.speed * dt;
        this.player.walkPhase = (this.player.walkPhase || 0) + dt * 13;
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

    if (this.player.hp < this.player.maxHp) {
      const dayRegen = !this.isNight ? (this.prog.hasRelic('titan_heart') ? 10 : 5) : 0;
      const totalRegen = dayRegen + (this.lootBonuses?.hpRegen || 0);
      if (totalRegen > 0) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + totalRegen * dt);
      }
    }

    if (this.autoDig && this.loot.canDig()) {
      this.autoDigTimer -= dt;
      if (this.autoDigTimer <= 0) {
        this.autoDigTimer = 0.7;
        this.digLoot();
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
      const midasMult = this.prog.hasRelic('midas') ? 1.3 : 1;
      let goldRate = 0;
      let woodRate = 0;
      let stoneRate = 0;

      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.stats.goldPerSec > 0) goldRate += b.stats.goldPerSec * ecoMult * midasMult * ch.goldMult;
        if (b.stats.woodPerSec > 0) woodRate += b.stats.woodPerSec * ecoMult * ch.resourceMult;
        if (b.stats.stonePerSec > 0) stoneRate += b.stats.stonePerSec * ecoMult * ch.resourceMult;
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

          // Ricompensa d'alba: oro + cariche di scavo
          const leftover = this.zombies.length + this.zombiesToSpawn;
          this.zombiesToSpawn = 0;
          const dawnGold = Math.round((12 + clearedNight * 6) * this.prog.getGoldDropMult() * (leftover === 0 ? 1 : 0.5));
          const dawnDigs = leftover === 0 ? 3 : 2;
          this.resources.gold += dawnGold;
          this.loot.addDigCharges(dawnDigs);
          this.player.hp = this.player.maxHp;
          this.addFloatingText(
            this.player.x,
            this.player.y - 56,
            `${leftover === 0 ? 'ONDATA ANNIENTATA' : 'SOPRAVVISSUTI'} +${dawnGold}G  +${dawnDigs} SCAVI`,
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
              'Costruisci, ripara, scava e potenzia le difese',
              null,
              2800
            );
          }

          if (clearedNight === 1 || clearedNight % 2 === 0 || clearedNight % WAVES_PER_CHAPTER === 0) {
            this.openRelicDraft();
          }
        }
      }
    }

    const targetDark = this.isNight ? 0.82 : 0;
    this.nightAlpha += (targetDark - this.nightAlpha) * Math.min(1, dt * 1.4);

    this.updateZombies(dt);
    this.updateTurrets(dt);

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
      skillsOpen: this.skillsOpen,
      skillPoints: this.prog.skillPoints,
      skills: this.prog.skills,
      relics: this.prog.relics,
      relicDraft: this.relicDraft,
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
      loot: {
        equipped: this.loot.equipped,
        pendingDrop: this.loot.pendingDrop,
        pendingCompare: this.loot.compareWithEquipped(this.loot.pendingDrop),
        digCharges: this.loot.digCharges,
        drill: this.loot.getDrillProgress(),
        bonuses: this.lootBonuses,
        autoDig: this.autoDig,
      },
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
      this.prog.addSkillPoints(this.heroLevel % 5 === 0 ? 2 : 1);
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
      this.skillsOpen = false;
      this.keys = {};
    }
    this.emitHud();
  }

  startFromMenu(continueSave = false) {
    this.sound.unlock();
    if (!continueSave) this.resetGame(true);
    this.inMenu = false;
    this.paused = false;
    this.emitHud();
  }

  returnToMenu() {
    this.saveGame('Salvato');
    this.paused = false;
    this.shopOpen = false;
    this.skillsOpen = false;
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

    this.cycleStarted = false;
    this.isNight = false;
    this.nightAlpha = 0;
    this.phaseTimer = DAY_DURATION;

    this.player.x = WORLD_SIZE / 2;
    this.player.y = WORLD_SIZE / 2;
    this.player.hp = this.player.maxHp;
    this.camera.x = this.player.x;
    this.camera.y = this.player.y;

    this.worldSeed = RNG.createSeed();
    this.renderer.setTheme(ch.theme);
    this.generateWorld();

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