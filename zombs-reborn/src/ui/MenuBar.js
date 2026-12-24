import { $, setHtml } from './dom.js';
import { UI_SVGS } from './icons.js';

const TABS = [
  { id: 'battle', label: 'Battle', panel: null },
  { id: 'role', label: 'Role', panel: 'role', key: 'C' },
  { id: 'quest', label: 'Quest', panel: 'quest', key: 'J' },
  { id: 'map', label: 'Mappa', panel: 'map', key: 'M' },
  { id: 'dungeon', label: 'Dungeon', panel: 'dungeon', key: 'G' },
];

export function renderMenuBar(game) {
  setHtml($('menu-bar'), String(game.panel), () => TABS.map((t) => `
    <button class="menu-tab ${game.panel === t.panel ? 'active' : ''}" data-action="${t.id}">
      ${UI_SVGS[t.id]}<span>${t.label}</span>${t.key ? `<span class="keycap">${t.key}</span>` : ''}
    </button>`).join('') + `
    <button class="menu-tab" data-action="menu" title="Salva e torna alla scelta dell’eroe">${UI_SVGS.role}<span>Cambia Eroe</span></button>`);
}
