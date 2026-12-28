// Profili visivi per regione: texture, colori morbidi, luce e ombre. Solo disegno.
// Una regione senza profilo usa il disegno classico: per aggiungerne una basta una voce qui.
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
};

// Spedizioni al buio, per id. `floor` sostituisce i colori del tema (chiari: a scurirli è la lightmap);
// `ambient` è la luce dove non arriva niente: mai nera, i nemici si devono distinguere ovunque
export const DUNGEON_LOOKS = {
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
