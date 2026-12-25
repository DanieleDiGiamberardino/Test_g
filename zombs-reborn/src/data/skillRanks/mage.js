import { upgrade } from './index.js';

export const MAGE_MILESTONES = {
  fireball: {
    runes: {
      blast: upgrade('Esplosione ancora più ampia (+20%).', { variant: [['*', 'radiusMult', 1.2]] }),
      triple: upgrade('Una quarta sfera.', { variant: [['+', 'count', 1]] }),
      lingering: upgrade('La pozza di fuoco dura 1,5s in più.', { variant: [['+', 'pool.duration', 1.5]] }),
    },
    apex: upgrade('Dopo il lancio +12% danni per 4s.', { def: [['=', 'proc', { id: 'apex_power', duration: 4, mods: { damagePct: 0.12 } }]] }),
  },
  frostnova: {
    runes: {
      wide: upgrade('Raggio +15%.', { variant: [['*', 'radiusMult', 1.15]] }),
      glacial: upgrade('Congelamento +1s.', { variant: [['+', 'freeze', 1]] }),
      shards: upgrade('4 schegge in più.', { variant: [['+', 'shards', 4]] }),
    },
    apex: upgrade('Ricarica -15%.', { def: [['*', 'cooldown', 0.85]] }),
  },
  chain: {
    runes: {
      forked: upgrade('Altri 2 salti.', { variant: [['+', 'jumps', 2]] }),
      overload: upgrade('Il primo bersaglio subisce il 250%.', { variant: [['+', 'firstMult', 0.5]] }),
      conductive: upgrade('Ogni nemico colpito riduce le ricariche di 0,6s.', { variant: [['+', 'cdrPerHit', 0.2]] }),
    },
    apex: upgrade('Un salto in più e -15% costo Mana.', { def: [['+', 'jumps', 1], ['*', 'mana', 0.85]] }),
  },
  arcaneshield: {
    runes: {
      reflect: upgrade('Spine al 65%.', { variant: [['+', 'thorns', 0.25]] }),
      mending: upgrade('Rigenerazione al 4,5% al secondo.', { variant: [['+', 'regenPct', 0.015]] }),
      burst: upgrade('Esplosione +30% danni.', { variant: [['*', 'burstMult', 1.3]] }),
    },
    apex: upgrade('Scudo +30%.', { def: [['*', 'shieldPct', 1.3]] }),
  },
};
