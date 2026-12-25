import { $, setHtml, setText, show } from './dom.js';
import { renderStashPanel } from './StashPanel.js';
import { getDifficulty } from '../game/DifficultySystem.js';
import { showBanner } from './Banner.js';
import { renderLobby } from './lobby/Lobby.js';
import { renderSettings } from './settings/SettingsPanel.js';
import { renderToasts } from './Toast.js';
import { renderMapPanel } from './MapPanel.js';
import { renderDungeonPanel } from './DungeonPanel.js';
import { renderDungeonHud } from './DungeonHud.js';
import { renderItemCompare } from './ItemCompare.js';
import { renderStatsPopup } from './StatsPopup.js';
import { renderCampPanel } from './camp/CampPanel.js';
import { difficultyIcon } from './icons.js';

let lastBannerSeq = 0;

function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function renderOffline(game) {
  const r = game.offlineSummary;
  show($('offline-overlay'), Boolean(r) && !game.inMenu);
  if (!r) return;
  setText($('offline-time'), `Sei stato via ${formatDuration(r.seconds)}${r.capped ? ' (limite di 8 ore raggiunto)' : ''}`);
  setText($('offline-gold'), `+${r.gold}`);
  setText($('offline-xp'), `+${r.xp}`);
}

// Su Normale il badge non serve
function renderDifficultyBadge(game) {
  const el = $('difficulty-badge');
  const { id, name, color } = getDifficulty(game);
  show(el, id !== 'normal' && !game.dungeon);
  setHtml(el, id, () => `<b class="diff-ico">${difficultyIcon(id)}</b><span>${name}</span>`);
  el.style.setProperty('--diff', color);
}

export function renderPanels(game) {
  renderStashPanel(game);
  renderDifficultyBadge(game);
  renderLobby(game);
  renderSettings(game);
  show($('pause-overlay'), game.paused);
  renderOffline(game);
  renderToasts(game);
  renderDungeonPanel(game);
  renderCampPanel(game);
  renderMapPanel(game);
  renderDungeonHud(game);
  renderItemCompare(game);
  renderStatsPopup(game);

  const banner = game.lastBanner;
  if (banner && !game.inMenu && banner.seq !== lastBannerSeq) {
    lastBannerSeq = banner.seq;
    showBanner(banner);
  }
}
