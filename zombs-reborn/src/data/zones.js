export const ZONE = {
  id: 'lightshire',
  name: 'Lightshire',
  chapterId: 1,
  treeCount: 130,
  treeRatio: 0.62,
  village: { x: 1440, y: 2320, radius: 330 },
  portal: { id: 'portal', name: 'Portale Mitico', x: 1440, y: 2465 },
  // Strade: ogni elemento è una spezzata
  roads: [
    [[1440, 2880], [1440, 2320], [1440, 1950], [1300, 1500], [1440, 1100], [1440, 640]],
    [[1440, 1950], [1050, 1900], [760, 1780]],
    [[1300, 1500], [1750, 1320], [2120, 1180]],
    [[1440, 2320], [1850, 2150], [2150, 2000]],
  ],
  houses: [
    { x: 1215, y: 2185, w: 130, h: 100, roof: '#b45309' },
    { x: 1540, y: 2170, w: 120, h: 96, roof: '#9f1239' },
    { x: 1190, y: 2400, w: 110, h: 90, roof: '#1d4ed8' },
    { x: 1565, y: 2395, w: 140, h: 100, roof: '#b45309' },
  ],
  npcs: [
    { id: 'elder', name: 'Anziano Aldo', x: 1385, y: 2250, color: '#7c3aed', questGiver: true,
      lines: ['Le terre contano su di te!', 'Ecco cosa serve al villaggio.', 'Il Re dei Ratkin trama nelle fogne…'] },
    { id: 'guard', name: 'Guardia Brina', x: 1495, y: 2045, color: '#0284c7', questGiver: false,
      lines: ['Occhio al Bosco dei Lupi.', 'Dentro le mura sei al sicuro.', 'Ho visto brillare qualcosa nella Tana del Re.'] },
  ],
  spawns: [
    { id: 'ratkin_warren', name: 'Tane dei Ratkin', type: 'ratkin', x: 720, y: 1760, radius: 270, packs: 3, packSize: 3, respawn: 9 },
    { id: 'ratkin_fields', name: 'Campi Infestati', type: 'ratkin', x: 2170, y: 2010, radius: 220, packs: 2, packSize: 3, respawn: 10 },
    { id: 'wolf_woods', name: 'Bosco dei Lupi', type: 'wolf', x: 2130, y: 1130, radius: 310, packs: 4, packSize: 2, respawn: 11 },
    { id: 'king_lair', name: 'Tana del Re', type: 'ratkin_king', x: 1440, y: 540, radius: 120, packs: 1, packSize: 1, respawn: 45 },
  ],
};
