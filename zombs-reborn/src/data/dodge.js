// Schivata: durate in fotogrammi a 60 Hz (16,67 ms). `dur` = spostamento, `iframes` =
// invulnerabilità dopo lo `startup`, `rec` = coda di recupero, `cd` = ricarica di una carica in secondi
export const DODGE = {
  charges: 2,
  perfect: {
    window: 0.16, icd: 0.6, refund: 0.25, staggerBonus: 25,
    buff: 'perfect_reflex', duration: 4, mods: { damagePct: 0.15, atkSpeed: 0.15 },
  },
  classes: {
    warrior: { name: 'Scatto', dist: 145, dur: 15, startup: 1, iframes: 13, rec: 3, cd: 4.5 },
    mage: { name: 'Passo Arcano', dist: 175, dur: 12, startup: 1, iframes: 14, rec: 3, cd: 5 },
    archer: { name: 'Capriola', dist: 165, dur: 14, startup: 0, iframes: 13, rec: 2, cd: 3.8 },
    cleric: { name: 'Passo Consacrato', dist: 140, dur: 15, startup: 1, iframes: 14, rec: 3, cd: 4.8 },
  },
};
