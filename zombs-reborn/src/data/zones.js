const LIGHTSHIRE = {
  id: 'lightshire',
  name: 'Lightshire',
  chapterId: 1,
  recommended: '1–7',
  rngKey: 'world',
  nodeTypes: ['tree', 'stone'],
  treeCount: 130,
  treeRatio: 0.62,
  safeName: 'Villaggio',
  village: { x: 1440, y: 2320, radius: 330 },
  // Anello del Campo Base attorno al Falò
  camp: {
    fire: { x: 1440, y: 2320 }, forge: { x: 1325, y: 2320 }, board: { x: 1440, y: 2205 }, altar: { x: 1555, y: 2320 },
    dummy: { x: 1665, y: 2330 },
  },
  portal: { id: 'portal', name: 'Portale Mitico', x: 1440, y: 2435 },
  stash: { id: 'stash', name: 'Baule Condiviso', x: 1552, y: 2400 },
  // Varchi verso altre zone; `arrive` è dove compare chi entra in questa zona da quel varco
  exits: [{ id: 'gate_valscura', to: 'valscura', name: 'Varco di Valscura', x: 1440, y: 130, arrive: { x: 1440, y: 230 } }],
  // Sentieri aggiunti dopo: liberano gli ostacoli senza cambiare la disposizione del resto
  trails: [[[1440, 640], [1440, 130]]],
  // Strade: ogni elemento è una spezzata
  roads: [
    [[1440, 2880], [1440, 2320], [1440, 1950], [1300, 1500], [1440, 1100], [1440, 640]],
    [[1440, 1950], [1050, 1900], [760, 1780]],
    [[1300, 1500], [1750, 1320], [2120, 1180]],
    [[1440, 2320], [1850, 2150], [2150, 2000]],
  ],
  houses: [
    { x: 1160, y: 2155, w: 130, h: 100, roof: '#b45309' },
    { x: 1580, y: 2130, w: 120, h: 96, roof: '#9f1239' },
    { x: 1190, y: 2400, w: 110, h: 90, roof: '#1d4ed8' },
    { x: 1605, y: 2405, w: 125, h: 100, roof: '#b45309' },
  ],
  npcs: [
    { id: 'elder', name: 'Anziano Aldo', x: 1362, y: 2232, color: '#7c3aed', questGiver: true,
      lines: ['Le terre contano su di te!', 'Ecco cosa serve al villaggio.', 'Il Re dei Ratkin trama nelle fogne…'] },
    { id: 'guard', name: 'Guardia Brina', x: 1495, y: 2045, color: '#0284c7', questGiver: false,
      lines: ['Occhio al Bosco dei Lupi.', 'Dentro le mura sei al sicuro.', 'Ho visto brillare qualcosa nella Tana del Re.'] },
  ],
  spawns: [
    { id: 'ratkin_warren', tier: 0, name: 'Tane dei Ratkin', type: 'ratkin', x: 720, y: 1760, radius: 270, packs: 3, packSize: 3, respawn: 9 },
    { id: 'ratkin_fields', tier: 0, name: 'Campi Infestati', type: 'ratkin', x: 2170, y: 2010, radius: 220, packs: 2, packSize: 3, respawn: 10 },
    { id: 'wolf_woods', tier: 1, name: 'Bosco dei Lupi', type: 'wolf', x: 2130, y: 1130, radius: 310, packs: 4, packSize: 2, respawn: 11 },
    { id: 'king_lair', tier: 2, name: 'Tana del Re', type: 'ratkin_king', x: 1440, y: 540, radius: 120, packs: 1, packSize: 1, respawn: 45 },
  ],
};

// Progressione Lv. 10–24: si risale da sud (accampamento) a nord (il Signore delle Ceneri)
const VALSCURA = {
  id: 'valscura',
  name: 'Rovine di Valscura',
  chapterId: 5,
  recommended: '10–24',
  // Accesso morbido: basta uno dei due requisiti
  unlock: { level: 8, bestiary: 'ratkin_king', hint: 'Sconfiggi il Re dei Ratkin o raggiungi il Lv. 8' },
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
  portal: { id: 'portal', name: 'Portale Mitico', x: 1440, y: 2605 },
  stash: { id: 'stash', name: 'Baule Condiviso', x: 1555, y: 2578 },
  exits: [{ id: 'gate_lightshire', to: 'lightshire', name: 'Sentiero per Lightshire', x: 1440, y: 2790, arrive: { x: 1440, y: 2660 } }],
  trails: [],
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
    { id: 'raider_east', tier: 0, name: 'Bivacco dei Predoni', type: 'ruin_raider', x: 2000, y: 1990, radius: 260, packs: 3, packSize: 4, respawn: 10, levels: [10, 13] },
    { id: 'raider_west', tier: 0, name: 'Cortile Crollato', type: 'ruin_raider', x: 740, y: 1850, radius: 240, packs: 2, packSize: 4, respawn: 10, levels: [10, 13] },
    { id: 'guard_west', tier: 1, name: 'Ossario', type: 'bone_guardian', x: 800, y: 1330, radius: 290, packs: 4, packSize: 2, respawn: 12, levels: [15, 18] },
    { id: 'cult_east', tier: 2, name: 'Santuario d’Ombra', type: 'shadow_cultist', x: 2150, y: 1030, radius: 290, packs: 4, packSize: 2, respawn: 12, levels: [20, 23] },
    { id: 'lord_lair', tier: 2, name: 'Trono di Cenere', type: 'ash_lord', x: 1440, y: 420, radius: 210, packs: 1, packSize: 1, respawn: 60, levels: [24, 24] },
  ],
};

export const ZONES = { lightshire: LIGHTSHIRE, valscura: VALSCURA };
export const ZONE = LIGHTSHIRE;
