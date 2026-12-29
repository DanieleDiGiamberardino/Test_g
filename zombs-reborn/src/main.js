import './ui/styles/forge/fonts.css';
import './ui/styles/forge/tokens.css';
import './ui/styles/theme.css';
import './ui/styles/base.css';
import './ui/styles/modals.css';
import './ui/styles/settings.css';
import './ui/styles/coop.css';
import './ui/styles/drag.css';
import './ui/styles/forge/surfaces.css';
import './ui/styles/forge/controls.css';
import './ui/styles/forge/parts.css';
import './ui/styles/forge/sockets.css';
import './ui/styles/shell/difficulty.css';
import './ui/styles/shell/title.css';
import './ui/styles/shell/create.css';
import './ui/styles/shell/room.css';
import './ui/styles/hud/unit.css';
import './ui/styles/hud/dock.css';
import './ui/styles/hud/orbs.css';
import './ui/styles/hud/minimap.css';
import './ui/styles/hud/tracker.css';
import './ui/styles/hud/party.css';
import './ui/styles/hud/boss.css';
import './ui/styles/hud/notices.css';
import './ui/styles/modals/window.css';
import './ui/styles/modals/sheet.css';
import './ui/styles/modals/bag.css';
import './ui/styles/modals/card.css';
import './ui/styles/modals/tooltip.css';
import './ui/styles/modals/skills.css';
import './ui/styles/modals/talents.css';
import './ui/styles/modals/enhance.css';
import './ui/styles/modals/stars.css';
import './ui/styles/modals/wardrobe.css';
import './ui/styles/modals/stash.css';
import './ui/styles/modals/camp.css';
import './ui/styles/modals/journal.css';
import './ui/styles/modals/map.css';
import './ui/styles/modals/expedition.css';
import './ui/styles/modals/summary.css';
import { Game } from './game/Game.js';
import { advance } from './game/FixedStep.js';
import { Renderer } from './game/Renderer.js';
import { Sound } from './game/Sound.js';
import { bindInputs } from './game/InputSystem.js';
import { toggleAuto } from './game/AutoPilot.js';
import {
  equipItem, unequipItem, recycleItem, toggleLock, toggleAutoSalvage,
} from './game/InventorySystem.js';
import { savePreset, applyPreset } from './game/PresetSystem.js';
import { enhanceSlot } from './game/EnhanceSystem.js';
import { buildActions } from './ui/buildActions.js';
import { loadoutActions } from './ui/loadoutActions.js';
import { skillTooltip } from './ui/SkillTooltip.js';
import { itemTooltip } from './ui/ItemTooltip.js';
import { bindTooltips, registerTooltip, refreshTooltip } from './ui/Tooltip.js';
import { talentTooltip } from './ui/role/TalentTooltip.js';
import { renderBuffHud, buffTooltip } from './ui/BuffHud.js';
import { upgradeRelic } from './game/RelicSystem.js';
import { saveGame } from './game/SaveSystem.js';
import { learnStar, resetStars } from './game/ParagonSystem.js';
import { startReforge, resolveReforge } from './game/ReforgeSystem.js';
import { teleportToPortal } from './game/PortalSystem.js';
import { setDifficulty, toggleSyncMax } from './game/DifficultySystem.js';
import { depositItem, withdrawItem, canOpenStash } from './game/StashSystem.js';
import { selectStashItem } from './ui/StashPanel.js';
import { toggleMap } from './game/MapModel.js';
import { enterDungeon, abandonDungeon, toggleRepeat } from './game/DungeonSystem.js';
import { selectDungeonMode, selectExpedition, selectSetPiece } from './ui/DungeonPanel.js';
import { $ } from './ui/dom.js';
import { fitMinimap } from './ui/minimapSize.js';
import { installForge } from './ui/forge/art.js';
import { UI_SVGS, ICON_DEFS } from './ui/icons.js';
import { renderHeroHud } from './ui/HeroHud.js';
import { renderSurvivalHud, survivalTooltip } from './ui/SurvivalHud.js';
import { renderSkillHud } from './ui/SkillHud.js';
import { renderMountHud } from './ui/MountHud.js';
import { renderComboHud } from './ui/ComboHud.js';
import { pushCommand } from './game/CommandQueue.js';
import { renderDodgeHud } from './ui/DodgeHud.js';
import { renderThreatHud } from './ui/ThreatHud.js';
import { renderLootFeed } from './ui/LootFeedHud.js';
import { renderDungeonSummary } from './ui/DungeonSummaryModal.js';
import { summaryActions } from './ui/summaryActions.js';
import { renderQuestHud, selectQuestTab } from './ui/QuestHud.js';
import { renderRoleModal } from './ui/RoleModal.js';
import { renderMenuBar } from './ui/MenuBar.js';
import { renderPanels } from './ui/Panels.js';
import { toggleQuestTracker } from './ui/QuestTracker.js';
import { claimMilestone } from './game/MilestoneSystem.js';
import { claimBounty, openChest } from './game/BountySystem.js';
import { lobbyActions } from './ui/lobby/lobbyActions.js';
import { animatePreviews } from './ui/previews.js';
import { settingsActions } from './ui/settings/settingsActions.js';
import { renderDummyPanel } from './ui/DummyPanel.js';
import { setDummyMode, togglePractice, resetMeter } from './game/DummySystem.js';
import { getCapacity } from './game/StaggerSystem.js';
import { campActions } from './ui/camp/campActions.js';
import { bagActions } from './ui/bagActions.js';
import { wardrobeActions } from './ui/role/wardrobeActions.js';
import { bindDragDrop } from './ui/dragDrop.js';
import { createCoop } from './ui/coop/coopController.js';
import { lobbyCoopActions, playCoopActions } from './ui/coop/coopActions.js';
import { bindCoopInput } from './ui/coop/coopInput.js';
import { renderCoopHud } from './ui/coop/CoopHud.js';

