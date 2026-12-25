// Forgia: Forgiatura Mirata per slot, oppure le stesse righe di Enhance della scheda personaggio
import { GEAR_SLOTS, ITEM_SETS } from '../../data/config.js';
import { FORGE } from '../../data/camp.js';
import { forgeCost, forgeOdds, forgeBlock, forgeSets } from '../../game/ForgeSystem.js';
import { enhanceTabHtml } from '../role/EnhanceTab.js';
import { itemIcon } from '../icons.js';
import { itemColor } from '../role/shared.js';
import { formatNumber } from '../../core/format.js';

const TABS = [['forge', 'Forgia Mirata'], ['enhance', 'Enhance']];
const pc = (v) => `${Math.round(v * 100)}%`;

function tierButton(game, slot, tier) {
  const { gold, fragments } = forgeCost(game, tier);
  const block = forgeBlock(game, tier);
  return `
    <button class="game-btn ${tier === 'epic' ? 'btn-awaken' : 'btn-gold'}" data-action="forge" data-arg="${slot}:${tier}" ${block ? `disabled title="${block}"` : ''}>
      <strong>${tier === 'epic' ? 'EPICA' : 'FORGIA'}</strong>
      <small>${formatNumber(gold)} Oro${fragments ? ` + ${fragments}◆` : ''}</small>
    </button>`;
}

function slotRow(game, { id, name }) {
  const item = game.equipped[id];
  const sets = forgeSets(game, id).map((s) => ITEM_SETS[s].name).join(', ');
  return `
    <li class="forge-row">
      <span class="slot-ico ${item ? '' : 'empty'}" style="--rar:${item ? itemColor(item) : 'var(--line)'}">${itemIcon(item || { slot: id }, game.hero.classId)}</span>
      <div><strong>${name}</strong><span>${item ? `${item.name} • Lv. ${item.level}` : 'slot vuoto'}</span>${sets ? `<small>Set possibili: ${sets}</small>` : ''}</div>
      ${tierButton(game, id, 'standard')}
      ${tierButton(game, id, 'epic')}
    </li>`;
}

function mirataHtml(game) {
  const base = forgeOdds(game, 'standard');
  const epic = forgeOdds(game, 'epic');
  return `
    <p class="hint">Un pezzo di Lv. ${game.hero.level} nello slot che scegli.
    ${FORGE.tiers.standard.name}: Raro, ${pc(base.upgrade)} Epico.
    ${FORGE.tiers.epic.name}: Epico, ${pc(epic.upgrade)} Leggendario${epic.set ? `, ${pc(epic.set)} Set` : ''}.</p>
    <ul>${GEAR_SLOTS.map((slot) => slotRow(game, slot)).join('')}</ul>`;
}

export function forgeHtml(game) {
  const tab = game.forgeTab === 'enhance' ? 'enhance' : 'forge';
  return `
    <nav class="sub-tabs">${TABS.map(([id, label]) => `<button class="role-tab ${id === tab ? 'active' : ''}" data-action="forgetab" data-arg="${id}">${label}</button>`).join('')}</nav>
    ${tab === 'enhance' ? enhanceTabHtml(game) : mirataHtml(game)}`;
}
