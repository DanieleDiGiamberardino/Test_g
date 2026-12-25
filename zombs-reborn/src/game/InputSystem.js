import { castSkill, getSkills } from './SkillSystem.js';
import { toggleAuto, holdAuto } from './AutoPilot.js';
import { pickRelic, rerollRelicDraft } from './RelicSystem.js';
import { saveGame } from './SaveSystem.js';
import { orderAt } from './InteractionSystem.js';
import { applyOfflineRewards } from './OfflineSystem.js';
import { toggleMap } from './MapModel.js';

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

  if (game.relicDraft) {
    const pick = game.relicDraft[Number(k) - 1];
    if (pick) pickRelic(game, pick.id);
    else if (k === 'r') rerollRelicDraft(game);
    return;
  }
  if (k === 'escape') {
    if (game.offlineSummary) game.closeOffline();
    else if (game.panel === 'role' && game.overlay) game.setOverlay(null);
    else if (game.panel) game.setPanel(game.panel);
    else game.togglePause();
    return;
  }
  if (k === 'p') { game.togglePause(); return; }
  if (game.paused) return;

  if (MOVE_KEYS.includes(k)) {
    e.preventDefault();
    game.keys[k] = true;
    holdAuto(game);
    return;
  }
  if (e.repeat) return;
  if (k === 'f') toggleAuto(game);
  else if (k === 'c') game.setPanel('role');
  else if (k === 'j') game.setPanel('quest');
  else if (k === 'g') game.setPanel('dungeon');
  else if (k === 'm') toggleMap(game, 'zone');
  else if (k === 'n') toggleMap(game, 'travel');
  else if (k === 'u') { game.sound.toggleMute(); game.emitHud(); }
  else {
    const skill = getSkills(game).find((s) => s.key === k);
    if (skill) castSkill(game, skill.id);
  }
}

// Clic sul mondo: nemico, drop o NPC. Il movimento libero è solo da tastiera o AFK
function handleWorldClick(game, canvas, e) {
  if (game.isBlocked() || game.hero.dead) return;
  const x = e.clientX + game.camera.x - canvas.width / 2;
  const y = e.clientY + game.camera.y - canvas.height / 2;
  orderAt(game, x, y);
}

export function bindInputs(game, canvas) {
  window.addEventListener('keydown', (e) => {
    game.sound.unlock();
    handleKey(game, e);
  });
  window.addEventListener('keyup', (e) => { game.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { game.keys = {}; });

  canvas.addEventListener('pointerdown', (e) => {
    game.sound.unlock();
    if (e.button === 0) handleWorldClick(game, canvas, e);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Scheda nascosta: la simulazione si ferma, al ritorno valgono le ricompense offline
  let hiddenAt = null;
  window.addEventListener('beforeunload', () => { if (hiddenAt === null) saveGame(game); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      game.keys = {};
      saveGame(game);
      hiddenAt = Date.now();
      return;
    }
    if (game.started && hiddenAt !== null) applyOfflineRewards(game, hiddenAt);
    hiddenAt = null;
  });
}
