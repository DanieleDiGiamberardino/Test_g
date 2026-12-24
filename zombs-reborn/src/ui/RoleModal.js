import { $, setHtml, show } from './dom.js';
import { SLOT_SVGS, SKILL_SVGS } from './icons.js';
import {
  ITEM_SLOTS, RARITIES, SKILLS, SKILL_MAX_LEVEL, INVENTORY_SIZE, getSkillUpgradeCost,
} from '../data/config.js';
import { getSellValue, getItemPower } from '../game/InventorySystem.js';
import { canUpgradeSkill, getSkillPower } from '../game/SkillSystem.js';

const STAT_LABELS = { attack: 'Attacco', defense: 'Difesa', hp: 'HP', mana: 'Mana', crit: 'Critico', speed: 'Velocità' };
let selected = null; // uid dell'oggetto selezionato

export function selectItem(uid) {
  selected = uid;
}

const formatStat = (key, value) => (key === 'crit' ? `${(value * 100).toFixed(1)}%` : Math.round(value));

function slotButton(item, slot, extra = '') {
  if (!item) return `<div class="item-slot empty ${extra}">${slot ? SLOT_SVGS[slot] : ''}</div>`;
  return `
    <button class="item-slot ${extra} ${selected === item.uid ? 'selected' : ''}" style="--rar:${RARITIES[item.rarity].color}" data-action="select" data-arg="${item.uid}" title="${item.name}">
      ${SLOT_SVGS[item.slot]}<span class="item-lv">${item.level}</span>
    </button>`;
}

function detailHtml(game) {
  const equippedItem = Object.values(game.equipped).find((i) => i?.uid === selected);
  const item = equippedItem || game.inventory.find((i) => i.uid === selected);
  if (!item) return '<p class="hint">Seleziona un oggetto.</p>';

  const rar = RARITIES[item.rarity];
  const current = equippedItem ? null : game.equipped[item.slot];
  const keys = [...new Set([...Object.keys(item.stats), ...Object.keys(current?.stats || {})])];
  const rows = keys.map((k) => {
    const value = item.stats[k] || 0;
    const diff = equippedItem ? 0 : value - (current?.stats[k] || 0);
    const delta = Math.abs(diff) > 0.0001
      ? `<em class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : '−'}${formatStat(k, Math.abs(diff))}</em>`
      : '';
    return `<li><span>${STAT_LABELS[k]}</span><b>${formatStat(k, value)}</b>${delta}</li>`;
  }).join('');

  const actions = equippedItem
    ? `<button class="game-btn" data-action="unequip" data-arg="${item.slot}" ${game.inventory.length >= INVENTORY_SIZE ? 'disabled title="Zaino pieno"' : ''}>RIMUOVI</button>`
    : `<button class="game-btn btn-green" data-action="equip" data-arg="${item.uid}">EQUIPAGGIA</button>
       <button class="game-btn btn-gold" data-action="sell" data-arg="${item.uid}">VENDI ${getSellValue(item)}G</button>
       <button class="game-btn" data-action="salvage" data-arg="${item.uid}">SMONTA ${rar.fragments}◆</button>`;

  return `
    <strong style="color:${rar.color}">${item.name}</strong>
    <span class="hint">${rar.name} • Lv.${item.level} • Potenza ${getItemPower(item)}</span>
    <ul class="stat-list">${rows}</ul>
    <div class="detail-actions">${actions}</div>`;
}

function skillsHtml(game) {
  return SKILLS.map((s) => {
    const level = game.skillLevels[s.id];
    const max = level >= SKILL_MAX_LEVEL;
    const cost = getSkillUpgradeCost(level);
    const label = max ? 'MAX' : `${cost.gold}G${cost.fragments ? ` + ${cost.fragments}◆` : ''}`;
    return `
      <li>
        <span class="skill-ico">${SKILL_SVGS[s.id]}</span>
        <div><strong>${s.name} <small>Lv.${level}</small></strong><span>Efficacia ${Math.round(getSkillPower(game, s.id) * 100)}%</span></div>
        <button class="game-btn btn-gold" data-action="upgrade" data-arg="${s.id}" ${canUpgradeSkill(game, s.id) ? '' : 'disabled'}>${label}</button>
      </li>`;
  }).join('');
}

export function renderRoleModal(game) {
  const el = $('role-panel');
  show(el, game.panel === 'role');
  if (game.panel !== 'role') return;

  const s = game.hero.stats;
  const sig = [
    selected, game.gold, game.fragments, s.attack, s.defense, s.maxHp, s.maxMana, s.cp,
    game.inventory.map((i) => i.uid).join(','),
    Object.values(game.equipped).map((i) => i?.uid).join(','),
    Object.values(game.skillLevels).join(','),
  ].join('|');

  setHtml(el, sig, () => {
    const equipment = ITEM_SLOTS.map((slot) => `
      <div class="equip-cell">${slotButton(game.equipped[slot.id], slot.id)}<span>${slot.name}</span></div>`).join('');
    const grid = Array.from({ length: INVENTORY_SIZE }, (_, i) => slotButton(game.inventory[i], null)).join('');
    const stats = [
      ['Potenza (CP)', s.cp], ['HP', s.maxHp], ['Mana', s.maxMana],
      ['Attacco', s.attack], ['Difesa', s.defense], ['Critico', `${(s.crit * 100).toFixed(1)}%`],
    ].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');

    return `
      <header><h2>SCHEDA PERSONAGGIO</h2><span>${game.gold} Oro • ${game.fragments} ◆</span><button class="close-btn" data-action="battle">✕</button></header>
      <div class="role-body">
        <section>
          <div class="equip-grid">${equipment}</div>
          <ul class="stat-list">${stats}</ul>
          <ul class="skill-list">${skillsHtml(game)}</ul>
        </section>
        <section>
          <h3>ZAINO ${game.inventory.length}/${INVENTORY_SIZE}</h3>
          <div class="inv-grid">${grid}</div>
          <div class="item-detail">${detailHtml(game)}</div>
        </section>
      </div>`;
  });
}
