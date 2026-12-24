import { $, setHtml, setText, show } from './dom.js';
import { RELICS, RELIC_RARITIES, RELIC_TAGS } from '../data/config.js';
import { showBanner } from './Banner.js';
import { renderToasts } from './Toast.js';
import { renderMapPanel } from './MapPanel.js';
import { renderDungeonPanel } from './DungeonPanel.js';
import { renderDungeonHud } from './DungeonHud.js';
import { renderItemCompare } from './ItemCompare.js';
import { renderStatsPopup } from './StatsPopup.js';

let lastBannerSeq = 0;

function renderRelicDraft(game) {
  const draft = game.relicDraft;
  show($('relic-overlay'), Boolean(draft) && !game.inMenu);
  if (!draft) return;
  const rerolls = game.prog.rerolls;

  setHtml($('relic-modal'), `${draft.map((r) => r.id).join(',')}|${rerolls}`, () => {
    const cards = draft.map((r, i) => {
      const rar = RELIC_RARITIES[r.rarity];
      const tags = r.tags.map((t) => `<span class="tag" style="--tag:${RELIC_TAGS[t].color}">${RELIC_TAGS[t].label}</span>`).join('');
      return `
        <button class="relic-card" style="--rar:${rar.color}" data-action="pick" data-arg="${r.id}">
          <span class="keycap">${i + 1}</span>
          <small>${rar.label}</small>
          <strong>${r.name}</strong>
          <p>${r.desc}</p>
          <div>${tags}</div>
        </button>`;
    }).join('');
    const reroll = rerolls > 0 ? `<button class="game-btn btn-gold" data-action="reroll">RILANCIA [R] (${rerolls})</button>` : '';
    return `<h2>SCEGLI UN ARTEFATTO</h2><div class="relic-cards">${cards}</div>${reroll}`;
  });
}

function renderRelicStrip(game) {
  const { relics } = game.prog;
  const transforms = game.prog.getActiveTransformations();
  const pending = game.relicDraft ? 0 : game.pendingDrafts;
  show($('relic-strip'), relics.length > 0 || pending > 0);
  setHtml($('relic-strip'), `${relics.join(',')}|${pending}`, () => {
    const items = relics.map((id) => {
      const r = RELICS[id];
      return `<span class="relic-chip" style="--rar:${RELIC_RARITIES[r.rarity].color}" title="${r.desc}">${r.name}</span>`;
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

export function renderPanels(game) {
  show($('menu-overlay'), game.inMenu);
  show($('btn-continue'), game.hasSave);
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
