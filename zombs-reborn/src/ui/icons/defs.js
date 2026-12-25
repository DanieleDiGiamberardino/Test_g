// Gradienti condivisi da tutte le icone illustrate. Vanno nella pagina una volta sola (vedi main.js):
// id ripetuti dentro pannelli nascosti lascerebbero le sagome senza colore

const stops = (colors) => colors.map((c, i) => `<stop offset="${Math.round((i / (colors.length - 1)) * 100)}%" stop-color="${c}"/>`).join('');
const linear = (id, colors) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${stops(colors)}</linearGradient>`;
const radial = (id, colors) => `<radialGradient id="${id}" cx="0.5" cy="0.42" r="0.68">${stops(colors)}</radialGradient>`;
// Alone: colore pieno al centro che sfuma nel nulla
const halo = (id, color) => `<radialGradient id="glow-${id}"><stop offset="0%" stop-color="${color}" stop-opacity="0.85"/><stop offset="55%" stop-color="${color}" stop-opacity="0.3"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

// Materiali: chiaro, medio, scuro
export const MATERIALS = {
  steel: ['#f4f7fb', '#9aa7ba', '#414b5e'],
  iron: ['#b9bcc4', '#70747f', '#33363f'],
  gold: ['#fff1b0', '#e0a82e', '#7a4a0c'],
  bronze: ['#e8c08a', '#a8702f', '#4d2f12'],
  wood: ['#b98752', '#7c4f28', '#3a2210'],
  leather: ['#a9724a', '#6e4128', '#2f1a10'],
  bone: ['#fdf6e3', '#cbbd9a', '#6f6248'],
  fire: ['#fff3a6', '#ff8a1f', '#b3200f'],
  ice: ['#f2fdff', '#7fd4f5', '#23648f'],
  bolt: ['#ffffff', '#a9c8ff', '#5b5bd6'],
  arcane: ['#f6e3ff', '#b36bef', '#4c1d8f'],
  holy: ['#fffdf0', '#ffdf6b', '#d08a12'],
  leaf: ['#d9ffd2', '#52c56a', '#14532d'],
  blood: ['#ff9a8a', '#d0342c', '#5c0d12'],
  shadow: ['#8b83a8', '#453d63', '#17132a'],
  // Metalli dei sette Set
  'set-ratkin_king': ['#ffe3a1', '#c2871f', '#5b3a0a'],
  'set-ashen': ['#d8d2cf', '#7b6a66', '#2c1f1d'],
  'set-sage': ['#dbeeff', '#4f8fe0', '#16305f'],
  'set-seeker': ['#e4ffd9', '#3fbf85', '#0e4a3a'],
  'set-conqueror': ['#ffd2c4', '#c7413a', '#4f0f14'],
  'set-eclipse': ['#ffd9a0', '#8a5cd6', '#1d1145'],
  'set-void': ['#ffd6f4', '#c2309a', '#2b0636'],
};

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
  'set-void': ['#44093f', '#10020f'],
};

const HALOS = {
  uncommon: '#4ade80', rare: '#38bdf8', epic: '#c084fc', legendary: '#f59e0b',
  fire: '#ff8a1f', ice: '#7fd4f5', bolt: '#8ea2ff', arcane: '#b36bef', holy: '#ffdf6b', leaf: '#52c56a', blood: '#e0453b',
};

export const ICON_DEFS = `<svg id="icon-defs" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${[
  ...Object.entries(MATERIALS).map(([id, colors]) => linear(id, colors)),
  ...Object.entries(BACKGROUNDS).map(([id, colors]) => radial(`bg-${id}`, colors)),
  ...Object.entries(HALOS).map(([id, color]) => halo(id, color)),
].join('')}</defs></svg>`;
