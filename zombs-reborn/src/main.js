import './style.css';
import './ui/hud-polish.css';
import {
  BUILDINGS,
  MAX_TIER,
  TIERS,
  TARGET_MODES,
  SHOP_ITEMS,
  POTION_CONFIG,
  HERO_ABILITIES,
  getBuildingStats,
  getUpgradeCost,
} from './data/config.js';
import { RELICS, RELIC_RARITIES, RELIC_TAGS } from './data/relics.js';
import { Save } from './core/Save.js';
import { Game } from './game/Game.js';
import { UI_SVGS, BUILDING_SVGS, getGearSvg } from './ui/icons.js';
import { showBanner } from './ui/Banner.js';

const $ = (id) => document.getElementById(id);

const dom = {
  wood: $('res-wood'),
  stone: $('res-stone'),
  gold: $('res-gold'),
  hpPlayerText: $('hp-player-text'),
  hpPlayerFill: $('hp-player-fill'),
  hpStashText: $('hp-stash-text'),
  hpStashFill: $('hp-stash-fill'),
  loadout: $('player-loadout'),
  heroLv: $('hero-lv-label'),
  heroXpText: $('hero-xp-text'),
  heroXpFill: $('hero-xp-fill'),
  abilityBar: $('ability-bar'),
  relicHud: $('relic-hud'),

  celestialHud: $('celestial-hud'),
  sunBody: $('sun-body'),
  moonBody: $('moon-body'),
  waveLabel: $('wave-label'),
  waveSub: $('wave-sub'),

  bossBar: $('boss-bar'),
  bossName: $('boss-name'),
  bossHpText: $('boss-hp-text'),
  bossHpFill: $('boss-hp-fill'),

  hotbar: $('hotbar'),
  inspector: $('inspector-panel'),
  shopOverlay: $('shop-overlay'),
  shopModal: $('shop-modal'),
  relicOverlay: $('relic-overlay'),
  relicModal: $('relic-modal'),

  saveStatus: $('save-status'),
  bestWave: $('best-wave-label'),

  menuOverlay: $('menu-overlay'),
  menuBest: $('menu-best-wave'),
  btnMenuContinue: $('btn-menu-continue'),
  btnMenuNew: $('btn-menu-new'),

  pauseOverlay: $('pause-overlay'),
  pauseWave: $('pause-wave'),
  pauseKills: $('pause-kills'),
  pauseLv: $('pause-lv'),
  btnPause: $('btn-pause'),
  btnPauseResume: $('btn-pause-resume'),
  btnPauseSave: $('btn-pause-save'),
  btnPauseMenu: $('btn-pause-menu'),

  btnShop: $('btn-shop'),
  btnMute: $('btn-mute'),
  btnNewGame: $('btn-newgame'),
  btnRepair: $('btn-repair'),
  btnUpWalls: $('btn-up-walls'),
  btnUpMines: $('btn-up-mines'),
  btnUpTurrets: $('btn-up-turrets'),
  btnSkip: $('btn-skip'),

  gameOver: $('gameover-overlay'),
  gameOverReason: $('gameover-reason'),
  statWaves: $('stat-waves'),
  statBest: $('stat-best'),
  statKills: $('stat-kills'),
  btnRestart: $('btn-restart'),

  chapterRoadmap: $('chapter-roadmap'),
  nodeDurability: $('node-durability-banner'),
};

const DISPLAY_NAMES = { arrow: 'Balestra' };
const sigs = { hotbar: '', inspector: '', loadout: '', shop: '', ability: '', relic: '', relicHud: '',roadmap: '', minedNode: '' };
let game;
let lastBannerSeq = 0;

let inspectedRelicId = null;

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

function getDisplayName(def) {
  return DISPLAY_NAMES[def.id] || def.name;
}

function formatCostPlain(cost) {
  if (!cost) return 'MAX';
  const parts = [];
  if (cost.wood > 0) parts.push(`${cost.wood}L`);
  if (cost.stone > 0) parts.push(`${cost.stone}P`);
  if (cost.gold > 0) parts.push(`${cost.gold}G`);
  return parts.length ? parts.join(' ') : 'GRATIS';
}

