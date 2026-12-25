import { upgrade } from './index.js';

export const ARCHER_MILESTONES = {
  rapidshot: {
    runes: {
      volley: upgrade('Altre 2 frecce.', { variant: [['+', 'extra', 2]] }),
      fan: upgrade('Ventaglio di 8 frecce.', { variant: [['+', 'extra', 2]] }),
      stalker: upgrade('+60% danni ai Marchiati.', { variant: [['+', 'markedBonus', 0.2]] }),
    },
    apex: upgrade('Una freccia in più.', { def: [['+', 'count', 1]] }),
  },
  pierce: {
    runes: {
      weighty: upgrade('Altro +15% danni.', { variant: [['*', 'damageMult', 1.15]] }),
      twin: upgrade('Una terza freccia.', { variant: [['+', 'count', 1]] }),
      rend: upgrade('Sanguinamento fino a 5 volte.', { variant: [['+', 'bleedStacks', 2]] }),
    },
    apex: upgrade('Dopo il tiro +20% Danno Critico per 4s.', { def: [['=', 'proc', { id: 'apex_focus', duration: 4, mods: { critDamage: 0.2 } }]] }),
  },
  rain: {
    runes: {
      fire: upgrade('Frecce infuocate +15% danni.', { variant: [['*', 'damageMult', 1.15]] }),
      dense: upgrade('Altro +15% danni.', { variant: [['*', 'damageMult', 1.15]] }),
      snare: upgrade('Area rallentante +25%.', { def: [['*', 'radius', 1.25]] }),
    },
    apex: upgrade('+20% danni e -15% costo Mana.', { def: [['*', 'mult', 1.2], ['*', 'mana', 0.85]] }),
  },
  leap: {
    runes: {
      evasive: upgrade('Scudo +10% degli HP.', { variant: [['+', 'shieldPct', 0.1]] }),
      trap: upgrade('Trappola +30% danni e +0,5s di Stordimento.', { variant: [['*', 'trap.mult', 1.3], ['+', 'trap.stun', 0.5]] }),
      assault: upgrade('3 frecce in più.', { variant: [['+', 'arrows', 3]] }),
    },
    apex: upgrade('Dopo il Balzo +20% velocità d’attacco per 4s.', { def: [['=', 'proc', { id: 'apex_haste', duration: 4, mods: { atkSpeed: 0.2 } }]] }),
  },
};
