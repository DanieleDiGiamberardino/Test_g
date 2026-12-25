import { upgrade } from './index.js';

export const WARRIOR_MILESTONES = {
  cleave: {
    runes: {
      wide: upgrade('Portata del Fendente +20%.', { def: [['*', 'range', 1.2]] }),
      bleed: upgrade('L’emorragia si accumula fino a 7 volte.', { variant: [['+', 'bleedStacks', 2]] }),
      brutal: upgrade('Ricarica aggiuntiva dimezzata.', { variant: [['=', 'cooldownAdd', 0.75]] }),
    },
    apex: upgrade('-15% costo Mana e +10% danni.', { def: [['*', 'mana', 0.85], ['*', 'mult', 1.1]] }),
  },
  charge: {
    runes: {
      impact: upgrade('Stordimento +0,75s.', { variant: [['+', 'stun', 0.75]] }),
      explosive: upgrade('Onda d’urto +25% raggio e +20% danni.', { variant: [['*', 'explodeRadius', 1.25], ['*', 'explodeMult', 1.2]] }),
      tactic: upgrade('Ricarica ridotta del 45% invece che del 35%.', { variant: [['=', 'cooldownMult', 0.55]] }),
    },
    apex: upgrade('Dopo la Carica subisci il 15% di danni in meno per 4s.', { def: [['=', 'proc', { id: 'apex_guard', duration: 4, mods: { damageReduction: 0.15 } }]] }),
  },
  whirlwind: {
    runes: {
      vortex: upgrade('Raggio del Turbine +15%.', { def: [['*', 'radius', 1.15]] }),
      unstoppable: upgrade('Altro +20% velocità mentre giri.', { variant: [['+', 'speedPct', 0.2]] }),
      frenzy: upgrade('+15% danni totali.', { variant: [['*', 'damageMult', 1.15]] }),
    },
    apex: upgrade('Un giro in più e +15% danni totali.', { def: [['+', 'ticks', 1], ['*', 'mult', 1.15]], variant: [['?+', 'ticks', 1]] }),
  },
  warcry: {
    runes: {
      fury: upgrade('Altro +15% velocità d’attacco.', { variant: [['+', 'atkSpeed', 0.15]] }),
      bastion: upgrade('Scudo +10% degli HP.', { variant: [['+', 'shieldPct', 0.1]] }),
      hunt: upgrade('Ripristina il 75% del Mana.', { variant: [['+', 'manaPct', 0.25]] }),
    },
    apex: upgrade('Il Grido dura 3s in più.', { def: [['+', 'duration', 3]] }),
  },
};
