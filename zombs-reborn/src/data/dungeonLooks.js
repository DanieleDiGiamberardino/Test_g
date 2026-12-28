// Le nove Spedizioni oltre la Cripta: la pietra viene dal bioma in cui sta l'ingresso, rune e accenti dal tema
// della Spedizione. Pietra poco satura e `ambient` mai sotto quello della Cripta: a terra si deve leggere tutto
const WARM = { color: '#ffa04a', radius: 262, power: 0.95 };
const HERO = { color: '#ffe6c2', radius: 320, power: 0.85 };
const ALLY = { color: '#d6e4ff', radius: 265, power: 0.8 };

// `stones`: la prima è il colore di fondo; `wall`: giunti, pietra, filo in luce.
// `slab`: filo chiaro, filo scuro e crepa delle lastre; `dirt`: macchie; `flame`: [fuori, dentro]; `halo`: [vicino, largo];
// `outline`: filo scuro sotto i bordi dei preavvisi, dove la pietra è rossa come loro
const look = ({ stones, border, joint, wall, slab, dirt, shade, ambient, edge, torch = WARM, hero = HERO, outline }) => ({
  outline,
  floor: { floor: stones[0], border, stones, joint, wall, slab, dirt },
  light: { tint: shade, alpha: 0.5, reach: [0.22, 0.16], soft: 0.3, ao: 0.6 },
  dark: { ambient, edge: [...edge, 0.42], hero, ally: ALLY, torch },
});

