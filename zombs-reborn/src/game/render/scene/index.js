// Quale profilo visivo vale per la scena. `null` = disegno classico, identico a prima
import { DUNGEON_LOOKS, SCENE_LOOKS } from '../../../data/sceneLooks.js';

let enabled = true;

// Solo per gli strumenti di verifica: confronto prima/dopo
export function setSceneLooks(on) { enabled = on; }

const pick = (looks, id) => (enabled && Object.hasOwn(looks, id) ? looks[id] : null);

// `look.dark` solo nelle spedizioni al buio
export const sceneLook = (game) => (game.dungeon ? pick(DUNGEON_LOOKS, game.dungeon.id) : pick(SCENE_LOOKS, game.currentZone));
