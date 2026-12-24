import { WORLD_SIZE, AUTOSAVE_SECONDS } from '../data/config.js';
import { Save } from '../core/Save.js';
import { SpatialGrid } from '../core/SpatialGrid.js';
import { Progression } from '../systems/Progression.js';
import { initState } from './GameState.js';
import { saveGame, loadGame } from './SaveSystem.js';
import { updateHero } from './HeroSystem.js';
import { openRelicDraft } from './RelicSystem.js';
import { updateAutoPilot } from './AutoPilot.js';
import { updateMobs } from './MobAI.js';
import { updateSpawns } from './SpawnSystem.js';
import { updateDrops } from './LootSystem.js';
import { updateEffects } from './Effects.js';
import { updateOrder } from './InteractionSystem.js';
import { updateStatusEffects } from './CombatEffects.js';
import { applyOfflineRewards } from './OfflineSystem.js';
import { checkQuestState } from './QuestSystem.js';
import { updateDungeon, updateRerun, abandonDungeon } from './DungeonSystem.js';

// Orchestratore della simulazione: nessun accesso a DOM o canvas
export class Game {
  constructor({ sound, onHudUpdate = () => {}, onWorldChange = () => {} }) {
    this.sound = sound;
    this.onHudUpdate = onHudUpdate;
    this.onWorldChange = onWorldChange;
    this.prog = new Progression();
    this.nodeGrid = new SpatialGrid(WORLD_SIZE, 192);
    this.mobGrid = new SpatialGrid(WORLD_SIZE, 192);
    this.bannerSeq = 0;
    this.toastSeq = 0;
    this.saveStatus = 'Auto-save attivo';
    this.autoSaveTimer = 0;
    this.hudTick = 0;
    this.inMenu = true;
    this.started = false;

    const data = loadGame(this);
    if (data) {
      this.started = true;
      this.hasSave = true;
      applyOfflineRewards(this, data.lastSavedAt);
    } else {
      initState(this);
      this.hasSave = false;
    }
  }

  startFromMenu(continueSave) {
    this.sound.unlock();
    if (!continueSave) {
      Save.clear();
      initState(this);
      this.onWorldChange();
    }
    this.started = true;
    this.hasSave = true;
    this.inMenu = false;
    this.paused = false;
    // Obiettivi già raggiunti (livello o zona) si chiudono subito
    checkQuestState(this);
    saveGame(this);
    if (this.prog.relics.length === 0) openRelicDraft(this);
    this.emitHud();
  }

  returnToMenu() {
    abandonDungeon(this);
    saveGame(this);
    this.inMenu = true;
    this.paused = false;
    this.panel = null;
    this.keys = {};
    this.emitHud();
  }

  togglePause(force = null) {
    if (this.inMenu) return;
    this.paused = force ?? !this.paused;
    if (this.paused) {
      this.panel = null;
      this.keys = {};
    }
    this.emitHud();
  }

  setPanel(panel) {
    if (this.inMenu) return;
    this.panel = this.panel === panel ? null : panel;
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
    return this.inMenu || this.paused || Boolean(this.relicDraft);
  }

  pushBanner(kind, eyebrow, title, sub = '', accent = null, duration = 3200) {
    this.lastBanner = { seq: ++this.bannerSeq, kind, eyebrow, title, sub, accent, duration };
  }

  pushToast(title, sub = '') {
    this.toasts = [...this.toasts.slice(-4), { seq: ++this.toastSeq, title, sub }];
  }

  update(dt) {
    if (this.isBlocked()) return;
    this.time += dt;

    this.mobGrid.rebuild(this.mobs);
    updateOrder(this);
    updateAutoPilot(this, dt);
    updateHero(this, dt);
    updateMobs(this, dt);
    updateStatusEffects(this, dt);
    updateDrops(this, dt);
    if (this.dungeon) updateDungeon(this, dt);
    else {
      updateSpawns(this, dt);
      updateRerun(this, dt);
    }
    updateEffects(this, dt);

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
      this.emitHud();
    }
  }

  emitHud() {
    if (!this.hero) return;
    const boss = this.mobs.find((m) => !m.dead && m.def.isBoss && m.state === 'chase') || null;
    this.sound.setAmbience(this.inMenu || this.paused ? 'menu' : boss ? 'boss' : 'day');
    this.boss = boss;
    this.onHudUpdate(this);
  }
}
