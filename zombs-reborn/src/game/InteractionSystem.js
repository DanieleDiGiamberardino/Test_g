import { ZONES } from '../data/config.js';
import { getZone, canTravel, travelTo } from './ZoneSystem.js';
import { holdAuto } from './AutoPilot.js';
import { canCollect } from './LootSystem.js';
import { addFloatingText } from './Effects.js';

const MOB_PICK_PAD = 10;
const DROP_PICK_RADIUS = 20;
const NPC_PICK_RADIUS = 28;
const PORTAL_PICK_RADIUS = 40;
export const INTERACT_RANGE = 70;

export function clearOrder(game) {
  game.hero.order = null;
}

function findTarget(game, x, y) {
  const near = (o, r) => Math.hypot(o.x - x, o.y - y) <= r;
  const mob = game.mobs.find((m) => !m.dead && near(m, m.radius + MOB_PICK_PAD));
  if (mob) return { kind: 'attack', target: mob };
  const drop = game.drops.find((d) => near(d, DROP_PICK_RADIUS));
  if (drop) return { kind: 'drop', target: drop };
  if (game.dungeon) return null;
  const zone = getZone(game);
  if (near(zone.stash, PORTAL_PICK_RADIUS)) return { kind: 'stash', target: zone.stash };
  if (zone.portal && near(zone.portal, PORTAL_PICK_RADIUS)) return { kind: 'portal', target: zone.portal };
  const exit = zone.exits.find((e) => near(e, PORTAL_PICK_RADIUS));
  if (exit) return { kind: 'exit', target: exit };
  const npc = zone.npcs.find((n) => near(n, NPC_PICK_RADIUS));
  return npc ? { kind: 'npc', target: npc } : null;
}

function interact(game, npc) {
  const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
  addFloatingText(game, npc.x, npc.y - 40, line, '#fde68a', 2.8);
  if (npc.questGiver) game.panel = 'quest';
  game.emitHud();
}

function useExit(game, exit) {
  if (canTravel(game, exit.to)) travelTo(game, exit.to, { viaGate: true });
  else addFloatingText(game, exit.x, exit.y + 50, ZONES[exit.to].unlock.hint, '#fca5a5', 2.8);
}

// Clic sul mondo (coordinate di gioco). Sul terreno vuoto non succede nulla.
export function orderAt(game, x, y) {
  const order = findTarget(game, x, y);
  if (!order) return false;
  holdAuto(game);
  game.lastManualInput = game.time;
  const hero = game.hero;
  // Un attacco ordinato chiude la schivata, i-frame compresi
  if (order.kind === 'attack') hero.dodge = null;
  hero.order = order;
  hero.attackTarget = order.kind === 'attack' ? order.target : null;
  hero.moveTarget = null;
  updateOrder(game);
  return true;
}

export function updateOrder(game) {
  const hero = game.hero;
  const order = hero.order;
  if (!order) return;
  const { kind, target } = order;

  if (hero.dead) { clearOrder(game); return; }
  if (kind === 'attack') {
    if (target.dead) { clearOrder(game); hero.attackTarget = null; return; }
    hero.attackTarget = target;
    return;
  }
  if (kind === 'drop') {
    if (!game.drops.includes(target) || !canCollect(game, target)) {
      clearOrder(game);
      hero.moveTarget = null;
      return;
    }
    hero.moveTarget = { x: target.x, y: target.y };
    return;
  }
  if (Math.hypot(target.x - hero.x, target.y - hero.y) <= INTERACT_RANGE) {
    clearOrder(game);
    hero.moveTarget = null;
    if (kind === 'portal') {
      game.panel = 'dungeon';
      game.emitHud();
    } else if (kind === 'stash') {
      game.panel = 'stash';
      game.emitHud();
    } else if (kind === 'exit') useExit(game, target);
    else interact(game, target);
    return;
  }
  hero.moveTarget = { x: target.x, y: target.y };
}
