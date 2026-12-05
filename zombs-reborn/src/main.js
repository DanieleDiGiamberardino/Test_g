import './style.css';
import {
  BUILDINGS,
  MAX_TIER,
  TIERS,
  TARGET_MODES,
  SHOP_ITEMS,
  POTION_CONFIG,
  getBuildingStats,
  getUpgradeCost,
  HERO_ABILITIES,
  SKILL_BRANCHES,
  SKILLS,
  RELIC_RARITIES,
  RELICS,
} from './data/config.js';
import { Game } from './game/Game.js';

const elWood = document.getElementById('res-wood');
const elStone = document.getElementById('res-stone');
const elGold = document.getElementById('res-gold');
const elHpPlayerText = document.getElementById('hp-player-text');
const elHpPlayerFill = document.getElementById('hp-player-fill');
const elHpStashText = document.getElementById('hp-stash-text');
const elHpStashFill = document.getElementById('hp-stash-fill');
const elLoadout = document.getElementById('player-loadout');
const elHeroLv = document.getElementById('hero-lv-label');
const elHeroXpText = document.getElementById('hero-xp-text');
const elHeroXpFill = document.getElementById('hero-xp-fill');
const elAbilityBar = document.getElementById('ability-bar');
let lastAbilitySig = '';
const elWaveNum = document.getElementById('wave-num');
const elThreatBadge = document.getElementById('threat-badge');
const elThreatVal = document.getElementById('threat-val');
const elWaveStatus = document.getElementById('wave-status-pill');
const elBossWarn = document.getElementById('boss-warn-pill');

const btnPause = document.getElementById('btn-pause');
const elMenuOverlay = document.getElementById('menu-overlay');
const elMenuBest = document.getElementById('menu-best-wave');
const btnMenuContinue = document.getElementById('btn-menu-continue');
const btnMenuNew = document.getElementById('btn-menu-new');

const elPauseOverlay = document.getElementById('pause-overlay');
const elPauseWave = document.getElementById('pause-wave');
const elPauseKills = document.getElementById('pause-kills');
const elPauseLv = document.getElementById('pause-lv');
const btnPauseResume = document.getElementById('btn-pause-resume');
const btnPauseSave = document.getElementById('btn-pause-save');
const btnPauseMenu = document.getElementById('btn-pause-menu');
const elPhaseIcon = document.getElementById('phase-icon');
const elPhase = document.getElementById('phase-label');
const elClockFill = document.getElementById('clock-fill');
const elBossBar = document.getElementById('boss-bar');
const elBossName = document.getElementById('boss-name');
const elBossHpText = document.getElementById('boss-hp-text');
const elBossHpFill = document.getElementById('boss-hp-fill');
const elHotbar = document.getElementById('hotbar');
const elInspector = document.getElementById('inspector-panel');
const elShopOverlay = document.getElementById('shop-overlay');
const elShopModal = document.getElementById('shop-modal');
const elSaveStatus = document.getElementById('save-status');
const elBestWave = document.getElementById('best-wave-label');

const btnShop = document.getElementById('btn-shop');
const btnSkills = document.getElementById('btn-skills');
const elSkillPtsBadge = document.getElementById('skill-pts-badge');
const elSkillsOverlay = document.getElementById('skills-overlay');
const elSkillsModal = document.getElementById('skills-modal');
const elRelicOverlay = document.getElementById('relic-overlay');
const elRelicModal = document.getElementById('relic-modal');
let lastSkillsSig = '';
let lastRelicSig = '';
const btnMute = document.getElementById('btn-mute');
const btnNewGame = document.getElementById('btn-newgame');
const btnRepair = document.getElementById('btn-repair');
const btnUpWalls = document.getElementById('btn-up-walls');
const btnUpMines = document.getElementById('btn-up-mines');
const btnUpTurrets = document.getElementById('btn-up-turrets');
const btnSkip = document.getElementById('btn-skip');

const elGameOver = document.getElementById('gameover-overlay');
const elGameOverReason = document.getElementById('gameover-reason');
const elStatWaves = document.getElementById('stat-waves');
const elStatBest = document.getElementById('stat-best');
const elStatKills = document.getElementById('stat-kills');
const btnRestart = document.getElementById('btn-restart');

// === ICONE SVG DI GIOCO (ZERO EMOJI DI SISTEMA) ===
const UI_SVGS = {
  coin: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="#f5b82e" stroke="#11151a" stroke-width="2.4"/><circle cx="12" cy="12" r="4.2" fill="#fef08a"/></svg>`,
  sun: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.5" fill="#fbbf24" stroke="#11151a" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  moon: `<svg viewBox="0 0 24 24"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="#818cf8" stroke="#11151a" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="#11151a" stroke-width="1.6" stroke-linejoin="round"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#9aa5b5" stroke="#11151a" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 9l5 6M21 9l-5 6" stroke="#ef5b5f" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  anvil: `<svg viewBox="0 0 24 24"><path d="M3 8h18l-2 5h-4l2 5H7l2-5H5z" fill="#f5b82e" stroke="#11151a" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
};

