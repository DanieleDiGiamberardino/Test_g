// Tutto ciò che nel Solo sta su `game` ma appartiene a un solo eroe
import { createRunMetrics } from '../game/RunMetrics.js';

export const HERO_FIELDS = [
  'hero', 'heroName', 'inventory', 'equipped', 'skillVariants', 'equippedSkills', 'skillCombos', 'skillCd', 'skillSource',
  'talents', 'enhance', 'paragon', 'bestiary', 'dungeonClears', 'dodgeState', 'lastManualInput', 'aim', 'lastHit',
  'keys', 'auto', 'skillAutoCast', 'manualCastHold', 'buffs', 'buffIcds', 'buffsDirty', 'presets', 'overlay', 'batch',
  'discoveredPortals', 'gold', 'fragments', 'kills', 'bossKills', 'nextUid', 'drops', 'lootFeed', 'milestones', 'bounties', 'warmth',
  'fireTimer', 'relicSeen', 'relicRolls', 'autoSalvage', 'dungeonSummary', 'sack', 'summarySeq', 'camp', 'healPool',
  'healTimer', 'hitstopSeq', 'toasts', 'panel', 'syncMax', 'meter', 'dummyPractice', 'practiceTimer', 'survival', 'transmog',
];

export const pluck = (source) => Object.fromEntries(HERO_FIELDS.map((key) => [key, source[key]]));

export const emptyOutbox = () => ({ items: [], events: [], xp: 0 });

export function createContext(id, fields, meta = {}) {
  return {
    ...fields,
    id,
    connected: true,
    down: null,
    reviving: null,
    sync: null,
    poison: null,
    corrosionTick: 1,
    metrics: createRunMetrics(),
    lag: null,
    focusId: null,
    idleSince: 0,
    out: emptyOutbox(),
    sent: { gold: fields.gold || 0, fragments: fields.fragments || 0, survival: fields.survival || 0 },
    ...meta,
  };
}