function renderCostPills(cost, res) {
  if (!cost) return '<span class="cost-ok gold">MAX</span>';
  const parts = [];
  if (cost.wood > 0) parts.push(`<span class="${res.wood >= cost.wood ? 'cost-ok wood' : 'cost-miss'}">${cost.wood}L</span>`);
  if (cost.stone > 0) parts.push(`<span class="${res.stone >= cost.stone ? 'cost-ok stone' : 'cost-miss'}">${cost.stone}P</span>`);
  if (cost.gold > 0) parts.push(`<span class="${res.gold >= cost.gold ? 'cost-ok gold' : 'cost-miss'}">${cost.gold}G</span>`);
  return parts.length ? parts.join(' ') : '<span class="cost-ok gold">FREE</span>';
}

// === RENDER SEZIONI HUD ===
function renderLoadout(hud) {
  const sig = `${hud.activeWeapon}|${hud.gear.pickaxe}|${hud.gear.sword}|${hud.gear.bow}|${hud.potions}|${hud.playerHp < hud.playerMaxHp}`;
  if (sig === sigs.loadout) return;
  sigs.loadout = sig;

  const weapons = ['pickaxe', 'sword', 'bow'].map((id) => {
    const lv = hud.gear[id] || 0;
    const col = lv > 0 ? SHOP_ITEMS[id].levels[lv - 1].color : '#64748b';
    return `
      <button class="loadout-slot ${hud.activeWeapon === id ? 'active' : ''}" data-weapon="${id}" ${lv <= 0 ? 'disabled' : ''} title="${SHOP_ITEMS[id].name} ${lv > 0 ? `Lv.${lv}` : '(Bloccato)'}">
        ${getGearSvg(id, col)}
        <span class="loadout-lv">${lv > 0 ? `L${lv}` : '—'}</span>
      </button>`;
  });

  const potHtml = `
    <button class="loadout-slot" data-potion="use" ${hud.potions <= 0 || hud.playerHp >= hud.playerMaxHp ? 'disabled' : ''} title="Usa Pozione [Q] (+50% HP)">
      <span class="loadout-key">Q</span>
      ${getGearSvg('potion')}
      <span class="loadout-lv">x${hud.potions}</span>
    </button>`;

  dom.loadout.innerHTML = weapons.join('') + potHtml;
}

function renderAbilities(hud) {
  const dashSec = hud.dashCd > 0 ? hud.dashCd.toFixed(1) : '0';
  const shockLocked = hud.heroLevel < HERO_ABILITIES.shockwave.unlockLevel;
  const shockSec = hud.shockwaveCd > 0 ? hud.shockwaveCd.toFixed(1) : '0';
  const sig = `${dashSec}|${shockLocked}|${shockSec}`;
  if (sig === sigs.ability) return;
  sigs.ability = sig;

  dom.abilityBar.innerHTML = `
    <button class="game-btn ability-btn ${hud.dashCd <= 0 ? 'ready' : ''}" data-ability="dash" ${hud.dashCd > 0 ? 'disabled' : ''} title="Scatto rapido con invulnerabilità [SHIFT]">
      <span>SCATTO</span>
      <span class="keycap">SHF</span>
      ${hud.dashCd > 0 ? `<span class="ability-cd">${dashSec}s</span>` : ''}
    </button>
    <button class="game-btn ability-btn ${!shockLocked && hud.shockwaveCd <= 0 ? 'ready' : ''}" data-ability="shockwave" ${shockLocked || hud.shockwaveCd > 0 ? 'disabled' : ''} title="Onda d'Urto ad area [SPAZIO]">
      <span>${shockLocked ? `LV.${HERO_ABILITIES.shockwave.unlockLevel}` : 'ONDA'}</span>
      <span class="keycap">SPC</span>
      ${!shockLocked && hud.shockwaveCd > 0 ? `<span class="ability-cd">${shockSec}s</span>` : ''}
    </button>`;
}

