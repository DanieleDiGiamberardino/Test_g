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
  getBuildingStats,
  getUpgradeCost,
  HERO_ABILITIES,
  getXpForLevel,
  getWaveDifficulty
} from '../data/config.js';
import { Sound } from './Sound.js';
import { RNG } from '../core/RNG.js';
import { Save } from '../core/Save.js';
import { Progression } from '../systems/Progression.js';

export class Game {
  constructor(canvas, minimapCanvas, onHudUpdate) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.minimapCanvas = minimapCanvas;
    this.minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
    this.onHudUpdate = onHudUpdate;

    this.sound = new Sound();

    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.keys = {};
    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, down: false };
    this.nextUid = 1;
    this.bestWave = Save.getBestWave();
    this.saveStatusText = 'Auto-save attivo';
    this.autoSaveTimer = 0;
    this.inMenu = true;
    this.paused = false;
    this.prog = new Progression();
    this.skillsOpen = false;
    this.relicDraft = null;

    this.bindInputs();

    if (!this.loadGame()) {
      this.resetGame(false);
    }

    this.lastTime = performance.now();
    this.hudTick = 0;
    requestAnimationFrame((t) => this.loop(t));
  }

  // --- EQUIPAGGIAMENTO & ARMERIA ---
  getPlayerMaxHp() {
    const aLv = this.gear.armor;
    const bonus = aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].bonusHp : 0;
    return 100 + bonus + ((this.heroLevel || 1) - 1) * 12 + (this.prog ? this.prog.getBonusHp() : 0);
  }

  getPlayerDamageReduction() {
    const aLv = this.gear.armor;
    return aLv > 0 ? SHOP_ITEMS.armor.levels[aLv - 1].dmgReduce : 0;
  }

  toggleShop(forceState = null) {
    if (this.gameOver) return;
    this.shopOpen = forceState !== null ? forceState : !this.shopOpen;
    if (this.shopOpen) {
      this.mouse.down = false;
      this.selectedBuild = null;
    }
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
    const next = unlocked[(idx + dir + unlocked.length) % unlocked.length];
    this.equipWeapon(next);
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
      const oldMax = this.player.maxHp;
      this.player.maxHp = this.getPlayerMaxHp();
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + (this.player.maxHp - oldMax));
    } else if (curLv === 0 && item.category === 'weapon') {
      this.activeWeapon = itemId;
    }

    this.sound.playBuy();
    this.spawnParticles(this.player.x, this.player.y, nextDef.color, 14);
    this.addFloatingText(
      this.player.x,
      this.player.y - 30,
      `${item.name} ${nextDef.tier}!`,
      nextDef.color
    );
    this.saveGame();
    this.emitHud();
  }

  buyPotion() {
    if (this.potions >= POTION_CONFIG.maxStack) return;
    if (this.resources.gold < POTION_CONFIG.costGold) return;
    this.resources.gold -= POTION_CONFIG.costGold;
    this.potions += 1;
    this.sound.playBuy();
    this.saveGame();
    this.emitHud();
  }

  usePotion() {
    if (this.gameOver || this.potions <= 0) return;
    if (this.player.hp >= this.player.maxHp) return;
    this.potions -= 1;
    const heal = Math.round(this.player.maxHp * POTION_CONFIG.healPct);
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    this.sound.playPotion();
    this.spawnParticles(this.player.x, this.player.y, '#4ade80', 14);
    this.addFloatingText(this.player.x, this.player.y - 26, `+${heal} HP`, '#4ade80');
    this.saveGame();
    this.emitHud();
  }

  // --- SALVATAGGIO & CARICAMENTO ---
  saveGame(label = null) {
    if (this.gameOver || !this.hasStash()) return;
    try {
      const payload = {
        progression: this.prog.serialize(),
        heroLevel: this.heroLevel,
        heroXp: this.heroXp,  
        v: 3,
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
      this.worldSeed = d.worldSeed;

      this.gameOver = false;
      this.gameOverReason = '';
      this.shopOpen = false;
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
      this.skillsOpen = false;
      this.relicDraft = null;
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
      this.camera = { x: this.player.x, y: this.player.y };

      this.resources = { ...d.resources };
      this.goldAccum = 0;
      this.woodAccum = 0;
      this.stoneAccum = 0;

      this.cycleStarted = Boolean(d.cycleStarted);
      this.isNight = Boolean(d.isNight);
      this.dayNumber = d.dayNumber || 1;
      this.phaseTimer = typeof d.phaseTimer === 'number' ? d.phaseTimer : DAY_DURATION;
      this.nightAlpha = this.isNight ? 0.82 : 0;

      this.zombiesToSpawn = d.zombiesToSpawn || 0;
      this.spawnCooldown = 0.6;

      this.nodes = (d.nodes || []).map((n) => ({
        ...n,
        hitFlash: 0,
        wobble: 0,
      }));

      let maxUid = 0;
      this.buildings = [];
      for (const sb of d.buildings) {
        const def = BUILDINGS[sb.id];
        if (!def) continue;
        const stats = getBuildingStats(def, sb.level || 1);
        const w = def.size * TILE_SIZE;
        const h = def.size * TILE_SIZE;
        if (sb.uid > maxUid) maxUid = sb.uid;
        this.buildings.push({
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
        });
      }
      this.nextUid = maxUid + 1;

      this.zombies = (d.zombies || [])
        .filter((sz) => ZOMBIE_TYPES[sz.type])
        .map((sz) => {
          const def = ZOMBIE_TYPES[sz.type];
          return {
            x: sz.x,
            y: sz.y,
            radius: def.radius,
            hp: sz.hp,
            maxHp: sz.maxHp,
            speed: def.speed,
            damage: sz.damage,
            angle: 0,
            attackCooldown: 0,
            spitCooldown: 1.0,
            slowTimer: 0,
            slowFactor: 0,
            hitFlash: 0,
            dead: false,
            def,
          };
        });

      this.projectiles = [];
      this.enemyProjectiles = [];
      this.explosions = [];
      this.slashes = [];
      this.particles = [];
      this.floatingTexts = [];

      this.saveStatusText = 'Partita caricata';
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

  resetGame(clearStorage = true) {
    if (clearStorage) this.clearSave();

    this.gameOver = false;
    this.gameOverReason = '';
    this.shopOpen = false;
    this.kills = 0;
    this.selectedBuild = null;
    this.selectedEntity = null;
    this.saveStatusText = 'Auto-save attivo';

    this.gear = { pickaxe: 1, sword: 0, bow: 0, armor: 0 };
    this.activeWeapon = 'pickaxe';
    this.potions = 0;
    this.initHeroProgress(1, 0);
    this.prog.reset();
    this.skillsOpen = false;
    this.relicDraft = null;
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

    this.camera = { x: this.player.x, y: this.player.y };

    this.resources = { wood: 35, stone: 25, gold: 50 };
    this.goldAccum = 0;
    this.woodAccum = 0;
    this.stoneAccum = 0;

    this.cycleStarted = false;
    this.isNight = false;
    this.dayNumber = 1;
    this.phaseTimer = DAY_DURATION;
    this.nightAlpha = 0;

    this.zombiesToSpawn = 0;
    this.spawnCooldown = 0;

    this.nodes = [];
    this.buildings = [];
    this.zombies = [];
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.explosions = [];
    this.slashes = [];
    this.particles = [];
    this.floatingTexts = [];
    this.worldSeed = RNG.createSeed();
    this.generateWorld();
    this.emitHud();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.lightCanvas.width = window.innerWidth;
    this.lightCanvas.height = window.innerHeight;
  }

  generateWorld() {
    const rng = new RNG(this.worldSeed);
    const center = WORLD_SIZE / 2;
    for (let i = 0; i < 135; i++) {
      const type = rng.next() < 0.56 ? 'tree' : 'stone';
      const radius = type === 'tree' ? 32 + rng.next() * 10 : 28 + rng.next() * 10;

      let x, y, valid;
      for (let tries = 0; tries < 25; tries++) {
        x = 120 + rng.next() * (WORLD_SIZE - 240);
        y = 120 + rng.next() * (WORLD_SIZE - 240);
        if (Math.hypot(x - center, y - center) < 230) continue;

        valid = true;
        for (const n of this.nodes) {
          if (Math.hypot(x - n.x, y - n.y) < radius + n.radius + 28) {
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
          seed: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      this.sound.unlock();
      if (this.gameOver) return;
      if (this.inMenu) return;
      const k = e.key.toLowerCase();
      if (k === 'p') { this.togglePause(); return; }
      if (k === 'escape' && !this.shopOpen && !this.selectedBuild && !this.selectedEntity) {
        this.togglePause();
        return;
      }
      if (this.paused) return;
      if (this.relicDraft) return;
      if (k === 'c') { this.toggleSkills(); return; }

      if (k === 'tab') {
        e.preventDefault();
        if (!this.shopOpen) this.cycleWeapon(1);
        return;
      }
      if (k === 'b') {
        this.toggleShop();
        return;
      }
      if (k === 'escape') {
        if (this.skillsOpen) { this.toggleSkills(false); return; }
        if (this.shopOpen) {
          this.toggleShop(false);
          return;
        }
        this.selectBuild(null);
        this.selectEntity(null);
        return;
      }

      if (this.shopOpen || this.skillsOpen) return;
      if (k === 'shift') { this.triggerDash(); return; }
      if (e.code === 'Space') { e.preventDefault(); this.triggerShockwave(); return; }

      this.keys[k] = true;

      if (k === 'q') {
        this.usePotion();
      } else if (k === 'r') {
        this.repairAllBuildings();
      } else if (k === 'm') {
        this.sound.toggleMute();
        this.emitHud();
      } else if (k === 'e' && this.selectedEntity) {
        this.upgradeBuilding(this.selectedEntity);
      } else if (k === 'x' && this.selectedEntity) {
        this.sellBuilding(this.selectedEntity);
      } else {
        const match = Object.values(BUILDINGS).find((b) => b.key === k);
        if (match) {
          this.selectBuild(this.selectedBuild === match.id ? null : match.id);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener('wheel', (e) => {
      if (this.gameOver || this.shopOpen || this.selectedBuild || this.inMenu || this.paused) return;
      this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.sound.unlock();
      if (this.gameOver || this.shopOpen || this.skillsOpen || this.relicDraft || this.inMenu || this.paused) return;      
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
  }

  // --- SELEZIONE & ISPEZIONE EDIFICI ---
  findBuildingAt(wx, wy) {
    for (let i = this.buildings.length - 1; i >= 0; i--) {
      const b = this.buildings[i];
      if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) {
        return b;
      }
    }
    return null;
  }

  selectBuild(buildId) {
    if (buildId && !this.canSelectBuilding(buildId)) return;
    this.selectedBuild = buildId;
    if (buildId) this.selectedEntity = null;
    this.emitHud();
    if (id && this.isNightLocked()) {
    this.addFloatingText(this.player.x, this.player.y - 34, 'Costruzione solo di giorno!', '#f87171');
    return;
    }
  }

  selectEntity(b) {
    this.selectedEntity = b;
    if (b) this.selectedBuild = null;
    this.emitHud();
  }

  getStash() {
    return this.buildings.find((b) => b.id === 'stash') || null;
  }

  getStashLevel() {
    const s = this.getStash();
    return s ? s.level : 0;
  }

  countBuildings(id) {
    return this.buildings.filter((b) => b.id === id).length;
  }

  hasStash() {
    return Boolean(this.getStash());
  }

  canSelectBuilding(id) {
    const def = BUILDINGS[id];
    if (!def) return false;
    if (id !== 'stash' && !this.hasStash()) return false;
    if (this.countBuildings(id) >= def.maxCount) return false;
    return true;
  }

  canAfford(cost) {
    if (!cost) return false;
    return (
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

  // --- UPGRADE, VENDITA, TARGETING & GESTIONE DI MASSA ---
  canUpgradeBuilding(b) {
    if (!b || b.level >= MAX_TIER) return { ok: false, reason: 'Livello massimo raggiunto' };
    if (b.id !== 'stash' && b.level >= this.getStashLevel()) {
      return { ok: false, reason: `Potenzia prima il Gold Stash al Lv.${b.level + 1}!` };
    }
    const cost = getUpgradeCost(b.def, b.level);
    if (!this.canAfford(cost)) {
      return { ok: false, reason: 'Risorse insufficienti', cost };
    }
    return { ok: true, cost };
  }

  upgradeBuilding(b, silent = false) {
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
    const stashLv = this.getStashLevel();
    const targets = this.buildings
      .filter((b) => typeIds.includes(b.id) && b.level < MAX_TIER && (b.id === 'stash' || b.level < stashLv))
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
    return this.buildings.filter(
      (b) => typeIds.includes(b.id) && b.level < MAX_TIER && (b.id === 'stash' || b.level < stashLv)
    ).length;
  }

  getSingleRepairCost(b) {
    const missing = Math.max(0, b.maxHp - b.hp);
    return missing > 0 ? Math.max(2, Math.ceil(missing * 0.08)) : 0;
  }

  repairSingleBuilding(b) {
    const cost = this.getSingleRepairCost(b);
    if (cost <= 0 || this.resources.gold < cost) return;
    this.resources.gold -= cost;
    b.hp = b.maxHp;
    this.sound.playPlace();
    this.spawnParticles(b.cx, b.cy, '#4ade80', 8);
    this.addFloatingText(b.cx, b.y - 6, `Riparato (-${cost}O)`, '#4ade80');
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

  getRepairAllCost() {
    let missing = 0;
    for (const b of this.buildings) {
      missing += Math.max(0, b.maxHp - b.hp);
    }
    return missing > 0 ? Math.max(5, Math.ceil(missing * 0.08)) : 0;
  }

  repairAllBuildings() {
    const cost = this.getRepairAllCost();
    if (cost <= 0 || this.resources.gold < cost) return;
    this.resources.gold -= cost;
    for (const b of this.buildings) {
      if (b.hp < b.maxHp) {
        b.hp = b.maxHp;
        this.spawnParticles(b.cx, b.cy, '#4ade80', 5);
      }
    }
    this.sound.playUpgrade();
    this.addFloatingText(this.player.x, this.player.y - 28, `Base riparata (-${cost}O)`, '#4ade80');
    this.saveGame();
    this.emitHud();
  }

  skipToNight() {
    if (!this.cycleStarted || this.isNight || this.gameOver) return;
    this.phaseTimer = 0.1;
  }

  // --- PIAZZAMENTO SU GRIGLIA ---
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

    let valid = this.canAfford(def.cost) && this.canSelectBuilding(def.id);

    if (
      gx < TILE_SIZE ||
      gy < TILE_SIZE ||
      gx + pxSize > WORLD_SIZE - TILE_SIZE ||
      gy + pxSize > WORLD_SIZE - TILE_SIZE
    ) {
      valid = false;
    }

    const cx = gx + pxSize / 2;
    const cy = gy + pxSize / 2;
    if (Math.hypot(cx - this.player.x, cy - this.player.y) > 330) valid = false;

    if (
      !def.isDoor &&
      !def.isTrap &&
      this.circleRectOverlap(this.player.x, this.player.y, this.player.radius + 2, gx, gy, pxSize, pxSize)
    ) {
      valid = false;
    }

    let hasRequiredNode = !def.requiresNode;
        for (const n of this.nodes) {
          // Smaller trunk/core hitbox so walls can be placed snug next to trees and stones
          if (this.circleRectOverlap(n.x, n.y, n.radius * 0.62, gx, gy, pxSize, pxSize)) {
            valid = false;
            break;
          }
          if (def.requiresNode && n.type === def.requiresNode) {
            if (Math.hypot(cx - n.x, cy - n.y) <= def.harvestRange + n.radius) {
              hasRequiredNode = true;
            }
          }
        }
    if (!hasRequiredNode) valid = false;

    for (const b of this.buildings) {
      if (gx < b.x + b.w && gx + pxSize > b.x && gy < b.y + b.h && gy + pxSize > b.y) {
        valid = false;
        break;
      }
    }

    return { def, x: gx, y: gy, w: pxSize, h: pxSize, cx, cy, valid };
  }

  tryPlaceBuilding() {
    const p = this.getPlacementPreview();
    if (!p || !p.valid) return;
    if (this.isNightLocked()) return;
    this.spend(p.def.cost);
    const stats = getBuildingStats(p.def, 1);

    this.buildings.push({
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
    });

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

  // --- ATTACCO & RACCOLTA ---
  performAttack() {
    if (this.activeWeapon === 'bow' && this.gear.bow > 0) {
      const cfg = SHOP_ITEMS.bow.levels[this.gear.bow - 1];
      this.player.swingTimer = 0.16;
      this.player.swingCooldown = cfg.cooldown;
      this.sound.playArrow();

      this.projectiles.push({
        x: this.player.x + Math.cos(this.player.angle) * 24,
        y: this.player.y + Math.sin(this.player.angle) * 24,
        vx: Math.cos(this.player.angle) * cfg.speed,
        vy: Math.sin(this.player.angle) * cfg.speed,
        damage: Math.round(cfg.damage * this.getHeroDamageMult()),
        radius: 5,
        color: cfg.color,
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
      this.player.swingCooldown = cfg.cooldown;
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
      for (let i = this.zombies.length - 1; i >= 0; i--) {
        const z = this.zombies[i];
        const dx = z.x - this.player.x;
        const dy = z.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= cfg.range + z.radius) {
          let diff = Math.atan2(dy, dx) - this.player.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= halfArc) {
            const kb = z.def.isBoss ? cfg.knockback * 0.2 : cfg.knockback;
            const pushAngle = Math.atan2(dy, dx);
            z.x += Math.cos(pushAngle) * kb;
            z.y += Math.sin(pushAngle) * kb;
            this.damageZombie(z, Math.round(cfg.damage * this.getHeroDamageMult()));
          }
        }
      }
      return;
    }

    const pick = SHOP_ITEMS.pickaxe.levels[this.gear.pickaxe - 1];
    const yld = Math.round(pick.yield * this.prog.getHarvestMult());
    this.player.swingTimer = 0.22;
    this.player.swingCooldown = pick.cooldown;

    const hitX = this.player.x + Math.cos(this.player.angle) * 36;
    const hitY = this.player.y + Math.sin(this.player.angle) * 36;
    const hitRadius = 30;

    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (Math.hypot(z.x - hitX, z.y - hitY) < z.radius + hitRadius) {
        const kb = z.def.isBoss ? 4 : 18;
        const pushAngle = Math.atan2(z.y - this.player.y, z.x - this.player.x);
        z.x += Math.cos(pushAngle) * kb;
        z.y += Math.sin(pushAngle) * kb;
        this.damageZombie(z, Math.round(pick.damage * this.getHeroDamageMult()));
      }
    }

    for (const n of this.nodes) {
      if (Math.hypot(n.x - hitX, n.y - hitY) < n.radius + hitRadius - 4) {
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
    }
  }

  damageZombie(z, dmg, silent = false) {
    z.hp -= dmg;
    z.hitFlash = 1.0;
    if (!silent) {
      this.sound.playHitZombie();
      this.spawnParticles(z.x, z.y, z.def.id === 'boss' ? '#c084fc' : '#84cc16', 4);
    }

    if (z.hp <= 0 && !z.dead) {
      const gold = Math.round(z.def.goldDrop * this.prog.getGoldDropMult());
      const xp = Math.round((z.def.isBoss ? 120 : Math.max(8, z.def.goldDrop * 2)) * this.prog.getXpMult());
      z.dead = true;
      this.kills += 1;
      this.resources.gold += gold;
      this.gainXp(xp);
      this.spawnParticles(z.x, z.y, z.def.isBoss ? '#c084fc' : '#4d7c0f', z.def.isBoss ? 32 : 12);
      this.addFloatingText(
        z.x,
        z.y - 12,
        z.def.isBoss ? `BOSS SCONFITTO! +${gold}O` : `+${gold}O`,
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
    this.explosions.push({ x: z.x, y: z.y, radius: rad, color: '#ef4444', life: 0.34, maxLife: 0.34 });
    this.spawnParticles(z.x, z.y, '#fb923c', 22);

    // Danno al giocatore se nel raggio
    if (Math.hypot(this.player.x - z.x, this.player.y - z.y) <= rad + this.player.radius) {
      const dmg = Math.max(1, Math.round(z.damage * 0.7 * (1 - this.getPlayerDamageReduction())));
      this.player.hp = Math.max(0, this.player.hp - dmg);
      this.player.hitFlash = 1.0;
      this.sound.playPlayerHurt();
      if (this.player.hp <= 0) {
        this.triggerGameOver('Un Kamikaze ti ha fatto saltare in aria!');
        return;
      }
    }

    // Danno agli edifici nel raggio
    for (let i = this.buildings.length - 1; i >= 0; i--) {
      const b = this.buildings[i];
      if (b.def.isTrap) continue;
      if (this.circleRectOverlap(z.x, z.y, rad, b.x, b.y, b.w, b.h)) {
        b.hp -= z.damage;
        b.hitFlash = 1.0;
        if (b.hp <= 0) {
          this.spawnParticles(b.cx, b.cy, '#ef4444', 14);
          const wasStash = b.id === 'stash';
          if (this.selectedEntity === b) this.selectedEntity = null;
          this.buildings.splice(i, 1);
          if (wasStash) {
            this.triggerGameOver('Un Kamikaze ha distrutto il tuo Gold Stash!');
            return;
          }
        }
      }
    }
  }

  // --- ONDATE ZOMBIE & BOSS ---
  startNightWave() {
    this.shopOpen = false;
    this.skillsOpen = false;
    this.selectedBuild = null;
    this.selectedEntity = null;
    // Auto-equip a combat weapon if holding the pickaxe
    if (this.activeWeapon === 'pickaxe') {
      if (this.gear.sword > 0) this.activeWeapon = 'sword';
      else if (this.gear.bow > 0) this.activeWeapon = 'bow';
    }
    this.isNight = true;
    this.phaseTimer = NIGHT_DURATION + (this.dayNumber % 5 === 0 ? 12 : 0);
    const diff = getWaveDifficulty(this.dayNumber);
    this.zombiesToSpawn = diff.zombieCount;
    this.spawnCooldown = 0.6;

    const stash = this.getStash();
    if (this.dayNumber % 5 === 0) {
      this.spawnBoss();
      this.sound.playBossSpawn();
      if (stash) {
        this.addFloatingText(stash.cx, stash.y - 24, `BOSS IN ARRIVO — ONDATA ${this.dayNumber}!`, '#c084fc');
      }
    } else {
      this.sound.playNightAlarm();
      if (stash) {
        this.addFloatingText(stash.cx, stash.y - 20, `ONDATA ${this.dayNumber}!`, '#818cf8');
      }
    }
    this.saveGame();
  }

  spawnBoss() {
    const stash = this.getStash();
    if (!stash) return;
    const def = ZOMBIE_TYPES.boss;
    const bossTier = Math.max(1, Math.floor(this.dayNumber / 5));
    const hp = Math.round(def.hp * (1 + (bossTier - 1) * 0.85));
    const angle = Math.random() * Math.PI * 2;
    const dist = 680;
    const x = Math.max(80, Math.min(WORLD_SIZE - 80, stash.cx + Math.cos(angle) * dist));
    const y = Math.max(80, Math.min(WORLD_SIZE - 80, stash.cy + Math.sin(angle) * dist));

    this.zombies.push({
      x,
      y,
      radius: def.radius,
      hp,
      maxHp: hp,
      speed: def.speed,
      damage: Math.round(def.damage * (1 + (bossTier - 1) * 0.35)),
      angle: 0,
      attackCooldown: 0,
      spitCooldown: 2.0,
      slowTimer: 0,
      slowFactor: 0,
      hitFlash: 0,
      dead: false,
      def,
    });
  }

  spawnOneZombie() {
    const stash = this.getStash();
    if (!stash) return;

    let typeKey = 'walker';
    const r = Math.random();
    if (this.dayNumber >= 5 && r < 0.14) typeKey = 'bomber';
    else if (this.dayNumber >= 4 && r < 0.28) typeKey = 'spitter';
    else if (this.dayNumber >= 3 && r < 0.44) typeKey = 'brute';
    else if (this.dayNumber >= 2 && r < 0.68) typeKey = 'runner';

    const def = ZOMBIE_TYPES[typeKey];
    const diff = getWaveDifficulty(this.dayNumber);

    const angle = Math.random() * Math.PI * 2;
    const dist = 560 + Math.random() * 220;
    const x = Math.max(50, Math.min(WORLD_SIZE - 50, stash.cx + Math.cos(angle) * dist));
    const y = Math.max(50, Math.min(WORLD_SIZE - 50, stash.cy + Math.sin(angle) * dist));

    this.zombies.push({
      x,
      y,
      radius: def.radius,
      hp: Math.round(def.hp * diff.hpMult),
      maxHp: Math.round(def.hp * diff.hpMult),
      speed: Math.round(def.speed * diff.speedMult),
      damage: Math.round(def.damage * diff.dmgMult),
      angle: 0,
      attackCooldown: 0,
      spitCooldown: 0.8 + Math.random() * 0.8,
      slowTimer: 0,
      slowFactor: 0,
      hitFlash: 0,
      dead: false,
      def,
    });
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

    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.dead) {
        this.zombies.splice(i, 1);
        continue;
      }
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt * 6);
      if (z.attackCooldown > 0) z.attackCooldown -= dt;
      if (z.spitCooldown > 0) z.spitCooldown -= dt;
      if (z.slowTimer > 0) {
        z.slowTimer = Math.max(0, z.slowTimer - dt);
        if (z.slowTimer === 0) z.slowFactor = 0;
      }

      // Di giorno gli zombie normali bruciano (il Boss resiste un po' di più)
      if (!this.isNight) {
        z.hp -= (z.def.isBoss ? 120 : 45) * dt;
        if (Math.random() < dt * 8) this.spawnParticles(z.x, z.y, '#f97316', 2);
        if (z.hp <= 0) {
          this.spawnParticles(z.x, z.y, '#fb923c', 8);
          this.zombies.splice(i, 1);
          continue;
        }
      }

      const distToPlayer = Math.hypot(this.player.x - z.x, this.player.y - z.y);
      const targetX = distToPlayer < 175 ? this.player.x : stash.cx;
      const targetY = distToPlayer < 175 ? this.player.y : stash.cy;
      const distToTarget = Math.hypot(targetX - z.x, targetY - z.y);

      z.angle = Math.atan2(targetY - z.y, targetX - z.x);
      const effSpeed = z.speed * (1 - (z.slowFactor || 0));

      // Sputatore: si ferma a distanza e spara globi di acido
      if (z.def.spitRange && distToTarget <= z.def.spitRange) {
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
        }
      } else {
        z.x += Math.cos(z.angle) * effSpeed * dt;
        z.y += Math.sin(z.angle) * effSpeed * dt;
      }

      // Separazione tra zombie
      for (let j = i - 1; j >= 0; j--) {
        const o = this.zombies[j];
        const dx = z.x - o.x;
        const dy = z.y - o.y;
        const d = Math.hypot(dx, dy);
        const minD = z.radius + o.radius;
        if (d < minD && d > 0.01) {
          const push = (minD - d) * 0.5;
          z.x += (dx / d) * push;
          z.y += (dy / d) * push;
          o.x -= (dx / d) * push;
          o.y -= (dy / d) * push;
        }
      }
      // Collide with trees and stones
      for (const n of this.nodes) {
        const dx = z.x - n.x;
        const dy = z.y - n.y;
        const dist = Math.hypot(dx, dy);
        const minDist = z.radius + n.radius * 0.78;
        if (dist < minDist && dist > 0.001) {
          const push = minDist - dist;
          z.x += (dx / dist) * push;
          z.y += (dy / dist) * push;
        }
      }

      // Collisione & Attacco contro il giocatore
      const pDist = Math.hypot(z.x - this.player.x, z.y - this.player.y);
      const pMin = z.radius + this.player.radius;
      if (pDist < pMin && pDist > 0.01) {
        if (z.def.explodeRadius) {
          this.detonateBomber(z);
          if (this.gameOver) return;
          continue;
        }
        const push = pMin - pDist;
        z.x += ((z.x - this.player.x) / pDist) * push;
        z.y += ((z.y - this.player.y) / pDist) * push;
        if (this.dashTimer <= 0 && z.attackCooldown <= 0) {
          const finalDmg = Math.max(1, Math.round(z.damage * (1 - this.getPlayerDamageReduction())));
          this.player.hp = Math.max(0, this.player.hp - finalDmg);
          this.player.hitFlash = 1.0;
          z.attackCooldown = z.def.attackRate;
          this.sound.playPlayerHurt();
          this.spawnParticles(this.player.x, this.player.y, '#ef4444', 6);
          if (this.player.hp <= 0) {
            this.triggerGameOver('Sei stato sopraffatto dall’orda di zombie!');
            return;
          }
        }
      }

      // Collisione con Edifici & Trappole
      for (let bIdx = this.buildings.length - 1; bIdx >= 0; bIdx--) {
        const b = this.buildings[bIdx];
        const closestX = Math.max(b.x, Math.min(z.x, b.x + b.w));
        const closestY = Math.max(b.y, Math.min(z.y, b.y + b.h));
        const dx = z.x - closestX;
        const dy = z.y - closestY;
        const dist = Math.hypot(dx, dy);

        if (dist < z.radius) {
          // Trappola a Chiodi: lascia passare ma danneggia e rallenta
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

          // Kamikaze: esplode sull'edificio!
          if (z.def.explodeRadius) {
            this.detonateBomber(z);
            if (this.gameOver) return;
            break;
          }

          if (dist > 0.01) {
            const push = z.radius - dist;
            z.x += (dx / dist) * push;
            z.y += (dy / dist) * push;
          }
          if (z.attackCooldown <= 0) {
            b.hp -= z.damage;
            b.hitFlash = 1.0;
            z.attackCooldown = z.def.attackRate;
            this.spawnParticles(closestX, closestY, b.def.color, 5);

            if (b.hp <= 0) {
              this.sound.playExplosion();
              this.spawnParticles(b.cx, b.cy, '#ef4444', 16);
              const wasStash = b.id === 'stash';
              if (this.selectedEntity === b) this.selectedEntity = null;
              this.buildings.splice(bIdx, 1);
              if (wasStash) {
                this.triggerGameOver('Il tuo Gold Stash è stato distrutto!');
                return;
              }
            }
          }
        }
      }
    }

    // Proiettili nemici (Acido degli Sputatori)
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx * dt;
      ep.y += ep.vy * dt;
      ep.life -= dt;

      let hit = false;

      if (Math.hypot(this.player.x - ep.x, this.player.y - ep.y) < this.player.radius + ep.radius) {
        hit = true;
        const dmg = Math.max(1, Math.round(ep.damage * (1 - this.getPlayerDamageReduction())));
        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.player.hitFlash = 1.0;
        this.sound.playPlayerHurt();
        this.spawnParticles(ep.x, ep.y, '#a3e635', 6);
        if (this.player.hp <= 0) {
          this.triggerGameOver('Sei stato sciolto dall’acido di uno Sputatore!');
          return;
        }
      }

      if (!hit) {
        for (let bIdx = this.buildings.length - 1; bIdx >= 0; bIdx--) {
          const b = this.buildings[bIdx];
          if (b.def.isTrap) continue;
          if (this.circleRectOverlap(ep.x, ep.y, ep.radius, b.x, b.y, b.w, b.h)) {
            hit = true;
            b.hp -= ep.damage;
            b.hitFlash = 1.0;
            this.spawnParticles(ep.x, ep.y, '#a3e635', 6);
            if (b.hp <= 0) {
              this.sound.playExplosion();
              const wasStash = b.id === 'stash';
              if (this.selectedEntity === b) this.selectedEntity = null;
              this.buildings.splice(bIdx, 1);
              if (wasStash) {
                this.triggerGameOver('Gli Sputatori hanno distrutto il tuo Gold Stash!');
                return;
              }
            }
            break;
          }
        }
      }

      if (hit || ep.life <= 0) {
        this.enemyProjectiles.splice(i, 1);
      }
    }
  }

  // --- TORRETTE CON AI TARGETING ---
  pickTurretTarget(b) {
    const range = b.stats.turret.range;
    let best = null;
    let bestScore = -Infinity;

    for (const z of this.zombies) {
      if (z.dead) continue;
      const d = Math.hypot(z.x - b.cx, z.y - b.cy);
      if (d > range) continue;

      let score = -d;
      if (b.targetMode === 'strongest') score = z.hp * 10 - d * 0.01;
      else if (b.targetMode === 'weakest') score = -z.hp * 10 - d * 0.01;
      else if (b.targetMode === 'fastest') score = z.speed * 10 - d * 0.01;

      // Torre Gelo preferisce leggermente chi non è ancora rallentato
      if (b.id === 'frost' && z.slowTimer <= 0.2) score += 220;

      if (score > bestScore) {
        bestScore = score;
        best = z;
      }
    }
    return best;
  }

  updateTurrets(dt) {
    for (const b of this.buildings) {
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
      if (b.recoil > 0) b.recoil = Math.max(0, b.recoil - dt * 5);

      if (b.def.isDoor) {
        b.isOpen = Math.hypot(this.player.x - b.cx, this.player.y - b.cy) < 68;
      }

      if (!b.stats.turret) continue;
      if (b.fireCooldown > 0) b.fireCooldown -= dt;

      const target = this.pickTurretTarget(b);
      if (target) {
        b.angle = Math.atan2(target.y - b.cy, target.x - b.cx);
        if (b.fireCooldown <= 0) {
          const t = b.stats.turret;
          b.fireCooldown = t.fireRate;
          b.recoil = 1.0;

          if (b.id === 'cannon') this.sound.playCannon();
          else if (b.id === 'frost') this.sound.playFrost();
          else this.sound.playArrow();

          this.projectiles.push({
            x: b.cx + Math.cos(b.angle) * 26,
            y: b.cy + Math.sin(b.angle) * 26,
            vx: Math.cos(b.angle) * t.projSpeed,
            vy: Math.sin(b.angle) * t.projSpeed,
            damage: t.damage,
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

      let hit = false;
      for (const z of this.zombies) {
        if (z.dead) continue;
        if (Math.hypot(z.x - pr.x, z.y - pr.y) < z.radius + pr.radius) {
          hit = true;
          if (pr.splash > 0) {
            const isFrost = pr.slow > 0;
            if (!isFrost) this.sound.playExplosion();
            this.explosions.push({
              x: pr.x,
              y: pr.y,
              radius: pr.splash,
              color: isFrost ? '#38bdf8' : '#fb923c',
              life: 0.28,
              maxLife: 0.28,
            });
            this.spawnParticles(pr.x, pr.y, isFrost ? '#bae6fd' : '#fb923c', isFrost ? 10 : 14);
            for (const oz of this.zombies) {
              if (!oz.dead && Math.hypot(oz.x - pr.x, oz.y - pr.y) <= pr.splash + oz.radius) {
                if (isFrost) {
                  const bossResist = oz.def.isBoss ? 0.5 : 1;
                  oz.slowTimer = Math.max(oz.slowTimer, pr.slowDuration * bossResist);
                  oz.slowFactor = Math.max(oz.slowFactor, pr.slow * bossResist);
                }
                this.damageZombie(oz, pr.damage);
              }
            }
          } else {
            this.damageZombie(z, pr.damage);
          }
          break;
        }
      }

      if (hit || pr.life <= 0) {
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.explosions.length - 1; i >= 0; i--) {
      this.explosions[i].life -= dt;
      if (this.explosions[i].life <= 0) this.explosions.splice(i, 1);
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
  }

  triggerGameOver(reason) {
    this.gameOver = true;
    this.shopOpen = false;
    this.gameOverReason = reason;
    this.selectedBuild = null;
    this.selectedEntity = null;
    this.clearSave();
    this.sound.playNightAlarm();
    this.emitHud();
  }

  spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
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

  // --- FISICA ---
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

    for (const n of this.nodes) {
      const dx = p.x - n.x;
      const dy = p.y - n.y;
      const dist = Math.hypot(dx, dy);
      const minDist = p.radius + n.radius * 0.82;
      if (dist < minDist && dist > 0.001) {
        const push = minDist - dist;
        p.x += (dx / dist) * push;
        p.y += (dy / dist) * push;
      }
    }

    for (const b of this.buildings) {
      if (b.def.isDoor || b.def.isTrap) continue;
      const closestX = Math.max(b.x, Math.min(p.x, b.x + b.w));
      const closestY = Math.max(b.y, Math.min(p.y, b.y + b.h));
      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const dist = Math.hypot(dx, dy);
      if (dist < p.radius && dist > 0.001) {
        const push = p.radius - dist;
        p.x += (dx / dist) * push;
        p.y += (dy / dist) * push;
      }
    }
  }

  // --- UPDATE ---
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

    if (!this.isNight && this.player.hp < this.player.maxHp) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 5 * dt);
    }
    if (this.player.hitFlash > 0) this.player.hitFlash = Math.max(0, this.player.hitFlash - dt * 5);
    if (this.player.swingCooldown > 0) this.player.swingCooldown -= dt;
    if (this.player.swingTimer > 0) this.player.swingTimer = Math.max(0, this.player.swingTimer - dt);

    this.camera.x += (this.player.x - this.camera.x) * Math.min(1, dt * 10);
    this.camera.y += (this.player.y - this.camera.y) * Math.min(1, dt * 10);

    let goldRate = 0;
    let woodRate = 0;
    let stoneRate = 0;
    for (const b of this.buildings) {
      if (b.stats.goldPerSec > 0) goldRate += b.stats.goldPerSec;
      if (b.stats.woodPerSec > 0) woodRate += b.stats.woodPerSec;
      if (b.stats.stonePerSec > 0) stoneRate += b.stats.stonePerSec;
    }
    if (goldRate > 0) {
      this.goldAccum += goldRate * dt;
      if (this.goldAccum >= 1) {
        const gain = Math.floor(this.goldAccum);
        this.resources.gold += gain;
        this.goldAccum -= gain;
      }
    }
    if (woodRate > 0) {
      this.woodAccum += woodRate * dt;
      if (this.woodAccum >= 1) {
        const gain = Math.floor(this.woodAccum);
        this.resources.wood += gain;
        this.woodAccum -= gain;
      }
    }
    if (stoneRate > 0) {
      this.stoneAccum += stoneRate * dt;
      if (this.stoneAccum >= 1) {
        const gain = Math.floor(this.stoneAccum);
        this.resources.stone += gain;
        this.stoneAccum -= gain;
      }
    }

    if (this.cycleStarted) {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        if (!this.isNight) {
          this.startNightWave();
        } else {
          this.isNight = false;
          this.dayNumber += 1;
          if (this.dayNumber > this.bestWave) {
            this.bestWave = this.dayNumber;
            Save.setBestWave(this.bestWave);
          }
          this.phaseTimer = DAY_DURATION;
          this.sound.playDawn();
          this.addFloatingText(this.player.x, this.player.y - 34, `ALBA — GIORNO ${this.dayNumber}`, '#fde047');
          this.saveGame();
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

    for (const n of this.nodes) {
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
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    this.hudTick += dt;
    if (this.hudTick >= 0.15) {
      this.hudTick = 0;
      this.emitHud();
    }
  }

  emitHud() {
    const duration = this.isNight
      ? NIGHT_DURATION + (this.dayNumber % 5 === 0 ? 12 : 0)
      : DAY_DURATION;
    const stash = this.getStash();
    const activeBoss = this.zombies.find((z) => !z.dead && z.def.isBoss) || null;

    this.onHudUpdate({
      skillsOpen: this.skillsOpen,
      skillPoints: this.prog.skillPoints,
      skills: this.prog.skills,
      relics: this.prog.relics,
      relicDraft: this.relicDraft,
      inMenu: this.inMenu,
      paused: this.paused,
      hasSave: Save.hasSave(),
      threat: getWaveDifficulty(this.dayNumber).threat,
      isBossWave: this.dayNumber % 5 === 0,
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
      boss: activeBoss
        ? { name: activeBoss.def.name, hp: Math.ceil(activeBoss.hp), maxHp: activeBoss.maxHp }
        : null,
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
    });
  }

  // --- RENDER MONDO + MINIMAPPA ---
  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const camX = this.camera.x - w / 2;
    const camY = this.camera.y - h / 2;

    ctx.fillStyle = '#4e8a4c';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-camX, -camY);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 1;
    const startX = Math.max(0, Math.floor(camX / TILE_SIZE) * TILE_SIZE);
    const endX = Math.min(WORLD_SIZE, camX + w + TILE_SIZE);
    const startY = Math.max(0, Math.floor(camY / TILE_SIZE) * TILE_SIZE);
    const endY = Math.min(WORLD_SIZE, camY + h + TILE_SIZE);

    ctx.beginPath();
    for (let x = startX; x <= endX; x += TILE_SIZE) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += TILE_SIZE) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 12;
    ctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);

    if (this.selectedEntity) {
      const se = this.selectedEntity;
      const rad = se.stats.turret ? se.stats.turret.range : se.stats.lightRadius;
      if (rad > 0) {
        ctx.fillStyle = se.stats.turret ? 'rgba(56, 189, 248, 0.1)' : 'rgba(250, 204, 21, 0.08)';
        ctx.strokeStyle = se.stats.turret ? 'rgba(56, 189, 248, 0.6)' : 'rgba(250, 204, 21, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(se.cx, se.cy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Disegna prima le Trappole (sul terreno), poi gli altri edifici
    for (const b of this.buildings) {
      if (b.def.isTrap) this.drawBuilding(ctx, b);
    }
    for (const b of this.buildings) {
      if (!b.def.isTrap) this.drawBuilding(ctx, b);
    }

    const preview = this.getPlacementPreview();
    if (preview) {
      if (preview.def.turret) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(preview.cx, preview.cy, preview.def.turret.range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if (preview.def.harvestRange) {
        ctx.fillStyle = preview.valid ? 'rgba(74, 222, 128, 0.12)' : 'rgba(239, 68, 68, 0.12)';
        ctx.strokeStyle = preview.valid ? 'rgba(74, 222, 128, 0.65)' : 'rgba(239, 68, 68, 0.65)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(preview.cx, preview.cy, preview.def.harvestRange, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = preview.valid ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.4)';
      ctx.strokeStyle = preview.valid ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.fillRect(preview.x, preview.y, preview.w, preview.h);
      ctx.strokeRect(preview.x, preview.y, preview.w, preview.h);
    }

    for (const n of this.nodes) {
      if (n.x + n.radius < camX - 40 || n.x - n.radius > camX + w + 40) continue;
      if (n.y + n.radius < camY - 40 || n.y - n.radius > camY + h + 40) continue;
      this.drawNode(ctx, n);
    }

    for (const z of this.zombies) {
      this.drawZombie(ctx, z);
    }

    for (const sl of this.slashes) {
      const alpha = Math.max(0, sl.life / sl.maxLife);
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = sl.color;
      ctx.lineWidth = 10 * alpha + 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, sl.radius * 0.86, -1.05, 1.05);
      ctx.stroke();
      ctx.restore();
    }

    this.drawPlayer(ctx);
    this.renderShockwaves(ctx);

    // Proiettili amici
    for (const pr of this.projectiles) {
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Globi acido nemici
    for (const ep of this.enemyProjectiles) {
      ctx.fillStyle = '#a3e635';
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    for (const ex of this.explosions) {
      const p = 1 - ex.life / ex.maxLife;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = ex.color || '#fb923c';
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ex.radius * (0.4 + p * 0.65), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 13px Rubik, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = '#0f172a';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    if (this.nightAlpha > 0.01) {
      this.renderNightLighting(camX, camY);
    }

    this.renderMinimap(camX, camY, w, h);
  }

  renderMinimap(camX, camY, viewW, viewH) {
    const mctx = this.minimapCtx;
    if (!mctx) return;

    const mw = this.minimapCanvas.width;
    const mh = this.minimapCanvas.height;
    const scale = mw / WORLD_SIZE;

    mctx.fillStyle = this.isNight ? '#13241c' : '#2e5932';
    mctx.fillRect(0, 0, mw, mh);

    for (const n of this.nodes) {
      mctx.fillStyle = n.type === 'tree' ? '#1b4320' : '#64748b';
      mctx.fillRect(n.x * scale - 1, n.y * scale - 1, 2.5, 2.5);
    }

    for (const b of this.buildings) {
      if (b.id === 'stash') {
        mctx.fillStyle = '#facc15';
        mctx.fillRect(b.x * scale - 1, b.y * scale - 1, Math.max(5, b.w * scale + 2), Math.max(5, b.h * scale + 2));
      } else {
        mctx.fillStyle = b.stats.turret ? '#38bdf8' : b.id === 'mine' ? '#eab308' : '#cbd5e1';
        mctx.fillRect(b.x * scale, b.y * scale, Math.max(2.5, b.w * scale), Math.max(2.5, b.h * scale));
      }
    }

    for (const z of this.zombies) {
      if (z.def.isBoss) {
        mctx.fillStyle = '#c084fc';
        mctx.beginPath();
        mctx.arc(z.x * scale, z.y * scale, 4.5, 0, Math.PI * 2);
        mctx.fill();
      } else {
        mctx.fillStyle = z.def.id === 'bomber' ? '#fb923c' : '#ef4444';
        mctx.beginPath();
        mctx.arc(z.x * scale, z.y * scale, z.def.id === 'brute' ? 2.6 : 1.8, 0, Math.PI * 2);
        mctx.fill();
      }
    }

    mctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    mctx.lineWidth = 1;
    mctx.strokeRect(camX * scale, camY * scale, viewW * scale, viewH * scale);

    mctx.fillStyle = '#ffffff';
    mctx.strokeStyle = '#0f172a';
    mctx.lineWidth = 1.5;
    mctx.beginPath();
    mctx.arc(this.player.x * scale, this.player.y * scale, 3.2, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();
  }

  drawZombie(ctx, z) {
    const now = performance.now() * 0.001;
    ctx.save();
    ctx.translate(z.x, z.y);
    ctx.rotate(z.angle);

    let bodyCol = z.def.color;
    if (z.def.id === 'bomber') {
      const pulse = 0.5 + 0.5 * Math.sin(now * 14);
      bodyCol = pulse > 0.55 ? '#ef4444' : '#b91c1c';
    }
    if (z.hitFlash > 0.25) bodyCol = '#ffffff';
    const handCol = z.hitFlash > 0.25 ? '#ffffff' : z.def.handColor;

    // Aura Boss
    if (z.def.isBoss) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius + 7 + Math.sin(now * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = handCol;
    ctx.strokeStyle = '#142609';
    ctx.lineWidth = z.def.isBoss ? 4.5 : 3;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.arc(z.radius * 0.85, side * z.radius * 0.62, z.radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dettagli speciali
    if (z.def.id === 'bomber') {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 6 + Math.sin(now * 16) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (z.def.id === 'spitter') {
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(6, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (z.def.isBoss) {
      // Corona del Boss
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(10, -8);
      ctx.lineTo(2, 0);
      ctx.lineTo(10, 8);
      ctx.lineTo(-12, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Alone ghiacciato se rallentato
    if (z.slowTimer > 0) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    if (z.hp < z.maxHp && !z.def.isBoss) {
      const bw = z.radius * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(z.x - bw / 2, z.y - z.radius - 10, bw, 5);
      ctx.fillStyle = z.slowTimer > 0 ? '#38bdf8' : '#ef4444';
      ctx.fillRect(z.x - bw / 2, z.y - z.radius - 10, bw * Math.max(0, z.hp / z.maxHp), 5);
    }
  }

  drawNode(ctx, n) {
    const scale = 1 + Math.sin(n.wobble * Math.PI) * 0.1;
    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.scale(scale, scale);

    if (n.type === 'tree') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.beginPath();
      ctx.arc(5, 6, n.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = n.hitFlash > 0.2 ? '#bbf7d0' : '#2e6b34';
      ctx.strokeStyle = '#143317';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.hitFlash > 0.2 ? '#dcfce7' : '#3c8543';
      ctx.beginPath();
      ctx.arc(-4, -4, n.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.beginPath();
      ctx.arc(4, 5, n.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = n.hitFlash > 0.2 ? '#f8fafc' : '#788496';
      ctx.strokeStyle = '#2b3340';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = n.seed + (i / 7) * Math.PI * 2;
        const r = n.radius * (i % 2 === 0 ? 1 : 0.86);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.hitFlash > 0.2 ? '#ffffff' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(-5, -5, n.radius * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBuilding(ctx, b) {
    const tier = TIERS[b.level] || TIERS[1];
    const isSelected = this.selectedEntity === b;
    const now = performance.now() * 0.001;

    ctx.save();

    if (b.def.isDoor && b.isOpen) {
      ctx.globalAlpha = 0.38;
    }

    let fillCol = b.def.color;
    if (b.id === 'wall' || b.id === 'door') {
      fillCol = b.level === 1 ? b.def.color : tier.trim;
    }
    if (b.hitFlash > 0.25) fillCol = '#fca5a5';

    ctx.fillStyle = fillCol;
    ctx.strokeStyle = isSelected ? '#facc15' : tier.border;
    ctx.lineWidth = isSelected ? 5 : 4;
    ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);

    if (b.level >= 2 && b.id !== 'wall' && b.id !== 'door' && b.id !== 'trap') {
      ctx.strokeStyle = tier.trim;
      ctx.lineWidth = 3;
      ctx.strokeRect(b.x + 7, b.y + 7, b.w - 14, b.h - 14);
    }

    if (b.id === 'stash') {
      ctx.fillStyle = b.level >= 5 ? tier.trim : '#fef08a';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(b.cx - 12, b.cy + 7);
      ctx.lineTo(b.cx - 10, b.cy - 8);
      ctx.lineTo(b.cx - 3, b.cy - 1);
      ctx.lineTo(b.cx, b.cy - 11);
      ctx.lineTo(b.cx + 3, b.cy - 1);
      ctx.lineTo(b.cx + 10, b.cy - 8);
      ctx.lineTo(b.cx + 12, b.cy + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (b.id === 'mine') {
      // Gold ore base + rotating golden drill + gleaming nuggets
      ctx.fillStyle = '#713f12';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(now * (0.7 + b.level * 0.2));
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillRect(-5, -22, 10, 9);
        ctx.strokeRect(-5, -22, 10, 9);
      }
      ctx.restore();

      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 12 + Math.sin(now * 4) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(b.cx - 3, b.cy - 3, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.id === 'lumber') {
      // Rotating sawblade + stacked logs
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(b.x + 10, b.y + 12, 26, 12);
      ctx.strokeRect(b.x + 10, b.y + 12, 26, 12);
      ctx.fillRect(b.x + 10, b.y + b.h - 24, 26, 12);
      ctx.strokeRect(b.x + 10, b.y + b.h - 24, 26, 12);

      ctx.save();
      ctx.translate(b.cx + 12, b.cy);
      ctx.rotate(now * (3.2 + b.level * 0.5));
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 18 : 13;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (b.id === 'quarry') {
      // Stone quarry pit + rotating drill bit
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(-now * (1.8 + b.level * 0.35));
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(7, -5);
        ctx.lineTo(-7, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (b.id === 'torch') {
      const flick = Math.sin(now * 16 + b.uid) * 1.8;
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 11 + flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.level >= 5 ? tier.trim : '#fef08a';
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, 6 + flick * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.id === 'wall') {
      ctx.strokeStyle = 'rgba(0,0,0,0.32)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      [
        [b.x + 8, b.y + 8],
        [b.x + b.w - 8, b.y + 8],
        [b.x + 8, b.y + b.h - 8],
        [b.x + b.w - 8, b.y + b.h - 8],
      ].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (b.id === 'door') {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.cx, b.y + 5);
      ctx.lineTo(b.cx, b.y + b.h - 5);
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(b.cx - 7, b.cy, 3, 0, Math.PI * 2);
      ctx.arc(b.cx + 7, b.cy, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.id === 'trap') {
      // Griglia metallica con 4 punte metalliche/color Tier
      ctx.fillStyle = b.level >= 3 ? tier.trim : '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      [
        [b.cx - 10, b.cy - 10],
        [b.cx + 10, b.cy - 10],
        [b.cx - 10, b.cy + 10],
        [b.cx + 10, b.cy + 10],
        [b.cx, b.cy],
      ].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (b.id === 'arrow') {
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      const kick = b.recoil * 5;

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-16 - kick * 0.4, -4, 42, 8);
      ctx.strokeRect(-16 - kick * 0.4, -4, 42, 8);

      ctx.strokeStyle = b.level >= 3 ? tier.trim : '#b45309';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2 - kick * 0.3, -24);
      ctx.quadraticCurveTo(18 - kick * 0.3, 0, 2 - kick * 0.3, 24);
      ctx.stroke();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2 - kick * 0.3, -23);
      ctx.lineTo(-10 - kick, 0);
      ctx.lineTo(2 - kick * 0.3, 23);
      ctx.stroke();

      if (b.recoil < 0.5) {
        const boltCol = b.level >= 5 ? tier.trim : '#fef08a';
        ctx.strokeStyle = boltCol;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(27, 0);
        ctx.stroke();

        ctx.fillStyle = boltCol;
        ctx.beginPath();
        ctx.moveTo(32, 0);
        ctx.lineTo(22, -5);
        ctx.lineTo(22, 5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = b.level >= 3 ? tier.trim : '#cbd5e1';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (b.id === 'cannon') {
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      const kick = b.recoil * 8;

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.fillRect(-4 - kick, -10, 36, 20);
      ctx.strokeRect(-4 - kick, -10, 36, 20);

      ctx.fillStyle = b.level >= 2 ? tier.trim : '#64748b';
      ctx.fillRect(26 - kick, -12, 7, 24);
      ctx.strokeRect(26 - kick, -12, 7, 24);

      if (b.recoil > 0.65) {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(38 - kick, 0, 10 * b.recoil, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(36 - kick, 0, 5 * b.recoil, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = b.level >= 3 ? tier.trim : '#64748b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-2 - kick * 0.4, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (b.id === 'frost') {
      // === TORRE GELO (Cristallo criogenico rotante) ===
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate(b.angle);
      const kick = b.recoil * 4;

      ctx.fillStyle = '#082f49';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cristallo puntato verso il bersaglio
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(30 - kick, 0);
      ctx.lineTo(4 - kick, -13);
      ctx.lineTo(-14 - kick, 0);
      ctx.lineTo(4 - kick, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Nucleo luminoso
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(2 - kick, 0, 6 + Math.sin(now * 6) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    if (b.level > 1 || b.id === 'stash') {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = tier.badge;
      ctx.lineWidth = 1.5;
      ctx.fillRect(b.x + 4, b.y + 4, 21, 15);
      ctx.strokeRect(b.x + 4, b.y + 4, 21, 15);
      ctx.fillStyle = tier.badge;
      ctx.font = 'bold 10px Rubik, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`L${b.level}`, b.x + 14.5, b.y + 15);
      ctx.restore();
    }

    if (b.hp < b.maxHp) {
      const pct = Math.max(0, b.hp / b.maxHp);
      const pad = 6;
      const bw = b.w - pad * 2;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(b.x + pad - 1, b.y + b.h - 11, bw + 2, 7);
      ctx.fillStyle = pct > 0.55 ? '#22c55e' : pct > 0.25 ? '#facc15' : '#ef4444';
      ctx.fillRect(b.x + pad, b.y + b.h - 10, bw * pct, 5);
    }
  }

  drawPlayer(ctx) {
    const p = this.player;
    const swingOffset = Math.sin((p.swingTimer / 0.22) * Math.PI) * 0.95;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);

    if (this.activeWeapon === 'bow' && this.gear.bow > 0) {
      const bowCol = SHOP_ITEMS.bow.levels[this.gear.bow - 1].color;
      ctx.save();
      ctx.strokeStyle = bowCol;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(14, -18);
      ctx.quadraticCurveTo(30, 0, 14, 18);
      ctx.stroke();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(14, -17);
      ctx.lineTo(10 - swingOffset * 5, 0);
      ctx.lineTo(14, 17);
      ctx.stroke();
      ctx.restore();
    } else if (this.activeWeapon === 'sword' && this.gear.sword > 0) {
      const swCol = SHOP_ITEMS.sword.levels[this.gear.sword - 1].color;
      ctx.save();
      ctx.rotate(-0.65 + swingOffset * 1.45);
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(10, 11, 10, 5);
      ctx.strokeRect(10, 11, 10, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(18, 5, 4, 17);
      ctx.strokeRect(18, 5, 4, 17);
      ctx.fillStyle = swCol;
      ctx.beginPath();
      ctx.moveTo(22, 10);
      ctx.lineTo(48, 13.5);
      ctx.lineTo(22, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      const pickCol = SHOP_ITEMS.pickaxe.levels[this.gear.pickaxe - 1].color;
      ctx.save();
      ctx.rotate(-0.45 + swingOffset);
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.fillRect(10, 10, 26, 5);
      ctx.strokeRect(10, 10, 26, 5);
      ctx.fillStyle = pickCol;
      ctx.fillRect(30, 1, 6, 22);
      ctx.strokeRect(30, 1, 6, 22);
      ctx.restore();
    }

    ctx.fillStyle = p.hitFlash > 0.2 ? '#fca5a5' : '#fcd34d';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3.5;

    ctx.beginPath();
    ctx.arc(14, -15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const rx = 14 + Math.cos(swingOffset) * 4;
    const ry = 15 - Math.sin(swingOffset) * 6;
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.hitFlash > 0.2 ? '#ef4444' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (this.gear.armor > 0) {
      const armCol = SHOP_ITEMS.armor.levels[this.gear.armor - 1].color;
      ctx.strokeStyle = armCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius - 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  renderNightLighting(camX, camY) {
    const lctx = this.lightCtx;
    const w = this.lightCanvas.width;
    const h = this.lightCanvas.height;

    lctx.clearRect(0, 0, w, h);
    lctx.fillStyle = `rgba(8, 14, 28, ${this.nightAlpha})`;
    lctx.fillRect(0, 0, w, h);

    lctx.globalCompositeOperation = 'destination-out';

    const cutLight = (wx, wy, radius) => {
      const sx = wx - camX;
      const sy = wy - camY;
      if (sx + radius < 0 || sx - radius > w || sy + radius < 0 || sy - radius > h) return;

      const grad = lctx.createRadialGradient(sx, sy, radius * 0.12, sx, sy, radius);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.65, 'rgba(0,0,0,0.65)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.arc(sx, sy, radius, 0, Math.PI * 2);
      lctx.fill();
    };

    cutLight(this.player.x, this.player.y, 195);

    const flicker = Math.sin(performance.now() * 0.012) * 8;
    for (const b of this.buildings) {
      if (b.stats.lightRadius > 0) {
        cutLight(b.cx, b.cy, b.stats.lightRadius + flicker);
      }
    }

    for (const pr of this.projectiles) {
      cutLight(pr.x, pr.y, pr.splash > 0 ? 110 : 70);
    }
    for (const ep of this.enemyProjectiles) {
      cutLight(ep.x, ep.y, 65);
    }
    for (const ex of this.explosions) {
      cutLight(ex.x, ex.y, ex.radius * 2.1);
    }

    lctx.globalCompositeOperation = 'source-over';
    this.ctx.drawImage(this.lightCanvas, 0, 0);
  }

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(dt);
    this.render();
  }
  // --- LIVELLI XP & ABILITA EROE (STEP 7) ---
  initHeroProgress(level = 1, xp = 0) {
    this.heroLevel = Math.max(1, level || 1);
    this.heroXp = Math.max(0, xp || 0);
    this.dashCd = 0;
    this.dashTimer = 0;
    this.dashDir = { x: 1, y: 0 };
    this.shockwaveCd = 0;
    this.shockwaves = [];
  }

  getHeroDamageMult() {
    return (1 + (this.heroLevel - 1) * 0.06) * this.prog.getHeroDmgMult();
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

      this.player.maxHp = this.getPlayerMaxHp();
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
      this.refreshHeroStats();
    }

    if (leveled) {
      this.sound.playLevelUp();
      this.spawnParticles(this.player.x, this.player.y, '#38bdf8', 24);
      const unlockMsg =
        this.heroLevel === HERO_ABILITIES.shockwave.unlockLevel
          ? ' — ONDA D’URTO [SPAZIO] SBLOCCATA!'
          : '';
      this.addFloatingText(
        this.player.x,
        this.player.y - 38,
        `LEVEL UP! LV.${this.heroLevel}${unlockMsg}`,
        '#38bdf8'
      );
      this.saveGame();
      this.emitHud();
    }
  }

  triggerDash() {
    if (this.gameOver || this.shopOpen || this.dashCd > 0) return;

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
    this.dashCd = HERO_ABILITIES.dash.cooldown;
    this.sound.playDash();
    this.spawnParticles(this.player.x, this.player.y, '#bae6fd', 10);
    this.emitHud();
  }

  triggerShockwave() {
    const cfg = HERO_ABILITIES.shockwave;
    if (this.gameOver || this.shopOpen) return;
    if (this.heroLevel < cfg.unlockLevel || this.shockwaveCd > 0) return;

    this.shockwaveCd = cfg.cooldown;
    this.sound.playShockwave();
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: cfg.radius,
      life: 0.32,
      maxLife: 0.32,
    });

    const dmg = Math.round((cfg.baseDamage + this.heroLevel * cfg.damagePerLevel) * this.getHeroDamageMult());
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.dead) continue;
      const dx = z.x - this.player.x;
      const dy = z.y - this.player.y;
      const d = Math.hypot(dx, dy);
      if (d <= cfg.radius + z.radius) {
        const push = z.def.isBoss ? cfg.knockback * 0.2 : cfg.knockback;
        const ang = d > 0.01 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
        z.x += Math.cos(ang) * push;
        z.y += Math.sin(ang) * push;
        z.slowTimer = Math.max(z.slowTimer, 1.2);
        z.slowFactor = Math.max(z.slowFactor, 0.45);
        this.damageZombie(z, dmg);
      }
    }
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
      if (Math.random() < dt * 45) {
        this.spawnParticles(this.player.x, this.player.y, '#7dd3fc', 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].life -= dt;
      if (this.shockwaves[i].life <= 0) this.shockwaves.splice(i, 1);
    }
  }

  renderShockwaves(ctx) {
    for (const sw of this.shockwaves) {
      const p = 1 - sw.life / sw.maxLife;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 8 * (1 - p) + 2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius * (0.2 + p * 0.85), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // --- MENU & PAUSA (STEP 8) ---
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

  startFromMenu(continueSave = false) {
    this.sound.unlock();
    if (!continueSave) {
      this.resetGame(true);
    }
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
  // --- ALBERO ABILITA & RELIQUIE ---
  refreshHeroStats() {
    const oldMax = this.player.maxHp;
    this.player.maxHp = this.getPlayerMaxHp();
    if (this.player.maxHp > oldMax) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + (this.player.maxHp - oldMax));
    }
    this.player.speed = Math.round((255 + (this.heroLevel - 1) * 5) * this.prog.getMoveSpeedMult());
  }

  toggleSkills(forceState = null) {
    if (this.gameOver || this.inMenu || this.paused || this.relicDraft) return;
    this.skillsOpen = forceState !== null ? forceState : !this.skillsOpen;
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
    if (!this.relicDraft) return;
    if (!this.prog.addRelic(relicId)) return;
    this.relicDraft = null;
    this.refreshHeroStats();
    this.sound.playLevelUp();
    this.spawnParticles(this.player.x, this.player.y, '#f59e0b', 22);
    this.saveGame();
    this.emitHud();
  }
  isNightLocked() {
    return this.cycleStarted && this.isNight;
  }
}