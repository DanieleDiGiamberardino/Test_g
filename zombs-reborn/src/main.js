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
  SKILL_BRANCHES,
  SKILLS,
  RELIC_RARITIES,
  RELICS,
  getBuildingStats,
  getUpgradeCost,
} from './data/config.js';
import { EQUIP_SLOTS, SLOT_IDS, STAT_CONFIG } from './data/equipment.js';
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
  digPanel: $('dig-panel'),
  digDropCard: $('dig-drop-card'),
  shopOverlay: $('shop-overlay'),
  shopModal: $('shop-modal'),
  skillsOverlay: $('skills-overlay'),
  skillsModal: $('skills-modal'),
  skillPtsBadge: $('skill-pts-badge'),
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
  btnSkills: $('btn-skills'),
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
};

const DISPLAY_NAMES = { arrow: 'Balestra' };
const sigs = { hotbar: '', inspector: '', loadout: '', shop: '', ability: '', skills: '', relic: '', loot: '' };
let game;
let lastBannerSeq = 0;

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

function renderSkillsAndRelics(hud) {
  dom.skillPtsBadge.textContent = hud.skillPoints;
  dom.skillPtsBadge.classList.toggle('hidden', hud.skillPoints <= 0);

  if (!hud.skillsOpen) {
    dom.skillsOverlay.classList.add('hidden');
    sigs.skills = '';
  } else {
    dom.skillsOverlay.classList.remove('hidden');
    const sig = `${hud.skillPoints}|${JSON.stringify(hud.skills)}|${hud.relics.join(',')}`;
    if (sig !== sigs.skills) {
      sigs.skills = sig;
      const colsHtml = SKILL_BRANCHES.map((br) => {
        const cards = Object.values(SKILLS)
          .filter((s) => s.branch === br.id)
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
                <button class="game-btn ${canUp ? 'btn-green' : 'btn-slate'} btn-mini" data-skill="${s.id}" ${canUp ? '' : 'disabled'}>
                  ${maxed ? 'MAX' : '+1 GRADO'}
                </button>
              </div>`;
          })
          .join('');
        return `<div class="skill-col"><div class="skill-col-head" style="color:${br.color}">${br.name}</div>${cards}</div>`;
      }).join('');

      const relicsHtml = `
        <div class="owned-relics-strip">
          <span class="wave-tag">RELIQUIE (${hud.relics.length}/${Object.keys(RELICS).length}):</span>
          ${
            hud.relics.length
              ? hud.relics
                  .map((id) => {
                    const r = RELICS[id];
                    const col = RELIC_RARITIES[r.rarity].color;
                    return `<span class="relic-chip" style="border-color:${col};color:${col}" title="${r.desc}">${r.name}</span>`;
                  })
                  .join('')
              : `<span class="skill-desc">Nessuna ancora — supera la Notte 1 (e poi ogni 2 notti / Boss) per sceglierne una all'alba.</span>`
          }
        </div>`;

      dom.skillsModal.innerHTML = `
        <div class="shop-head">
          <div class="shop-title-wrap"><h2>ALBERO ABILITA EROE</h2></div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="shop-gold-pouch" style="color:#38bdf8">PUNTI: ${hud.skillPoints}</span>
            <button id="skills-close" class="insp-close">✕</button>
          </div>
        </div>
        <div class="skills-columns">${colsHtml}</div>
        ${relicsHtml}`;
    }
  }

  if (!hud.relicDraft) {
    dom.relicOverlay.classList.add('hidden');
    sigs.relic = '';
  } else {
    dom.relicOverlay.classList.remove('hidden');
    const rSig = hud.relicDraft.map((r) => r.id).join(',');
    if (rSig !== sigs.relic) {
      sigs.relic = rSig;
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
            </div>`;
        })
        .join('');
      dom.relicModal.innerHTML = `
        <div class="shop-head">
          <div class="shop-title-wrap"><h2>RICOMPENSA ALBA — SCEGLI UNA RELIQUIA</h2></div>
        </div>
        <div class="relic-grid">${cards}</div>`;
    }
  }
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
  // Arc from just below left horizon (p=0) through zenith (p=0.5) to below right horizon (p=1)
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

function formatLootStat(key, val) {
  const cfg = STAT_CONFIG[key];
  if (!cfg) return String(val);
  if (cfg.isPercent) return `+${(val * 100).toFixed(1).replace(/\.0$/, '')}%`;
  return `+${val}`;
}

function renderLoot(hud) {
  const loot = hud.loot;
  if (!loot || !dom.digPanel || !dom.digDropCard) return;

  const eqSig = SLOT_IDS.map((s) => loot.equipped[s]?.id || '0').join(',');
  const pendId = loot.pendingDrop?.id || 'none';
  const sig = `${loot.digCharges}|${loot.drill.level}|${loot.drill.xp}|${eqSig}|${pendId}|${loot.autoDig ? 1 : 0}`;
  if (sig === sigs.loot) return;
  sigs.loot = sig;

  const xpPct = loot.drill.isMax ? 100 : Math.min(100, Math.round((loot.drill.xp / loot.drill.xpToNext) * 100));
  const xpText = loot.drill.isMax ? 'MAX' : `${loot.drill.xp}/${loot.drill.xpToNext} XP`;

  const slotsHtml = SLOT_IDS.map((slotId) => {
    const cfg = EQUIP_SLOTS[slotId];
    const item = loot.equipped[slotId];
    const title = item
      ? `${item.name} (Lv.${item.level} • ${item.rarityName})\n` +
        Object.entries(item.stats)
          .map(([k, v]) => `${STAT_CONFIG[k]?.label || k}: ${formatLootStat(k, v)}`)
          .join('\n')
      : `${cfg.name}: Vuoto`;

    return `
      <div class="dig-slot ${item ? 'filled' : ''}" style="--rarity:${item ? item.color : '#475569'}" title="${title}">
        <span class="dig-slot-tag">${cfg.name.slice(0, 3).toUpperCase()}</span>
        <strong class="dig-slot-lv">${item ? `L${item.level}` : '—'}</strong>
      </div>
    `;
  }).join('');

  const canDig = loot.digCharges > 0 && !loot.pendingDrop;
  dom.digPanel.innerHTML = `
    <div class="dig-head">
      <span class="box-title">TRIVELLA LV.${loot.drill.level}</span>
      <span class="dig-power">⚡ ${loot.bonuses.totalPower}</span>
    </div>
    <div class="bar-wrap">
      <div class="bar-meta"><span>DROP TIER</span><strong>${xpText}</strong></div>
      <div class="bar-track xp-track">
        <div class="bar-fill drill" style="width:${xpPct}%"></div>
      </div>
    </div>
    <div class="dig-slots">${slotsHtml}</div>
    <div class="dig-actions">
      <button id="btn-dig" class="game-btn btn-gold dig-btn" ${canDig ? '' : 'disabled'}>
        <span>SCAVA [F]</span>
        <span class="dig-charges">${loot.digCharges}</span>
      </button>
      <button id="btn-autodig" class="game-btn btn-mini ${loot.autoDig ? 'active-auto' : ''}" title="Scava automaticamente quando hai cariche">
        AUTO
      </button>
    </div>
  `;

  if (!loot.pendingDrop) {
    dom.digDropCard.classList.add('hidden');
    dom.digDropCard.innerHTML = '';
    return;
  }

  const item = loot.pendingDrop;
  const cmp = loot.pendingCompare;
  const delta = cmp.powerDelta;
  const deltaClass = delta > 0 ? 'up' : delta < 0 ? 'down' : 'eq';
  const deltaLabel = !cmp.current ? 'NUOVO' : delta > 0 ? `▲ +${delta}` : delta < 0 ? `▼ ${delta}` : '═ 0';

  const statsHtml = Object.entries(item.stats)
    .map(([k, v]) => {
      const label = STAT_CONFIG[k]?.label || k;
      const curVal = cmp.current?.stats?.[k] || 0;
      const diffCls = v > curVal ? 'up' : v < curVal ? 'down' : '';
      return `<div class="drop-stat ${diffCls}"><span>${label}</span><strong>${formatLootStat(k, v)}</strong></div>`;
    })
    .join('');

  dom.digDropCard.classList.remove('hidden');
  dom.digDropCard.style.setProperty('--rarity', item.color);
  dom.digDropCard.innerHTML = `
    <div class="drop-head">
      <div>
        <div class="drop-rarity" style="color:${item.color}">${item.rarityName.toUpperCase()} • ${EQUIP_SLOTS[item.slot].name.toUpperCase()} LV.${item.level}</div>
        <div class="drop-name">${item.name}</div>
      </div>
      <div class="drop-delta ${deltaClass}">${deltaLabel}</div>
    </div>
    <div class="drop-stats">${statsHtml}</div>
    <div class="drop-btns">
      <button id="btn-loot-equip" class="game-btn btn-green">EQUIPAGGIA</button>
      <button id="btn-loot-recycle" class="game-btn btn-slate">RICICLA (+${item.sellGold}G)</button>
    </div>
  `;
}

function onHudUpdate(hud) {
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
  dom.btnSkills.disabled = nightLock;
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
  renderSkillsAndRelics(hud);
  renderHotbar(hud);
  renderInspector(hud);
  renderLoot(hud);
  if (hud.banner && hud.banner.seq !== lastBannerSeq) {
    lastBannerSeq = hud.banner.seq;
    showBanner(hud.banner);
  }
}

// === AVVIO & EVENT DELEGATION ===
game = new Game($('game-canvas'), $('minimap'), onHudUpdate);
game.emitHud();

dom.btnShop.addEventListener('click', () => { game.sound.unlock(); game.toggleShop(); });
dom.btnSkills.addEventListener('click', () => { game.sound.unlock(); game.toggleSkills(); });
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

// Single delegated listener for hotbar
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

dom.skillsOverlay.addEventListener('mousedown', (e) => { if (e.target === dom.skillsOverlay) game.toggleSkills(false); });
dom.skillsModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.id === 'skills-close') game.toggleSkills(false);
  else if (btn.dataset.skill) game.buySkill(btn.dataset.skill);
});

dom.relicModal.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn) return;
  game.sound.unlock();
  if (btn.dataset.pickRelic) game.pickRelic(btn.dataset.pickRelic);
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

dom.digPanel.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.id === 'btn-dig') game.digLoot();
  else if (btn.id === 'btn-autodig') game.toggleAutoDig();
});

dom.digDropCard.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  game.sound.unlock();
  if (btn.id === 'btn-loot-equip') game.equipPendingLoot();
  else if (btn.id === 'btn-loot-recycle') game.recyclePendingLoot();
});