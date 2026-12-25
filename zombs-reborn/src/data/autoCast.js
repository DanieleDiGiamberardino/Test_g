// Auto-Cast selettivo (AFK spento): distanze in px, soglie in frazione degli HP massimi
export const AUTO_CAST = {
  chargeMin: 90,
  // Distanza di un nemico entro cui i potenziamenti Evoluti valgono la pena
  engageRange: 270,
  leapRange: 110,
  buffRange: { warcry: 260, arcaneshield: 280, blessing: 270 },
  heal: { low: 0.7, engaged: 0.9 },
  areaFactor: 0.9,
  // Dopo un'abilità lanciata a mano l'automatismo aspetta
  manualHold: 0.5,
};
