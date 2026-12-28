import { HERO } from './hero.js';
import { SKILLS, MAGE_BASE, ARCHER_BASE, CLERIC_BASE } from './skills/index.js';
import { WARRIOR_TREE } from './talents/warrior.js';
import { MAGE_TREE } from './talents/mage.js';
import { ARCHER_TREE } from './talents/archer.js';
import { CLERIC_TREE } from './talents/cleric.js';

// `attack.range` è la gittata dell'attacco base; `kite` la distanza sotto la quale l'AFK arretra
// (`dungeonKite` nelle spedizioni, se diversa)
// `brake`: quanto rallenta a mano chi ha appena tirato (BRAKE in mobMoves.js)
// `bars` (1–5): solo per la schermata di creazione
export const CLASSES = {
  warrior: {
    id: 'warrior', name: HERO.name, role: 'Tank / Bruiser', color: '#2563eb', accent: '#fbbf24',
    desc: 'Regge i colpi e travolge in mischia. Stordisce e Frantuma.',
    base: HERO.base, perLevel: HERO.perLevel,
    attack: { kind: 'melee', range: HERO.attackRange, arc: HERO.attackArc, cooldown: HERO.attackCooldown },
    kite: 0, skills: SKILLS, talents: WARRIOR_TREE, weaponNames: null,
    bars: { survival: 5, damage: 3, area: 3, support: 2 },
    combos: ['Carica (Stordisce) → Turbine o Fendente: Frantumazione', 'Grido (Marchia) → Carica: Breccia'],
  },
  mage: {
    id: 'mage', name: 'Mago', role: 'DPS Elementale ad area', color: '#7c3aed', accent: '#c4b5fd',
    desc: 'Brucia, congela e fulmina interi branchi a distanza.',
    base: { hp: 108, mana: 90, attack: 12.2, defense: 3, crit: 0.05 },
    perLevel: { hp: 17, mana: 7, attack: 2.1, defense: 1, crit: 0.003 },
    attack: { kind: 'projectile', name: 'Dardo Arcano', range: 280, cooldown: 0.64, speed: 640, style: 'bolt', splash: { radius: 65, mult: 0.65 } },
    kite: 60, dungeonKite: 70, brake: 0.2, skills: MAGE_BASE, talents: MAGE_TREE,
    weaponNames: ['Bastone Nodoso', 'Bastone d’Apprendista', 'Bastone Runico', 'Scettro del Drago', 'Verga delle Stelle'],
    bars: { survival: 2, damage: 4, area: 5, support: 2 },
    combos: ['Onda d’Urto (Stordisce) → Dardo Arcano: Frantumazione', 'Piromante (Brucia) → Scarica Elementale: Detonazione'],
  },
  archer: {
    id: 'archer', name: 'Arciere', role: 'DPS singolo e mobilità', color: '#15803d', accent: '#86efac',
    desc: 'Colpisce veloce da lontano e non si fa prendere.',
    base: { hp: 120, mana: 70, attack: 10.8, defense: 3.5, crit: 0.08 },
    perLevel: { hp: 17, mana: 5, attack: 1.82, defense: 1.05, crit: 0.0035 },
    attack: { kind: 'projectile', name: 'Freccia', range: 310, cooldown: 0.52, speed: 800, style: 'arrow' },
    kite: 70, dungeonKite: 20, brake: 0.2, skills: ARCHER_BASE, talents: ARCHER_TREE,
    weaponNames: ['Arco Spezzato', 'Arco da Caccia', 'Arco Runico', 'Arco del Drago', 'Arco delle Stelle'],
    bars: { survival: 2, damage: 5, area: 3, support: 1 },
    combos: ['Pioggia di Frecce (Brucia) → Freccia Perforante: Detonazione', 'Tiro Rapido (Marchia): apre la Breccia agli alleati'],
  },
  cleric: {
    id: 'cleric', name: 'Chierico', role: 'Supporto e danno sacro', color: '#d97706', accent: '#fde68a',
    desc: 'Si cura, consacra il terreno e giudica i nemici.',
    base: { hp: 125, mana: 80, attack: 9.6, defense: 4, crit: 0.05 },
    perLevel: { hp: 19, mana: 6, attack: 1.68, defense: 1.15, crit: 0.003 },
    attack: { kind: 'projectile', name: 'Lampo Sacro', range: 180, cooldown: 0.65, speed: 640, style: 'holy', splash: { radius: 60, mult: 0.55 } },
    kite: 40, brake: 0.1, skills: CLERIC_BASE, talents: CLERIC_TREE,
    weaponNames: ['Mazza di Legno', 'Mazza Ferrata', 'Scettro Benedetto', 'Scettro del Drago', 'Aspersorio delle Stelle'],
    bars: { survival: 4, damage: 3, area: 3, support: 5 },
    combos: ['Benedizione (Marchia) → Dardo di Luce: Breccia', 'Araldo: colpire dentro il Cerchio Consacrato dà Giudizio Sacro'],
  },
};

export const CLASS_IDS = Object.keys(CLASSES);
export const getClass = (id) => CLASSES[id] || CLASSES.warrior;
