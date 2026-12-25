// Identità visiva delle difficoltà: velature sopra il tema di zona, oggetti scenici (senza
// collisioni) e particelle d'atmosfera. Solo disegno: nessun effetto sulla simulazione
export const DIFFICULTY_THEMES = {
  heroic: {
    name: 'Crepuscolo di Guerra',
    wash: 'rgba(150, 82, 24, 0.34)',
    shade: 'rgba(30, 14, 6, 0.30)',
    theme: { camp: 'rgba(176, 138, 92, 0.6)', road: ['#6f4a2a', '#9c7448'] },
    minimapWash: 'rgba(180, 100, 30, 0.35)',
    props: [{ kind: 'banner', count: 26 }, { kind: 'barricade', count: 30 }],
    particles: { colors: ['rgba(251, 146, 60, 0.6)', 'rgba(214, 211, 209, 0.35)'], rise: -30, drift: 20 },
    vignette: 'rgba(92, 40, 4, 0.30)',
  },
  nightmare: {
    name: 'Eclissi Scarlatta',
    wash: 'rgba(38, 30, 52, 0.58)',
    shade: 'rgba(110, 12, 24, 0.26)',
    theme: {
      camp: 'rgba(128, 104, 112, 0.6)', road: ['#33252f', '#55404a'],
      treeOuter: '#3b1d2b', treeInner: '#5a2436', treeStroke: '#160a10', stoneOuter: '#4a4252', stoneInner: '#6d6178',
    },
    minimapWash: 'rgba(120, 10, 40, 0.45)',
    props: [{ kind: 'fissure', count: 46, flat: true }],
    particles: { colors: ['rgba(248, 113, 113, 0.55)', 'rgba(159, 18, 57, 0.45)'], rise: -18, drift: 14 },
    vignette: 'rgba(127, 6, 30, 0.42)',
  },
  torment: {
    name: 'Frattura del Vuoto',
    wash: 'rgba(24, 14, 74, 0.68)',
    shade: 'rgba(10, 4, 32, 0.34)',
    theme: {
      camp: 'rgba(112, 104, 160, 0.55)', road: ['#1f1b45', '#3d356e'],
      treeOuter: '#221a4a', treeInner: '#37296e', treeStroke: '#0b0820', stoneOuter: '#3a3566', stoneInner: '#5b5496',
    },
    minimapWash: 'rgba(50, 30, 140, 0.55)',
    props: [{ kind: 'crack', count: 40, flat: true }, { kind: 'pillar', count: 24 }],
    particles: { colors: ['rgba(253, 224, 138, 0.7)', 'rgba(165, 180, 252, 0.6)'], rise: -12, drift: 34 },
    vignette: 'rgba(30, 12, 96, 0.45)',
  },
};
