import { $, setHtml, setText, show } from './dom.js';
import { renderStashPanel } from './StashPanel.js';
import { getDifficulty } from '../game/DifficultySystem.js';
import { RELICS, RELIC_RARITIES } from '../data/config.js';
import { showBanner } from './Banner.js';
import { renderLobby } from './lobby/Lobby.js';
import { renderSettings } from './settings/SettingsPanel.js';
import { renderToasts } from './Toast.js';
import { renderMapPanel } from './MapPanel.js';
import { renderDungeonPanel } from './DungeonPanel.js';
import { renderDungeonHud } from './DungeonHud.js';
import { renderItemCompare } from './ItemCompare.js';
import { renderStatsPopup } from './StatsPopup.js';
import { relicDraftHtml } from './RelicCards.js';
import { relicIcon, difficultyIcon } from './icons.js';

let lastBannerSeq = 0;

function renderRelicDraft(game) {
  const draft = game.relicDraft;
  show($('relic-overlay'), Boolean(draft) && !game.inMenu);
  if (!draft) return;
  const rerolls = game.prog.rerolls;

  setHtml($('relic-modal'), `${draft.map((r) => r.id).join(',')}|${rerolls}`, () => relicDraftHtml(draft, rerolls));
}

function renderRelicStrip(game) {
  const { relics } = game.prog;
  const transforms = game.prog.getActiveTransformations();
  const pending = game.relicDraft ? 0 : game.pendingDrafts;
  show($('relic-strip'), relics.length > 0 || pending > 0);
  setHtml($('relic-strip'), `${relics.join(',')}|${pending}`, () => {
    const items = relics.map((id) => {
      const r = RELICS[id];
      return `<span class="relic-chip" style="--rar:${RELIC_RARITIES[r.rarity].color}" title="${r.desc}">${relicIcon(id)}${r.name}</span>`;
    }).join('');
    const trans = transforms.map((t) => `<span class="relic-chip trans" title="${t.desc}">★ ${t.name}</span>`).join('');
    const button = pending > 0 ? `<button class="game-btn btn-gold pulse" data-action="draft">ARTEFATTO DA SCEGLIERE (${pending})</button>` : '';
    return `${button}${trans}${items}`;
  });
}

function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function renderOffline(game) {
  const r = game.offlineSummary;
  show($('offline-overlay'), Boolean(r) && !game.inMenu && !game.relicDraft);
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
  renderRelicDraft(game);
  renderRelicStrip(game);
  renderOffline(game);
  renderToasts(game);
  renderDungeonPanel(game);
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
