import {
  BUILDINGS,
  MAX_TIER,
  TIERS,
  TARGET_MODES,
  getBuildingStats,
  getUpgradeCost,
} from '../data/config.js';
import { BUILDING_SVGS } from './icons.js';
import { dom, getDisplayName, formatCostPlain, renderCostPills } from './dom.js';

let hotbarSig = '';
let inspectorSig = '';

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

export function renderHotbar(hud, game) {
  const sig = [
    hud.selectedBuild,
    hud.hasStash,
    hud.resources.wood,
    hud.resources.stone,
    hud.resources.gold,
    ...Object.keys(BUILDINGS).map((id) => game.countBuildings(id)),
  ].join('|');
  if (sig === hotbarSig) return;
  hotbarSig = sig;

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

export function renderInspector(hud, game) {
  const b = hud.selectedEntity;
  if (!b) {
    dom.inspector.classList.add('hidden');
    inspectorSig = '';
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
  if (sig === inspectorSig) return;
  inspectorSig = sig;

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