// Bonus Sopravvivenza (0..100): cresce solo combattendo da svegli, si perde cadendo
export const SURVIVAL = {
  max: 100,
  gain: { common: 0.6, elite: 2.5, boss: 6 },
  // Un nemico più in basso di così non fa crescere il bonus
  levelGap: 10,
  // Oltre `soft` la resa è attenuata
  soft: 75,
  softRate: 0.5,
  // Secondi dall'ultimo input manuale entro cui un'uccisione conta: Auto-Cast da fermi non basta
  inputWindow: 10,
  // Valori al 100%, lineari da 0
  bonus: { xp: 0.25, mf: 0.3, gold: 0.2 },
  // Quota conservata quando un compagno ti rialza
  reviveKeep: 0.5,
  // Élite: moltiplicatore della probabilità, da 1 (a `from`) a 1 + `bonus` (al massimo)
  elite: { from: 50, bonus: 0.1 },
};
