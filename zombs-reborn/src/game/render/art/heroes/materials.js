// Il linguaggio del gear: la fascia (livello dell'oggetto) decide il MATERIALE, la rarità SAGOMA e FINITURE.
// La tinta di rarità resta su gemme e bordi, mai su tutto il pezzo. Ogni materiale è [luce, medio, ombra]
import { MATERIALS } from '../../../../ui/icons/metals.js';
import { RARITY_ORDER } from '../../../../data/items.js';

export const SKIN = ['#ffe0c0', '#e2ab82', '#96603f'];
export const LEATHER = ['#b98a5c', '#75492c', '#38200f'];
export const DARK_LEATHER = ['#8a6a50', '#4c3324', '#22140c'];
export const WOOD = ['#b88b5a', '#74502f', '#372311'];
export const BONE = ['#f7ecd2', '#c3b18a', '#6b5a3c'];
export const PAPER = ['#fbf3dc', '#dac9a0', '#8a7650'];

// Fasce: Base, Ferro, Acciaio, Runico, Draconico. Ogni classe ha i suoi metalli: acciaio azzurro e ossidiana rossa al
// Guerriero, argento lilla e magenta al Mago, bronzo e scaglie verdi all'Arciere, perla e oro antico al Chierico
const RAW = ['#c9b79c', '#8b7355', '#433322'];
export const CLASS_METAL = {
  warrior: [RAW, ['#ccd1d8', '#838a95', '#3b4049'], ['#ffffff', '#b3c1d6', '#51607a'], ['#c3d6f5', '#5f78a6', '#24304f'], ['#e09a86', '#74313a', '#280d16']],
  mage: [RAW, ['#dcd4ea', '#8f86aa', '#3e3758'], ['#ffffff', '#bfb6e2', '#5b508e'], ['#dcc6ff', '#865bcc', '#361b69'], ['#f7afe9', '#93328a', '#30103a']],
  archer: [RAW, ['#dfbe8d', '#9b6d3a', '#472a10'], ['#eaf1e7', '#97ab99', '#415346'], ['#ccf7cc', '#52a07b', '#19463b'], ['#c3cf85', '#5d6b30', '#20280f']],
  cleric: [RAW, ['#dedad1', '#9a9381', '#494330'], ['#ffffff', '#c5ccd4', '#5d6775'], ['#fffdf2', '#e6d9b4', '#85744a'], ['#ffe4a8', '#ad7a2c', '#42260a']],
};
export const BAND_METAL = CLASS_METAL.warrior;
// Legno e aste seguono la fascia come il metallo
export const BAND_WOOD = [
  WOOD, ['#a97a4c', '#66421f', '#2f1c0c'], ['#caa06a', '#8a5a2c', '#41260f'], ['#8f9cc4', '#4a5583', '#1f2542'], ['#9a80a4', '#4d3a5e', '#1d1328'],
];
// Luce incisa dal Runico in su: ogni classe la sua, niente sotto
const CLASS_LIGHT = { warrior: ['#8fe3ff', '#ff9d5c'], mage: ['#e2b0ff', '#ff9df2'], archer: ['#b9ff9e', '#eaff7a'], cleric: ['#ffe37a', '#ffd27a'] };

// Rarità: bordo e gemma. Il Comune non ha né l'uno né l'altra
const TRIMS = [
  ['#a58a68', '#68503a', '#33251a'],
  ['#e6b98a', '#a06a36', '#4b2c12'],
  ['#fbfdff', '#b4c0d2', '#535f76'],
  ['#ffe9a3', '#cf9430', '#6b4010'],
  ['#fff8d8', '#f2bb45', '#8c5210'],
];
const GEMS = [
  null,
  ['#d3ffd6', '#45b565', '#175c31'],
  ['#dcf6ff', '#33a5e4', '#114b78'],
  ['#f3e2ff', '#ab66e8', '#501f8e'],
  ['#fff3cd', '#f59e0b', '#8a4304'],
];
// Quarzo spento: la gemma del Comune
const PLAIN_GEM = ['#d9d2c4', '#8f8676', '#4a4337'];
export const GEM_LIGHT = [null, null, null, '#c084fc', '#fbbf24'];

// Classi: `main` la veste, `cloth` mantello e pennacchi, `accent` il segno distintivo
export const CLASS_CLOTH = {
  warrior: { main: ['#6f97e6', '#2f55ab', '#16285e'], cloth: ['#d0604f', '#8c2a22', '#43110f'] },
  mage: { main: ['#9f7be0', '#5a36a3', '#291556'], cloth: ['#6a5cc6', '#372b7a', '#181140'] },
  archer: { main: ['#8dbd72', '#467a42', '#1d3f26'], cloth: ['#6a9c58', '#315f38', '#152f1f'] },
  cleric: { main: ['#fffaea', '#dccfae', '#8d7c5b'], cloth: ['#f0b252', '#b06a1e', '#57320d'] },
};

// Brache di classe, anche per l'icona dei pantaloni
export const TROUSERS = {
  warrior: ['#6d6a7a', '#3f3c4c', '#1f1c29'], mage: ['#6a5890', '#3a2c5c', '#1b1230'], archer: ['#8a7350', '#54432b', '#2a2013'], cleric: ['#b7a68a', '#7a6a50', '#3e3423'],
};

