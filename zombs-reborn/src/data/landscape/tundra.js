export const TUNDRA_LANDSCAPE = {
  landmarks: [
    { id: 'tn_accampamento', name: 'Accampamento Congelato', kind: 'icecamp', icon: 'camp', x: 859, y: 1487, event: 'imboscata' },
    { id: 'tn_faro', name: 'Faro di Ghiaccio', kind: 'beacon', icon: 'stone', x: 2360, y: 1409, event: 'pietra' },
    { id: 'tn_tumuli', name: 'Tumuli Gelati', kind: 'barrows', icon: 'bones', x: 700, y: 2000 },
    { id: 'tn_cerchio', name: 'Cerchio di Brina', kind: 'frostring', icon: 'stone', x: 800, y: 900 },
  ],
  streams: [
    { kind: 'ice', width: 92, line: [[0, 560], [600, 640], [1150, 760], [1750, 620], [2450, 1080], [2880, 1020]] },
  ],
  lair: { spawn: 'frost_lair', kind: 'glacier' },
};
