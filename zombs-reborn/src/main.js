import './style.css';
import './ui/hud-polish.css';
import { Save } from './core/Save.js';
import { Game } from './game/Game.js';
import { $, dom, getDisplayName } from './ui/dom.js';
import { createHudUpdater } from './ui/StatusHud.js';
import { hasInspectedRelic, clearInspectedRelic, toggleInspectedRelic } from './ui/RelicHud.js';

let game;
const onHudUpdate = createHudUpdater(() => game);

game = new Game($('game-canvas'), $('minimap'), onHudUpdate);
game.emitHud();

dom.btnShop.addEventListener('click', () => { game.sound.unlock(); game.toggleShop(); });
dom.btnMute.addEventListener('click', () => { game.sound.unlock(); game.sound.toggleMute(); game.emitHud(); });
dom.btnNewGame.addEventListener('click', () => {
  if (confirm('Vuoi iniziare una nuova partita e cancellare la base salvata?')) game.resetGame(true);
});

dom.btnRepair.addEventListener('click', () => game.repairAllBuildings());
dom.btnUpWalls.addEventListener('click', () => game.upgradeAllOfTypes(['wall', 'door', 'trap'], 'Mura/Trappole'));
dom.btnUpMines.addEventListener('click', () => game.upgradeAllOfTypes(['mine', 'lumber', 'quarry'], 'Miniere/Farm'));
dom.btnUpTurrets.addEventListener('click', () => game.upgradeAllOfTypes(['arrow', 'cannon', 'frost'], 'Torrette'));
dom.btnSkip.addEventListener('click', () => game.skipToNight());
dom.btnRestart.addEventListener('click', () => game.resetGame(true));

dom.btnPause.addEventListener('click', () => game.togglePause());
dom.btnMenuContinue.addEventListener('click', () => game.startFromMenu(true));
dom.btnMenuNew.addEventListener('click', () => {
  if (!Save.hasSave() || confirm('Iniziare una nuova partita sovrascrivendo il salvataggio?')) game.startFromMenu(false);
});
dom.btnPauseResume.addEventListener('click', () => game.togglePause(false));
dom.btnPauseSave.addEventListener('click', () => { game.saveGame('Salvato ora'); game.emitHud(); });
dom.btnPauseMenu.addEventListener('click', () => game.returnToMenu());

dom.hotbar.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-build]');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  const id = btn.dataset.build;
  game.selectBuild(game.selectedBuild === id ? null : id);
});

dom.loadout.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.dataset.weapon) game.equipWeapon(btn.dataset.weapon);
  else if (btn.dataset.potion) game.usePotion();
});

dom.abilityBar.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.dataset.ability === 'dash') game.triggerDash();
  else if (btn.dataset.ability === 'shockwave') game.triggerShockwave();
});

dom.shopOverlay.addEventListener('mousedown', (e) => { if (e.target === dom.shopOverlay) game.toggleShop(false); });
dom.shopModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.id === 'shop-close') game.toggleShop(false);
  else if (btn.dataset.shopGear) game.buyOrUpgradeGear(btn.dataset.shopGear);
  else if (btn.dataset.shopPotion) game.buyPotion();
});

dom.relicModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.dataset.pickRelic) game.pickRelic(btn.dataset.pickRelic);
  else if (btn.dataset.rerollRelic && typeof game.rerollRelicDraft === 'function') game.rerollRelicDraft();
});

dom.inspector.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  const b = game.selectedEntity;
  if (!b) return;
  game.sound.unlock();
  if (btn.id === 'insp-close') game.selectEntity(null);
  else if (btn.id === 'insp-upgrade') game.upgradeBuilding(b);
  else if (btn.id === 'insp-up-all') game.upgradeAllOfTypes([b.id], getDisplayName(b.def));
  else if (btn.id === 'insp-repair') game.repairSingleBuilding(b);
  else if (btn.id === 'insp-sell') game.sellBuilding(b);
  else if (btn.dataset.tmode) game.setTurretTargetMode(b, btn.dataset.tmode);
});

dom.relicHud.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.closeRelicPop) {
    clearInspectedRelic();
    game.emitHud();
  } else if (btn.dataset.inspectRelic) {
    toggleInspectedRelic(btn.dataset.inspectRelic);
    game.sound.unlock();
    game.sound.playPlace();
    game.emitHud();
  }
});

window.addEventListener('mousedown', (e) => {
  if (hasInspectedRelic() && !dom.relicHud.contains(e.target)) {
    clearInspectedRelic();
    if (game) game.emitHud();
  }
});

window.addEventListener('keydown', (e) => {
  if (!game || !game.relicDraft) return;
  const k = e.key.toLowerCase();
  if (k === '1' || k === '2' || k === '3') {
    const pick = game.relicDraft[Number(k) - 1];
    if (pick) {
      game.sound.unlock();
      game.pickRelic(pick.id);
    }
  } else if (k === 'r' && typeof game.rerollRelicDraft === 'function') {
    game.sound.unlock();
    game.rerollRelicDraft();
  }
});