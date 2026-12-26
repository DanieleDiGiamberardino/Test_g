import { getSkills } from './SkillSystem.js';
import { pushCommand } from './CommandQueue.js';
import { dodgeDirection } from './DodgeSystem.js';
import { closeSummary } from './DungeonSystem.js';
import { toggleAuto, holdAuto } from './AutoPilot.js';
import { saveGame } from './SaveSystem.js';
import { orderAt, interactNearby } from './InteractionSystem.js';
import { applyOfflineRewards } from './OfflineSystem.js';
import { toggleMap } from './MapModel.js';
import { toggleSkillAutoCast, holdManualCast } from './ManualAutoCast.js';
import { cancelSelection } from './BatchInventorySystem.js';

const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

function handleKey(game, e) {
  const k = e.key.toLowerCase();
  // Le Impostazioni coprono tutto: Esc le chiude, il resto non arriva al gioco
  if (game.settingsOpen) {
    if (k === 'escape') { game.settingsOpen = false; game.emitHud(); }
    return;
  }
  // Scrivendo in un campo i tasti non sono comandi
  if (e.target?.matches?.('input, textarea')) return;
  if (game.inMenu) return;

  if (k === 'escape') {
    if (game.dungeonSummary) closeSummary(game);
    else if (game.offlineSummary) game.closeOffline();
    else if (game.panel === 'role' && game.overlay) game.setOverlay(null);
    else if (game.panel === 'role' && game.batch) cancelSelection(game);
    else if (game.panel) game.setPanel(game.panel);
    else game.togglePause();
    return;
  }
  if (k === 'p') { game.togglePause(); return; }
  if (game.paused) return;

  // Alt + 1..5 accende o spegne l'Auto-Cast della skill, senza lanciarla
  const autoSlot = e.altKey ? /^Digit([1-5])$/.exec(e.code)?.[1] : null;
  if (autoSlot) {
    e.preventDefault();
    if (!e.repeat) toggleSkillAutoCast(game, Number(autoSlot) - 1);
    return;
  }

  if (MOVE_KEYS.includes(k)) {
    e.preventDefault();
    game.keys[k] = true;
    holdAuto(game);
    return;
  }
  if (k === ' ' || k === 'shift') {
    e.preventDefault();
    if (!e.repeat) pushCommand(game, 'dodge', dodgeDirection(game));
    return;
  }
  if (e.repeat) return;
  if (k === 'f') toggleAuto(game);
  else if (k === 'e') interactNearby(game);
  else if (k === 'h') pushCommand(game, 'mount');
  else if (k === 'q' || k === 't') {
    holdManualCast(game);
    pushCommand(game, 'combo', { index: k === 'q' ? 0 : 1 });
  }
  else if (k === 'c') game.setPanel('role');
  else if (k === 'j') game.setPanel('quest');
  else if (k === 'g') game.setPanel('dungeon');
  else if (k === 'm') toggleMap(game, 'zone');
  else if (k === 'n') toggleMap(game, 'travel');
  else if (k === 'u') { game.sound.toggleMute(); game.emitHud(); }
  else {
    // Con Shift premuto il tasto numerico diventa un simbolo: vale il tasto fisico
    const digit = /^Digit([1-5])$/.exec(e.code || '')?.[1];
    const number = /^[1-5]$/.test(k) ? k : digit;
    const skill = number && getSkills(game)[Number(number) - 1];
    if (skill) {
      holdManualCast(game);
      pushCommand(game, 'cast', { skillId: skill.id });
    }
  }
}

// Clic sul mondo: nemico, drop o NPC. Il movimento libero è solo da tastiera o AFK
function handleWorldClick(game, canvas, e) {
  if (game.isBlocked() || game.hero.dead) return;
  const x = e.clientX + game.camera.x - canvas.width / 2;
  const y = e.clientY + game.camera.y - canvas.height / 2;
  orderAt(game, x, y);
}

// `away()`: la lobby o la partita co-op sono in primo piano, il gioco locale non riceve nulla
export function bindInputs(game, canvas, away = () => false) {
  window.addEventListener('keydown', (e) => {
    game.sound.unlock();
    if (away() && !e.target?.matches?.('input, textarea')) return;
    handleKey(game, e);
  });
  window.addEventListener('keyup', (e) => { game.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { game.keys = {}; });

  canvas.addEventListener('pointerdown', (e) => {
    game.sound.unlock();
    if (e.button === 0 && !away()) handleWorldClick(game, canvas, e);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // La schivata senza WASD va verso il cursore
  window.addEventListener('pointermove', (e) => { game.aim = { x: e.clientX - canvas.width / 2, y: e.clientY - canvas.height / 2 }; });
  // Clic destro su una skill: Auto-Cast al posto del menu del browser
  document.getElementById('skill-bar')?.addEventListener('contextmenu', (e) => {
    const slot = e.target.closest('[data-slot]');
    if (!slot || away()) return;
    e.preventDefault();
    toggleSkillAutoCast(game, Number(slot.dataset.slot));
  });

  // Scheda nascosta: la simulazione si ferma, al ritorno valgono le ricompense offline
  let hiddenAt = null;
  window.addEventListener('beforeunload', () => { if (hiddenAt === null && !game.inMenu) saveGame(game); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      game.keys = {};
      if (!game.inMenu) saveGame(game);
      hiddenAt = Date.now();
      return;
    }
    if (game.started && !away() && hiddenAt !== null) applyOfflineRewards(game, hiddenAt);
    hiddenAt = null;
  });
}
