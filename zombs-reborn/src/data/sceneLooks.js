import { BIOME_DUNGEON_LOOKS } from './dungeonLooks.js';

// Profili visivi per regione: texture, colori morbidi, luce e ombre. Solo disegno.
// Una regione senza profilo usa il disegno classico: per aggiungerne una basta una voce qui.
// Facoltativi: `ground.layers` (scene/layers.js), `ground.dirt`, `glows` (scene/glow.js), `air.mist|puffs|drift` (scene/drift.js).
// La luce viene sempre da in alto a sinistra, come negli sprite: cambiano lunghezza, tinta e nettezza
export const SCENE_LOOKS = {
  lightshire: {
    ground: {
      // Tinte della tile, dalla più scura alla più chiara; `grain` = ampiezza della grana
      tile: { kind: 'grass', stops: ['#40713c', '#4d8545', '#5c944c', '#6fa256'], grain: 5 },
      macro: { dark: [18, 58, 44], light: [196, 210, 104], strength: 0.4 },
      tufts: { count: 420, colors: ['#2f6134', '#7fb35c', '#94c468'] },
      flowers: ['#f6e58d', '#f4f1e6', '#d9b8e8'],
      spawn: [74, 58, 34],
    },
    road: { edge: '#6f6a3e', side: '#94754a', fill: '#b08d5f', center: '#c4a271', fringe: ['#3d7038', '#6b9c50'] },
    village: { base: '#a99b68', stone: ['#a89c80', '#bcb092', '#978b72'], border: ['#8f897c', '#aea797'] },
    plaza: { base: '#6f6d60', stone: ['#8f8c80', '#a5a294', '#807d73'] },
    water: { bank: '#5b6a3c', wet: '#4a5a3a', edge: '#7db7b0', body: '#3f8a9c', deep: '#2b6480', glint: '225, 246, 250' },
    light: { tint: [14, 44, 52], alpha: 0.34, reach: [0.62, 0.34], soft: 0.25, ao: 0.34 },
    // Ombre di nuvole: `size` = lato della tile nel mondo, `wind` in px al secondo
    air: {
      clouds: { tint: [16, 40, 62], layers: [{ size: 1700, wind: [15, 5], alpha: 0.3 }, { size: 1050, wind: [24, 9], alpha: 0.16 }] },
      sway: 2,
      motes: { count: 24, colors: ['#fff2a8', '#d9f99d'] },
    },
  },
  deserto: {
    ground: {
      tile: { kind: 'sand', stops: ['#a56f3c', '#b67f48', '#c59056', '#d6a76c'], grain: 9 },
      macro: { dark: [128, 48, 26], light: [255, 220, 150], strength: 0.52 },
      cracks: { count: 46, color: 'rgba(92, 42, 20, 0.34)' },
      dunes: 40,
      tufts: { count: 90, colors: ['#8a6a34', '#a98a48', '#c2a55c'] },
      flowers: ['#f3dda0', '#d9705c'],
      spawn: [96, 40, 18],
    },
    road: { edge: '#9c6a3c', side: '#b98953', fill: '#d2a468', center: '#e2bb80', fringe: ['#c99658', '#dcb176'] },
    village: { base: '#d3a869', stone: ['#c99f68', '#dcb67e', '#b98e5b'], border: ['#a8794c', '#cfa06c'] },
    plaza: { base: '#8a5f3a', stone: ['#b28554', '#c99b66', '#a07648'] },
    water: { bank: '#a77f4a', wet: '#6f7a45', edge: '#8fd6c4', body: '#35a3a0', deep: '#1f7285', glint: '235, 255, 250' },
    wadi: { bank: '#9a6c40', bed: '#a98a64', shade: '#6e4a30', crack: 'rgba(66, 40, 28, 0.42)', stone: ['#b7a288', '#94806a'] },
    light: { tint: [66, 24, 52], alpha: 0.4, reach: [0.92, 0.4], soft: 0.5, ao: 0.36 },
    air: {
      haze: { color: [255, 206, 138], alpha: 0.24, height: 0.5 },
      gusts: { count: 14, color: [255, 232, 188], alpha: 0.34 },
    },
  },
  // Crepuscolo: muschio su pietra, luce bassa e fredda, il fuoco è l'unico caldo
  valscura: {
    ground: {
      tile: { kind: 'moss', stops: ['#33413f', '#435348', '#596a51', '#7d8069'], grain: 7 },
      macro: { dark: [22, 20, 58], light: [178, 158, 100], strength: 0.56 },
      dirt: { dark: [30, 26, 42], light: [214, 216, 200] },
      layers: [
        { kind: 'flags', count: 34, colors: ['#74786f', '#888a7f', '#656a66'], alpha: 0.62 },
        { kind: 'rubble', count: 95, colors: ['#7e8180', '#686c70', '#96968c'] },
      ],
      cracks: { count: 34, color: 'rgba(18, 18, 34, 0.4)' },
      tufts: { count: 330, colors: ['#33493a', '#74875a', '#8f8a58'] },
      flowers: ['#b7a2e6', '#c9c6b0'],
      spawn: [26, 20, 40],
    },
    road: { edge: '#4a4a48', side: '#69655f', fill: '#86806f', center: '#9c9582', fringe: ['#3f5540', '#728058'], rut: '#1e1a2c' },
    village: { base: '#75694f', stone: ['#827c6e', '#968e7d', '#6f6a5e'], border: ['#86847f', '#a39e90'], warm: { color: '226, 128, 48', alpha: 0.26, radius: 240 } },
    plaza: { base: '#4f5058', stone: ['#767883', '#8c8d95', '#666873'] },
    water: { bank: '#3c4438', wet: '#2f3a35', edge: '#5a7268', body: '#31504c', deep: '#1f3838', glint: '176, 214, 200' },
    light: { tint: [16, 14, 48], alpha: 0.46, reach: [1.0, 0.42], soft: 0.34, ao: 0.46 },
    glows: {
      landmarks: {
        bivouac: [{ dx: 8, dy: -6, r: 62, color: '#ff8a2a', a: 0.3 }, { dx: 8, dy: -10, r: 22, color: '#ffc05a', a: 0.3 }],
        sanctum: [{ dy: -24, r: 56, color: '#9a6bff', a: 0.34 }],
      },
    },
    air: {
      mist: { tint: [186, 196, 214], layers: [{ size: 1500, wind: [13, 3], alpha: 0.13 }, { size: 900, wind: [22, -4], alpha: 0.08 }] },
      drift: [
        { shape: 'leaf', count: 9, colors: ['#a0693a', '#8a5a34', '#7a6a3e'], size: 5, wind: [26, 20], sway: 34, alpha: 0.85, depth: 1.05 },
        { shape: 'flake', count: 20, colors: ['#b9b7b4', '#8f8d92'], size: 1.5, wind: [9, 15], sway: 22, alpha: 0.5, depth: 1 },
      ],
    },
  },
  // La neve più chiara resta sotto il bianco: gli aloni sommati devono avere margine per scaldarla
  tundra: {
    ground: {
      tile: { kind: 'snow', stops: ['#8fabc2', '#a6bfd2', '#bacfde', '#cfdde8'], grain: 5 },
      macro: { dark: [58, 96, 150], light: [226, 234, 240], strength: 0.42 },
      dirt: { dark: [62, 88, 122], light: [236, 244, 250] },
      layers: [
        { kind: 'mounds', count: 60, light: '#e3edf4', dark: '#4d72a0' },
        { kind: 'sheets', count: 32, edge: '#dbe8f1', body: '#7fb2d2', shine: 'rgba(240, 250, 255, 0.7)' },
        { kind: 'rubble', count: 36, colors: ['#8398ad', '#a3b6c6', '#6e849c'] },
      ],
      tufts: { count: 120, colors: ['#6d8796', '#8a9a92', '#dfeaf1'] },
      flowers: ['#eaf3f8', '#9fd0ea'],
      spawn: [40, 66, 108],
    },
    road: { edge: '#87a0b4', side: '#8d9dab', fill: '#a3afb8', center: '#b7c1c8', fringe: ['#c9d9e5', '#e0eaf1'], rut: '#40587a' },
    village: { base: '#9aa3ab', stone: ['#a5b1bb', '#b8c2ca', '#8c99a6'], border: ['#7f90a2', '#a9b8c5'], warm: { color: '236, 142, 66', alpha: 0.34, radius: 230 } },
    plaza: { base: '#6d8299', stone: ['#92a7ba', '#a8bbca', '#8096ac'] },
    ice: { bank: '#d6e3ec', shade: '#4c7ba6', body: '#7db6d6', deep: '#4a8dbb', ford: 'rgba(196, 216, 230, 0.62)', under: 'rgba(30, 72, 118, 0.4)', crack: 'rgba(232, 246, 255, 0.75)', glint: 'rgba(244, 252, 255, 0.6)' },
    light: { tint: [26, 38, 104], alpha: 0.42, reach: [0.78, 0.36], soft: 0.45, ao: 0.42 },
    glows: {
      shine: '#e6f8ff',
      landmarks: {
        beacon: [{ dy: -70, r: 72, color: '#4fb4ff', a: 0.34 }],
        frostring: [{ dy: -4, r: 78, color: '#5fb8f0', a: 0.24 }],
      },
    },
    air: {
      puffs: { from: 'ice', color: '#e4f1fa', alpha: 0.2, size: 74, rise: 14, speed: 0.09, every: 2 },
      drift: [
        { shape: 'flake', count: 46, colors: ['#f6fbff', '#e6f1f8'], size: 1.7, wind: [20, 38], sway: 18, alpha: 0.8, depth: 0.9 },
        { shape: 'flake', count: 16, colors: ['#ffffff'], size: 3, wind: [38, 66], sway: 26, alpha: 0.6, depth: 1.25 },
      ],
    },
  },
  // Basalto antracite-viola: scuro e freddo, ma sempre sopra il minimo di leggibilità
  ossidiana: {
    // Filo scuro sotto i bordi rossi dei preavvisi, che sulla lava si perderebbero
    outline: 'rgba(18, 6, 14, 0.85)',
    ground: {
      tile: { kind: 'basalt', stops: ['#2f2939', '#3c3449', '#4b425a', '#61566f'], grain: 7 },
      macro: { dark: [20, 12, 44], light: [140, 88, 104], strength: 0.4 },
      dirt: { dark: [20, 12, 26], light: [170, 152, 184] },
      layers: [
        { kind: 'rubble', count: 110, colors: ['#584f68', '#443b54', '#6b6079'] },
        { kind: 'fissures', count: 38, glow: '#c63f18', burnt: '#1d1018', hot: '#ff8a34' },
      ],
      cracks: { count: 40, color: 'rgba(16, 8, 20, 0.5)' },
      tufts: { count: 70, colors: ['#3a2f3f', '#7d6a62', '#93705a'] },
      flowers: ['#c77b4a', '#a184c4'],
      spawn: [22, 8, 26],
    },
    road: { edge: '#3f374a', side: '#584e60', fill: '#6f6471', center: '#807480', fringe: ['#3d3549', '#625769'], rut: '#20121e' },
    village: { base: '#5d525f', stone: ['#726774', '#847986', '#5f5564'], border: ['#5a5068', '#80748a'] },
    plaza: { base: '#352d42', stone: ['#5d526c', '#6f637e', '#4d435c'] },
    lava: { bank: '#22151f', heat: '#8f3018', body: '#74200f', hot: '#ad3a10', core: '#e27a24', crust: '#3b1d1c', stone: ['#4a4050', '#5c5162', '#3a3142'] },
    light: { tint: [14, 4, 30], alpha: 0.52, reach: [0.7, 0.34], soft: 0.55, ao: 0.5 },
    glows: {
      lava: { r: 125, color: '#ff6a1e', a: 0.17 },
      landmarks: {
        rift: [{ dy: -4, r: 88, color: '#a04dff', a: 0.36 }],
        altar: [{ dy: -26, r: 60, color: '#a85cff', a: 0.36 }],
        quarry: [{ dy: 6, r: 62, color: '#ff8a2e', a: 0.32 }],
      },
      nodes: { spire: [{ dy: 8, r: 42, color: '#8f4dff', a: 0.26 }] },
      lair: [{ r: 190, color: '#ff6a1e', a: 0.26 }],
    },
    air: {
      puffs: { from: 'lava', color: '#8d7f86', alpha: 0.17, size: 58, rise: 58, speed: 0.12, every: 2 },
      drift: [{ shape: 'ember', count: 34, colors: ['#ff8a2e', '#ffb04a', '#ff6a1e'], size: 1.9, wind: [10, -44], sway: 26, alpha: 0.85, depth: 1 }],
    },
  },
};

// Spedizioni al buio, per id: qui la Cripta, le altre nove in `dungeonLooks.js`. `floor` sostituisce i colori del tema (chiari: a scurirli è la lightmap);
// `ambient` è la luce dove non arriva niente: mai nera, i nemici si devono distinguere ovunque
export const DUNGEON_LOOKS = {
  ...BIOME_DUNGEON_LOOKS,
  crypt: {
    floor: { floor: '#5f6a88', border: '#747e9c', stones: ['#535d7a', '#6b7696', '#5f6a88', '#58627f'], joint: '#363d57', wall: ['#1b1d2e', '#59627f', '#8a94b2'] },
    light: { tint: [14, 12, 40], alpha: 0.5, reach: [0.22, 0.16], soft: 0.3, ao: 0.6 },
    dark: {
      ambient: '#56519a',
      edge: [22, 16, 58, 0.42],
      hero: { color: '#ffe6c2', radius: 320, power: 0.85 },
      ally: { color: '#d6e4ff', radius: 265, power: 0.8 },
      torch: { color: '#ffa04a', radius: 262, power: 0.95 },
    },
  },
};