function buildGearChips(item, lv) {
  const chips = [];
  const cur = lv > 0 ? item.levels[lv - 1] : null;
  const next = lv < item.levels.length ? item.levels[lv] : null;

  if (item.id === 'pickaxe') {
    chips.push(`<span class="stat-chip">+${cur.yield} RIS</span>`);
    chips.push(`<span class="stat-chip">RIPARA +${cur.repairHp}</span>`);
    if (next) chips.push(`<span class="stat-chip next">→ +${next.repairHp}</span>`);
  } else if (item.id === 'sword') {
    if (cur) chips.push(`<span class="stat-chip">${cur.damage} DMG</span>`);
    if (next) chips.push(`<span class="stat-chip next">→ ${next.damage} DMG</span>`);
    chips.push(`<span class="stat-chip">PORTATA ${(cur || next).range}</span>`);
    chips.push(`<span class="stat-chip">PERF ${(cur || next).pierce}</span>`);
  } else if (item.id === 'bow') {
    if (cur) chips.push(`<span class="stat-chip">${cur.damage} DMG</span>`);
    if (next) chips.push(`<span class="stat-chip next">→ ${next.damage} DMG</span>`);
    chips.push(`<span class="stat-chip">RNG ${(cur || next).range}</span>`);
  } else if (item.id === 'armor') {
    if (cur) chips.push(`<span class="stat-chip">+${cur.bonusHp} HP • -${Math.round(cur.dmgReduce * 100)}%</span>`);
    if (next) chips.push(`<span class="stat-chip next">→ +${next.bonusHp} HP • -${Math.round(next.dmgReduce * 100)}%</span>`);
  }
  return chips.join('');
}

function renderShop(hud) {
  if (!hud.shopOpen) {
    dom.shopOverlay.classList.add('hidden');
    sigs.shop = '';
    return;
  }
  dom.shopOverlay.classList.remove('hidden');

  const sig = `${hud.resources.gold}|${hud.gear.pickaxe}|${hud.gear.sword}|${hud.gear.bow}|${hud.gear.armor}|${hud.potions}`;
  if (sig === sigs.shop) return;
  sigs.shop = sig;

  const cardsHtml = Object.values(SHOP_ITEMS)
    .map((item) => {
      const lv = hud.gear[item.id] || 0;
      const isMax = lv >= item.levels.length;
      const next = isMax ? null : item.levels[lv];
      const canBuy = next && hud.resources.gold >= next.costGold;
      const iconCol = lv > 0 ? item.levels[lv - 1].color : next.color;
      const pipsHtml = item.levels
        .map((lvlDef, idx) => `<span class="plaque-pip" style="${idx < lv ? `background:${lvlDef.color}` : ''}"></span>`)
        .join('');

      return `
        <div class="shop-plaque">
          <div class="plaque-top">
            <div class="item-pedestal" style="${lv > 0 ? `border-color:${iconCol}` : ''}">${getGearSvg(item.id, iconCol)}</div>
            <div class="plaque-info">
              <div class="plaque-name-row">
                <span class="plaque-name">${item.name.toUpperCase()}</span>
                <span class="tier-badge" style="color:${lv > 0 ? iconCol : '#9aa5b5'}">${lv > 0 ? item.levels[lv - 1].tier.toUpperCase() : 'BLOCCATO'}</span>
              </div>
              <div class="plaque-pips">${pipsHtml}</div>
              <div class="plaque-stats">${buildGearChips(item, lv)}</div>
            </div>
          </div>
          <button class="game-btn ${isMax ? 'btn-slate' : canBuy ? 'btn-green' : 'btn-slate'} shop-buy-btn" data-shop-gear="${item.id}" ${canBuy ? '' : 'disabled'}>
            ${isMax ? 'LIVELLO MASSIMO' : `${lv === 0 ? 'SBLOCCA' : `FORGIA ${next.tier.toUpperCase()}`} <span class="coin-inline">${UI_SVGS.coin}</span> ${next.costGold}`}
          </button>
        </div>`;
    })
    .join('');

  const canBuyPot = hud.potions < POTION_CONFIG.maxStack && hud.resources.gold >= POTION_CONFIG.costGold;
  const potionCardHtml = `
    <div class="shop-plaque wide">
      <div class="plaque-top">
        <div class="item-pedestal">${getGearSvg('potion')}</div>
        <div class="plaque-info">
          <div class="plaque-name-row">
            <span class="plaque-name">POZIONE CURATIVA</span>
            <span class="tier-badge" style="color:#4ade80">${hud.potions} / ${POTION_CONFIG.maxStack}</span>
          </div>
          <div class="plaque-stats">
            <span class="stat-chip">+50% SALUTE ISTANTANEA</span>
            <span class="stat-chip">TASTO RAPIDO [Q]</span>
          </div>
        </div>
      </div>
      <button class="game-btn ${canBuyPot ? 'btn-green' : 'btn-slate'} shop-buy-btn" data-shop-potion="buy" ${canBuyPot ? '' : 'disabled'}>
        ${hud.potions >= POTION_CONFIG.maxStack ? 'ZAINO PIENO' : `COMPRA <span class="coin-inline">${UI_SVGS.coin}</span> ${POTION_CONFIG.costGold}`}
      </button>
    </div>`;

  dom.shopModal.innerHTML = `
    <div class="shop-head">
      <div class="shop-title-wrap">
        <span class="btn-svg" style="width:22px;height:22px">${UI_SVGS.anvil}</span>
        <h2>FUCINA & ARMERIA</h2>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="shop-gold-pouch">${UI_SVGS.coin} ${hud.resources.gold}</span>
        <button id="shop-close" class="insp-close">✕</button>
      </div>
    </div>
    <div class="shop-body">${cardsHtml}${potionCardHtml}</div>`;
}

