import { WORLD_SIZE, AUTOSAVE_SECONDS } from '../data/config.js';
import { Save } from '../core/Save.js';
import { SpatialGrid } from '../core/SpatialGrid.js';
import { initState } from './GameState.js';
import { saveGame, loadGame } from './SaveSystem.js';
import { ensureIndex, setActiveSlot, writeSummary, removeSlot, listSlots } from './SlotStore.js';
import { recordUnlocks } from './DifficultySystem.js';
import { seedMounts } from './MountSystem.js';
import { seedWardrobe } from './WardrobeSeed.js';
import { cleanName } from './heroName.js';
import { updateHero } from './HeroSystem.js';
import { updateBuffs } from './BuffSystem.js';
import { updateAutoPilot } from './AutoPilot.js';
import { updateManualAutoCast } from './ManualAutoCast.js';
import { trackHero } from './HeroTrack.js';
import { updateMobs } from './MobAI.js';
import { updateBlasts } from './MobAttacks.js';
import { canOpenStash } from './StashSystem.js';
import { updateSpawns } from './SpawnSystem.js';
import { updateDummy } from './DummySystem.js';
import { updateCamp } from './CampSystem.js';
import { discoverPortals } from './PortalSystem.js';
import { updateExplore } from './ExploreSystem.js';
import { updateThreat } from './ThreatSystem.js';
import { updateZoneEvent } from './ZoneEventSystem.js';
import { dropZoneEvent } from './ZoneEventState.js';
import { updateDrops } from './LootSystem.js';
import { updateLootFeed } from './LootFeedSystem.js';
import { updateEffects } from './Effects.js';
import { updateOrder } from './InteractionSystem.js';
import { updateStatusEffects } from './CombatEffects.js';
import { updateProjectiles, updateAreas } from './ProjectileSystem.js';
import { applyOfflineRewards } from './OfflineSystem.js';
import { refreshMilestones } from './MilestoneSystem.js';
import { fillBounties } from './BountySystem.js';
import { updateDungeon, updateRerun, abandonDungeon } from './DungeonSystem.js';
import { processCommands, clearCommands } from './CommandQueue.js';

// Orchestratore della simulazione: nessun accesso a DOM o canvas
export class Game {
  constructor({ sound, onHudUpdate = () => {}, onWorldChange = () => {} }) {
    this.sound = sound;
    this.onHudUpdate = onHudUpdate;
    this.onWorldChange = onWorldChange;
    this.nodeGrid = new SpatialGrid(WORLD_SIZE, 192);
    this.mobGrid = new SpatialGrid(WORLD_SIZE, 192);
    this.bannerSeq = 0;
    this.toastSeq = 0;
    this.saveStatus = 'Auto-save attivo';
    this.autoSaveTimer = 0;
    this.hudTick = 0;
    this.inMenu = true;
    this.started = false;

    // Lo slot è di questa istanza: nessun'altra partita o scheda può spostarlo
    this.saveSlot = ensureIndex().active;
    // Gli sblocchi degli eroi già creati valgono per tutto l'account
    const profiles = listSlots().map((s) => s.profile).filter(Boolean);
    for (const profile of profiles) recordUnlocks(profile);
    seedMounts(profiles);
    seedWardrobe();
    this.loadedSlot = null;
    this.hasSave = false;
    if (!this.load()) initState(this);
  }

  // In Solo la squadra è l'eroe stesso; CoopGame le ridefinisce
  get heroes() { return [this.hero]; }

  get localHeroId() { return 'local'; }

  // Carica lo slot di questa partita; false se è vuoto o illeggibile
  load() {
    this.started = false;
    const data = loadGame(this);
    if (!data) return false;
    this.started = true;
    this.hasSave = true;
    this.loadedSlot = this.saveSlot;
    writeSummary(this.saveSlot, this);
    applyOfflineRewards(this, data.lastSavedAt);
    return true;
  }

  startFromMenu(continueSave, { classId = 'warrior', name = '' } = {}) {
    this.sound.unlock();
    if (!continueSave) {
      Save.clear(this.saveSlot);
      initState(this, null, classId);
      this.heroName = cleanName(name) || this.heroName;
      this.onWorldChange();
    }
    this.started = true;
    this.hasSave = true;
    this.loadedSlot = this.saveSlot;
    this.inMenu = false;
    this.paused = false;
    // Le tappe già raggiunte si segnano senza avvisi
    refreshMilestones(this, { silent: true });
    fillBounties(this);
    saveGame(this);
    this.emitHud();
  }

  // Dalla Pre-Home l'eroe in memoria è già scritto: riscriverlo toglierebbe la mano a un'altra scheda che lo gioca
  saveBeforeSwitch() {
    if (this.started && !this.inMenu) saveGame(this);
  }

