// Manichino d'Allenamento: sul margine dell'area sicura, non muore e non dà premi
export const DUMMY = {
  // Compare (e il pannello si apre) entro queste distanze dall'eroe
  presence: 420,
  panelRange: 260,
  // L'attacco base lo colpisce se ordinato o a ridosso: passando accanto non si spara
  autoRange: 110,
  idle: 5,
  modes: {
    normal: { name: 'Manichino', radius: 22, defense: 0 },
    boss: { name: 'Manichino Boss', radius: 32, defense: 10 },
  },
  practice: { every: 3, windup: 1.2, radius: 90 },
};