function renderRelicDraft(hud) {
  if (!hud.relicDraft) {
    dom.relicOverlay.classList.add('hidden');
    sigs.relic = '';
    return;
  }

  dom.relicOverlay.classList.remove('hidden');
  const rerolls = hud.rerolls || 0;
  const owned = hud.relics || [];
  const rSig = `${hud.relicDraft.map((r) => r.id).join(',')}|${rerolls}|${owned.length}`;
  if (rSig === sigs.relic) return;
  sigs.relic = rSig;

  // Conta i tag già posseduti per mostrare l'avanzamento verso le Trasformazioni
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

function renderRelicHud(hud) {
  const relics = hud.relics || [];
  const transforms = hud.transformations || [];
  const rerolls = hud.rerolls || 0;

  if (relics.length === 0 && rerolls === 0) {
    dom.relicHud.classList.add('hidden');
    inspectedRelicId = null;
    sigs.relicHud = '';
    return;
  }

  if (inspectedRelicId && !relics.includes(inspectedRelicId)) {
    inspectedRelicId = null;
  }

  dom.relicHud.classList.remove('hidden');
  const sig = `${relics.join(',')}|${transforms.map((t) => t.id).join(',')}|${rerolls}|${inspectedRelicId || ''}`;
  if (sig === sigs.relicHud) return;
  sigs.relicHud = sig;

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


function renderChapterRoadmap(hud) {
  const total = hud.wavesPerChapter || 5;
  const step = ((hud.dayNumber - 1) % total) + 1;
  const state = hud.isBossWave ? 'boss' : hud.isNight ? 'night' : 'day';
  const sig = `${hud.chapter?.id}|${step}|${state}`;
  if (sig === sigs.roadmap) return;
  sigs.roadmap = sig;

  let html = '';
  for (let i = 1; i <= total; i++) {
    const isBossNode = i === total;
    const cls = i < step ? 'done' : i === step ? `current ${state}` : 'upcoming';
    if (i > 1) {
      html += `<span class="rm-link ${i <= step ? 'done' : ''}"></span>`;
    }
    html += `<span class="rm-node ${cls} ${isBossNode ? 'is-boss' : ''}" title="${isBossNode ? 'Boss del Capitolo' : `Notte ${i} di ${total}`}">${isBossNode ? '☠' : i}</span>`;
  }
  dom.chapterRoadmap.innerHTML = html;
}

function renderMinedNodeBanner(hud) {
  const mn = hud.minedNode;
  if (!mn) {
    dom.nodeDurability.classList.add('hidden');
    sigs.minedNode = '';
    return;
  }

  dom.nodeDurability.classList.remove('hidden');
  const sig = `${mn.type}|${mn.amount}|${mn.maxAmount}`;
  if (sig === sigs.minedNode) return;
  sigs.minedNode = sig;

  const pct = Math.max(0, Math.min(100, (mn.amount / mn.maxAmount) * 100));
  const label = mn.type === 'tree' ? 'ALBERO' : 'ROCCIA';
  const stateText = mn.amount <= 0 ? 'ESAURITO' : `${mn.amount}/${mn.maxAmount}`;

  dom.nodeDurability.innerHTML = `
    <div class="nd-row">
      <span class="nd-label ${mn.type}">${label}</span>
      <strong class="nd-val">${stateText}</strong>
    </div>
    <div class="nd-track">
      <div class="nd-fill ${mn.type}" style="width:${pct.toFixed(1)}%"></div>
    </div>`;
}

function renderBuildBanner(buildId) {
  if (!buildId || !BUILDINGS[buildId]) return '';
  const def = BUILDINGS[buildId];
  const st = getBuildingStats(def, 1);
  const info = [`<span>HP ${st.maxHp}</span>`];

  if (st.turret) {
    const dps = Math.round(st.turret.damage / st.turret.fireRate);
    info.push(`<span>DMG ${st.turret.damage} (${dps}/s)</span>`, `<span>RNG ${st.turret.range}</span>`);
    if (st.turret.slow > 0) info.push(`<span>GELO -${Math.round(st.turret.slow * 100)}%</span>`);
    else if (st.turret.splash > 0) info.push(`<span>AREA ${st.turret.splash}</span>`);
  } else if (st.trapDps > 0) {
    info.push(`<span>${st.trapDps} DPS</span>`, `<span>RALLENTA 25%</span>`);
  } else if (st.goldPerSec > 0) {
    info.push(`<span>+${st.goldPerSec} ORO/s (NOTTE)</span>`);
  } else if (st.woodPerSec > 0) {
    info.push(`<span>+${st.woodPerSec} LEGNO/s (NOTTE)</span>`, `<span>VICINO AD ALBERO</span>`);
  } else if (st.stonePerSec > 0) {
    info.push(`<span>+${st.stonePerSec} PIETRA/s (NOTTE)</span>`, `<span>VICINO A ROCCIA</span>`);
  } else if (st.lightRadius > 0) {
    info.push(`<span>LUCE ${st.lightRadius}</span>`);
  } else {
    info.push(`<span>${def.desc}</span>`);
  }

  return `<div class="build-banner"><strong>${getDisplayName(def).toUpperCase()}</strong><span class="b-sep">|</span>${info.join('<span class="b-sep">•</span>')}</div>`;
}

function renderHotbar(hud) {
  const sig = [
    hud.selectedBuild,
    hud.hasStash,
    hud.resources.wood,
    hud.resources.stone,
    hud.resources.gold,
    ...Object.keys(BUILDINGS).map((id) => game.countBuildings(id)),
  ].join('|');
  if (sig === sigs.hotbar) return;
  sigs.hotbar = sig;

  const slotsHtml = Object.values(BUILDINGS)
    .map((b) => {
      const count = game.countBuildings(b.id);
      const name = getDisplayName(b);
      return `
        <button class="slot-btn ${hud.selectedBuild === b.id ? 'active' : ''}" data-build="${b.id}" ${game.canSelectBuilding(b.id) ? '' : 'disabled'} title="${name}: ${b.desc} (${count}/${b.maxCount})">
          <span class="slot-key">${b.key}</span>
          <span class="slot-count">${count}/${b.maxCount}</span>
          <span class="slot-svg">${BUILDING_SVGS[b.id] || ''}</span>
          <span class="slot-name">${name}</span>
          <div class="cost-pills">${renderCostPills(b.cost, hud.resources)}</div>
        </button>`;
    })
    .join('');

  dom.hotbar.innerHTML = renderBuildBanner(hud.selectedBuild) + slotsHtml;
}

function renderInspector(hud) {
  const b = hud.selectedEntity;
  if (!b) {
    dom.inspector.classList.add('hidden');
    sigs.inspector = '';
    return;
  }

  dom.inspector.classList.remove('hidden');
  const nightLock = Boolean(hud.cycleStarted && hud.isNight);
  const check = game.canUpgradeBuilding(b);
  const repairCost = game.getSingleRepairCost(b);
  const sameUpCount = game.countUpgradeableOfTypes([b.id]);
  const upCost = getUpgradeCost(b.def, b.level);

  const sig = [
    b.uid, b.level, Math.ceil(b.hp), b.targetMode, hud.stashLevel,
    check.ok, repairCost, sameUpCount, hud.resources.wood, hud.resources.stone, hud.resources.gold, nightLock ? 1 : 0,
  ].join('|');
  if (sig === sigs.inspector) return;
  sigs.inspector = sig;

  const tier = TIERS[b.level] || TIERS[1];
  const nextStats = b.level < MAX_TIER ? getBuildingStats(b.def, b.level + 1) : null;
  const refund = game.getSellRefund(b);
  const name = getDisplayName(b.def);
  const hpPct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));

  const tierPipsHtml = Array.from({ length: MAX_TIER }, (_, idx) => {
    const lv = idx + 1;
    return `<span class="tier-pip" style="background:${lv <= b.level ? TIERS[lv].badge : '#232933'}"></span>`;
  }).join('');

  const cards = [];
  const addCard = (label, cur, nxt = null, prefix = '', suffix = '') => {
    cards.push(`
      <div class="stat-card">
        <span class="stat-card-label">${label}</span>
        <span class="stat-card-val">${prefix}${cur}${suffix}${nxt !== null ? `<span class="stat-next">→${prefix}${nxt}${suffix}</span>` : ''}</span>
      </div>`);
  };

  if (b.stats.turret) {
    const t = b.stats.turret;
    const nt = nextStats ? nextStats.turret : null;
    addCard('DANNO', t.damage, nt ? nt.damage : null);
    addCard('DPS', Math.round(t.damage / t.fireRate), nt ? Math.round(nt.damage / nt.fireRate) : null);
    addCard('RAGGIO', t.range, nt ? nt.range : null);
    if (t.slow > 0) addCard('GELO', Math.round(t.slow * 100), nt ? Math.round(nt.slow * 100) : null, '-', '%');
    else if (t.splash > 0) addCard('AREA', t.splash, nt ? nt.splash : null);
    else addCard('CADENZA', t.fireRate, nt ? nt.fireRate : null, '', 's');
  } else {
    if (b.stats.trapDps > 0) { addCard('DPS CHIODI', b.stats.trapDps, nextStats ? nextStats.trapDps : null); addCard('RALLENTA', '-25%'); }
    if (b.stats.goldPerSec > 0) addCard('ORO / SEC', b.stats.goldPerSec, nextStats ? nextStats.goldPerSec : null, '+');
    if (b.stats.woodPerSec > 0) addCard('LEGNO / SEC', b.stats.woodPerSec, nextStats ? nextStats.woodPerSec : null, '+');
    if (b.stats.stonePerSec > 0) addCard('PIETRA / SEC', b.stats.stonePerSec, nextStats ? nextStats.stonePerSec : null, '+');
    if (b.stats.lightRadius > 0) addCard('LUCE', b.stats.lightRadius, nextStats ? nextStats.lightRadius : null);
    if (b.id === 'stash') addCard('ERA BASE', b.level, b.level < MAX_TIER ? b.level + 1 : null, 'T');
  }

  const targetHtml = b.stats.turret
    ? `<div class="target-section">
         <div class="target-label">PRIORITA BERSAGLIO</div>
         <div class="target-grid">
           ${TARGET_MODES.map((m) => `<button class="target-btn ${b.targetMode === m.id ? 'active' : ''}" data-tmode="${m.id}">${m.label.toUpperCase()}</button>`).join('')}
         </div>
       </div>`
    : '';

  const warnHtml = !check.ok && b.level < MAX_TIER && check.reason !== 'Risorse insufficienti'
    ? `<div class="insp-warn">${check.reason}</div>`
    : '';

  dom.inspector.innerHTML = `
    <div class="insp-head">
      <div class="insp-title-wrap">
        <div class="insp-icon-box">${BUILDING_SVGS[b.id] || ''}</div>
        <div>
          <div class="insp-title">
            <span>${name.toUpperCase()}</span>
            <span class="tier-badge" style="color:${tier.badge}">L${b.level} ${tier.name.toUpperCase()}</span>
          </div>
          <div class="tier-pips">${tierPipsHtml}</div>
        </div>
      </div>
      <button id="insp-close" class="insp-close">✕</button>
    </div>
    <div class="insp-hp-wrap">
      <div class="bar-meta">
        <span>SALUTE</span>
        <strong>${Math.ceil(b.hp)}/${b.maxHp}${nextStats ? `<span class="stat-next">→${nextStats.maxHp}</span>` : ''}</strong>
      </div>
      <div class="bar-track"><div class="bar-fill player" style="width:${hpPct}%"></div></div>
    </div>
    ${cards.length ? `<div class="insp-stat-grid">${cards.join('')}</div>` : ''}
    ${targetHtml}
    ${warnHtml}
    <div class="insp-actions">
      <button id="insp-upgrade" class="game-btn btn-green" ${check.ok ? '' : 'disabled'}>
        ${b.level >= MAX_TIER ? 'LIVELLO MASSIMO' : `POTENZIA <span class="keycap">E</span> ${renderCostPills(upCost, hud.resources)}`}
      </button>
      ${b.id !== 'stash' && sameUpCount > 1 ? `<button id="insp-up-all" class="game-btn btn-slate" ${nightLock ? 'disabled' : ''}>POTENZIA TUTTI: ${name.toUpperCase()} (${sameUpCount})</button>` : ''}
      <div class="insp-row">
        <button id="insp-repair" class="game-btn btn-slate" ${!nightLock && repairCost > 0 && hud.resources.gold >= repairCost ? '' : 'disabled'}>RIPARA (${repairCost}G)</button>
        ${b.id !== 'stash' ? `<button id="insp-sell" class="game-btn btn-red" ${nightLock ? 'disabled' : ''} title="Rimborso: ${formatCostPlain(refund)}">VENDI <span class="keycap">X</span></button>` : ''}
      </div>
    </div>`;
}