  // "Gioca" dalla Pre-Home. Lo slot già in memoria non si ricarica: resta il riepilogo offline
  selectHero(slot) {
    // Un'altra scheda può averlo portato avanti: allora si rilegge
    const stale = this.loadedSlot === slot && (Save.load(slot)?.lastSavedAt || 0) !== this.savedAt;
    if (this.loadedSlot !== slot || stale) {
      const previous = this.saveSlot;
      this.saveBeforeSwitch();
      this.saveSlot = slot;
      if (!this.load()) {
        // Illeggibile: non si tocca, e si torna allo slot di prima
        this.saveSlot = previous;
        this.loadedSlot = null;
        initState(this);
        return false;
      }
      this.onWorldChange();
    }
    setActiveSlot(slot);
    this.startFromMenu(true);
    return true;
  }

  createHero(slot, hero) {
    if (Save.has(slot)) return false;
    this.saveBeforeSwitch();
    this.saveSlot = slot;
    setActiveSlot(slot);
    this.startFromMenu(false, hero);
    return true;
  }

  deleteHero(slot) {
    removeSlot(slot);
    if (this.loadedSlot !== slot) return;
    // Senza questo il salvataggio in uscita ricreerebbe l'eroe eliminato
    this.started = false;
    this.hasSave = false;
    this.loadedSlot = null;
    initState(this);
    this.onWorldChange();
    this.emitHud();
  }

  returnToMenu() {
    abandonDungeon(this);
    dropZoneEvent(this);
    saveGame(this);
    this.inMenu = true;
    this.paused = false;
    this.panel = null;
    this.overlay = null;
    this.keys = {};
    this.emitHud();
  }

  togglePause(force = null) {
    if (this.inMenu) return;
    this.paused = force ?? !this.paused;
    if (this.paused) {
      this.panel = null;
      this.keys = {};
      clearCommands(this);
    }
    this.emitHud();
  }

  setPanel(panel) {
    if (this.inMenu) return;
    this.panel = this.panel === panel ? null : panel;
    this.batch = null;
    this.overlay = null;
    this.emitHud();
  }

  // Popup sopra la scheda: confronto oggetto o statistiche
  setOverlay(overlay) {
    this.overlay = overlay;
    this.emitHud();
  }

  closeOffline() {
    this.offlineSummary = null;
    this.emitHud();
  }

  isBlocked() {
    return this.inMenu || this.paused;
  }

  pushBanner(kind, eyebrow, title, sub = '', accent = null, duration = 3200) {
    this.lastBanner = { seq: ++this.bannerSeq, kind, eyebrow, title, sub, accent, duration };
  }

  pushToast(title, sub = '', ms = undefined) {
    this.toasts = [...this.toasts.slice(-4), { seq: ++this.toastSeq, title, sub, ms }];
  }

  update(dt) {
    if (this.isBlocked()) return;
    this.tick += 1;
    this.time += dt;

    updateDummy(this, dt);
    this.mobGrid.rebuild(this.mobs);
    processCommands(this);
    updateOrder(this);
    updateAutoPilot(this, dt);
    updateManualAutoCast(this, dt);
    updateHero(this, dt);
    updateBuffs(this, dt);
    updateCamp(this, dt);
    discoverPortals(this);
    updateExplore(this);
    trackHero(this, dt);
    updateMobs(this, dt);
    updateBlasts(this, dt);
    updateProjectiles(this, dt);
    updateAreas(this, dt);
    updateStatusEffects(this, dt);
    updateDrops(this, dt);
    if (this.dungeon) updateDungeon(this, dt);
    else {
      updateSpawns(this, dt);
      updateRerun(this, dt);
      updateThreat(this);
      updateZoneEvent(this, dt);
    }
    updateEffects(this, dt);
    updateLootFeed(this, dt);
    // Il Baule si richiude uscendo dall'area sicura
    if (this.panel === 'stash' && !canOpenStash(this)) this.panel = null;

    const follow = Math.min(1, dt * 10);
    this.camera.x += (this.hero.x - this.camera.x) * follow;
    this.camera.y += (this.hero.y - this.camera.y) * follow;

    this.autoSaveTimer += dt;
    if (this.autoSaveTimer >= AUTOSAVE_SECONDS) {
      this.autoSaveTimer = 0;
      saveGame(this);
    }

    this.hudTick += dt;
    if (this.hudTick >= 0.1) {
      this.hudTick = 0;
      refreshMilestones(this);
      this.emitHud();
    }
  }

  emitHud() {
    if (!this.hero) return;
    // La selezione dello zaino vive solo finché la scheda è aperta
    if (this.panel !== 'role') this.batch = null;
    const boss = this.mobs.find((m) => !m.dead && m.def.isBoss && !m.def.dummy && m.state === 'chase') || null;
    this.sound.setAmbience(this.inMenu || this.paused ? 'menu' : boss ? 'boss' : 'day');
    this.boss = boss;
    this.onHudUpdate(this);
  }
}
