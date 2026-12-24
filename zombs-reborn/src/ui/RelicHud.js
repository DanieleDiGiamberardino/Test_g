import { RELICS, RELIC_RARITIES, RELIC_TAGS } from '../data/relics.js';
import { dom } from './dom.js';

let relicDraftSig = '';
let relicHudSig = '';
let inspectedRelicId = null;

export function hasInspectedRelic() {
  return Boolean(inspectedRelicId);
}

export function clearInspectedRelic() {
  inspectedRelicId = null;
}

export function toggleInspectedRelic(id) {
  inspectedRelicId = inspectedRelicId === id ? null : id;
}

function getRelicEmblemSvg(relic, color) {
  const tag = relic?.tags?.[0] || 'arcane';
  const icons = {
    blood: `<path d="M16 4 C16 4 7 14 7 20 a9 9 0 0 0 18 0 C25 14 16 4 16 4 Z" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.2"/><path d="M12.5 19.5 a3.5 3.5 0 0 0 3.5 3.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>`,
    forge: `<polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="2.2"/><path d="M10 17 h12 l-2 5 h-8 z M12 12 h8 v5 h-8 z" fill="${color}"/>`,
    powder: `<polygon points="16,3 19.5,11.5 28.5,12 21.5,18 24,27 16,22 8,27 10.5,18 3.5,12 12.5,11.5" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2"/>`,
    arcane: `<circle cx="16" cy="16" r="11" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2"/><polygon points="16,7 22,16 16,25 10,16" fill="none" stroke="${color}" stroke-width="2"/><circle cx="16" cy="16" r="2.8" fill="#fff"/>`,
    greed: `<polygon points="16,4 27,16 16,28 5,16" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.2"/><circle cx="16" cy="16" r="4" fill="${color}"/>`,
  };
  return `<svg viewBox="0 0 32 32" class="relic-emblem-svg">${icons[tag] || icons.arcane}</svg>`;
}

function highlightRelicDesc(text) {
  return String(text || '').replace(
    /([+-]?\d+(?:[.,]\d+)?%?(?:\s?(?:HP|XP|Oro|G|Re-roll))?)/gi,
    '<strong class="relic-num">$1</strong>'
  );
}

export function renderRelicDraft(hud) {
  if (!hud.relicDraft) {
    dom.relicOverlay.classList.add('hidden');
    relicDraftSig = '';
    return;
  }

  dom.relicOverlay.classList.remove('hidden');
  const rerolls = hud.rerolls || 0;
  const owned = hud.relics || [];
  const rSig = `${hud.relicDraft.map((r) => r.id).join(',')}|${rerolls}|${owned.length}`;
  if (rSig === relicDraftSig) return;
  relicDraftSig = rSig;

  const tagCounts = {};
  for (const id of owned) {
    const def = RELICS[id];
    if (!def?.tags) continue;
    for (const t of def.tags) tagCounts[t] = (tagCounts[t] || 0) + 1;
  }

  const cards = hud.relicDraft
    .map((r, idx) => {
      const rar = RELIC_RARITIES[r.rarity];
      let completesTransform = false;
      const tagsHtml = (r.tags || [])
        .map((tId) => {
          const t = RELIC_TAGS[tId];
          if (!t) return '';
          const cur = tagCounts[tId] || 0;
          const next = cur + 1;
          if (cur < 3 && next >= 3) completesTransform = true;
          return `<span class="altar-tag ${next >= 3 ? 'synergy-hit' : ''}" style="--tag-col:${t.color}">${t.label} <b>${cur}→${Math.min(next, 3)}/3</b></span>`;
        })
        .join('');

      return `
        <button type="button" class="altar-card ${completesTransform ? 'is-transform' : ''}" style="--rar:${rar.color};--i:${idx}" data-pick-relic="${r.id}">
          <span class="altar-key">${idx + 1}</span>
          ${completesTransform ? '<span class="altar-trans-flag">★ TRASFORMAZIONE</span>' : ''}
          <div class="altar-crest">
            <div class="altar-halo"></div>
            ${getRelicEmblemSvg(r, rar.color)}
          </div>
          <div class="altar-rarity">${rar.label}</div>
          <div class="altar-name">${r.name}</div>
          <div class="altar-divider"></div>
          <p class="altar-desc">${highlightRelicDesc(r.desc)}</p>
          ${tagsHtml ? `<div class="altar-tags">${tagsHtml}</div>` : ''}
          <span class="altar-cta">CLICCA O PREMI [${idx + 1}]</span>
        </button>`;
    })
    .join('');

  const rerollBar = rerolls > 0
    ? `<div class="altar-footer">
         <button type="button" class="altar-reroll-btn" data-reroll-relic="1">
           <span>🎲 RILANCIA OFFERTE</span>
           <span class="keycap">R</span>
           <strong>${rerolls}</strong>
         </button>
       </div>`
    : '';

  dom.relicModal.innerHTML = `
    <div class="altar-header">
      <div class="altar-eyebrow">ALBA SULLA FORTEZZA</div>
      <h2 class="altar-title">SCEGLI UN ARTEFATTO</h2>
    </div>
    <div class="altar-cards">${cards}</div>
    ${rerollBar}`;
}

