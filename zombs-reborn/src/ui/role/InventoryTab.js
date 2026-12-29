import { ITEM_SLOTS, GEAR_PRESETS } from '../../data/config.js';
import { slotButton } from './shared.js';
import { bagHtml } from './BagSection.js';
import { wardrobeHtml } from './WardrobeSection.js';
import { buildUi } from '../buildState.js';
import { formatNumber } from '../../core/format.js';

// Disposizione del paperdoll: tre slot per lato
const LEFT_SLOTS = ['helm', 'armor', 'pants'];
const RIGHT_SLOTS = ['weapon', 'ring', 'boots'];

function dollColumn(game, ids) {
  const cells = ids.map((id) => {
    const name = ITEM_SLOTS.find((s) => s.id === id).name;
    const button = slotButton(game.equipped[id], id, { classId: game.hero.classId, selected: game.overlay?.uid, enhanceLevel: game.enhance[id], drag: `equip:${id}` });
    return `<div class="equip-cell" data-drop="equip:${id}">${button}<span>${name}</span></div>`;
  }).join('');
  return `<div class="doll-column">${cells}</div>`;
}

// La Reliquia sta al centro, sotto l'eroe: lo stesso spazio da entrambi i lati
function relicCell(game) {
  const button = slotButton(game.equipped.relic, 'relic', { classId: game.hero.classId, selected: game.overlay?.uid, drag: 'equip:relic' });
  return `<div class="equip-cell relic-cell" data-drop="equip:relic">${button}<span>Reliquia</span></div>`;
}

function presetsHtml(game) {
  return GEAR_PRESETS.map((name, i) => `
    <div class="preset">
      <button class="game-btn" data-action="papply" data-arg="${i}" ${game.presets[i] ? '' : 'disabled'} title="Indossa il preset">${name}</button>
      <button class="preset-save" data-action="psave" data-arg="${i}" title="Salva l’equipaggiamento attuale in ${name}">Salva</button>
    </div>`).join('');
}

// Le statistiche che contano di più, sotto l'eroe: le altre stanno in STATS
function vitalsHtml({ hero: { stats: s } }) {
  return [['Attacco', s.attack], ['HP', s.maxHp], ['Difesa', s.defense], ['Mana', s.maxMana]]
    .map(([label, value]) => `<li><span>${label}</span><b>${formatNumber(value)}</b></li>`).join('');
}

export function inventoryTabHtml(game) {
  if (buildUi.wardrobe) return wardrobeHtml(game);
  return `
    <div class="sheet">
    <section class="sheet-hero">
    <div class="paperdoll">
      ${dollColumn(game, LEFT_SLOTS)}
      <div class="doll-center">
        <div class="doll-buttons"><button class="game-btn" data-action="stats">STATS</button><button class="game-btn" data-action="wopen" title="Cambia l’aspetto senza toccare le statistiche">GUARDAROBA</button></div>
        <canvas class="hero-preview" width="340" height="400"></canvas>
        <span class="cp">CP <b>${formatNumber(game.hero.stats.cp)}</b></span>
        ${relicCell(game)}
      </div>
      ${dollColumn(game, RIGHT_SLOTS)}
    </div>
    <ul class="vitals inset">${vitalsHtml(game)}</ul>
    <div class="preset-bar">${presetsHtml(game)}</div>
    </section>
    <section class="sheet-bag">${bagHtml(game)}</section>
    </div>`;
}
