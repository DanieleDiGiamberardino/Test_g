// Progressione Lv. 7–13: si risale da sud (accampamento) a nord (il Signore delle Ceneri)
export const VALSCURA = {
  id: 'valscura',
  name: 'Rovine di Valscura',
  chapterId: 5,
  recommended: '7–13',
  // Accesso morbido: basta uno dei due requisiti
  unlock: { level: 7, bestiary: 'ratkin_king', hint: 'Sconfiggi il Re dei Ratkin o raggiungi il Lv. 7' },
  rngKey: 'world_valscura',
  nodeTypes: ['column', 'rubble'],
  treeCount: 120,
  treeRatio: 0.45,
  safeName: 'Accampamento',
  village: { x: 1440, y: 2500, radius: 250 },
  camp: {
    fire: { x: 1440, y: 2500 }, forge: { x: 1335, y: 2500 }, board: { x: 1440, y: 2395 }, altar: { x: 1545, y: 2500 },
    dummy: { x: 1665, y: 2517 },
  },
  portal: { id: 'portal', name: 'Portale Mitico', x: 1440, y: 2623 },
  stash: { id: 'stash', name: 'Baule Condiviso', x: 1555, y: 2578 },
  // Posizione sulla Mappa del Mondo (percentuali) e Portali di Aldemara
  map: { x: 15, y: 26 },
  // Ingressi delle spedizioni (id in `dungeons.js`), accanto a una strada: restano liberi con ogni seed
  entrances: [
    { id: 'spire', x: 1520, y: 1463 },
    { id: 'throne', x: 1213, y: 1982 },
  ],
  waypoints: [
    { id: 'valscura', name: 'Portale di Valscura', short: 'Accampamento', x: 1560, y: 2670 },
  ],
  exits: [
    { id: 'gate_lightshire', to: 'lightshire', name: 'Sentiero per Lightshire', x: 1440, y: 2790, arrive: { x: 1440, y: 2660 } },
    { id: 'gate_tundra', to: 'tundra', name: 'Passo della Tundra', x: 2760, y: 940, arrive: { x: 2660, y: 940 } },
  ],
  trails: [],
  gateTrails: [[[2150, 1050], [2760, 940]]],
  roads: [
    [[1440, 2880], [1440, 2500], [1440, 2150], [1180, 1900], [1440, 1500], [1700, 1200], [1440, 850], [1440, 420]],
    [[1440, 2150], [1950, 2000]],
    [[1180, 1900], [800, 1850]],
    [[1440, 1500], [900, 1350]],
    [[1700, 1200], [2150, 1050]],
  ],
  houses: [
    { x: 1225, y: 2345, w: 100, h: 80, roof: '#7c2d12', tent: true },
    { x: 1555, y: 2335, w: 100, h: 80, roof: '#365314', tent: true },
    { x: 1225, y: 2530, w: 90, h: 70, roof: '#1e3a8a', tent: true },
  ],
  npcs: [
    { id: 'scout', name: 'Esploratrice Nives', x: 1325, y: 2668, color: '#0f766e', questGiver: false,
      lines: ['Più sali, più sono cattivi.', 'Il fuoco dell’accampamento cura in fretta.', 'Dicono che il Signore delle Ceneri non dorma mai.'] },
  ],
  spawns: [
    { id: 'raider_east', tier: 0, name: 'Bivacco dei Predoni', type: 'ruin_raider', x: 2000, y: 1990, radius: 260, packs: 3, packSize: 4, respawn: 10, levels: [7, 8] },
    { id: 'raider_west', tier: 0, name: 'Cortile Crollato', type: 'ruin_raider', x: 740, y: 1850, radius: 240, packs: 2, packSize: 4, respawn: 10, levels: [8, 9] },
    { id: 'guard_west', tier: 1, name: 'Ossario', type: 'bone_guardian', x: 800, y: 1330, radius: 290, packs: 4, packSize: 2, respawn: 12, levels: [9, 10] },
    { id: 'cult_east', tier: 2, name: 'Santuario d’Ombra', type: 'shadow_cultist', x: 2150, y: 1030, radius: 290, packs: 4, packSize: 2, respawn: 12, levels: [11, 12] },
    { id: 'lord_lair', tier: 2, name: 'Trono di Cenere', type: 'ash_lord', x: 1440, y: 420, radius: 210, packs: 1, packSize: 1, respawn: 60, levels: [13, 13], hpMult: 2 },
  ],
};