function positionBodyOnArc(el, progress, visible) {
  const p = Math.max(0, Math.min(1, progress));
  const ang = Math.PI + 0.22 - p * (Math.PI + 0.44);
  const cx = 86;
  const cy = 68;
  const rx = 62;
  const ry = 50;
  el.style.left = `${(cx + Math.cos(ang) * rx).toFixed(1)}px`;
  el.style.top = `${(cy - Math.sin(ang) * ry).toFixed(1)}px`;
  el.style.opacity = visible ? '1' : '0';
}

function updateWaveAndMenusHud(hud) {
  const progress = hud.cycleStarted ? 1 - hud.phasePct / 100 : 0.22;

  let sky = 'noon';
  if (hud.isNight) {
    sky = hud.isBossWave ? 'boss' : 'night';
  } else if (hud.cycleStarted) {
    if (progress < 0.16 && hud.dayNumber > 1) sky = 'dawn';
    else if (progress > 0.72) sky = 'sunset';
  }
  dom.celestialHud.dataset.sky = sky;

  positionBodyOnArc(dom.sunBody, hud.isNight ? 1 : progress, !hud.isNight);
  positionBodyOnArc(dom.moonBody, hud.isNight ? progress : 0, hud.isNight);

  dom.waveSub.classList.remove('night-alert', 'boss-alert');
  if (!hud.cycleStarted) {
    dom.waveLabel.textContent = `CAP.${hud.chapter.id} • ${hud.chapter.name.toUpperCase()}`;
    dom.waveSub.textContent = 'PIAZZA STASH [1]';
  } else if (hud.isNight) {
    dom.waveLabel.textContent = `NOTTE ${hud.dayNumber}`;
    dom.waveSub.textContent = hud.isBossWave ? `BOSS • ${hud.zombiesAlive} RIMASTI` : `${hud.zombiesAlive} RIMASTI`;
    dom.waveSub.classList.add(hud.isBossWave ? 'boss-alert' : 'night-alert');
  } else {
    dom.waveLabel.textContent = `GIORNO ${hud.dayNumber}`;
    dom.waveSub.textContent = hud.isBossWave ? 'BOSS STANOTTE' : hud.chapter.name.toUpperCase();
    if (hud.isBossWave) dom.waveSub.classList.add('boss-alert');
  }

  dom.menuOverlay.classList.toggle('hidden', !hud.inMenu);
  if (hud.inMenu) {
    dom.menuBest.textContent = `RECORD: ONDATA ${hud.bestWave}`;
    dom.btnMenuContinue.classList.toggle('hidden', !hud.hasSave);
  }

  dom.pauseOverlay.classList.toggle('hidden', !hud.paused);
  if (hud.paused) {
    dom.pauseWave.textContent = hud.dayNumber;
    dom.pauseKills.textContent = hud.kills;
    dom.pauseLv.textContent = `LV.${hud.heroLevel}`;
  }
}

