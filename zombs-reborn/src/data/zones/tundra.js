import { outpost } from './outpost.js';

// Lv. 18–25: il forte sta a sud, il gelo cresce salendo verso la tana a nord
export const TUNDRA = {
  id: 'tundra',
  name: 'Tundra Glaciale',
  chapterId: 3,
  recommended: '18–25',
  unlock: { level: 16, bestiary: ['ash_lord', 'dune_dragon'], hint: 'Raggiungi il Lv. 16 o sconfiggi il Signore delle Ceneri o il Drago delle Dune' },
  rngKey: 'world_tundra',
  nodeTypes: ['snowpine', 'glacier'],
  details: 'ice',
  treeCount: 125,
  treeRatio: 0.6,
  ...outpost(1440, 2300, { radius: 270, safeName: 'Forte', roofs: ['#475569', '#1e3a8a', '#7c2d12'] }),
  // Posizione sulla Mappa del Mondo (percentuali) e Portali di Aldemara
  map: { x: 50, y: 26 },
  // Ingressi delle spedizioni (id in `dungeons.js`), accanto a una strada: restano liberi con ogni seed
  entrances: [
    { id: 'ossuary', x: 1221, y: 1494 },
    { id: 'vault', x: 1841, y: 1455 },
  ],
  waypoints: [
    { id: 'tundra', name: 'Portale del Forte', short: 'Forte', x: 1560, y: 2515 },
    { id: 'tundra_north', name: 'Portale Boreale', short: 'Boreale', x: 1440, y: 950 },
  ],
  exits: [
    { id: 'gate_valscura', to: 'valscura', name: 'Passo di Valscura', x: 120, y: 1440, arrive: { x: 220, y: 1440 } },
    { id: 'gate_deserto', to: 'deserto', name: 'Discesa al Deserto', x: 1440, y: 2760, arrive: { x: 1440, y: 2660 } },
    { id: 'gate_ossidiana', to: 'ossidiana', name: 'Ponte di Basalto', x: 2760, y: 1440, arrive: { x: 2660, y: 1440 } },
  ],
  trails: [],
  roads: [
    [[1440, 2880], [1440, 2300], [1440, 1900], [1440, 1440], [1440, 950], [1440, 420]],
    [[0, 1440], [700, 1500], [1440, 1440], [2200, 1400], [2880, 1440]],
    [[1440, 1900], [700, 2000]],
    [[1440, 1900], [2150, 2050]],
    [[700, 1500], [800, 900]],
    [[2200, 1400], [2100, 850]],
  ],
  npcs: [
    { id: 'warden', name: 'Capitano Ghiro', x: 1325, y: 2468, color: '#0369a1', questGiver: false,
      lines: ['Non fa freddo. Fa freddissimo: qui siamo precisi.', 'Turno di guardia: dodici ore. Sensibilità ai piedi: zero.', 'Se il vento ha le scaglie, non era vento.'] },
  ],
  spawns: [
    { id: 'frost_pack', tier: 0, name: 'Pista dei Razziatori', type: 'frost_brute', x: 2150, y: 2050, radius: 250, packs: 3, packSize: 3, respawn: 10, levels: [18, 19] },
    { id: 'frost_barrow', tier: 1, name: 'Tumuli Gelati', type: 'frost_brute', x: 700, y: 2000, radius: 250, packs: 3, packSize: 2, respawn: 12, levels: [19, 20] },
    { id: 'frost_circle', tier: 1, name: 'Cerchio di Brina', type: 'rime_elemental', x: 800, y: 900, radius: 270, packs: 4, packSize: 2, respawn: 12, levels: [21, 22] },
    { id: 'frost_gorge', tier: 2, name: 'Gola dei Ghiacci', type: 'rime_elemental', x: 2100, y: 850, radius: 270, packs: 4, packSize: 2, respawn: 12, levels: [23, 24] },
    { id: 'frost_lair', tier: 2, name: 'Trono di Brina', type: 'frost_dragon', x: 1440, y: 420, radius: 210, packs: 1, packSize: 1, respawn: 240, levels: [25, 25] },
  ],
};
