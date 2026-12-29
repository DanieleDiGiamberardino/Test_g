// Combinazioni di gear delle tavole degli eroi: dal Comune Lv. 1 al Leggendario Lv. 60, più un Set
export const COMBOS = [
  { id: 'comune', name: 'Comune Lv. 1', rarity: 'common', level: 1 },
  { id: 'noncomune', name: 'Non Comune Lv. 12', rarity: 'uncommon', level: 12 },
  { id: 'raro', name: 'Raro Lv. 28', rarity: 'rare', level: 28 },
  { id: 'epico', name: 'Epico Lv. 45', rarity: 'epic', level: 45, plus: 5 },
  { id: 'leggendario', name: 'Leggendario Lv. 60', rarity: 'legendary', level: 60, plus: 8 },
  { id: 'set', name: 'Set', rarity: 'legendary', level: 60, sets: ['conqueror', 'eclipse', 'seeker', 'sage'], plus: 8 },
];

// `n`: quale dei Set mostrare
export function dress({ rarity, level, sets, plus = 0 }, n = 0) {
  const setId = sets?.[n % sets.length];
  const equipped = Object.fromEntries(['weapon', 'helm', 'armor'].map((slot) => [slot, { slot, rarity, level, ...(setId && slot !== 'weapon' ? { setId } : {}) }]));
  return { equipped, enhance: { weapon: plus, armor: plus }, transmog: null };
}
