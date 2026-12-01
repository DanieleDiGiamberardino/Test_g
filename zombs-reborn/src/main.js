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
const elPhase = document.getElementById('phase-label');
const elWave = document.getElementById('wave-label');
const elClockFill = document.getElementById('clock-fill');
const elHint = document.getElementById('hint-label');
const elHotbar = document.getElementById('hotbar');
const elInspector = document.getElementById('inspector-panel');
const elShopOverlay = document.getElementById('shop-overlay');
const elShopModal = document.getElementById('shop-modal');
const elSaveStatus = document.getElementById('save-status');
const elBestWave = document.getElementById('best-wave-label');

const btnShop = document.getElementById('btn-shop');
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

const BUILDING_SVGS = {
  stash: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="4" fill="#eab308" stroke="#1e293b" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="#fef08a" stroke="#1e293b" stroke-width="2.5"/><path d="M14 22l2-7 4 4 4-4 2 7z" fill="#b45309"/></svg>`,
  wall: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="3" fill="#92400e" stroke="#1e293b" stroke-width="3"/><rect x="11" y="11" width="18" height="18" fill="none" stroke="#451a03" stroke-width="2.5"/></svg>`,
  mine: `<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="4" fill="#ca8a04" stroke="#1e293b" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="#334155" stroke="#1e293b" stroke-width="2.5"/><circle cx="20" cy="20" r="4.5" fill="#facc15"/></svg>`,
  torch: `<svg viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="4" fill="#c2410c" stroke="#1e293b" stroke-width="3"/><circle cx="20" cy="20" r="8" fill="#fb923c"/><circle cx="20" cy="20" r="4.5" fill="#fef08a"/></svg>`,
  arrow: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill="#475569" stroke="#1e293b" stroke-width="3"/><path d="M12 24 Q20 10 28 24" fill="none" stroke="#92400e" stroke-width="3.5" stroke-linecap="round"/><line x1="20" y1="8" x2="20" y2="29" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/><polygon points="20,5 16,12 24,12" fill="#fef08a"/><circle cx="20" cy="23" r="5" fill="#cbd5e1" stroke="#1e293b" stroke-width="2"/></svg>`,
  cannon: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill="#334155" stroke="#1e293b" stroke-width="3"/><rect x="14" y="6" width="12" height="18" rx="2" fill="#0f172a" stroke="#1e293b" stroke-width="2"/><circle cx="20" cy="23" r="9" fill="#64748b" stroke="#1e293b" stroke-width="2.5"/><circle cx="20" cy="9" r="3" fill="#fb923c"/></svg>`,
  door: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="3" fill="#78350f" stroke="#1e293b" stroke-width="3"/><line x1="20" y1="7" x2="20" y2="33" stroke="#1e293b" stroke-width="3"/><circle cx="15" cy="20" r="2" fill="#facc15"/><circle cx="25" cy="20" r="2" fill="#facc15"/></svg>`,
};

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
  return parts.length ? parts.join(' ') : '<span class="cost-ok gold">GRATIS</span>';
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

  const weapons = [
    { id: 'pickaxe', icon: '⛏️', lv: hud.gear.pickaxe, title: 'Piccone (Raccolta)' },
    { id: 'sword', icon: '⚔️', lv: hud.gear.sword, title: 'Spada (Fendente ad arco)' },
    { id: 'bow', icon: '🏹', lv: hud.gear.bow, title: 'Arco (Distanza)' },
  ];

  const wHtml = weapons
    .map(
      (w) => `
      <button
        class="loadout-slot ${hud.activeWeapon === w.id ? 'active' : ''}"
        data-weapon="${w.id}"
        ${w.lv <= 0 ? 'disabled' : ''}
        title="${w.title}"
      >
        <span>${w.icon}</span>
        <span class="loadout-lv">${w.lv > 0 ? `L${w.lv}` : '🔒'}</span>
      </button>
    `
    )
    .join('');

  const potHtml = `
    <button
      class="loadout-slot"
      data-potion="use"
      ${hud.potions <= 0 || hud.playerHp >= hud.playerMaxHp ? 'disabled' : ''}
      title="Usa Pozione [Q] (+50% HP)"
    >
      <span class="loadout-key">Q</span>
      <span>🧪</span>
      <span class="loadout-lv">x${hud.potions}</span>
    </button>
  `;

  elLoadout.innerHTML = wHtml + potHtml;
}

function describeGearStats(item, lv) {
  if (lv <= 0) return 'Bloccato';
  const s = item.levels[lv - 1];
  if (item.id === 'pickaxe') return `+${s.yield} Risorse • ${s.damage} Danno`;
  if (item.id === 'sword') return `${s.damage} Danno • Arco ${s.range}px`;
  if (item.id === 'bow') return `${s.damage} Danno • Raggio ${s.range}px`;
  if (item.id === 'armor') return `+${s.bonusHp} HP • -${Math.round(s.dmgReduce * 100)}% Danni`;
  return '';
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

      return `
        <div class="shop-card">
          <div>
            <div class="shop-card-top">
              <span class="shop-card-name">${item.icon} ${item.name}</span>
              <span class="tier-badge" style="color:${lv > 0 ? item.levels[lv - 1].color : '#94a3b8'}">
                ${lv > 0 ? `Lv.${lv} ${item.levels[lv - 1].tier}` : 'Non sbloccato'}
              </span>
            </div>
            <p class="shop-card-desc">${item.desc}</p>
          </div>
          <div class="shop-card-stats">
            <div>Attuale: <strong>${describeGearStats(item, lv)}</strong></div>
            ${
              next
                ? `<div style="color:#4ade80; margin-top:2px;">Prossimo (${next.tier}): ${describeGearStats(
                    item,
                    lv + 1
                  )}</div>`
                : `<div style="color:#facc15; margin-top:2px;">★ Livello massimo raggiunto</div>`
            }
          </div>
          <button class="shop-buy-btn" data-shop-gear="${item.id}" ${canBuy ? '' : 'disabled'}>
            ${isMax ? '★ MAX' : lv === 0 ? `Sblocca (${next.costGold} ORO)` : `Potenzia (${next.costGold} ORO)`}
          </button>
        </div>
      `;
    })
    .join('');

  const canBuyPot = hud.potions < POTION_CONFIG.maxStack && hud.resources.gold >= POTION_CONFIG.costGold;
  const potionCardHtml = `
    <div class="shop-card wide">
      <div>
        <div class="shop-card-name">🧪 Pozione Curativa (${hud.potions}/${POTION_CONFIG.maxStack})</div>
        <p class="shop-card-desc">Premi [Q] in qualsiasi momento per curarti istantaneamente del 50% HP massimi.</p>
      </div>
      <button class="shop-buy-btn" data-shop-potion="buy" ${canBuyPot ? '' : 'disabled'}>
        ${
          hud.potions >= POTION_CONFIG.maxStack
            ? 'PIENO'
            : `Compra (${POTION_CONFIG.costGold} ORO)`
        }
      </button>
    </div>
  `;

  elShopModal.innerHTML = `
    <div class="shop-head">
      <h2>🛒 ARMERIA DEL GIOCATORE</h2>
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="shop-gold">🪙 ${hud.resources.gold} ORO</span>
        <button id="shop-close" class="insp-close">✕</button>
      </div>
    </div>
    <div class="shop-grid">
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

  const info = [`<span>❤️ ${st.maxHp} HP</span>`];
  if (st.turret) {
    const dps = Math.round(st.turret.damage / st.turret.fireRate);
    info.push(`<span>⚔️ ${st.turret.damage} (${dps} DPS)</span>`);
    info.push(`<span>🎯 ${st.turret.range}px</span>`);
    info.push(`<span>⚡ ${st.turret.fireRate}s</span>`);
    if (st.turret.splash > 0) info.push(`<span>💥 Area ${st.turret.splash}px</span>`);
  } else if (st.goldPerSec > 0) {
    info.push(`<span>🪙 +${st.goldPerSec} Oro/s</span>`);
  } else if (st.lightRadius > 0) {
    info.push(`<span>💡 Luce ${st.lightRadius}px</span>`);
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
          <span class="slot-svg">${BUILDING_SVGS[b.id] || b.icon}</span>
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
    const col = filled ? TIERS[lv].badge : 'rgba(255,255,255,0.14)';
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
        <span class="stat-card-label">⚔️ Danno</span>
        <span class="stat-card-val">${t.damage}${nt ? `<span class="stat-next">→${nt.damage}</span>` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card-label">🔥 DPS</span>
        <span class="stat-card-val">${dps}${nextDps ? `<span class="stat-next">→${nextDps}</span>` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card-label">🎯 Raggio</span>
        <span class="stat-card-val">${t.range}px${nt ? `<span class="stat-next">→${nt.range}</span>` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card-label">${t.splash > 0 ? '💥 Area' : '⚡ Cadenza'}</span>
        <span class="stat-card-val">${
          t.splash > 0
            ? `${t.splash}px${nt ? `<span class="stat-next">→${nt.splash}</span>` : ''}`
            : `${t.fireRate}s${nt ? `<span class="stat-next">→${nt.fireRate}s</span>` : ''}`
        }</span>
      </div>
    `);
  } else {
    if (b.stats.goldPerSec > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">🪙 Produzione</span>
          <span class="stat-card-val">+${b.stats.goldPerSec}/s${
            nextStats ? `<span class="stat-next">→+${nextStats.goldPerSec}</span>` : ''
          }</span>
        </div>
      `);
    }
    if (b.stats.lightRadius > 0) {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">💡 Raggio Luce</span>
          <span class="stat-card-val">${b.stats.lightRadius}px${
            nextStats ? `<span class="stat-next">→${nextStats.lightRadius}</span>` : ''
          }</span>
        </div>
      `);
    }
    if (b.id === 'stash') {
      cards.push(`
        <div class="stat-card">
          <span class="stat-card-label">🏰 Limite Base</span>
          <span class="stat-card-val">Tier ${b.level}${
            b.level < MAX_TIER ? `<span class="stat-next">→Tier ${b.level + 1}</span>` : ''
          }</span>
        </div>
      `);
    }
  }

  const targetHtml = b.stats.turret
    ? `
      <div class="target-section">
        <div class="target-label">Priorità di Fuoco (AI)</div>
        <div class="target-grid">
          ${TARGET_MODES.map(
            (m) => `
              <button class="target-btn ${b.targetMode === m.id ? 'active' : ''}" data-tmode="${m.id}">
                ${m.label}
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
        <div class="insp-icon-box">${BUILDING_SVGS[b.id] || b.def.icon}</div>
        <div>
          <div class="insp-title">
            <span>${name}</span>
            <span class="tier-badge" style="color:${tier.badge}">Lv.${b.level} ${tier.name}</span>
          </div>
          <div class="tier-pips">${tierPipsHtml}</div>
        </div>
      </div>
      <button id="insp-close" class="insp-close">✕</button>
    </div>

    <div class="insp-hp-wrap">
      <div class="insp-hp-row">
        <span>❤️ Salute</span>
        <span><strong>${Math.ceil(b.hp)}/${b.maxHp}</strong>${
          nextStats ? ` <span class="stat-next">→ ${nextStats.maxHp}</span>` : ''
        }</span>
      </div>
      <div class="hp-track"><div class="hp-fill player" style="width:${hpPct}%"></div></div>
    </div>

    ${cards.length ? `<div class="insp-stat-grid">${cards.join('')}</div>` : ''}
    ${targetHtml}
    ${warnHtml}

    <div class="insp-actions">
      <button id="insp-upgrade" class="insp-btn upgrade" ${check.ok ? '' : 'disabled'}>
        ${
          b.level >= MAX_TIER
            ? '★ LIVELLO MASSIMO'
            : `⬆️ Potenzia [E] &nbsp; ${renderCostPills(upCost, hud.resources)}`
        }
      </button>

      ${
        b.id !== 'stash' && sameUpCount > 1
          ? `<button id="insp-up-all" class="insp-btn">
               ⬆️ Potenzia tutti: ${name} (${sameUpCount})
             </button>`
          : ''
      }

      <div class="insp-row">
        <button id="insp-repair" class="insp-btn" ${
          repairCost > 0 && hud.resources.gold >= repairCost ? '' : 'disabled'
        }>
          🔧 Ripara (${repairCost}O)
        </button>
        ${
          b.id !== 'stash'
            ? `<button id="insp-sell" class="insp-btn sell" title="Rimborso: ${formatCostPlain(refund)}">
                 🗑️ Vendi [X]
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
    elHpStashText.textContent = 'Non piazzato';
    elHpStashFill.style.width = '0%';
  }

  if (!hud.cycleStarted) {
    elPhase.textContent = 'PREPARAZIONE';
    elWave.textContent = 'Ondata 1';
    elHint.textContent = 'Premi [1] per piazzare il Gold Stash e avviare le ondate!';
  } else {
    elPhase.textContent = hud.isNight ? `🌙 NOTTE (${hud.phaseSec}s)` : `☀️ GIORNO (${hud.phaseSec}s)`;
    elWave.textContent = hud.isNight ? `Zombie: ${hud.zombiesAlive}` : `Ondata ${hud.dayNumber}`;
    elHint.textContent = hud.isNight
      ? 'Usa [TAB] per cambiare arma, [Q] per curarti e [B] per l’Armeria!'
      : 'Spendi Oro in Armeria [B] per Picconi più rapidi, Spada, Arco e Armatura.';
  }

  elClockFill.style.width = `${hud.phasePct}%`;
  elClockFill.classList.toggle('night', hud.isNight);

  btnMute.textContent = hud.muted ? '🔇' : '🔊';
  elSaveStatus.textContent = hud.saveStatus;
  elBestWave.textContent = `Record: ${hud.bestWave}`;

  btnRepair.textContent = `🔧 Ripara Base (${hud.repairCost}O)`;
  btnRepair.disabled = hud.repairCost <= 0 || hud.resources.gold < hud.repairCost;

  btnUpWalls.textContent = `⬆️ Mura (${hud.upWallsCount})`;
  btnUpWalls.disabled = hud.upWallsCount === 0;
  btnUpMines.textContent = `⬆️ Miniere (${hud.upMinesCount})`;
  btnUpMines.disabled = hud.upMinesCount === 0;
  btnUpTurrets.textContent = `⬆️ Torrette (${hud.upTurretsCount})`;
  btnUpTurrets.disabled = hud.upTurretsCount === 0;

  btnSkip.classList.toggle('hidden', !hud.cycleStarted || hud.isNight);

  elGameOver.classList.toggle('hidden', !hud.gameOver);
  if (hud.gameOver) {
    elGameOverReason.textContent = hud.gameOverReason;
    elStatWaves.textContent = hud.dayNumber;
    elStatBest.textContent = hud.bestWave;
    elStatKills.textContent = hud.kills;
  }

  renderLoadout(hud);
  renderShop(hud);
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
btnUpWalls.addEventListener('click', () => game.upgradeAllOfTypes(['wall', 'door'], 'Mura/Porte'));
btnUpMines.addEventListener('click', () => game.upgradeAllOfTypes(['mine'], 'Miniere'));
btnUpTurrets.addEventListener('click', () => game.upgradeAllOfTypes(['arrow', 'cannon'], 'Torrette'));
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