// Gradienti delle icone: una copia sola, prima di qualsiasi ridisegno
document.body.insertAdjacentHTML('afterbegin', ICON_DEFS);
installForge();

const canvas = $('game-canvas');
const renderer = new Renderer(canvas, $('minimap'));
let ready = false;

function updateHud(game) {
  if (!ready) return;
  renderHeroHud(game);
  renderSurvivalHud(game);
  renderSkillHud(game);
  renderMountHud(game);
  renderComboHud(game);
  renderDodgeHud(game);
  renderBuffHud(game);
  renderThreatHud(game);
  renderDummyPanel(game, getCapacity);
  renderQuestHud(game);
  renderRoleModal(game);
  renderMenuBar(game);
  renderPanels(game);
  renderLootFeed(game);
  renderDungeonSummary(game);
  renderCoopHud(game);
  refreshTooltip();
}

const game = new Game({
  sound: new Sound(),
  onHudUpdate: updateHud,
  onWorldChange: () => renderer.invalidateWorldCache(),
});
ready = true;
game.survivalOn = true;
game.zoneEventsOn = true;
game.fogOn = true;

const ACTIONS = {
  ...lobbyActions(game),
  ...settingsActions(game),
  ...bagActions(game),
  ...wardrobeActions(game),
  ...summaryActions(game),
  ...buildActions(game, (name, arg) => actionFor(name)?.(arg)),
  ...loadoutActions(game),
  ...campActions(game),
  dummymode: (mode) => setDummyMode(game, mode),
  dummypractice: () => togglePractice(game),
  dummyreset: () => resetMeter(game),
  resume: () => game.togglePause(false),
  pause: () => game.togglePause(),
  save: () => { saveGame(game); game.emitHud(); },
  menu: () => game.returnToMenu(),
  mute: () => { game.sound.toggleMute(); game.emitHud(); },
  battle: () => { game.panel = null; game.emitHud(); },
  role: () => game.setPanel('role'),
  quest: () => game.setPanel('quest'),
  qtoggle: () => { toggleQuestTracker(); game.emitHud(); },
  auto: () => toggleAuto(game),
  mount: () => pushCommand(game, 'mount'),
  combo: (i) => pushCommand(game, 'combo', { index: Number(i) }),
  closeoverlay: () => game.setOverlay(null),
  stats: () => game.setOverlay({ type: 'stats', stat: null }),
  stat: (stat) => game.setOverlay({ type: 'stats', stat }),
  lock: (uid) => toggleLock(game, Number(uid)),
  psave: (i) => savePreset(game, Number(i)),
  papply: (i) => applyPreset(game, Number(i)),
  equip: (uid) => { equipItem(game, Number(uid)); game.setOverlay(null); },
  unequip: (slot) => unequipItem(game, slot),
  recycle: (uid) => { recycleItem(game, Number(uid)); game.setOverlay(null); },
  autosalvage: (rarity) => toggleAutoSalvage(game, rarity),
  enhance: (slot) => enhanceSlot(game, slot),
  relicup: (uid) => upgradeRelic(game, Number(uid)),
  offline: () => game.closeOffline(),
  star: (id) => learnStar(game, id),
  starreset: () => resetStars(game),
  reforge: (arg) => startReforge(game, ...arg.split(':').map(Number)),
  rkeep: (uid) => resolveReforge(game, Number(uid), true),
  rdiscard: (uid) => resolveReforge(game, Number(uid), false),
  qtab: (id) => { selectQuestTab(id); game.emitHud(); },
  bounties: () => { selectQuestTab('bounties'); if (game.panel !== 'quest') game.setPanel('quest'); else game.emitHud(); },
  claimm: (id) => claimMilestone(game, id),
  claimb: (id) => claimBounty(game, id),
  chest: (id) => openChest(game, id),
  dungeon: () => game.setPanel('dungeon'),
  map: () => toggleMap(game, 'zone'),
  mtab: (tab) => { game.mapTab = tab; game.emitHud(); },
  travel: (id) => teleportToPortal(game, id),
  diff: (id) => setDifficulty(game, id),
  syncmax: () => toggleSyncMax(game),
  stash: () => { if (canOpenStash(game)) game.setPanel('stash'); },
  stsel: (arg) => { selectStashItem(arg); game.emitHud(); },
  stput: (uid) => depositItem(game, Number(uid)),
  sttake: (id) => withdrawItem(game, id),
  dtab: (id) => { selectDungeonMode(id); game.emitHud(); },
  dsel: (id) => { selectExpedition(id); game.emitHud(); },
  dpiece: (slot) => { selectSetPiece(slot); game.emitHud(); },
  drepeat: () => toggleRepeat(game),
  denter: (id) => enterDungeon(game, id),
  dquit: () => abandonDungeon(game),
};

