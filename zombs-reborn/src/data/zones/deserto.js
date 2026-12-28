import { outpost } from './outpost.js';

// Lv. 13–19: si entra da ovest, l'oasi è l'avamposto; il caldo peggiora andando verso est
export const DESERTO = {
  id: 'deserto',
  name: 'Deserto Cremisi',
  chapterId: 2,
  recommended: '13–19',
  unlock: { level: 13, bestiary: 'ash_lord', hint: 'Sconfiggi il Signore delle Ceneri o raggiungi il Lv. 13' },
  rngKey: 'world_deserto',
  nodeTypes: ['cactus', 'redrock'],
  details: 'dunes',
  treeCount: 110,
  treeRatio: 0.55,
  ...outpost(560, 1440, { safeName: 'Oasi', tent: true, roofs: ['#b45309', '#9f1239', '#a16207'] }),
  // Posizione sulla Mappa del Mondo (percentuali) e Portali di Aldemara
  map: { x: 50, y: 72 },
  // Ingressi delle spedizioni (id in `dungeons.js`), accanto a una strada: restano liberi con ogni seed
  entrances: [
    { id: 'den', x: 1439, y: 1477 },
    { id: 'bastion', x: 1774, y: 867 },
  ],
  waypoints: [
    { id: 'deserto', name: 'Portale dell’Oasi', short: 'Oasi', x: 680, y: 1655 },
    { id: 'deserto_ridge', name: 'Portale della Cresta', short: 'Cresta', x: 2250, y: 1500 },
  ],
  exits: [
    { id: 'gate_lightshire', to: 'lightshire', name: 'Pista per Lightshire', x: 120, y: 1440, arrive: { x: 220, y: 1440 } },
    { id: 'gate_tundra', to: 'tundra', name: 'Valico Innevato', x: 1440, y: 120, arrive: { x: 1440, y: 220 } },
    { id: 'gate_ossidiana', to: 'ossidiana', name: 'Via delle Braci', x: 2760, y: 1440, arrive: { x: 2660, y: 1440 } },
  ],
  trails: [],
  roads: [
    [[0, 1440], [560, 1440], [1000, 1520], [1440, 1440], [1900, 1500], [2250, 1500], [2880, 1440]],
    [[1440, 1440], [1500, 800], [1440, 0]],
    [[1000, 1520], [1150, 2100]],
    [[1500, 800], [2150, 1050]],
    [[1440, 1440], [2000, 1900], [2350, 2450]],
  ],
  npcs: [
    { id: 'nomad', name: 'Nomade Zaira', x: 445, y: 1608, color: '#b45309', questGiver: false,
      lines: ['Acqua? Certo. Dieci monete il sorso, venti se hai sete.', 'Il miraggio è gratis. L’oasi vera ha il coperto.', 'Il Drago russa: segui il rumore, se proprio ci tieni.'] },
  ],
  spawns: [
    { id: 'dune_camp', tier: 0, name: 'Carovana Assaltata', type: 'dune_scorpion', x: 1150, y: 2100, radius: 250, packs: 3, packSize: 3, respawn: 10, levels: [13, 14] },
    { id: 'dune_bones', tier: 1, name: 'Sabbie delle Ossa', type: 'dune_scorpion', x: 1350, y: 800, radius: 250, packs: 3, packSize: 2, respawn: 12, levels: [14, 15] },
    { id: 'dune_shrine', tier: 1, name: 'Obelischi Sepolti', type: 'sun_priest', x: 2000, y: 1900, radius: 260, packs: 3, packSize: 2, respawn: 12, levels: [16, 16] },
    { id: 'dune_ridge', tier: 2, name: 'Cresta Rovente', type: 'sun_priest', x: 2150, y: 1050, radius: 260, packs: 3, packSize: 4, respawn: 11, levels: [17, 18] },
    { id: 'dune_lair', tier: 2, name: 'Nido delle Dune', type: 'dune_dragon', x: 2350, y: 2450, radius: 210, packs: 1, packSize: 1, respawn: 240, levels: [19, 19] },
  ],
};