// Stoffe dei Set: `main` veste e mantello, `cloth` fodere, stole e falde. Il metallo è in metals.js
export const SET_CLOTH = {
  ratkin_king: { main: ['#b9714c', '#713a26', '#2e150d'], cloth: ['#d4584a', '#852326', '#360c11'] },
  ashen: { main: ['#7d7573', '#433b3b', '#181314'], cloth: ['#b8603c', '#692e1e', '#26110c'] },
  sage: { main: ['#8fb8ee', '#3768b8', '#152a5a'], cloth: ['#fbf0cf', '#cdb479', '#6f5a2c'] },
  seeker: { main: ['#7ccf9a', '#2c7a56', '#0d3428'], cloth: ['#d6c795', '#887648', '#3a301a'] },
  conqueror: { main: ['#ee7a6c', '#a92a2c', '#4a0d15'], cloth: ['#ffe09a', '#c98d2c', '#6b430f'] },
  eclipse: { main: ['#8a6ad0', '#43287f', '#180d38'], cloth: ['#ffbe78', '#c2622a', '#57210f'] },
  void: { main: ['#a457b8', '#4d1e6a', '#170a2c'], cloth: ['#6656aa', '#2f2366', '#110b2c'] },
};
// Quale delle cinque strutture di classe regge ogni Set
const SET_FORM = {
  warrior: { ratkin_king: 1, ashen: 4, sage: 2, seeker: 3, conqueror: 2, eclipse: 3, void: 4 },
  mage: { ratkin_king: 1, ashen: 4, sage: 2, seeker: 1, conqueror: 2, eclipse: 3, void: 4 },
  archer: { ratkin_king: 1, ashen: 4, sage: 2, seeker: 3, conqueror: 2, eclipse: 3, void: 1 },
  cleric: { ratkin_king: 1, ashen: 1, sage: 2, seeker: 3, conqueror: 2, eclipse: 4, void: 3 },
};

// Tutti i materiali con un nome: da qui defs.js ricava i gradienti delle icone
export const HERO_MATERIALS = {
  'h-skin': SKIN, 'h-leather': LEATHER, 'h-hide': DARK_LEATHER, 'h-bone': BONE, 'h-paper': PAPER, 'h-plain': PLAIN_GEM,
  ...Object.fromEntries(Object.entries(CLASS_METAL).flatMap(([id, list]) => list.map((m, i) => [`h-${id}-metal${i}`, m]))),
  ...Object.fromEntries(Object.entries(SET_CLOTH).flatMap(([id, c]) => [[`h-${id}-main`, c.main], [`h-${id}-cloth`, c.cloth]])),
  ...Object.fromEntries(BAND_WOOD.map((m, i) => [`h-wood${i}`, m])),
  ...Object.fromEntries(TRIMS.map((m, i) => [`h-trim${i}`, m])),
  ...Object.fromEntries(GEMS.flatMap((m, i) => (m ? [[`h-gem${i}`, m]] : []))),
  ...Object.fromEntries(Object.entries(CLASS_CLOTH).flatMap(([id, c]) => [[`h-${id}-main`, c.main], [`h-${id}-cloth`, c.cloth]])),
  ...Object.fromEntries(Object.entries(TROUSERS).map(([id, m]) => [`h-${id}-legs`, m])),
};

const rankOf = (rarity) => Math.max(0, RARITY_ORDER.indexOf(rarity));

// Tutto ciò che serve a disegnare un pezzo: r = rarità 0..4, b = fascia (struttura) 0..4, materiali di classe o di Set
function finish(id, rarity, band = 0, setId = null) {
  const r = rankOf(rarity);
  if (setId) {
    const metal = MATERIALS[`set-${setId}`];
    return { r: 4, b: SET_FORM[id][setId], set: setId, metal, wood: BAND_WOOD[3], trim: TRIMS[4], gem: metal, light: metal[0], glow: metal[0], ...SET_CLOTH[setId] };
  }
  const b = band || 0;
  return { r, b, set: null, metal: CLASS_METAL[id][b], wood: BAND_WOOD[b], trim: TRIMS[r], gem: GEMS[r] || PLAIN_GEM, light: CLASS_LIGHT[id][b - 3], glow: GEM_LIGHT[r], ...CLASS_CLOTH[id] };
}

export const armorOf = (o, id) => finish(id, o.armor, o.aband, o.aset);
export const helmOf = (o, id) => finish(id, o.helm, o.hband, o.hset);
// L'arma non è mai di Set: con elmo e armatura dello stesso Set ne prende la gemma
export function weaponOf(o, id) {
  const f = finish(id, o.weapon, o.wband);
  return o.accent ? { ...f, accent: o.accent, gem: MATERIALS[`set-${o.accent}`], glow: MATERIALS[`set-${o.accent}`][0] } : f;
}

// Gli strati della testa hanno 12px in più sopra: corna, corone e cimieri ci stanno
export const HEADROOM = 12;
export const lifted = (parts) => `<g transform="translate(0 ${HEADROOM})">${parts.flat(9).filter(Boolean).join('')}</g>`;
export const join = (parts) => parts.flat(9).filter(Boolean).join('');
