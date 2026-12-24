import './ui/styles/base.css';
import './ui/styles/hud.css';
import './ui/styles/modals.css';
import './ui/styles/role.css';
import './ui/styles/endgame.css';
import { Game } from './game/Game.js';
import { Renderer } from './game/Renderer.js';
import { Sound } from './game/Sound.js';
import { bindInputs } from './game/InputSystem.js';
import { toggleAuto } from './game/AutoPilot.js';
import { castSkill, upgradeSkill } from './game/SkillSystem.js';
import { equipItem, unequipItem, sellItem, salvageItem, toggleAutoSalvage } from './game/InventorySystem.js';
import { enhanceSlot } from './game/EnhanceSystem.js';
import { learnTalent, resetTalents } from './game/TalentSystem.js';
import { openRelicDraft, pickRelic, rerollRelicDraft } from './game/RelicSystem.js';
import { saveGame } from './game/SaveSystem.js';
import { learnStar, resetStars } from './game/ParagonSystem.js';
import { startReforge, resolveReforge } from './game/ReforgeSystem.js';
import { enterDungeon, abandonDungeon } from './game/DungeonSystem.js';
import { selectDungeonTier } from './ui/DungeonPanel.js';
import { $ } from './ui/dom.js';
import { UI_SVGS } from './ui/icons.js';
import { renderHeroHud } from './ui/HeroHud.js';
import { renderSkillHud } from './ui/SkillHud.js';
import { renderQuestHud, selectQuestTab } from './ui/QuestHud.js';
import { renderRoleModal, selectItem, selectTab } from './ui/RoleModal.js';
import { renderMenuBar } from './ui/MenuBar.js';
import { renderPanels } from './ui/Panels.js';

const canvas = $('game-canvas');
const renderer = new Renderer(canvas, $('minimap'));
let ready = false;

function updateHud(game) {
  if (!ready) return;
  renderHeroHud(game);
  renderSkillHud(game);
  renderQuestHud(game);
  renderRoleModal(game);
  renderMenuBar(game);
  renderPanels(game);
}

const game = new Game({
  sound: new Sound(),
  onHudUpdate: updateHud,
  onWorldChange: () => renderer.invalidateWorldCache(),
});
ready = true;

const ACTIONS = {
  continue: () => game.startFromMenu(true),
  new: () => {
    if (!game.hasSave || confirm('Iniziare una nuova partita cancellando il salvataggio?')) game.startFromMenu(false);
  },
  resume: () => game.togglePause(false),
  pause: () => game.togglePause(),
  save: () => { saveGame(game); game.emitHud(); },
  menu: () => game.returnToMenu(),
  mute: () => { game.sound.toggleMute(); game.emitHud(); },
  battle: () => { game.panel = null; game.emitHud(); },
  role: () => game.setPanel('role'),
  quest: () => game.setPanel('quest'),
  auto: () => toggleAuto(game),
  cast: (id) => castSkill(game, id),
  upgrade: (id) => upgradeSkill(game, id),
  select: (uid) => { selectItem(Number(uid)); game.emitHud(); },
  equip: (uid) => equipItem(game, Number(uid)),
  unequip: (slot) => unequipItem(game, slot),
  sell: (uid) => sellItem(game, Number(uid)),
  salvage: (uid) => salvageItem(game, Number(uid)),
  autosalvage: (rarity) => toggleAutoSalvage(game, rarity),
  tab: (id) => { selectTab(id); game.emitHud(); },
  enhance: (slot) => enhanceSlot(game, slot),
  learn: (id) => learnTalent(game, id),
  respec: () => resetTalents(game),
  draft: () => openRelicDraft(game),
  pick: (id) => pickRelic(game, id),
  reroll: () => rerollRelicDraft(game),
  offline: () => game.closeOffline(),
  star: (id) => learnStar(game, id),
  starreset: () => resetStars(game),
  reforge: (arg) => startReforge(game, ...arg.split(':').map(Number)),
  rkeep: (uid) => resolveReforge(game, Number(uid), true),
  rdiscard: (uid) => resolveReforge(game, Number(uid), false),
  qtab: (id) => { selectQuestTab(id); game.emitHud(); },
  dungeon: () => game.setPanel('dungeon'),
  dtier: (tier) => { selectDungeonTier(Number(tier)); game.emitHud(); },
  denter: (tier) => enterDungeon(game, Number(tier)),
  dquit: () => abandonDungeon(game),
};

$('hud').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  ACTIONS[btn.dataset.action]?.(btn.dataset.arg);
  btn.blur();
});

bindInputs(game, canvas);
window.addEventListener('resize', () => renderer.resize());
$('btn-pause').innerHTML = UI_SVGS.pause;
game.emitHud();

let lastTime = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  game.update(dt);
  renderer.render(game);
}
requestAnimationFrame(loop);