const coop = createCoop({ profile: game, updateHud, onWorldChange: () => renderer.invalidateWorldCache() });
const COOP_LOBBY = lobbyCoopActions(coop);
const COOP_PLAY = playCoopActions(coop, ACTIONS);
// In partita valgono solo le azioni co-op; la lobby usa le sue in ogni caso
const actionFor = (name) => (coop.playing() ? COOP_PLAY[name] : COOP_LOBBY[name] || ACTIONS[name]);

$('hud').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  actionFor(btn.dataset.action)?.(btn.dataset.arg);
  btn.blur();
});

bindDragDrop({
  game: () => (coop.playing() ? coop.session.view : game),
  dispatch: (name, arg) => {
    game.sound.unlock();
    actionFor(name)?.(arg);
  },
});

registerTooltip('talent', talentTooltip);
registerTooltip('buff', buffTooltip);
registerTooltip('skill', skillTooltip);
registerTooltip('item', itemTooltip);
registerTooltip('survival', survivalTooltip);
bindTooltips(game);
bindInputs(game, canvas, () => coop.ui.open);
bindCoopInput(coop, canvas, COOP_PLAY);
fitMinimap(renderer);
window.addEventListener('resize', () => { renderer.resize(); fitMinimap(renderer); });
$('btn-pause').innerHTML = UI_SVGS.pause;
$('minimap-expand').innerHTML = UI_SVGS.expand;
game.emitHud();

let lastTime = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = (now - lastTime) / 1000;
  lastTime = now;
  coop.loop(dt);
  const active = coop.playing() ? coop.session.view : game;
  // Con la lobby co-op aperta la partita locale resta ferma
  if (!coop.ui.open) advance(game, dt);
  renderer.render(active);
  animatePreviews(active, now / 1000, coop);
}
requestAnimationFrame(loop);

// `?room=XXXXXX`: dritti all'anteprima. Dopo un ricaricamento si rientra nella propria stanza
const invite = new URLSearchParams(window.location.search).get('room');
if (!coop.resume() && invite) coop.open(invite);
coop.render();
