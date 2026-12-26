// Maestro d'Armi: catene di abilità scelte dal giocatore
export const CHAIN = {
  count: 2,
  min: 2,
  max: 3,
  keys: ['Q', 'T'],
  // Secondi tra un passo e l'altro
  cadence: 0.28,
  // Attesa massima durante Carica o schivata, poi la catena si chiude
  wait: 1.5,
  // Premio di una catena completata
  manaBack: 0.12,
  boost: 0.1,
  // Abilità di supporto: la potenza in più vale solo per i colpi
  support: ['heal', 'buff', 'escape', 'parry'],
};
