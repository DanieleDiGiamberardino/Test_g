// Maestria Attiva: premio per una spedizione giocata davvero a mano
export const MASTERY = {
  // Un passo è "attivo" con AFK spento e un input negli ultimi `inputWindow` secondi, o in pieno override
  inputWindow: 3,
  ratio: 0.65,
  perfectDodges: 3,
  interrupts: 1,
  bonus: 0.25,
};

// Fasce di Potenza rispetto a quella consigliata
export const CP_BANDS = [
  { id: 'active', name: 'Minimo Sfida Attiva', ratio: 0.8, desc: 'Schivando e interrompendo si vince.' },
  { id: 'par', name: 'Pari Potenza', ratio: 1, desc: 'In AFK rischi di morire.' },
  { id: 'afk', name: 'Farm AFK Sicuro', ratio: 1.15, desc: 'L’AFK se la cava quasi sempre.' },
];
