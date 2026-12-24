import {
  WORLD_SIZE,
  DAY_DURATION,
  NIGHT_DURATION,
  BUILDINGS,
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
import { MAX_PARTICLES, MAX_DECALS, MAX_ENTITY_PAD, swapPop, circleRectOverlap } from './gameUtils.js';
import * as SaveSys from './SaveSystem.js';
import * as WorldSys from './WorldSystem.js';
import * as BuildingSys from './BuildingSystem.js';
import * as HeroSys from './HeroSystem.js';
import * as CombatSys from './CombatSystem.js';
import * as WaveSys from './WaveSystem.js';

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

    HeroSys.bindInputs(this);
    if (!this.loadGame()) this.resetGame(false);

    this.lastTime = performance.now();
    this.hudTick = 0;
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() { this.renderer.resize(); }
  isNightLocked() { return this.cycleStarted && this.isNight; }
  getCurrentChapter() { return getChapterForWave(this.dayNumber); }
  isUiBlocking() { return this.gameOver || this.inMenu || this.paused || this.shopOpen || Boolean(this.relicDraft); }

  getWorldMouse() {
    return {
      x: this.mouse.x + this.camera.x - this.canvas.width / 2,
      y: this.mouse.y + this.camera.y - this.canvas.height / 2,
    };
  }

  // --- DELEGHE: EROE, SHOP, RELIQUIE & ABILITA ---
  getPlayerMaxHp() { return HeroSys.getPlayerMaxHp(this); }
  getPlayerDamageReduction() { return HeroSys.getPlayerDamageReduction(this); }
  getHeroDamageMult() { return HeroSys.getHeroDamageMult(this); }
  refreshHeroStats() { HeroSys.refreshHeroStats(this); }
  rollHeroDamage(baseDmg) { return HeroSys.rollHeroDamage(this, baseDmg); }
  toggleShop(forceState = null) { HeroSys.toggleShop(this, forceState); }
  openRelicDraft(pool = 'boss') { HeroSys.openRelicDraft(this, pool); }
  rerollRelicDraft() { HeroSys.rerollRelicDraft(this); }
  pickRelic(relicId) { HeroSys.pickRelic(this, relicId); }
  equipWeapon(weaponId) { HeroSys.equipWeapon(this, weaponId); }
  cycleWeapon(dir = 1) { HeroSys.cycleWeapon(this, dir); }
  buyOrUpgradeGear(itemId) { HeroSys.buyOrUpgradeGear(this, itemId); }
  buyPotion() { HeroSys.buyPotion(this); }
  usePotion() { HeroSys.usePotion(this); }
  initHeroProgress(level = 1, xp = 0) { HeroSys.initHeroProgress(this, level, xp); }
  gainXp(amount) { HeroSys.gainXp(this, amount); }
  triggerDash() { HeroSys.triggerDash(this); }
  triggerShockwave() { HeroSys.triggerShockwave(this); }
  updateHeroAbilities(dt) { HeroSys.updateHeroAbilities(this, dt); }

  // --- DELEGHE: SALVATAGGIO & MONDO ---
  saveGame(label = null) { SaveSys.saveGame(this, label); }
  loadGame() { return SaveSys.loadGame(this); }
  clearSave() { Save.clear(); }
  resetGame(clearStorage = true, customSeed = null) { SaveSys.resetGame(this, clearStorage, customSeed); }
  getBaseSafeRadius() { return WorldSys.getBaseSafeRadius(this); }
  isPlayerSafeInsideBase() { return WorldSys.isPlayerSafeInsideBase(this); }
  generateWorld() { WorldSys.generateWorld(this); }
  harvestNode(n, rawAmount) { return WorldSys.harvestNode(this, n, rawAmount); }
  respawnNodes(count = 4) { WorldSys.respawnNodes(this, count); }
  resolvePlayerCollisions() { WorldSys.resolvePlayerCollisions(this); }
  advanceChapter() { WorldSys.advanceChapter(this); }

  // --- DELEGHE: EDIFICI ---
  findBuildingAt(wx, wy) { return BuildingSys.findBuildingAt(this, wx, wy); }
  selectBuild(buildId) { BuildingSys.selectBuild(this, buildId); }
  selectEntity(b) { BuildingSys.selectEntity(this, b); }
  getStash() { return BuildingSys.getStash(this); }
  getStashLevel() { return BuildingSys.getStashLevel(this); }
  countBuildings(id) { return BuildingSys.countBuildings(this, id); }
  hasStash() { return BuildingSys.hasStash(this); }
  canSelectBuilding(id) { return BuildingSys.canSelectBuilding(this, id); }
  canAfford(cost) { return BuildingSys.canAfford(this, cost); }
  spend(cost) { BuildingSys.spend(this, cost); }
  canUpgradeBuilding(b) { return BuildingSys.canUpgradeBuilding(this, b); }
  upgradeBuilding(b, silent = false) { return BuildingSys.upgradeBuilding(this, b, silent); }
  upgradeAllOfTypes(typeIds, label) { return BuildingSys.upgradeAllOfTypes(this, typeIds, label); }
  countUpgradeableOfTypes(typeIds) { return BuildingSys.countUpgradeableOfTypes(this, typeIds); }
  getSingleRepairCost(b) { return BuildingSys.getSingleRepairCost(this, b); }
  repairSingleBuilding(b) { BuildingSys.repairSingleBuilding(this, b); }
  getRepairAllCost() { return BuildingSys.getRepairAllCost(this); }
  repairAllBuildings() { BuildingSys.repairAllBuildings(this); }
  getSellRefund(b) { return BuildingSys.getSellRefund(b); }
  sellBuilding(b) { BuildingSys.sellBuilding(this, b); }
  setTurretTargetMode(b, modeId) { BuildingSys.setTurretTargetMode(this, b, modeId); }
  getPlacementPreview() { return BuildingSys.getPlacementPreview(this); }
  tryPlaceBuilding() { BuildingSys.tryPlaceBuilding(this); }
  findHarvestNode(b) { return BuildingSys.findHarvestNode(this, b); }
  ensureStashPlaced() { BuildingSys.ensureStashPlaced(this); }

  // --- DELEGHE: COMBATTIMENTO & ONDATE ---
  damagePlayer(rawDmg, deathMsg, particleColor = '#ef4444') { return CombatSys.damagePlayer(this, rawDmg, deathMsg, particleColor); }
  damageBuilding(b, dmg, deathMsg, attacker = null) { return CombatSys.damageBuilding(this, b, dmg, deathMsg, attacker); }
  spawnProjectileVolley(opts) { CombatSys.spawnProjectileVolley(this, opts); }
  performAttack() { CombatSys.performAttack(this); }
  damageZombie(z, dmg, silent = false, opts = {}) { CombatSys.damageZombie(this, z, dmg, silent, opts); }
  detonateBomber(z) { CombatSys.detonateBomber(this, z); }
  createZombie(def, x, y, hp, damage, speed, maxHp = hp) { return WaveSys.createZombie(def, x, y, hp, damage, speed, maxHp); }
  planWaveFronts() { WaveSys.planWaveFronts(this); }
  startNightWave() { WaveSys.startNightWave(this); }
  circleRectOverlap(cx, cy, r, rx, ry, rw, rh) { return circleRectOverlap(cx, cy, r, rx, ry, rw, rh); }

  skipToNight() {
    if (!this.cycleStarted || this.isNight || this.gameOver) return;
    this.phaseTimer = 0.1;
  }

  // --- EFFETTI VISIVI & STATO ---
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

  spawnParticles(x, y, color, count) {
    const room = MAX_PARTICLES - this.particles.length;
    if (room <= 0) return;
    const n = count < room ? count : room;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 115;
      this.particles.push({
        x, y,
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
    this.lastBanner = { seq: ++this.bannerSeq, kind, eyebrow, title, sub, accent, duration };
    this.emitHud();
  }

  addShake(amount) {
    this.shake = Math.min(20, Math.max(this.shake || 0, amount));
  }

  addDecal(x, y, radius, type = 'ichor') {
    if (this.decals.length >= MAX_DECALS) this.decals.shift();
    this.decals.push({ x, y, radius, type, life: 12 });
  }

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

  // --- MAIN LOOP & UPDATE ---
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
      if (dayRegen > 0) this.player.hp = Math.min(this.player.maxHp, this.player.hp + dayRegen * dt);
    }

    if (this.player.hitFlash > 0) this.player.hitFlash = Math.max(0, this.player.hitFlash - dt * 5);
    if (this.player.swingCooldown > 0) this.player.swingCooldown -= dt;
    if (this.player.swingTimer > 0) this.player.swingTimer = Math.max(0, this.player.swingTimer - dt);

    this.camera.x += (this.player.x - this.camera.x) * Math.min(1, dt * 10);
    this.camera.y += (this.player.y - this.camera.y) * Math.min(1, dt * 10);

    if (this.isNight) {
      const ch = this.getCurrentChapter();
      const ecoMult = this.prog.getEcoMult();
      const goldMult = this.prog.getGoldDropMult();
      let goldRate = 0, woodRate = 0, stoneRate = 0;

      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (b.stats.goldPerSec > 0) goldRate += b.stats.goldPerSec * ecoMult * goldMult * ch.goldMult;
        if (b.stats.woodPerSec > 0 && b.targetNode) woodRate += b.stats.woodPerSec * ecoMult * ch.resourceMult;
        if (b.stats.stonePerSec > 0 && b.targetNode) stoneRate += b.stats.stonePerSec * ecoMult * ch.resourceMult;
      }
      if (goldRate > 0) { this.goldAccum += goldRate * dt; const g = Math.floor(this.goldAccum); if (g >= 1) { this.resources.gold += g; this.goldAccum -= g; } }
      if (woodRate > 0) { this.woodAccum += woodRate * dt; const w = Math.floor(this.woodAccum); if (w >= 1) { this.resources.wood += w; this.woodAccum -= w; } }
      if (stoneRate > 0) { this.stoneAccum += stoneRate * dt; const s = Math.floor(this.stoneAccum); if (s >= 1) { this.resources.stone += s; this.stoneAccum -= s; } }
    }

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
            this.pushBanner('dawn', `GIORNO ${this.dayNumber}`, 'ALBA SULLA BASE', 'Costruisci, ripara e potenzia le difese', null, 2800);
          }

          if (clearedNight === 1 || clearedNight % 2 === 0 || clearedNight % WAVES_PER_CHAPTER === 0) {
            this.openRelicDraft('boss');
          }
        }
      }
    }

    const targetDark = this.isNight ? 0.82 : 0;
    this.nightAlpha += (targetDark - this.nightAlpha) * Math.min(1, dt * 1.4);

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

    WaveSys.updateZombies(this, dt);
    CombatSys.updateTurrets(this, dt);
    CombatSys.updateRelicEntities(this, dt);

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
}