const BUILDING_SVGS = {
  stash: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="4" fill="#eab308" stroke="#11151a" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="#fef08a" stroke="#11151a" stroke-width="2.5"/><path d="M14 22l2-7 4 4 4-4 2 7z" fill="#b45309"/></svg>`,
  wall: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="3" fill="#92400e" stroke="#11151a" stroke-width="3"/><rect x="11" y="11" width="18" height="18" fill="none" stroke="#451a03" stroke-width="2.5"/></svg>`,
  mine: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="4" fill="#a16207" stroke="#11151a" stroke-width="3"/><polygon points="8,29 14,17 26,17 32,29" fill="#facc15" stroke="#11151a" stroke-width="2.4" stroke-linejoin="round"/><polygon points="13,20 17,11 23,11 27,20" fill="#fef08a" stroke="#11151a" stroke-width="2.2" stroke-linejoin="round"/><circle cx="13" cy="11" r="2.2" fill="#fef9c3"/><circle cx="29" cy="14" r="1.8" fill="#fef9c3"/></svg>`,  torch: `<svg viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="4" fill="#c2410c" stroke="#11151a" stroke-width="3"/><circle cx="20" cy="20" r="8" fill="#fb923c"/><circle cx="20" cy="20" r="4.5" fill="#fef08a"/></svg>`,
  torch: `<svg viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="4" fill="#c2410c" stroke="#11151a" stroke-width="3"/><circle cx="20" cy="20" r="8" fill="#fb923c"/><circle cx="20" cy="20" r="4.5" fill="#fef08a"/></svg>`,
  arrow: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill="#475569" stroke="#11151a" stroke-width="3"/><path d="M12 24 Q20 10 28 24" fill="none" stroke="#92400e" stroke-width="3.5" stroke-linecap="round"/><line x1="20" y1="8" x2="20" y2="29" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/><polygon points="20,5 16,12 24,12" fill="#fef08a"/><circle cx="20" cy="23" r="5" fill="#cbd5e1" stroke="#11151a" stroke-width="2"/></svg>`,
  cannon: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill="#334155" stroke="#11151a" stroke-width="3"/><rect x="14" y="6" width="12" height="18" rx="2" fill="#0f172a" stroke="#11151a" stroke-width="2"/><circle cx="20" cy="23" r="9" fill="#64748b" stroke="#11151a" stroke-width="2.5"/><circle cx="20" cy="9" r="3" fill="#fb923c"/></svg>`,
  door: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="3" fill="#78350f" stroke="#11151a" stroke-width="3"/><line x1="20" y1="7" x2="20" y2="33" stroke="#11151a" stroke-width="3"/><circle cx="15" cy="20" r="2" fill="#facc15"/><circle cx="25" cy="20" r="2" fill="#facc15"/></svg>`,
  frost: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill="#0e4f6e" stroke="#11151a" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="#082f49" stroke="#11151a" stroke-width="2"/><polygon points="20,7 27,20 20,33 13,20" fill="#38bdf8" stroke="#11151a" stroke-width="2"/><circle cx="20" cy="20" r="3.5" fill="#e0f2fe"/></svg>`,
  trap: `<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="3" fill="#475569" stroke="#11151a" stroke-width="3"/><circle cx="13" cy="13" r="3.2" fill="#e2e8f0" stroke="#11151a" stroke-width="1.8"/><circle cx="27" cy="13" r="3.2" fill="#e2e8f0" stroke="#11151a" stroke-width="1.8"/><circle cx="13" cy="27" r="3.2" fill="#e2e8f0" stroke="#11151a" stroke-width="1.8"/><circle cx="27" cy="27" r="3.2" fill="#e2e8f0" stroke="#11151a" stroke-width="1.8"/><circle cx="20" cy="20" r="3.5" fill="#f8fafc" stroke="#11151a" stroke-width="1.8"/></svg>`,
  lumber: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="4" fill="#854d0e" stroke="#11151a" stroke-width="3"/><rect x="8" y="21" width="16" height="9" rx="3" fill="#b45309" stroke="#11151a" stroke-width="2.2"/><circle cx="25" cy="17" r="9" fill="#e2e8f0" stroke="#11151a" stroke-width="2.4"/><circle cx="25" cy="17" r="3" fill="#f59e0b"/></svg>`,
  quarry: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="4" fill="#475569" stroke="#11151a" stroke-width="3"/><polygon points="9,29 15,15 26,14 31,29" fill="#94a3b8" stroke="#11151a" stroke-width="2.4" stroke-linejoin="round"/><polygon points="15,15 22,15 23,21 14,22" fill="#e2e8f0"/></svg>`,
};

// Icone dinamiche armi/armatura/pozione che cambiano colore in base al Tier
function getGearSvg(id, color = '#cbd5e1') {
  if (id === 'pickaxe') {
    return `<svg viewBox="0 0 44 44">
      <line x1="10" y1="34" x2="29" y2="15" stroke="#8b4513" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="10" y1="34" x2="29" y2="15" stroke="#11151a" stroke-width="1.5" stroke-linecap="round" opacity="0.35"/>
      <path d="M14 10 Q25 9 34 29 L29 31 Q23 18 12 15 Z" fill="${color}" stroke="#11151a" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`;
  }
  if (id === 'sword') {
    return `<svg viewBox="0 0 44 44">
      <path d="M15 29 L33 7 L37 11 L19 33 Z" fill="${color}" stroke="#11151a" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M11 23 L21 33" stroke="#f5b82e" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M11 23 L21 33" stroke="#11151a" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
      <line x1="9" y1="35" x2="15" y2="29" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'bow') {
    return `<svg viewBox="0 0 44 44">
      <path d="M13 8 Q34 22 13 36" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>
      <path d="M13 8 L13 36" stroke="#e2e8f0" stroke-width="2"/>
      <line x1="9" y1="22" x2="34" y2="22" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/>
      <polygon points="38,22 30,17 30,27" fill="#fef08a" stroke="#11151a" stroke-width="1.8"/>
    </svg>`;
  }
  if (id === 'armor') {
    return `<svg viewBox="0 0 44 44">
      <path d="M22 5 L36 11 V23 C36 32 22 39 22 39 C22 39 8 32 8 23 V11 Z" fill="${color}" stroke="#11151a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 10 L31 14 V22 C31 28 22 33 22 33 Z" fill="rgba(255,255,255,0.22)"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 44 44">
    <rect x="17" y="6" width="10" height="5" rx="2" fill="#92400e" stroke="#11151a" stroke-width="2.2"/>
    <path d="M18 11 H26 V16 L34 28 C36 33 33 38 27 38 H17 C11 38 8 33 10 28 L18 16 Z" fill="#38c165" stroke="#11151a" stroke-width="2.8" stroke-linejoin="round"/>
    <ellipse cx="18" cy="28" rx="3" ry="5" fill="rgba(255,255,255,0.35)"/>
  </svg>`;
}

