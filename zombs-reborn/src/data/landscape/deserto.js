export const DESERTO_LANDSCAPE = {
  landmarks: [
    { id: 'ds_pozzo', name: 'Pozzo Asciutto', kind: 'well', icon: 'water', x: 1079, y: 1506, event: 'imboscata' },
    { id: 'ds_colosso', name: 'Colosso Sepolto', kind: 'colossus', icon: 'ruin', x: 1757, y: 1481, event: 'rituale' },
    { id: 'ds_carovana', name: 'Carovana Assaltata', kind: 'caravan', icon: 'camp', x: 1150, y: 2100 },
    { id: 'ds_obelischi', name: 'Obelischi Sepolti', kind: 'obelisks', icon: 'stone', x: 2000, y: 1900 },
  ],
  streams: [
    { kind: 'wadi', width: 90, line: [[1900, 0], [1830, 540], [2480, 1000], [2640, 1750], [2880, 2200]] },
    { kind: 'wadi', width: 70, line: [[0, 2350], [480, 2300], [760, 2580], [900, 2880]] },
  ],
  lair: { spawn: 'dune_lair', kind: 'bones' },
};
