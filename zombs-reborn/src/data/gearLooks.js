// Aspetti del gear: fasce di livello, catalogo del Guardaroba, nomi e soglie delle aure. Solo dati
import { RARITIES, RARITY_ORDER, ITEM_SETS } from './items.js';

// Solo questi tre slot si vedono sul personaggio
export const LOOK_SLOTS = ['weapon', 'helm', 'armor'];
export const LOOK_SLOT_NAMES = { weapon: 'Arma', helm: 'Elmo', armor: 'Armatura' };

// Dal livello dell'oggetto: decide sagoma e ornamenti
export const BANDS = [
  { min: 1, name: 'Base' },
  { min: 10, name: 'Ferro' },
  { min: 25, name: 'Acciaio' },
  { min: 40, name: 'Runico' },
  { min: 60, name: 'Draconico' },
];

// Livello di potenziamento dello slot da cui parte ogni stadio dell'aura (1, 2, 3)
export const AURA_STEPS = [5, 8, 10];

// L'elmo nascosto dal Guardaroba
export const HIDDEN = 'x';

export const SET_LOOKS = Object.keys(ITEM_SETS);

// Sagoma dell'arma: una per rarità, coerente con il nome dell'oggetto
export const WEAPON_LOOK_NAMES = {
  warrior: ['Spada Corta', 'Spada d’Acciaio', 'Lama Runica', 'Spadone', 'Ascia-Falce'],
  mage: ['Bastone Nodoso', 'Bastone con Gemma', 'Bastone Runico', 'Scettro del Drago', 'Verga Stellare'],
  archer: ['Arco Spezzato', 'Arco da Caccia', 'Arco Ricurvo Runico', 'Arco del Drago', 'Arco delle Stelle'],
  cleric: ['Mazza di Legno', 'Mazza Ferrata', 'Scettro Benedetto', 'Scettro del Drago', 'Aspersorio Stellare'],
};

const tiers = RARITY_ORDER.flatMap((rarity) => BANDS.map((_, band) => `${rarity}.${band}`));
const sets = SET_LOOKS.map((id) => `set.${id}`);

// Catalogo chiuso: tutto ciò che può stare in un salvataggio, nell'account o nella card di un compagno
export const LOOK_CATALOG = { weapon: tiers, helm: [...tiers, ...sets], armor: [...tiers, ...sets] };

const KNOWN = Object.fromEntries(LOOK_SLOTS.map((slot) => [slot, new Set(LOOK_CATALOG[slot])]));

export const isLook = (slot, id) => typeof id === 'string' && Boolean(KNOWN[slot]?.has(id));

export const bandOf = (level) => Math.max(0, BANDS.findLastIndex((b) => level >= b.min));

export const auraStage = (level) => AURA_STEPS.filter((min) => level >= min).length;

// `set.void` → { setId }, `epic.3` → { rarity, band }; null per tutto il resto
export function parseLook(id) {
  if (typeof id !== 'string') return null;
  const [head, tail] = id.split('.');
  if (head === 'set') return ITEM_SETS[tail] ? { setId: tail } : null;
  return RARITIES[head] && BANDS[Number(tail)] ? { rarity: head, band: Number(tail) } : null;
}

export function lookName(slot, id, classId = 'warrior') {
  const look = parseLook(id);
  if (!look) return 'Aspetto base';
  if (look.setId) return ITEM_SETS[look.setId].name;
  const rarity = RARITIES[look.rarity].name;
  const band = BANDS[look.band].name;
  if (slot === 'weapon') return `${(WEAPON_LOOK_NAMES[classId] || WEAPON_LOOK_NAMES.warrior)[RARITY_ORDER.indexOf(look.rarity)]} • ${band}`;
  return `${LOOK_SLOT_NAMES[slot]} ${band} • ${rarity}`;
}

// Colore dell'aura per stadio (+5, +8, +10); con un Set addosso vale quello del Set
export const AURA_COLORS = ['#9fd8ff', '#ffdf6b', '#ff8a3d'];
