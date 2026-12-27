export const OSSIDIANA_LANDSCAPE = {
  landmarks: [
    { id: 'os_forgia', name: 'Forgia Spenta', kind: 'forge', icon: 'forge', x: 1498, y: 1325, event: 'rituale' },
    { id: 'os_altare', name: 'Altare di Basalto', kind: 'altar', icon: 'stone', x: 854, y: 1448, event: 'pietra' },
    { id: 'os_cava', name: 'Cava Incandescente', kind: 'quarry', icon: 'camp', x: 1250, y: 2350 },
    { id: 'os_fenditura', name: 'Fenditura Viola', kind: 'rift', icon: 'ruin', x: 1850, y: 1700 },
  ],
  streams: [
    { kind: 'lava', width: 56, line: [[0, 620], [500, 560], [1000, 1080], [1080, 1780], [1700, 2150], [2100, 2880]] },
  ],
  lair: { spawn: 'obsidian_lair', kind: 'magma' },
};
