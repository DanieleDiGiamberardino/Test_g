import { SHOP_ITEMS, POTION_CONFIG, HERO_ABILITIES } from '../data/config.js';
import { UI_SVGS, getGearSvg } from './icons.js';
import { dom } from './dom.js';

let loadoutSig = '';
let abilitySig = '';
let shopSig = '';

export function renderLoadout(hud) {
  const sig = `${hud.activeWeapon}|${hud.gear.pickaxe}|${hud.gear.sword}|${hud.gear.bow}|${hud.potions}|${hud.playerHp < hud.playerMaxHp}`;
  if (sig === loadoutSig) return;
  loadoutSig = sig;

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

export function renderAbilities(hud) {
  const dashSec = hud.dashCd > 0 ? hud.dashCd.toFixed(1) : '0';
  const shockLocked = hud.heroLevel < HERO_ABILITIES.shockwave.unlockLevel;
  const shockSec = hud.shockwaveCd > 0 ? hud.shockwaveCd.toFixed(1) : '0';
  const sig = `${dashSec}|${shockLocked}|${shockSec}`;
  if (sig === abilitySig) return;
  abilitySig = sig;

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

export function renderShop(hud) {
  if (!hud.shopOpen) {
    dom.shopOverlay.classList.add('hidden');
    shopSig = '';
    return;
  }
  dom.shopOverlay.classList.remove('hidden');

  const sig = `${hud.resources.gold}|${hud.gear.pickaxe}|${hud.gear.sword}|${hud.gear.bow}|${hud.gear.armor}|${hud.potions}`;
  if (sig === shopSig) return;
  shopSig = sig;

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