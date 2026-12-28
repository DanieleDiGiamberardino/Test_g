import { GEAR_SLOTS, ENHANCE, AWAKENINGS, RELIC_GRADES, getEnhanceCost, isAwakeningStep, enhanceCap, nextEnhanceCap } from '../../data/config.js';
import { canEnhance, previewEnhance } from '../../game/EnhanceSystem.js';
import { getEnhanceMultiplier } from '../../game/BonusSystem.js';
import { getRelicUpgradeCost, canUpgradeRelic, relicDescription } from '../../game/RelicSystem.js';
import { itemIcon } from '../icons.js';
import { itemColor, formatStat, percent } from './shared.js';
import { formatNumber } from '../../core/format.js';

const PREVIEW_STATS = [
  ['attack', 'Attacco', formatNumber],
  ['maxHp', 'HP', formatNumber],
  ['defense', 'Difesa', formatNumber],
  ['maxMana', 'Mana', formatNumber],
  ['crit', 'Critico', (v) => formatStat('crit', v)],
  ['speed', 'Velocità', formatNumber],
  ['cooldownMult', 'Ricarica abilità', percent],
];

// Solo le stat che il prossimo livello cambia davvero
function changes(game, slot) {
  const preview = previewEnhance(game, slot);
  if (!preview) return '';
  const { before, after } = preview;
  return PREVIEW_STATS.map(([key, label, show]) => {
    const diff = after[key] - before[key];
    if (Math.abs(diff) < 0.0005) return '';
    return `<li>${label}: ${show(before[key])} → <b>${show(after[key])}</b> <em>(${diff > 0 ? '+' : '−'}${show(Math.abs(diff))})</em></li>`;
  }).join('');
}

// Cinque tacche verso il prossimo Risveglio; l'ultima è il Risveglio stesso
function notches(level) {
  const { awakeningEvery: every, maxLevel } = ENHANCE;
  const filled = level >= maxLevel ? every : level % every;
  const next = Math.min(maxLevel, (Math.floor(level / every) + 1) * every);
  const cells = Array.from({ length: every }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('');
  return `<div class="notches">${cells}<small>${level >= maxLevel ? 'MAX' : `Risveglio a +${next}`}</small></div>`;
}

const bonusPct = (level) => `+${Math.round((getEnhanceMultiplier(level) - 1) * 100)}%`;

function button(game, slot, level) {
  if (level >= ENHANCE.maxLevel) return '<button class="game-btn" disabled>MAX</button>';
  if (level >= enhanceCap(game.hero.level)) {
    const from = ENHANCE.caps.find(([, cap]) => cap > level)[0];
    return `<button class="game-btn" disabled><strong>TETTO</strong><small>dal Lv. ${from}</small></button>`;
  }
  const cost = getEnhanceCost(level);
  const awaken = isAwakeningStep(level);
  return `
    <button class="game-btn ${awaken ? 'btn-awaken' : 'btn-gold'}" data-action="enhance" data-arg="${slot}" ${canEnhance(game, slot) ? '' : 'disabled'}>
      <strong>${awaken ? 'RISVEGLIA!' : 'POTENZIA'}</strong>
      <small>${formatNumber(cost.gold)} Oro${cost.fragments ? ` + ${cost.fragments}◆` : ''}</small>
    </button>`;
}

function slotRow(game, slot) {
  const level = game.enhance[slot.id];
  const item = game.equipped[slot.id];
  const max = level >= ENHANCE.maxLevel;
  const awaken = !max && isAwakeningStep(level);
  const stats = changes(game, slot.id);
  const note = !item && !max ? '<li class="hint">Slot vuoto: il bonus varrà sul prossimo oggetto.</li>' : '';
  return `
    <li class="enhance-row ${canEnhance(game, slot.id) ? 'ready' : ''} ${awaken ? 'awaken' : ''}">
      <span class="slot-ico ${item ? '' : 'empty'}" style="--rar:${item ? itemColor(item) : 'var(--line)'}">${itemIcon(item || { slot: slot.id }, game.hero.classId)}</span>
      <div class="enhance-info">
        <strong>${slot.name} +${level} <small>${item ? item.name : 'slot vuoto'}</small></strong>
        <span>Bonus slot: ${bonusPct(level)}${max ? '' : ` → <b>${bonusPct(level + 1)}</b>`}</span>
        <ul class="enhance-delta">${stats}${note}</ul>
        <span class="awaken-note">${awaken ? 'Il Risveglio dà' : 'Ogni Risveglio'}: ${AWAKENINGS[slot.id].desc}</span>
        ${notches(level)}
      </div>
      ${button(game, slot.id, level)}
    </li>`;
}

function relicRow(game) {
  const item = game.equipped.relic;
  if (!item) return '<p class="hint">Nessuna Reliquia equipaggiata: le lasciano Boss, Élite e Spedizioni.</p>';
  const cost = getRelicUpgradeCost(item);
  const next = cost === null ? '' : `<span>Grado ${RELIC_GRADES.roman[item.grade]}: <b>${relicDescription({ ...item, grade: item.grade + 1 })}</b></span>`;
  const action = cost === null ? '<button class="game-btn" disabled>MAX</button>' : `
    <button class="game-btn btn-awaken" data-action="relicup" data-arg="${item.uid}" ${canUpgradeRelic(game, item) ? '' : 'disabled'}>
      <strong>GRADO ${RELIC_GRADES.roman[item.grade]}</strong><small>${cost}◆</small>
    </button>`;
  return `
    <ul class="enhance-list">
      <li class="enhance-row relic-row ${canUpgradeRelic(game, item) ? 'ready' : ''}">
        <span class="slot-ico" style="--rar:${itemColor(item)}">${itemIcon(item)}</span>
        <div class="enhance-info">
          <strong>${item.name} <small>Grado ${RELIC_GRADES.roman[item.grade - 1]}</small></strong>
          <span>${relicDescription(item)}</span>
          ${next}
        </div>
        ${action}
      </li>
    </ul>`;
}

function capLine({ hero }) {
  const next = nextEnhanceCap(hero.level);
  return `<b>Tetto +${enhanceCap(hero.level)}</b>${next ? ` · dal Lv. ${next.level}: +${next.cap}` : ''}`;
}

export function enhanceTabHtml(game) {
  return `
    <p class="hint enhance-cap">${capLine(game)}</p>
    <p class="hint">Potenziare costa solo Oro; i Risvegli (+5, +10, +15, +20) anche ◆. Il livello resta allo slot.</p>
    <ul class="enhance-list">${GEAR_SLOTS.map((slot) => slotRow(game, slot)).join('')}</ul>
    <h3 class="enhance-title">RELIQUIA</h3>
    ${relicRow(game)}`;
}
