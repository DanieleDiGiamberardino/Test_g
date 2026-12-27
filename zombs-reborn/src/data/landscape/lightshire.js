// Paesaggio di Lightshire: solo disegno ed Eventi, non tocca ostacoli, strade né spawn
export const LIGHTSHIRE_LANDSCAPE = {
  landmarks: [
    { id: 'ls_cippo', name: 'Cippo dei Caduti', kind: 'cippo', icon: 'stone', x: 1440, y: 940, event: 'pietra' },
    { id: 'ls_carro', name: 'Carro Rovesciato', kind: 'cart', icon: 'camp', x: 1634, y: 1366, event: 'imboscata' },
    { id: 'ls_fattoria', name: 'Fattoria Bruciata', kind: 'farm', icon: 'ruin', x: 2170, y: 2010 },
    { id: 'ls_cerchio', name: 'Cerchio di Pietre', kind: 'stonecircle', icon: 'stone', x: 2130, y: 1130 },
  ],
  streams: [
    { kind: 'water', width: 66, line: [[0, 720], [520, 880], [900, 1090], [1360, 1140], [1620, 1540], [2350, 1610], [2880, 1780]] },
  ],
  lair: null,
};