function onHudUpdate(hud) {
  renderChapterRoadmap(hud);
  renderMinedNodeBanner(hud);
  if (!game) return;
  document.body.dataset.phase = hud.boss ? 'boss' : hud.isNight ? 'night' : 'day';
  if (hud.chapter?.accent) document.documentElement.style.setProperty('--chapter-accent', hud.chapter.accent);
  const nightLock = Boolean(hud.cycleStarted && hud.isNight);

  dom.wood.textContent = hud.resources.wood;
  dom.stone.textContent = hud.resources.stone;
  dom.gold.textContent = hud.resources.gold;

  dom.hpPlayerText.textContent = `${hud.playerHp}/${hud.playerMaxHp}`;
  dom.hpPlayerFill.style.width = `${(hud.playerHp / hud.playerMaxHp) * 100}%`;
  dom.hpPlayerFill.classList.toggle('hp-critical', hud.playerMaxHp > 0 && hud.playerHp / hud.playerMaxHp < 0.3);

  if (hud.stashHp !== null) {
    dom.hpStashText.textContent = `${hud.stashHp}/${hud.stashMaxHp} (L${hud.stashLevel})`;
    dom.hpStashFill.style.width = `${(hud.stashHp / hud.stashMaxHp) * 100}%`;
  } else {
    dom.hpStashText.textContent = 'NON PIAZZATO';
    dom.hpStashFill.style.width = '0%';
  }

  updateWaveAndMenusHud(hud);

  dom.bossBar.classList.toggle('hidden', !hud.boss);
  if (hud.boss) {
    dom.bossName.textContent = hud.boss.name;
    dom.bossHpText.textContent = `${hud.boss.hp} / ${hud.boss.maxHp}`;
    dom.bossHpFill.style.width = `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%`;
  }

  if (dom.btnMute.dataset.muted !== String(hud.muted)) {
    dom.btnMute.dataset.muted = String(hud.muted);
    dom.btnMute.innerHTML = hud.muted ? UI_SVGS.soundOff : UI_SVGS.soundOn;
  }
  dom.saveStatus.textContent = hud.saveStatus.toUpperCase();
  dom.bestWave.textContent = `REC ${hud.bestWave}`;

  dom.btnRepair.textContent = `RIPARA BASE (${hud.repairCost}G)`;
  dom.btnRepair.disabled = nightLock || hud.repairCost <= 0 || hud.resources.gold < hud.repairCost;

  dom.btnUpWalls.textContent = `MURA (${hud.upWallsCount})`;
  dom.btnUpWalls.disabled = nightLock || hud.upWallsCount === 0;
  dom.btnUpMines.textContent = `MINIERE (${hud.upMinesCount})`;
  dom.btnUpMines.disabled = nightLock || hud.upMinesCount === 0;
  dom.btnUpTurrets.textContent = `TORRI (${hud.upTurretsCount})`;
  dom.btnUpTurrets.disabled = nightLock || hud.upTurretsCount === 0;

  dom.hotbar.classList.toggle('night-locked', nightLock);
  dom.btnShop.disabled = nightLock;
  dom.btnSkip.classList.toggle('hidden', !hud.cycleStarted || hud.isNight);

  dom.gameOver.classList.toggle('hidden', !hud.gameOver);
  if (hud.gameOver) {
    dom.gameOverReason.textContent = hud.gameOverReason;
    dom.statWaves.textContent = hud.dayNumber;
    dom.statBest.textContent = hud.bestWave;
    dom.statKills.textContent = hud.kills;
  }

  dom.heroLv.textContent = `LV. ${hud.heroLevel}`;
  dom.heroXpText.textContent = `${hud.heroXp}/${hud.heroXpNext} XP`;
  dom.heroXpFill.style.width = `${Math.min(100, (hud.heroXp / hud.heroXpNext) * 100)}%`;

  renderAbilities(hud);
  renderLoadout(hud);
  renderShop(hud);
  renderRelicDraft(hud);
  renderRelicHud(hud);
  renderHotbar(hud);
  renderInspector(hud);

  if (hud.banner && hud.banner.seq !== lastBannerSeq) {
    lastBannerSeq = hud.banner.seq;
    showBanner(hud.banner);
  }
}

// === AVVIO & EVENT DELEGATION ===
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
    inspectedRelicId = null;
    game.emitHud();
  } else if (btn.dataset.inspectRelic) {
    const id = btn.dataset.inspectRelic;
    inspectedRelicId = inspectedRelicId === id ? null : id;
    game.sound.unlock();
    game.sound.playPlace();
    game.emitHud();
  }
});

window.addEventListener('mousedown', (e) => {
  if (inspectedRelicId && !dom.relicHud.contains(e.target)) {
    inspectedRelicId = null;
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

