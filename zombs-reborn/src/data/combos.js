// Stati di Combo (Innesco) e le loro Detonazioni
export const COMBO_STATES = {
  burn:        { name: 'Bruciato', duration: 4, color: '#fb923c' },
  frozen:      { name: 'Congelato', duration: 3, color: '#7dd3fc' },
  stun:        { name: 'Stordito', duration: 2.5, color: '#facc15' },
  mark:        { name: 'Marchiato', duration: 6, color: '#f472b6' },
  consecrated: { name: 'Consacrato', duration: 1, color: '#fde68a' },
};

// Per bersaglio e per combo
export const COMBO_COOLDOWN = 3;

// Parte quando un colpo con quel `tag` raggiunge un nemico in uno degli `states` (che vengono consumati).
// `mult` è il danno dell'esplosione, dalle stesse formule di ogni altro colpo
export const COMBOS = {
  shatter: { name: 'FRANTUMAZIONE!', states: ['frozen', 'stun'], tag: 'heavy', radius: 100, mult: 0.8, color: '#bae6fd', sunder: { duration: 4, amount: 0.3 } },
  ignite:  { name: 'DETONAZIONE!', states: ['burn'], tag: 'ignite', radius: 110, mult: 0.6, color: '#fb923c', crit: true },
  breach:  { name: 'BRECCIA!', states: ['mark'], tag: 'breach', radius: 0, mult: 0, color: '#f472b6', breach: { duration: 5, bonus: 0.2 } },
};

// Dentro il Cerchio Consacrato: le detonazioni rendono di più e ridanno Mana; un colpo con tag basta da solo
export const JUDGEMENT = { name: 'GIUDIZIO SACRO!', radius: 80, mult: 0.5, bonus: 0.25, mana: 8, color: '#fde68a' };
