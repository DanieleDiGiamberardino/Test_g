import { outpost } from './outpost.js';

// Lv. 24–30: la cittadella a sud-ovest, il Drago nell'angolo opposto
export const OSSIDIANA = {
  id: 'ossidiana',
  name: 'Terre Ossidiana',
  chapterId: 4,
  recommended: '24–30',
  unlock: { level: 22, bestiary: ['dune_dragon', 'frost_dragon', 'obsidian_dragon'], hint: 'Raggiungi il Lv. 22 o abbatti un Drago' },
  rngKey: 'world_ossidiana',
  nodeTypes: ['spire', 'basalt'],
  details: 'magma',
  treeCount: 115,
  treeRatio: 0.5,
  ...outpost(620, 1960, { safeName: 'Cittadella', roofs: ['#4c1d95', '#7f1d1d', '#334155'] }),
  // Posizione sulla Mappa del Mondo (percentuali) e Portali di Aldemara
  map: { x: 85, y: 49 },
  // Ingressi delle spedizioni (id in `dungeons.js`), accanto a una strada: restano liberi con ogni seed
  entrances: [
    { id: 'forge', x: 1214, y: 1406 },
    { id: 'furnace', x: 1375, y: 498 },
  ],
  waypoints: [
    { id: 'ossidiana', name: 'Portale della Cittadella', short: 'Cittadella', x: 740, y: 2175 },
    { id: 'ossidiana_wall', name: 'Portale delle Mura', short: 'Mura', x: 2100, y: 1250 },
  ],
  exits: [
    { id: 'gate_deserto', to: 'deserto', name: 'Via del Deserto', x: 120, y: 1440, arrive: { x: 220, y: 1440 } },
    { id: 'gate_tundra', to: 'tundra', name: 'Ponte per la Tundra', x: 1440, y: 120, arrive: { x: 1440, y: 220 } },
  ],
  trails: [],
  roads: [
    [[0, 1440], [620, 1500], [620, 1960], [1250, 2350]],
    [[620, 1500], [1300, 1350], [1400, 700], [1440, 0]],
    [[1300, 1350], [1850, 1700]],
    [[1300, 1350], [2100, 1250], [2000, 800], [2380, 450]],
    [[1400, 700], [900, 800]],
  ],
  npcs: [
    { id: 'smith', name: 'Fabbro Brace', x: 505, y: 2128, color: '#c2410c', questGiver: false,
      lines: ['La lava è gratis. Le scottature pure.', 'Ho forgiato un’ammazzadraghi. Il cliente non è tornato a pagarla.', 'Le crepe luminose non sono decorative.'] },
  ],
  spawns: [
    { id: 'ash_quarry', tier: 0, name: 'Cava Incandescente', type: 'obsidian_fury', x: 1250, y: 2350, radius: 240, packs: 3, packSize: 4, respawn: 10, levels: [24, 25] },
    { id: 'ash_field', tier: 1, name: 'Campo dei Caduti', type: 'basalt_golem', x: 900, y: 800, radius: 260, packs: 4, packSize: 2, respawn: 12, levels: [25, 26] },
    { id: 'ash_rift', tier: 1, name: 'Fenditura Viola', type: 'obsidian_fury', x: 1850, y: 1700, radius: 270, packs: 4, packSize: 2, respawn: 12, levels: [27, 28] },
    { id: 'ash_wall', tier: 2, name: 'Mura Spezzate', type: 'basalt_golem', x: 1750, y: 880, radius: 270, packs: 4, packSize: 2, respawn: 12, levels: [28, 29] },
    { id: 'obsidian_lair', tier: 2, name: 'Cuore d’Ossidiana', type: 'obsidian_dragon', x: 2380, y: 450, radius: 220, packs: 1, packSize: 1, respawn: 240, levels: [30, 30] },
  ],
};
