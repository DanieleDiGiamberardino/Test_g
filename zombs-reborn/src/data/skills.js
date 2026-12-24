// Ogni abilità ha 3 varianti (rune) che ne cambiano il comportamento; la prima è il default.
// Il livello viene solo dagli affissi +N del gear.
import { MAGE_SKILLS } from './kits/mage.js';
import { ARCHER_SKILLS } from './kits/archer.js';
import { CLERIC_SKILLS } from './kits/cleric.js';

export const SKILL_POWER_PER_LEVEL = 0.12;

export const SKILLS = [
  {
    id: 'cleave', key: '1', name: 'Fendente', desc: 'Colpo potente davanti a te.', unlockLevel: 1, mana: 12, cooldown: 4, range: 100, arc: 2.4, mult: 2.2, tags: ['heavy', 'ignite'],
    variants: [
      { id: 'wide', name: 'Ampio', desc: 'Colpisce tutto intorno, a 360°.', arc: Math.PI * 2 },
      { id: 'bleed', name: 'Emorragico', desc: 'Fa sanguinare; l’emorragia si accumula fino a 5 volte.', bleedStacks: 5 },
      { id: 'brutal', name: 'Brutale', desc: 'Critico garantito, ma +1,5s di ricarica.', forceCrit: true, cooldownAdd: 1.5 },
    ],
  },
  {
    id: 'charge', key: '2', name: 'Carica', desc: 'Scatta sul bersaglio e lo travolge.', unlockLevel: 2, mana: 14, cooldown: 7, range: 340, mult: 1.6, tags: ['breach'],
    variants: [
      { id: 'impact', name: 'Impatto', desc: 'Stordisce i nemici normali per 1,5s.', stun: 1.5, stunRadius: 80, applies: ['stun'] },
      { id: 'explosive', name: 'Esplosiva', desc: 'All’arrivo scatena un’onda d’urto ad area.', explodeRadius: 130, explodeMult: 0.9 },
      { id: 'tactic', name: 'Tattica', desc: 'Ricarica ridotta del 35%.', cooldownMult: 0.65 },
    ],
  },
  {
    // `mult` è il danno totale della rotazione, diviso tra i tick
    id: 'whirlwind', key: '3', name: 'Turbine', desc: 'Ruoti la spada colpendo i nemici vicini.', unlockLevel: 3, mana: 24, cooldown: 9, radius: 135, mult: 1.9, duration: 1.5, ticks: 3, tags: ['heavy'],
    variants: [
      { id: 'vortex', name: 'Vortice', desc: 'Attira i nemici vicini (non i boss).', pull: true },
      { id: 'unstoppable', name: 'Inarrestabile', desc: '+35% velocità di movimento mentre giri.', speedPct: 0.35 },
      { id: 'frenzy', name: 'Frenetico', desc: 'Tick doppi e +30% danno totale, ma +40% costo Mana.', ticks: 6, damageMult: 1.3, manaMult: 1.4 },
    ],
  },
  {
    id: 'warcry', key: '4', name: 'Grido di Guerra', desc: 'Ti curi e aumenti l’Attacco per qualche secondo.', unlockLevel: 4, mana: 30, cooldown: 18, healPct: 0.3, atkBuff: 0.3, duration: 8, markRadius: 170,
    variants: [
      { id: 'fury', name: 'Furia', desc: 'Ancora più Attacco e +25% velocità d’attacco.', atkBuff: 0.15, atkSpeed: 0.25 },
      { id: 'bastion', name: 'Bastione', desc: 'Scudo pari al 20% degli HP e 30% di spine.', shieldPct: 0.2, thorns: 0.3 },
      { id: 'hunt', name: 'Caccia', desc: 'Ripristina il 50% del Mana e +20% velocità.', manaPct: 0.5, speedPct: 0.2 },
    ],
  },
];

// `SKILLS` sono quelle del Guerriero; `SKILL_BY_ID` e `slot` (0–3) valgono per tutte le classi
export const SKILL_BY_ID = {};
for (const kit of [SKILLS, MAGE_SKILLS, ARCHER_SKILLS, CLERIC_SKILLS]) {
  kit.forEach((s, slot) => { s.slot = slot; SKILL_BY_ID[s.id] = s; });
}
