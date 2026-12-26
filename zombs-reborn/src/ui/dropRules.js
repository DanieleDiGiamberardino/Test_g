// Cosa succede lasciando qualcosa su un bersaglio. Solo lettura: la stessa risposta serve
// all'evidenziazione e al rilascio. Riferimenti: `tipo:chiave` di `data-drag` e `data-drop`
import { INVENTORY_SIZE, STASH_SIZE, TEAM_STASH_SIZE, LOADOUT_SIZE, SKILL_BY_ID } from '../data/config.js';
import { CHAIN } from '../data/comboChains.js';
import { isSkillUnlocked } from '../game/LoadoutRules.js';
import { canOpenStash, meetsLevel, readStash } from '../game/StashSystem.js';

const SKILL_KINDS = ['skill', 'slot', 'step'];

// `hud` = l'elemento sta sulla barra di gioco
export function parseRef(text, hud = false) {
  const [kind, ...rest] = String(text).split(':');
  return { kind, id: rest.join(':'), parts: rest, hud };
}

// La barra di gioco si riordina solo a scheda Personaggio aperta: in combattimento resta puro clic
const hudLocked = (ref, game) => ref.hud && game.panel !== 'role';

export function canDrag(ref, game) {
  if (hudLocked(ref, game)) return false;
  return SKILL_KINDS.includes(ref.kind) ? !game.dungeon : !game.batch;
}

function draggedSkill(drag, game) {
  if (drag.kind === 'skill') return drag.id;
  if (drag.kind === 'slot') return game.equippedSkills[Number(drag.id)] || null;
  const [combo, at] = drag.parts.map(Number);
  return game.skillCombos[combo]?.[at] || null;
}

// `slot` e `step` sono già montati: lasciandoli fuori si tolgono
function removal(drag) {
  if (drag.kind === 'slot') return { action: 'lclear', arg: drag.id };
  return drag.kind === 'step' ? { action: 'cbdrop', arg: drag.id } : null;
}

function toSlot(drag, id, slot, game) {
  if (drag.kind === 'step' || slot < 0 || slot >= LOADOUT_SIZE) return null;
  if (game.equippedSkills[slot] === id || !isSkillUnlocked(game.talents, game.hero.classId, id)) return null;
  return { action: 'dslot', arg: `${slot}:${id}` };
}

function toCombo(drag, id, drop, game) {
  const [combo, at = null] = drop.parts.map(Number);
  const ids = game.skillCombos[combo];
  if (!ids || !isSkillUnlocked(game.talents, game.hero.classId, id) || game.hero.level < (SKILL_BY_ID[id].unlockLevel || 1)) return null;
  const from = drag.kind === 'step' ? Number(drag.parts[0]) : null;
  if (ids.includes(id)) {
    // Stessa catena: si riordina solo lasciandola su un altro passo
    if (at === null || ids.indexOf(id) === at) return null;
  } else if (ids.length >= CHAIN.max) return null;
  return { action: 'cbput', arg: `${combo}:${at ?? ''}:${id}:${from ?? ''}` };
}

function skillDrop(drag, drop, game) {
  const id = draggedSkill(drag, game);
  if (!id) return null;
  if (!drop || drop.kind === 'remove') return removal(drag);
  if (drop.kind === 'slot') return toSlot(drag, id, Number(drop.id), game);
  if (drop.kind === 'combo' || drop.kind === 'step') return toCombo(drag, id, drop, game);
  return null;
}

const bagFull = (game) => game.inventory.length >= INVENTORY_SIZE;

function fromBag(drag, drop, game) {
  const item = game.inventory.find((i) => i.uid === Number(drag.id));
  if (!item) return null;
  if (drop.kind === 'equip') return item.slot === drop.id && meetsLevel(game, item) ? { action: 'equip', arg: drag.id } : null;
  if (!canOpenStash(game)) return null;
  if (drop.kind === 'stash') {
    const stash = readStash();
    return stash && stash.items.length < STASH_SIZE ? { action: 'stput', arg: drag.id } : null;
  }
  if (drop.kind === 'team' && game.net) return game.net.stash.length < TEAM_STASH_SIZE ? { action: 'tput', arg: drag.id } : null;
  return null;
}

function itemDrop(drag, drop, game) {
  if (!drop) return null;
  if (drag.kind === 'bag') return fromBag(drag, drop, game);
  if (drop.kind !== 'bag' || bagFull(game)) return null;
  if (drag.kind === 'equip') return game.equipped[drag.id] ? { action: 'unequip', arg: drag.id } : null;
  if (drag.kind === 'stash') return canOpenStash(game) ? { action: 'sttake', arg: drag.id } : null;
  if (drag.kind !== 'team') return null;
  const entry = game.net?.stash.find((e) => e.eid === drag.id);
  if (!entry || (entry.locked && entry.owner !== game.net.you)) return null;
  return { action: 'ttake', arg: drag.id };
}

// `drop` = null: rilasciato fuori da ogni bersaglio. Ritorna l'azione `data-action`, o null
export function resolveDrop(drag, drop, game) {
  if (hudLocked(drag, game) || (drop && hudLocked(drop, game)) || !canDrag(drag, game)) return null;
  return SKILL_KINDS.includes(drag.kind) ? skillDrop(drag, drop, game) : itemDrop(drag, drop, game);
}
