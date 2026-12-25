import { upgrade } from './index.js';

export const CLERIC_MILESTONES = {
  hammer: {
    runes: {
      boomerang: upgrade('+15% danni.', { def: [['*', 'mult', 1.15]] }),
      quake: upgrade('Stordimento +0,6s.', { variant: [['+', 'stun', 0.6]] }),
      judge: upgrade('+60% danni a Marchiati e Consacrati.', { variant: [['+', 'stateBonus', 0.2]] }),
    },
    apex: upgrade('-15% costo Mana e ricarica.', { def: [['*', 'mana', 0.85], ['*', 'cooldown', 0.85]] }),
  },
  consecrate: {
    runes: {
      vast: upgrade('Raggio +15%.', { variant: [['*', 'radiusMult', 1.15]] }),
      sanctuary: upgrade('Rigenerazione al 4,5% al secondo.', { variant: [['+', 'regenPct', 0.015]] }),
      flaming: upgrade('+20% danni.', { def: [['*', 'mult', 1.2]] }),
    },
    // Il danno per impulso resta lo stesso: più durata significa più impulsi
    apex: upgrade('Il Cerchio dura 2s in più.', { def: [['+', 'duration', 2], ['*', 'mult', 4 / 3]] }),
  },
  healwave: {
    runes: {
      radiant: upgrade('Altro +20% danno sacro.', { variant: [['*', 'damageMult', 1.2]] }),
      ward: upgrade('Scudo +8% degli HP.', { variant: [['+', 'shieldPct', 0.08]] }),
      echo: upgrade('Cura +20%.', { def: [['*', 'healPct', 1.2]] }),
    },
    apex: upgrade('Cura +15% e -15% costo Mana.', { def: [['*', 'healPct', 1.15], ['*', 'mana', 0.85]] }),
  },
  blessing: {
    runes: {
      fervor: upgrade('Altro +15% velocità d’attacco.', { variant: [['+', 'atkSpeed', 0.15]] }),
      aegis: upgrade('Scudo +10% degli HP.', { variant: [['+', 'shieldPct', 0.1]] }),
      renewal: upgrade('Rigenerazione al 4,5% al secondo.', { variant: [['+', 'regenPct', 0.015]] }),
    },
    apex: upgrade('La Benedizione dura 3s in più.', { def: [['+', 'duration', 3]] }),
  },
};
