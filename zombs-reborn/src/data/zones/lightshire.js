export const LIGHTSHIRE = {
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
    dummy: { x: 1665, y: 2330 }, stable: { x: 1335, y: 2545 },
  },
  portal: { id: 'portal', name: 'Portale Mitico', x: 1440, y: 2435 },
  stash: { id: 'stash', name: 'Baule Condiviso', x: 1552, y: 2400 },
  // Varchi verso altre zone; `arrive` è dove compare chi entra in questa zona da quel varco
  // Posizione sulla Mappa del Mondo (percentuali) e Portali di Aldemara
  map: { x: 15, y: 72 },
  // Ingressi delle spedizioni (id in `dungeons.js`), accanto a una strada: restano liberi con ogni seed
  entrances: [
    { id: 'crypt', x: 1332, y: 1299 },
    { id: 'citadel', x: 1127, y: 1874 },
  ],
  waypoints: [
    { id: 'lightshire', name: 'Portale di Lightshire', short: 'Villaggio', x: 1440, y: 2555 },
  ],
  exits: [
    { id: 'gate_valscura', to: 'valscura', name: 'Varco di Valscura', x: 1440, y: 130, arrive: { x: 1440, y: 230 } },
    { id: 'gate_deserto', to: 'deserto', name: 'Pista del Deserto', x: 2760, y: 1190, arrive: { x: 2660, y: 1190 } },
  ],
  // Sentieri aggiunti dopo: liberano gli ostacoli senza cambiare la disposizione del resto
  trails: [[[1440, 640], [1440, 130]]],
  // Come `trails`, ma con un margine stretto e disegnati come strada: non spostano `roads` né il seed
  gateTrails: [[[2120, 1180], [2760, 1190]]],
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
