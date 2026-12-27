// Stile dei numeri a schermo per tipo. Senza `fill` vale il colore passato dalla simulazione
export const TEXT_STYLES = {
  normal: { size: 15, stroke: '#0f172a', width: 3.5 },
  crit:   { size: 24, fill: '#fbbf24', stroke: '#7c2d12', width: 5, pop: 0.7 },
  // Danno di una zona: piccolo, sommato colpo dopo colpo
  zone:   { size: 13, fill: '#fde68a', stroke: '#0f172a', width: 3.5 },
  dot:    { size: 13, fill: '#b91c1c', stroke: '#fecdd3', width: 3 },
  heal:   { size: 15, fill: '#4ade80', stroke: '#052e16', width: 4 },
  hurt:   { size: 19, fill: '#ff6b6b', stroke: '#450a0a', width: 5, pop: 0.35 },
  gold:   { size: 13, stroke: '#0f172a', width: 3.5 },
  level:  { size: 22, fill: '#7dd3fc', stroke: '#082f49', width: 5, pop: 0.6 },
  info:   { size: 14, stroke: '#0f172a', width: 3.5 },
  combo:  { size: 20, stroke: '#1e1b4b', width: 5, pop: 0.8 },
};

// Effetti solo visivi: durata, numero di scintille e colore
export const FX = {
  crit:    { life: 0.3, bits: 9, color: '#fbbf24' },
  kill:    { life: 0.45, bits: 12, color: '#f8fafc' },
  levelup: { life: 1.3, bits: 18, color: '#7dd3fc', follow: true },
  combo:   { life: 0.5, bits: 16, color: '#fde68a' },
  quest:   { life: 1.5, bits: 18, color: '#facc15', follow: true },
};
export const MAX_FX = 60;
// Impatti delle abilità: durata del residuo a terra, tetto, e Stagger da cui un colpo è «pesante»
export const IMPACT = { life: 3, max: 24, heavyStagger: 40 };
export const HEAL_TEXT_INTERVAL = 0.5;

// Impostazioni grafiche: agiscono solo sul disegno, mai sulla creazione degli effetti
export const DAMAGE_TEXT_KINDS = ['normal', 'crit', 'zone', 'dot', 'hurt'];
export const REDUCED_PARTICLE_SIZE = 5;
