export const CHAPTERS = [
  {
    id: 1,
    name: 'Prateria Verde',
    accent: '#4ade80',
    theme: {
      ground: '#4e8a4c', border: 'rgba(15, 23, 42, 0.55)',
      minimapBg: '#2e5932', treeOuter: '#2e6b34', treeInner: '#3c8543', treeStroke: '#143317',
      stoneOuter: '#788496', stoneInner: '#94a3b8', stoneStroke: '#2b3340',
    },
  },
  {
    id: 2,
    name: 'Deserto Cremisi',
    accent: '#fb923c',
    theme: {
      ground: '#b8834a', border: 'rgba(67, 20, 7, 0.65)',
      minimapBg: '#85582d', treeOuter: '#3f7d3a', treeInner: '#569e4f', treeStroke: '#1a3818',
      stoneOuter: '#9a4a3a', stoneInner: '#b96552', stoneStroke: '#451a12',
      patches: ['rgba(122, 62, 24, 0.18)', 'rgba(255, 221, 150, 0.16)'],
      blades: ['rgba(110, 66, 28, 0.45)', 'rgba(150, 120, 50, 0.35)'],
      flowers: ['#fde68a', '#f87171'],
      road: ['#8f5f35', '#d9ac72'], camp: 'rgba(233, 200, 140, 0.6)', spawn: 'rgba(92, 38, 14, 0.34)',
    },
  },
  {
    id: 3,
    name: 'Tundra Glaciale',
    accent: '#38bdf8',
    theme: {
      ground: '#8fb3c9', border: 'rgba(12, 74, 110, 0.65)',
      minimapBg: '#5b8299', treeOuter: '#1e4d4f', treeInner: '#2c6e70', treeStroke: '#0d2628',
      stoneOuter: '#647d96', stoneInner: '#94b2cf', stoneStroke: '#1e293b',
      patches: ['rgba(230, 244, 255, 0.28)', 'rgba(60, 110, 140, 0.14)'],
      blades: ['rgba(40, 80, 100, 0.35)', 'rgba(240, 250, 255, 0.55)'],
      flowers: ['#f8fafc', '#bae6fd'],
      road: ['#5d7f95', '#b9d0de'], camp: 'rgba(120, 140, 160, 0.5)', spawn: 'rgba(16, 52, 80, 0.3)',
    },
  },
  {
    id: 4,
    name: 'Terre Ossidiana',
    accent: '#c084fc',
    theme: {
      ground: '#332645', border: 'rgba(88, 28, 135, 0.75)',
      minimapBg: '#251a36', treeOuter: '#4c1d57', treeInner: '#6b297a', treeStroke: '#1e0b24',
      stoneOuter: '#474354', stoneInner: '#6b657d', stoneStroke: '#17151f',
      patches: ['rgba(8, 4, 14, 0.3)', 'rgba(180, 60, 30, 0.1)'],
      blades: ['rgba(12, 8, 20, 0.6)', 'rgba(190, 110, 70, 0.3)'],
      flowers: ['#fb923c', '#c084fc'],
      road: ['#1c1626', '#54465f'], camp: 'rgba(96, 72, 110, 0.55)', spawn: 'rgba(10, 4, 18, 0.45)',
    },
  },
  {
    id: 5,
    name: 'Rovine di Valscura',
    accent: '#fb923c',
    theme: {
      ground: '#3f4a44', border: 'rgba(12, 10, 20, 0.75)',
      minimapBg: '#27302c', treeOuter: '#2f4a38', treeInner: '#3f6249', treeStroke: '#16241b',
      stoneOuter: '#6b6f76', stoneInner: '#9aa0a6', stoneStroke: '#23252b',
      patches: ['rgba(20, 24, 30, 0.22)', 'rgba(77, 124, 90, 0.16)'],
      blades: ['rgba(20, 40, 30, 0.45)', 'rgba(120, 150, 110, 0.3)'],
      flowers: ['#a78bfa', '#94a3b8'],
      road: ['#4b4a52', '#77747c'], camp: 'rgba(120, 100, 80, 0.55)', moss: '#4d7c5a',
      spawn: 'rgba(16, 12, 28, 0.45)',
    },
  },
];

export function getChapter(id) {
  return CHAPTERS.find((c) => c.id === id) || CHAPTERS[0];
}