const DISPLAY_NAMES = { arrow: 'Balestra' };

let game;
let lastHotbarSig = '';
let lastInspectorSig = '';
let lastLoadoutSig = '';
let lastShopSig = '';

function getDisplayName(def) {
  return DISPLAY_NAMES[def.id] || def.name;
}

function formatCostPlain(cost) {
  if (!cost) return 'MAX';
  const parts = [];
  if (cost.wood > 0) parts.push(`${cost.wood}L`);
  if (cost.stone > 0) parts.push(`${cost.stone}P`);
  if (cost.gold > 0) parts.push(`${cost.gold}O`);
  return parts.length ? parts.join(' ') : 'GRATIS';
}

function renderCostPills(cost, res) {
  if (!cost) return '<span class="cost-ok gold">MAX</span>';
  const parts = [];
  if (cost.wood > 0) {
    parts.push(`<span class="${res.wood >= cost.wood ? 'cost-ok wood' : 'cost-miss'}">${cost.wood}L</span>`);
  }
  if (cost.stone > 0) {
    parts.push(`<span class="${res.stone >= cost.stone ? 'cost-ok stone' : 'cost-miss'}">${cost.stone}P</span>`);
  }
  if (cost.gold > 0) {
    parts.push(`<span class="${res.gold >= cost.gold ? 'cost-ok gold' : 'cost-miss'}">${cost.gold}O</span>`);
  }
  return parts.length ? parts.join(' ') : '<span class="cost-ok gold">FREE</span>';
}

function renderLoadout(hud) {
  const sig = [
    hud.activeWeapon,
    hud.gear.pickaxe,
    hud.gear.sword,
    hud.gear.bow,
    hud.potions,
    hud.playerHp < hud.playerMaxHp,
  ].join('|');
  if (sig === lastLoadoutSig) return;
  lastLoadoutSig = sig;

  const weapons = ['pickaxe', 'sword', 'bow'].map((id) => {
    const lv = hud.gear[id] || 0;
    const col = lv > 0 ? SHOP_ITEMS[id].levels[lv - 1].color : '#64748b';
    return `
      <button
        class="loadout-slot ${hud.activeWeapon === id ? 'active' : ''}"
        data-weapon="${id}"
        ${lv <= 0 ? 'disabled' : ''}
        title="${SHOP_ITEMS[id].name} ${lv > 0 ? `Lv.${lv}` : '(Bloccato)'}"
      >
        ${getGearSvg(id, col)}
        <span class="loadout-lv">${lv > 0 ? `L${lv}` : '—'}</span>
      </button>
    `;
  });

  const potHtml = `
    <button
      class="loadout-slot"
      data-potion="use"
      ${hud.potions <= 0 || hud.playerHp >= hud.playerMaxHp ? 'disabled' : ''}
      title="Usa Pozione [Q] (+50% HP)"
    >
      <span class="loadout-key">Q</span>
      ${getGearSvg('potion')}
      <span class="loadout-lv">x${hud.potions}</span>
    </button>
  `;

  elLoadout.innerHTML = weapons.join('') + potHtml;
}

