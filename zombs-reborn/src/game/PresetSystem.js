import { GEAR_PRESETS, ITEM_SLOTS, INVENTORY_SIZE, LOADOUT_SIZE } from '../data/config.js';
import { refreshHeroStats } from './HeroSystem.js';
import { saveGame } from './SaveSystem.js';
import { addFloatingText } from './Effects.js';
import { meetsLevel } from './StashSystem.js';
import { sanitizeLoadout, carryAutoCast } from './LoadoutRules.js';

export const createPresets = () => GEAR_PRESETS.map(() => null);

// Un preset è { slot: uid | null }; qualsiasi altra cosa diventa uno spazio vuoto
export function sanitizePresets(data) {
  return GEAR_PRESETS.map((_, i) => {
    const preset = data?.[i];
    if (!preset || typeof preset !== 'object') return null;
    // Preset precedenti le Reliquie: senza la voce, lo slot resta com'è
    const slots = ITEM_SLOTS.filter(({ id }) => id !== 'relic' || preset.relic !== undefined);
    const clean = Object.fromEntries(slots.map(({ id }) => [id, Number.isFinite(preset[id]) ? preset[id] : null]));
    // I preset precedenti non ricordano la barra
    if (Array.isArray(preset.skills)) clean.skills = Array.from({ length: LOADOUT_SIZE }, (_, n) => (typeof preset.skills[n] === 'string' ? preset.skills[n] : null));
    return clean;
  });
}

export function savePreset(game, index) {
  if (!GEAR_PRESETS[index]) return false;
  game.presets[index] = Object.fromEntries(ITEM_SLOTS.map(({ id }) => [id, game.equipped[id]?.uid ?? null]));
  game.presets[index].skills = [...game.equippedSkills];
  addFloatingText(game, game.hero.x, game.hero.y - 46, `Preset ${GEAR_PRESETS[index]} salvato`, '#38bdf8');
  game.sound.playPlace();
  saveGame(game);
  game.emitHud();
  return true;
}

// I pezzi spariti (riciclati) lasciano lo slot com'è
export function applyPreset(game, index) {
  const preset = game.presets[index];
  if (!preset) return false;
  let missing = 0;
  for (const { id } of ITEM_SLOTS) {
    const uid = preset[id];
    const current = game.equipped[id];
    if (uid === null || uid === undefined || current?.uid === uid) continue;
    const at = game.inventory.findIndex((i) => i.uid === uid && i.slot === id);
    if (at === -1 || !meetsLevel(game, game.inventory[at])) { missing += 1; continue; }
    const item = game.inventory[at];
    if (current) game.inventory[at] = current;
    else game.inventory.splice(at, 1);
    game.equipped[id] = item;
  }
  // Rimozioni per ultime: gli scambi sopra possono liberare posto nello zaino
  for (const { id } of ITEM_SLOTS) {
    const current = game.equipped[id];
    if (preset[id] !== null || !current || game.inventory.length >= INVENTORY_SIZE) continue;
    game.inventory.push(current);
    game.equipped[id] = null;
  }
  if (missing) addFloatingText(game, game.hero.x, game.hero.y - 46, `Pezzi mancanti o di livello troppo alto: ${missing}`, '#f87171', 1.8);
  // Fuori dalle Spedizioni torna anche la barra, con le sole skill oggi sbloccate
  if (preset.skills && !game.dungeon) {
    const next = sanitizeLoadout(preset.skills, game.hero.classId, game.talents);
    game.skillAutoCast = carryAutoCast(game.equippedSkills, next, game.skillAutoCast);
    game.equippedSkills = next;
  }
  game.batch = null;
  refreshHeroStats(game);
  game.sound.playUpgrade();
  saveGame(game);
  game.emitHud();
  return true;
}