export function renderRelicHud(hud) {
  const relics = hud.relics || [];
  const transforms = hud.transformations || [];
  const rerolls = hud.rerolls || 0;

  if (relics.length === 0 && rerolls === 0) {
    dom.relicHud.classList.add('hidden');
    inspectedRelicId = null;
    relicHudSig = '';
    return;
  }

  if (inspectedRelicId && !relics.includes(inspectedRelicId)) {
    inspectedRelicId = null;
  }

  dom.relicHud.classList.remove('hidden');
  const sig = `${relics.join(',')}|${transforms.map((t) => t.id).join(',')}|${rerolls}|${inspectedRelicId || ''}`;
  if (sig === relicHudSig) return;
  relicHudSig = sig;

  const tagCounts = {};
  for (const id of relics) {
    const def = RELICS[id];
    if (!def?.tags) continue;
    for (const tag of def.tags) tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  }

  const tagsHtml = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([tagId, count]) => {
      const t = RELIC_TAGS[tagId];
      if (!t) return '';
      return `<span class="relic-tag-pill ${count >= 3 ? 'complete' : ''}" style="--tag-col:${t.color}">${t.label} <b>${Math.min(count, 3)}/3</b></span>`;
    })
    .join('');

  const transHtml = transforms
    .map((tr) => `<div class="relic-trans-pill">★ ${tr.name.toUpperCase()}</div>`)
    .join('');

  const socketsHtml = relics
    .map((id) => {
      const r = RELICS[id];
      if (!r) return '';
      const rar = RELIC_RARITIES[r.rarity];
      const active = inspectedRelicId === id ? 'selected' : '';
      return `
        <button type="button" class="relic-socket ${active}" style="--r-col:${rar.color}" data-inspect-relic="${id}" aria-label="${r.name}">
          ${getRelicEmblemSvg(r, rar.color)}
        </button>`;
    })
    .join('');

  let popoverHtml = '';
  if (inspectedRelicId && RELICS[inspectedRelicId]) {
    const r = RELICS[inspectedRelicId];
    const rar = RELIC_RARITIES[r.rarity];
    const pTags = (r.tags || [])
      .map((tId) => {
        const t = RELIC_TAGS[tId];
        return t ? `<span class="relic-tag-pill" style="--tag-col:${t.color}">${t.label} ${Math.min(tagCounts[tId] || 0, 3)}/3</span>` : '';
      })
      .join('');
    popoverHtml = `
      <div class="relic-popover" style="--r-col:${rar.color}">
        <div class="relic-pop-head">
          <div class="relic-pop-icon">${getRelicEmblemSvg(r, rar.color)}</div>
          <div class="relic-pop-meta">
            <span class="relic-pop-rar" style="color:${rar.color}">${rar.label}</span>
            <strong>${r.name}</strong>
          </div>
          <button type="button" class="insp-close" data-close-relic-pop="1">✕</button>
        </div>
        <p class="relic-pop-desc">${highlightRelicDesc(r.desc)}</p>
        ${pTags ? `<div class="relic-tag-row">${pTags}</div>` : ''}
      </div>`;
  }

  dom.relicHud.innerHTML = `
    ${popoverHtml}
    <div class="relic-hud-head">
      <span class="box-title">ARTEFATTI (${relics.length})</span>
      ${rerolls > 0 ? `<span class="relic-reroll-pill">🎲 ${rerolls}</span>` : ''}
    </div>
    ${transHtml ? `<div class="relic-trans-list">${transHtml}</div>` : ''}
    ${tagsHtml ? `<div class="relic-tag-row">${tagsHtml}</div>` : ''}
    <div class="relic-sockets">${socketsHtml}</div>`;
}