function buildGearChips(item, lv) {
  const chips = [];
  const cur = lv > 0 ? item.levels[lv - 1] : null;
  const next = lv < item.levels.length ? item.levels[lv] : null;

  if (item.id === 'pickaxe') {
    chips.push(`<span class="stat-chip">+${cur.yield} RIS</span>`);
    if (next) chips.push(`<span class="stat-chip next">→ +${next.yield} RIS</span>`);
    chips.push(`<span class="stat-chip">${cur.damage} DMG</span>`);
  } else if (item.id === 'sword') {
    if (cur) chips.push(`<span class="stat-chip">${cur.damage} DMG</span>`);
    if (next) chips.push(`<span class="stat-chip next">→ ${next.damage} DMG</span>`);
    chips.push(`<span class="stat-chip">ARCO ${(cur || next).range}</span>`);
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
    elShopOverlay.classList.add('hidden');
    lastShopSig = '';
    return;
  }
  elShopOverlay.classList.remove('hidden');

  const sig = [
    hud.resources.gold,
    hud.gear.pickaxe,
    hud.gear.sword,
    hud.gear.bow,
    hud.gear.armor,
    hud.potions,
  ].join('|');
  if (sig === lastShopSig) return;
  lastShopSig = sig;

  const cardsHtml = Object.values(SHOP_ITEMS)
    .map((item) => {
      const lv = hud.gear[item.id] || 0;
      const isMax = lv >= item.levels.length;
      const next = isMax ? null : item.levels[lv];
      const canBuy = next && hud.resources.gold >= next.costGold;
      const iconCol = lv > 0 ? item.levels[lv - 1].color : next.color;

      const pipsHtml = item.levels
        .map((lvlDef, idx) => {
          const active = idx < lv;
          return `<span class="plaque-pip" style="${active ? `background:${lvlDef.color}` : ''}"></span>`;
        })
        .join('');

      return `
        <div class="shop-plaque">
          <div class="plaque-top">
            <div class="item-pedestal" style="${lv > 0 ? `border-color:${iconCol}` : ''}">
              ${getGearSvg(item.id, iconCol)}
            </div>
            <div class="plaque-info">
              <div class="plaque-name-row">
                <span class="plaque-name">${item.name.toUpperCase()}</span>
                <span class="tier-badge" style="color:${lv > 0 ? iconCol : '#9aa5b5'}">
                  ${lv > 0 ? item.levels[lv - 1].tier.toUpperCase() : 'BLOCCATO'}
                </span>
              </div>
              <div class="plaque-pips">${pipsHtml}</div>
              <div class="plaque-stats">${buildGearChips(item, lv)}</div>
            </div>
          </div>
          <button
            class="game-btn ${isMax ? 'btn-slate' : canBuy ? 'btn-green' : 'btn-slate'} shop-buy-btn"
            data-shop-gear="${item.id}"
            ${canBuy ? '' : 'disabled'}
          >
            ${
              isMax
                ? 'LIVELLO MASSIMO'
                : `${lv === 0 ? 'SBLOCCA' : `FORGIA ${next.tier.toUpperCase()}`} <span class="coin-inline">${UI_SVGS.coin}</span> ${next.costGold}`
            }
          </button>
        </div>
      `;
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
      <button
        class="game-btn ${canBuyPot ? 'btn-green' : 'btn-slate'} shop-buy-btn"
        data-shop-potion="buy"
        ${canBuyPot ? '' : 'disabled'}
      >
        ${
          hud.potions >= POTION_CONFIG.maxStack
            ? 'ZAINO PIENO'
            : `COMPRA <span class="coin-inline">${UI_SVGS.coin}</span> ${POTION_CONFIG.costGold}`
        }
      </button>
    </div>
  `;

  elShopModal.innerHTML = `
    <div class="shop-head">
      <div class="shop-title-wrap">
        <span class="btn-svg" style="width:22px;height:22px">${UI_SVGS.anvil}</span>
        <h2>FUCINA & ARMERIA</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="shop-gold-pouch">${UI_SVGS.coin} ${hud.resources.gold}</span>
        <button id="shop-close" class="insp-close">✕</button>
      </div>
    </div>
    <div class="shop-body">
      ${cardsHtml}
      ${potionCardHtml}
    </div>
  `;
}

function renderBuildBanner(buildId) {
  if (!buildId || !BUILDINGS[buildId]) return '';
  const def = BUILDINGS[buildId];
  const st = getBuildingStats(def, 1);
  const name = getDisplayName(def);

  const info = [`<span>HP ${st.maxHp}</span>`];
  if (st.turret) {
    const dps = Math.round(st.turret.damage / st.turret.fireRate);
    info.push(`<span>DMG ${st.turret.damage} (${dps}/s)</span>`);
    info.push(`<span>RNG ${st.turret.range}</span>`);
    if (st.turret.slow > 0) info.push(`<span>GELO -${Math.round(st.turret.slow * 100)}%</span>`);
    else if (st.turret.splash > 0) info.push(`<span>AREA ${st.turret.splash}</span>`);
  } else if (st.trapDps > 0) {
    info.push(`<span>${st.trapDps} DPS</span>`);
    info.push(`<span>RALLENTA 25%</span>`);
  } else if (st.goldPerSec > 0) {
    info.push(`<span>+${st.goldPerSec} ORO/s</span>`);
  } else if (st.woodPerSec > 0) {
    info.push(`<span>+${st.woodPerSec} LEGNO/s</span>`);
    info.push(`<span>VICINO AD ALBERO</span>`);
  } else if (st.stonePerSec > 0) {
    info.push(`<span>+${st.stonePerSec} PIETRA/s</span>`);
    info.push(`<span>VICINO A ROCCIA</span>`);
   } else if (st.lightRadius > 0) {
    info.push(`<span>LUCE ${st.lightRadius}</span>`);
  } else {
    info.push(`<span>${def.desc}</span>`);
  }

  return `
    <div class="build-banner">
      <strong>${name.toUpperCase()}</strong>
      <span class="b-sep">|</span>
      ${info.join('<span class="b-sep">•</span>')}
    </div>
  `;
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

  if (sig === lastHotbarSig) return;
  lastHotbarSig = sig;

  const bannerHtml = renderBuildBanner(hud.selectedBuild);

  const slotsHtml = Object.values(BUILDINGS)
    .map((b) => {
      const count = game.countBuildings(b.id);
      const isSelected = hud.selectedBuild === b.id;
      const locked = !game.canSelectBuilding(b.id);
      const name = getDisplayName(b);
      return `
        <button
          class="slot-btn ${isSelected ? 'active' : ''}"
          data-build="${b.id}"
          ${locked ? 'disabled' : ''}
          title="${name}: ${b.desc} (${count}/${b.maxCount})"
        >
          <span class="slot-key">${b.key}</span>
          <span class="slot-count">${count}/${b.maxCount}</span>
          <span class="slot-svg">${BUILDING_SVGS[b.id] || ''}</span>
          <span class="slot-name">${name}</span>
          <div class="cost-pills">${renderCostPills(b.cost, hud.resources)}</div>
        </button>
      `;
    })
    .join('');

  elHotbar.innerHTML = bannerHtml + slotsHtml;

  elHotbar.querySelectorAll('[data-build]').forEach((btn) => {
    btn.addEventListener('click', () => {
      game.sound.unlock();
      const id = btn.dataset.build;
      game.selectBuild(game.selectedBuild === id ? null : id);
    });
  });
}

function renderInspector(hud) {
  const b = hud.selectedEntity;
  if (!b) {
    elInspector.classList.add('hidden');
    lastInspectorSig = '';
    return;
  }

  elInspector.classList.remove('hidden');
  const check = game.canUpgradeBuilding(b);
  const repairCost = game.getSingleRepairCost(b);
  const sameUpCount = game.countUpgradeableOfTypes([b.id]);
  const upCost = getUpgradeCost(b.def, b.level);

  const sig = [
    b.uid,
    b.level,
    Math.ceil(b.hp),
    b.targetMode,
    hud.stashLevel,
    check.ok,
    repairCost,
    sameUpCount,
    hud.resources.wood,
    hud.resources.stone,
    hud.resources.gold,
  ].join('|');

  if (sig === lastInspectorSig) return;
  lastInspectorSig = sig;

  const tier = TIERS[b.level] || TIERS[1];
  const nextStats = b.level < MAX_TIER ? getBuildingStats(b.def, b.level + 1) : null;
  const refund = game.getSellRefund(b);
  const name = getDisplayName(b.def);
  const hpPct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));

  const tierPipsHtml = Array.from({ length: MAX_TIER }, (_, idx) => {
    const lv = idx + 1;
    const filled = lv <= b.level;
    const col = filled ? TIERS[lv].badge : '#232933';
    return `<span class="tier-pip" style="background:${col}"></span>`;
  }).join('');

  const cards = [];

  if (b.stats.turret) {
    const t = b.stats.turret;
    const nt = nextStats ? nextStats.turret : null;
    const dps = Math.round(t.damage / t.fireRate);
    const nextDps = nt ? Math.round(nt.damage / nt.fireRate) : null;

    cards.push(`
      <div class="stat-card">
        <span class="stat-card-label">DANNO</span>
        <span class="stat-card-val">${t.damage}${nt ? `<span class="stat-next">→${nt.damage}</span>` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card-label">DPS</span>
        <span class="stat-card-val">${dps}${nextDps ? `<span class="stat-next">→${nextDps}</span>` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card-label">RAGGIO</span>
        <span class="stat-card-val">${t.range}${nt ? `<span class="stat-next">→${nt.range}</span>` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card-label">${t.slow > 0 ? 'GELO' : t.splash > 0 ? 'AREA' : 'CADENZA'}</span>
        <span class="stat-card-val">${
          t.slow > 0
            ? `-${Math.round(t.slow * 100)}%${nt ? `<span class="stat-next">→-${Math.round(nt.slow * 100)}%</span>` : ''}`
            : t.splash > 0
            ? `${t.splash}${nt ? `<span class="stat-next">→${nt.splash}</span>` : ''}`
            : `${t.fireRate}s${nt ? `<span class="stat-next">→${nt.fireRate}s</span>` : ''}`
        }</span>
      </div>
    `);
  } else {
    if (b.stats.trapDps > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">DPS CHIODI</span>
          <span class="stat-card-val">${b.stats.trapDps}${
            nextStats ? `<span class="stat-next">→${nextStats.trapDps}</span>` : ''
          }</span>
        </div>
        <div class="stat-card">
          <span class="stat-card-label">RALLENTA</span>
          <span class="stat-card-val">-25%</span>
        </div>
      `);
    }
    if (b.stats.goldPerSec > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">ORO / SEC</span>
          <span class="stat-card-val">+${b.stats.goldPerSec}${
            nextStats ? `<span class="stat-next">→+${nextStats.goldPerSec}</span>` : ''
          }</span>
        </div>
      `);
    }
    if (b.stats.woodPerSec > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">LEGNO / SEC</span>
          <span class="stat-card-val">+${b.stats.woodPerSec}${
            nextStats ? `<span class="stat-next">→+${nextStats.woodPerSec}</span>` : ''
          }</span>
        </div>
      `);
    }
    if (b.stats.stonePerSec > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">PIETRA / SEC</span>
          <span class="stat-card-val">+${b.stats.stonePerSec}${
            nextStats ? `<span class="stat-next">→+${nextStats.stonePerSec}</span>` : ''
          }</span>
        </div>
      `);
    }
    if (b.stats.lightRadius > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">LUCE</span>
          <span class="stat-card-val">${b.stats.lightRadius}${
            nextStats ? `<span class="stat-next">→${nextStats.lightRadius}</span>` : ''
          }</span>
        </div>
      `);
    }
    if (b.id === 'stash') {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">ERA BASE</span>
          <span class="stat-card-val">T${b.level}${
            b.level < MAX_TIER ? `<span class="stat-next">→T${b.level + 1}</span>` : ''
          }</span>
        </div>
      `);
    }
  }

  const targetHtml = b.stats.turret
    ? `
      <div class="target-section">
        <div class="target-label">PRIORITA BERSAGLIO</div>
        <div class="target-grid">
          ${TARGET_MODES.map(
            (m) => `
              <button class="target-btn ${b.targetMode === m.id ? 'active' : ''}" data-tmode="${m.id}">
                ${m.label.toUpperCase()}
              </button>
            `
          ).join('')}
        </div>
      </div>
    `
    : '';

  const warnHtml =
    !check.ok && b.level < MAX_TIER && check.reason !== 'Risorse insufficienti'
      ? `<div class="insp-warn">${check.reason}</div>`
      : '';

  elInspector.innerHTML = `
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
        <strong>${Math.ceil(b.hp)}/${b.maxHp}${
          nextStats ? `<span class="stat-next">→${nextStats.maxHp}</span>` : ''
        }</strong>
      </div>
      <div class="bar-track"><div class="bar-fill player" style="width:${hpPct}%"></div></div>
    </div>

    ${cards.length ? `<div class="insp-stat-grid">${cards.join('')}</div>` : ''}
    ${targetHtml}
    ${warnHtml}

    <div class="insp-actions">
      <button id="insp-upgrade" class="game-btn btn-green" ${check.ok ? '' : 'disabled'}>
        ${
          b.level >= MAX_TIER
            ? 'LIVELLO MASSIMO'
            : `POTENZIA <span class="keycap">E</span> ${renderCostPills(upCost, hud.resources)}`
        }
      </button>

      ${
        b.id !== 'stash' && sameUpCount > 1
          ? `<button id="insp-up-all" class="game-btn btn-slate">
               POTENZIA TUTTI: ${name.toUpperCase()} (${sameUpCount})
             </button>`
          : ''
      }

      <div class="insp-row">
        <button id="insp-repair" class="game-btn btn-slate" ${
          repairCost > 0 && hud.resources.gold >= repairCost ? '' : 'disabled'
        }>
          RIPARA (${repairCost}O)
        </button>
        ${
          b.id !== 'stash'
            ? `<button id="insp-sell" class="game-btn btn-red" title="Rimborso: ${formatCostPlain(refund)}">
                 VENDI <span class="keycap">X</span>
               </button>`
            : ''
        }
      </div>
    </div>
  `;
}

function onHudUpdate(hud) {
  if (!game) return;

  elWood.textContent = hud.resources.wood;
  elStone.textContent = hud.resources.stone;
  elGold.textContent = hud.resources.gold;

  elHpPlayerText.textContent = `${hud.playerHp}/${hud.playerMaxHp}`;
  elHpPlayerFill.style.width = `${(hud.playerHp / hud.playerMaxHp) * 100}%`;

  if (hud.stashHp !== null) {
    elHpStashText.textContent = `${hud.stashHp}/${hud.stashMaxHp} (L${hud.stashLevel})`;
    elHpStashFill.style.width = `${(hud.stashHp / hud.stashMaxHp) * 100}%`;
  } else {
    elHpStashText.textContent = 'NON PIAZZATO';
    elHpStashFill.style.width = '0%';
  }

  updateWaveAndMenusHud(hud);

  elClockFill.style.width = `${hud.phasePct}%`;
  elClockFill.classList.toggle('night', hud.isNight);

  if (hud.boss) {
    elBossBar.classList.remove('hidden');
    elBossName.textContent = hud.boss.name;
    elBossHpText.textContent = `${hud.boss.hp} / ${hud.boss.maxHp}`;
    elBossHpFill.style.width = `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%`;
  } else {
    elBossBar.classList.add('hidden');
  }

  btnMute.innerHTML = hud.muted ? UI_SVGS.soundOff : UI_SVGS.soundOn;
  elSaveStatus.textContent = hud.saveStatus.toUpperCase();
  elBestWave.textContent = `REC ${hud.bestWave}`;

  btnRepair.textContent = `RIPARA BASE (${hud.repairCost}O)`;
  btnRepair.disabled = hud.repairCost <= 0 || hud.resources.gold < hud.repairCost;

  btnUpWalls.textContent = `MURA (${hud.upWallsCount})`;
  btnUpWalls.disabled = hud.upWallsCount === 0;
  btnUpMines.textContent = `MINIERE (${hud.upMinesCount})`;
  btnUpMines.disabled = hud.upMinesCount === 0;
  btnUpTurrets.textContent = `TORRI (${hud.upTurretsCount})`;
  btnUpTurrets.disabled = hud.upTurretsCount === 0;

  btnSkip.classList.toggle('hidden', !hud.cycleStarted || hud.isNight);

  elGameOver.classList.toggle('hidden', !hud.gameOver);
  if (hud.gameOver) {
    elGameOverReason.textContent = hud.gameOverReason;
    elStatWaves.textContent = hud.dayNumber;
    elStatBest.textContent = hud.bestWave;
    elStatKills.textContent = hud.kills;
  }
  elHeroLv.textContent = `LV. ${hud.heroLevel}`;
  elHeroXpText.textContent = `${hud.heroXp}/${hud.heroXpNext} XP`;
  elHeroXpFill.style.width = `${Math.min(100, (hud.heroXp / hud.heroXpNext) * 100)}%`;
  renderAbilities(hud);
  renderLoadout(hud);
  renderShop(hud);
  renderSkillsAndRelics(hud);
  renderHotbar(hud);
  renderInspector(hud);
}

game = new Game(
  document.getElementById('game-canvas'),
  document.getElementById('minimap'),
  onHudUpdate
);
game.emitHud();

btnShop.addEventListener('click', () => {
  game.sound.unlock();
  game.toggleShop();
});

btnMute.addEventListener('click', () => {
  game.sound.unlock();
  game.sound.toggleMute();
  game.emitHud();
});

btnNewGame.addEventListener('click', () => {
  if (confirm('Vuoi iniziare una nuova partita e cancellare la base salvata?')) {
    game.resetGame(true);
  }
});

btnRepair.addEventListener('click', () => game.repairAllBuildings());
btnUpWalls.addEventListener('click', () => game.upgradeAllOfTypes(['wall', 'door', 'trap'], 'Mura/Trappole'));
btnUpMines.addEventListener('click', () => game.upgradeAllOfTypes(['mine'], 'Miniere'));
btnUpTurrets.addEventListener('click', () => game.upgradeAllOfTypes(['arrow', 'cannon', 'frost'], 'Torrette'));
btnSkip.addEventListener('click', () => game.skipToNight());
btnRestart.addEventListener('click', () => game.resetGame(true));

elLoadout.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.dataset.weapon) game.equipWeapon(btn.dataset.weapon);
  else if (btn.dataset.potion) game.usePotion();
});

elShopOverlay.addEventListener('mousedown', (e) => {
  if (e.target === elShopOverlay) game.toggleShop(false);
});

elShopModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.id === 'shop-close') game.toggleShop(false);
  else if (btn.dataset.shopGear) game.buyOrUpgradeGear(btn.dataset.shopGear);
  else if (btn.dataset.shopPotion) game.buyPotion();
});

elInspector.addEventListener('mousedown', (e) => {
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
function renderAbilities(hud) {
  const dashSec = hud.dashCd > 0 ? hud.dashCd.toFixed(1) : '0';
  const shockLocked = hud.heroLevel < HERO_ABILITIES.shockwave.unlockLevel;
  const shockSec = hud.shockwaveCd > 0 ? hud.shockwaveCd.toFixed(1) : '0';
  const sig = `${dashSec}|${shockLocked}|${shockSec}`;
  if (sig === lastAbilitySig) return;
  lastAbilitySig = sig;

  elAbilityBar.innerHTML = `
    <button class="game-btn ability-btn ${hud.dashCd <= 0 ? 'ready' : ''}" data-ability="dash" ${
      hud.dashCd > 0 ? 'disabled' : ''
    } title="Scatto rapido con invulnerabilità [SHIFT]">
      <span>SCATTO</span>
      <span class="keycap">SHF</span>
      ${hud.dashCd > 0 ? `<span class="ability-cd">${dashSec}s</span>` : ''}
    </button>
    <button class="game-btn ability-btn ${!shockLocked && hud.shockwaveCd <= 0 ? 'ready' : ''}" data-ability="shockwave" ${
      shockLocked || hud.shockwaveCd > 0 ? 'disabled' : ''
    } title="Onda d'Urto ad area [SPAZIO]">
      <span>${shockLocked ? `LV.${HERO_ABILITIES.shockwave.unlockLevel}` : 'ONDA'}</span>
      <span class="keycap">SPC</span>
      ${!shockLocked && hud.shockwaveCd > 0 ? `<span class="ability-cd">${shockSec}s</span>` : ''}
    </button>
  `;
}

elAbilityBar.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.dataset.ability === 'dash') game.triggerDash();
  else if (btn.dataset.ability === 'shockwave') game.triggerShockwave();
});
function updateWaveAndMenusHud(hud) {
  elWaveNum.textContent = hud.dayNumber;
  elThreatVal.textContent = `x${hud.threat.toFixed(1)}`;
  elThreatBadge.classList.toggle('high', hud.threat >= 2.0);
  elBossWarn.classList.toggle('hidden', !hud.isBossWave);

  if (!hud.cycleStarted) {
    elPhaseIcon.innerHTML = UI_SVGS.sun;
    elPhase.textContent = 'PREPARAZIONE';
    elWaveStatus.textContent = 'PIAZZA IL GOLD STASH [1]';
    elWaveStatus.classList.remove('night-alert');
  } else if (hud.isNight) {
    elPhaseIcon.innerHTML = UI_SVGS.moon;
    elPhase.textContent = `NOTTE • ${hud.phaseSec}s`;
    elWaveStatus.textContent = `ZOMBIE RIMASTI: ${hud.zombiesAlive}`;
    elWaveStatus.classList.add('night-alert');
  } else {
    elPhaseIcon.innerHTML = UI_SVGS.sun;
    elPhase.textContent = `GIORNO • ${hud.phaseSec}s`;
    elWaveStatus.textContent = hud.isBossWave
      ? 'PREPARA LE DIFESE: ARRIVA IL BOSS!'
      : 'COSTRUISCI • POTENZIA • ARMERIA [B]';
    elWaveStatus.classList.remove('night-alert');
  }

  // Menu Iniziale
  elMenuOverlay.classList.toggle('hidden', !hud.inMenu);
  if (hud.inMenu) {
    elMenuBest.textContent = `RECORD: ONDATA ${hud.bestWave}`;
    btnMenuContinue.classList.toggle('hidden', !hud.hasSave);
  }

  // Menu Pausa
  elPauseOverlay.classList.toggle('hidden', !hud.paused);
  if (hud.paused) {
    elPauseWave.textContent = hud.dayNumber;
    elPauseKills.textContent = hud.kills;
    elPauseLv.textContent = `LV.${hud.heroLevel}`;
  }
}

btnPause.addEventListener('click', () => game.togglePause());
btnMenuContinue.addEventListener('click', () => game.startFromMenu(true));
btnMenuNew.addEventListener('click', () => {
  if (!localStorage.getItem('zombs_reborn_save_v1') || confirm('Iniziare una nuova partita sovrascrivendo il salvataggio?')) {
    game.startFromMenu(false);
  }
});
btnPauseResume.addEventListener('click', () => game.togglePause(false));
btnPauseSave.addEventListener('click', () => {
  game.saveGame('Salvato ora');
  game.emitHud();
});
btnPauseMenu.addEventListener('click', () => game.returnToMenu());
btnUpMines.addEventListener('click', () => game.upgradeAllOfTypes(['mine', 'lumber', 'quarry'], 'Miniere/Farm'));
function renderSkillsAndRelics(hud) {
  // Badge punti abilità sul pulsante
  elSkillPtsBadge.textContent = hud.skillPoints;
  elSkillPtsBadge.classList.toggle('hidden', hud.skillPoints <= 0);

  // Modale Albero Abilità [C]
  if (!hud.skillsOpen) {
    elSkillsOverlay.classList.add('hidden');
    lastSkillsSig = '';
  } else {
    elSkillsOverlay.classList.remove('hidden');
    const sig = `${hud.skillPoints}|${JSON.stringify(hud.skills)}|${hud.relics.join(',')}`;
    if (sig !== lastSkillsSig) {
      lastSkillsSig = sig;
      const colsHtml = SKILL_BRANCHES.map((br) => {
        const list = Object.values(SKILLS).filter((s) => s.branch === br.id);
        const cards = list
          .map((s) => {
            const rank = hud.skills[s.id] || 0;
            const maxed = rank >= s.maxRank;
            const canUp = hud.skillPoints > 0 && !maxed;
            const pips = Array.from({ length: s.maxRank }, (_, i) =>
              `<span class="plaque-pip" style="${i < rank ? `background:${br.color}` : ''}"></span>`
            ).join('');
            return `
              <div class="skill-card">
                <div class="skill-top">
                  <span>${s.name}</span>
                  <span style="color:${br.color}">${rank}/${s.maxRank}</span>
                </div>
                <div class="plaque-pips">${pips}</div>
                <div class="skill-desc">${s.desc}</div>
                <button class="game-btn ${canUp ? 'btn-green' : 'btn-slate'} btn-mini" data-skill="${s.id}" ${
                  canUp ? '' : 'disabled'
                }>
                  ${maxed ? 'MAX' : '+1 GRADO'}
                </button>
              </div>
            `;
          })
          .join('');
        return `<div class="skill-col"><div class="skill-col-head" style="color:${br.color}">${br.name}</div>${cards}</div>`;
      }).join('');

      const relicsHtml = hud.relics.length
        ? `<div class="owned-relics-strip"><span class="wave-tag">RELIQUIE ATTIVE:</span>${hud.relics
            .map((id) => {
              const r = RELICS[id];
              const col = RELIC_RARITIES[r.rarity].color;
              return `<span class="relic-chip" style="border-color:${col};color:${col}" title="${r.desc}">${r.name}</span>`;
            })
            .join('')}</div>`
        : '';

      elSkillsModal.innerHTML = `
        <div class="shop-head">
          <div class="shop-title-wrap"><h2>ALBERO ABILITA EROE</h2></div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="shop-gold-pouch" style="color:#38bdf8">PUNTI: ${hud.skillPoints}</span>
            <button id="skills-close" class="insp-close">✕</button>
          </div>
        </div>
        <div class="skills-columns">${colsHtml}</div>
        ${relicsHtml}
      `;
    }
  }

  // Modale Scelta Reliquia all'Alba
  if (!hud.relicDraft) {
    elRelicOverlay.classList.add('hidden');
    lastRelicSig = '';
  } else {
    elRelicOverlay.classList.remove('hidden');
    const rSig = hud.relicDraft.map((r) => r.id).join(',');
    if (rSig !== lastRelicSig) {
      lastRelicSig = rSig;
      const cards = hud.relicDraft
        .map((r) => {
          const rar = RELIC_RARITIES[r.rarity];
          return `
            <div class="relic-card" style="border-color:${rar.color}">
              <div>
                <div class="relic-rarity" style="color:${rar.color}">${rar.label}</div>
                <div class="relic-name">${r.name}</div>
              </div>
              <div class="relic-desc">${r.desc}</div>
              <button class="game-btn btn-gold" data-pick-relic="${r.id}">SCEGLI</button>
            </div>
          `;
        })
        .join('');
      elRelicModal.innerHTML = `
        <div class="shop-head">
          <div class="shop-title-wrap"><h2>RICOMPENSA ALBA — SCEGLI UNA RELIQUIA</h2></div>
        </div>
        <div class="relic-grid">${cards}</div>
      `;
    }
  }
}

btnSkills.addEventListener('click', () => {
  game.sound.unlock();
  game.toggleSkills();
});

elSkillsOverlay.addEventListener('mousedown', (e) => {
  if (e.target === elSkillsOverlay) game.toggleSkills(false);
});

elSkillsModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.id === 'skills-close') game.toggleSkills(false);
  else if (btn.dataset.skill) game.buySkill(btn.dataset.skill);
});

elRelicModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn) return;
  game.sound.unlock();
  if (btn.dataset.pickRelic) game.pickRelic(btn.dataset.pickRelic);
});