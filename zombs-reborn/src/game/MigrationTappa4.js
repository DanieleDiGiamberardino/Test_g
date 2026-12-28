import { Save, slotKeys } from '../core/Save.js';
import { MILESTONES, LEGACY_QUEST_IDS } from '../data/milestones.js';
import { sanitizeSurvival } from './SurvivalSystem.js';
import { emptyTransmog, sanitizeTransmog } from './Appearance.js';
import { decodeExplored } from './ExploreSystem.js';

// Tappa 4: Pietre Miliari, Taglie, Campo Base e fasce regionali
export const SAVE_SCHEMA = 12;

export const needsMigrationT4 = (data) => !(data.schema >= SAVE_SCHEMA);

export const backupT4 = (data, slot = Save.slot) => Save.preserve(`${slotKeys(slot)[0]}_pre_t4`, data);

// Stato dell'eroe introdotto dalla Tappa 4
export const createHeroExtras = () => ({
  milestones: { done: {}, claimed: {}, seen: {} },
  bounties: { active: [], points: 0, chests: 0, rolls: 0 },
  warmth: 0,
  syncMax: false,
  threat: {},
  survival: 0,
  // Aspetto scelto nel Guardaroba: null = quello dell'oggetto indossato
  transmog: emptyTransmog(),
  // Celle già viste per regione (`ExploreSystem.js`); una regione assente si ricostruisce alla visita
  explored: {},
});

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const num = (v, max = Number.MAX_SAFE_INTEGER) => (Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0);
const flags = (v) => Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([, on]) => on === true));

export function sanitizeHeroExtras(d) {
  const extras = createHeroExtras();
  const { milestones, bounties, threat } = d;
  if (isObject(milestones)) {
    for (const key of Object.keys(extras.milestones)) extras.milestones[key] = flags(milestones[key]);
  }
  if (isObject(bounties)) {
    extras.bounties = {
      active: (Array.isArray(bounties.active) ? bounties.active : [])
        .filter((b) => isObject(b) && typeof b.id === 'string').map((b) => ({ id: b.id, progress: num(b.progress) })),
      points: Math.floor(num(bounties.points)),
      chests: Math.floor(num(bounties.chests)),
      rolls: Math.floor(num(bounties.rolls)),
    };
  }
  extras.warmth = num(d.warmth, 600);
  extras.syncMax = d.syncMax === true;
  extras.survival = sanitizeSurvival(d.survival);
  extras.transmog = sanitizeTransmog(d.transmog);
  extras.explored = decodeExplored(d.explored);
  if (isObject(threat)) for (const [zone, value] of Object.entries(threat)) extras.threat[zone] = num(value, 100);
  return extras;
}

// Le vecchie quest completate diventano Pietre Miliari riscattabili, senza ripetere l'XP già data
export function migrateT4(game) {
  for (const { id, legacy } of MILESTONES) {
    if (!legacy || game.quest.index <= LEGACY_QUEST_IDS.indexOf(legacy)) continue;
    game.milestones.done[id] = true;
    game.milestones.seen[`noxp_${id}`] = true;
  }
}