export const BIOME_DUNGEON_LOOKS = {
  // Lightshire: pietra grigia mangiata dal muschio
  citadel: look({
    stones: ['#6b7869', '#5f6d60', '#78856f', '#637262'], border: '#829080', joint: '#35443a', wall: ['#16211c', '#58695c', '#8fa38e'],
    slab: ['rgba(226, 240, 212, 0.16)', 'rgba(12, 30, 20, 0.22)', 'rgba(16, 40, 24, 0.5)'], dirt: { dark: [38, 74, 34], light: [214, 226, 184] },
    shade: [8, 28, 24], ambient: '#4a6c62', edge: [8, 34, 28],
  }),
  // Deserto: arenaria ambra
  den: look({
    stones: ['#8d7753', '#806b4a', '#9b845d', '#87704d'], border: '#a88f64', joint: '#4c3a26', wall: ['#251a12', '#86693f', '#c4a46c'],
    slab: ['rgba(255, 234, 190, 0.18)', 'rgba(54, 28, 10, 0.22)', 'rgba(58, 32, 12, 0.45)'], dirt: { dark: [92, 50, 20], light: [255, 232, 184] },
    shade: [44, 22, 18], ambient: '#705a5c', edge: [48, 26, 20],
  }),
  // Deserto: arenaria rossa di una fortezza
  bastion: look({
    stones: ['#85565a', '#774b50', '#926264', '#7d5054'], border: '#96716a', joint: '#40242a', wall: ['#211016', '#74454a', '#b57a74'],
    slab: ['rgba(255, 220, 206, 0.15)', 'rgba(46, 10, 18, 0.24)', 'rgba(48, 12, 20, 0.5)'], dirt: { dark: [74, 22, 26], light: [246, 212, 190] },
    shade: [40, 8, 22], ambient: '#784c62', edge: [50, 10, 24], outline: 'rgba(24, 4, 12, 0.8)',
  }),
  // Valscura: pietra muschiata in un buio color prugna
  spire: look({
    stones: ['#6f7068', '#63655e', '#7d7c70', '#666c5e'], border: '#8a8878', joint: '#3a3340', wall: ['#1e1626', '#655a6c', '#a08e9e'],
    slab: ['rgba(240, 228, 226, 0.15)', 'rgba(32, 16, 40, 0.24)', 'rgba(34, 18, 42, 0.5)'], dirt: { dark: [48, 62, 36], light: [226, 208, 206] },
    shade: [32, 12, 40], ambient: '#704e74', edge: [44, 14, 46],
  }),
  // Valscura: ardesia presa dal Vuoto, fuoco viola
  throne: look({
    stones: ['#655a72', '#594e66', '#726680', '#5e526c'], border: '#7d6f8c', joint: '#30263e', wall: ['#150e20', '#54436a', '#94799f'],
    slab: ['rgba(238, 214, 255, 0.15)', 'rgba(22, 8, 40, 0.26)', 'rgba(22, 6, 44, 0.55)'], dirt: { dark: [40, 18, 66], light: [222, 196, 236] },
    shade: [24, 6, 44], ambient: '#7452a0', edge: [30, 8, 56],
    torch: { color: '#c884ff', radius: 262, power: 0.95, flame: ['#9333ea', '#f5d0fe'], halo: ['#b45cff', '#9340ff'] },
  }),
  // Tundra: ossa e pietra chiara nel gelo, fuoco azzurro
  ossuary: look({
    stones: ['#7f888c', '#727c82', '#8f969a', '#778187'], border: '#9aa3a8', joint: '#3f4c5a', wall: ['#141d2a', '#5f7286', '#a9bccb'],
    slab: ['rgba(238, 248, 255, 0.2)', 'rgba(14, 30, 54, 0.22)', 'rgba(20, 40, 66, 0.45)'], dirt: { dark: [48, 66, 88], light: [240, 238, 220] },
    shade: [10, 24, 50], ambient: '#405c8c', edge: [8, 28, 62],
    torch: { color: '#8fd4ff', radius: 262, power: 0.9, flame: ['#0ea5e9', '#e0f7ff'], halo: ['#5cc4ff', '#3a9cff'] },
  }),
  // Tundra: ghiaccio indaco sotto l'eclissi
  vault: look({
    stones: ['#6c829c', '#607690', '#7b92aa', '#667b95'], border: '#8ba2ba', joint: '#2c3d62', wall: ['#101630', '#4b6390', '#93b2dc'],
    slab: ['rgba(224, 242, 255, 0.24)', 'rgba(16, 22, 70, 0.24)', 'rgba(222, 240, 255, 0.34)'], dirt: { dark: [34, 40, 96], light: [214, 232, 250] },
    shade: [14, 14, 56], ambient: '#505694', edge: [16, 14, 60],
    torch: { color: '#b49cff', radius: 262, power: 0.95, flame: ['#7c3aed', '#ede9fe'], halo: ['#9a7bff', '#7d5cff'] },
  }),
  // Ossidiana: basalto grigio-bruno di una fucina
  forge: look({
    stones: ['#6f6460', '#625856', '#7d716b', '#685c59'], border: '#8a7c74', joint: '#32262a', wall: ['#19110f', '#5f4c48', '#b0866c'],
    slab: ['rgba(255, 226, 200, 0.14)', 'rgba(28, 12, 12, 0.26)', 'rgba(30, 12, 10, 0.55)'], dirt: { dark: [40, 22, 20], light: [232, 204, 180] },
    shade: [30, 12, 18], ambient: '#745e58', edge: [40, 16, 14],
    torch: { ...WARM, color: '#ff9440', flame: ['#ea580c', '#fde047'], halo: ['#ff8a2a', '#ff7a1f'] },
  }),
  // Ossidiana: basalto rosso cupo sopra l'abisso, brace più intensa
  furnace: look({
    stones: ['#744e4a', '#664240', '#825a54', '#6c4744'], border: '#925f54', joint: '#2c1518', wall: ['#1a0a0a', '#6c3a30', '#cf7a4c'],
    slab: ['rgba(255, 208, 176, 0.14)', 'rgba(36, 6, 6, 0.28)', 'rgba(38, 8, 6, 0.6)'], dirt: { dark: [50, 14, 14], light: [240, 178, 140] },
    shade: [36, 6, 10], ambient: '#965c58', edge: [58, 14, 8], outline: 'rgba(24, 4, 6, 0.8)',
    torch: { color: '#ff7e36', radius: 270, power: 1, flame: ['#dc2626', '#fdba3c'], halo: ['#ff6a22', '#ff5514'] },
  }),
};
