// Gradienti condivisi da tutte le icone illustrate. Vanno nella pagina una volta sola (vedi main.js):
// id ripetuti dentro pannelli nascosti lascerebbero le sagome senza colore

import { MATERIALS } from './metals.js';
import { HERO_MATERIALS } from '../../game/render/art/heroes/materials.js';

export { MATERIALS };

const stops = (colors) => colors.map((c, i) => `<stop offset="${Math.round((i / (colors.length - 1)) * 100)}%" stop-color="${c}"/>`).join('');
const linear = (id, colors) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${stops(colors)}</linearGradient>`;
const radial = (id, colors) => `<radialGradient id="${id}" cx="0.5" cy="0.42" r="0.68">${stops(colors)}</radialGradient>`;
// Alone: colore pieno al centro che sfuma nel nulla
const halo = (id, color) => `<radialGradient id="glow-${id}"><stop offset="0%" stop-color="${color}" stop-opacity="0.85"/><stop offset="55%" stop-color="${color}" stop-opacity="0.3"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

const BACKGROUNDS = {
  neutral: ['#33323d', '#0e0e13'],
  warrior: ['#4a2320', '#140a0b'],
  fire: ['#5a2408', '#170803'],
  frost: ['#10394f', '#05111c'],
  storm: ['#2a2a66', '#0a0a1e'],
  arcane: ['#3b1a5c', '#0f0620'],
  archer: ['#1f3f24', '#08140c'],
  holy: ['#57400f', '#1a1204'],
  relic: ['#3a2a3f', '#110b16'],
  'set-ratkin_king': ['#4d3a10', '#150f04'],
  'set-ashen': ['#46302b', '#120b0a'],
  'set-sage': ['#17325a', '#060e1e'],
  'set-seeker': ['#0f3d31', '#04120e'],
  'set-conqueror': ['#4c1618', '#150507'],
  'set-eclipse': ['#2d1b5c', '#0b0620'],
  'set-void': ['#35104a', '#0d0416'],
};

export const HALOS = {
  uncommon: '#4ade80', rare: '#38bdf8', epic: '#c084fc', legendary: '#f59e0b',
  brass: '#fbbf24', fire: '#ff8a1f', ice: '#7fd4f5', bolt: '#8ea2ff', arcane: '#b36bef', holy: '#ffdf6b', leaf: '#52c56a', blood: '#e0453b',
};

export const ICON_DEFS = `<svg id="icon-defs" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${[
  ...Object.entries(MATERIALS).map(([id, colors]) => linear(id, colors)),
  ...Object.entries(HERO_MATERIALS).map(([id, colors]) => linear(id, colors)),
  ...Object.entries(BACKGROUNDS).map(([id, colors]) => radial(`bg-${id}`, colors)),
  ...Object.entries(HALOS).map(([id, color]) => halo(id, color)),
].join('')}</defs></svg>`;
