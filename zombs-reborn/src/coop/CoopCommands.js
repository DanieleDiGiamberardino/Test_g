// Ordini dei client, già dentro la stanza: ogni valore si controlla prima di toccare la simulazione
import { PING_KINDS, NET } from '../data/config.js';
import { pushCommand } from '../game/CommandQueue.js';
import { getSkills } from '../game/SkillSystem.js';
import { orderAt, interactNearby } from '../game/InteractionSystem.js';
import { toggleAuto } from '../game/AutoPilot.js';
import { toggleSkillAutoCast, holdManualCast } from '../game/ManualAutoCast.js';
import { startZoneEvent } from '../game/ZoneEventSystem.js';
import { teleportToPortal } from '../game/PortalSystem.js';
import { setDummyMode, togglePractice, resetMeter } from '../game/DummySystem.js';
import { respawnAtCamp } from './Revive.js';
import { teleport, onManualCommand } from './Teleport.js';

const num = (v, limit = 1e5) => (Number.isFinite(v) ? Math.max(-limit, Math.min(limit, v)) : 0);

const HANDLERS = {
  MOVE_VEC(game, ctx, { x, y }) {
    const dx = num(x, 1);
    const dy = num(y, 1);
    const moving = Math.hypot(dx, dy) > 0.1;
    ctx.keys = moving ? { d: dx > 0.35, a: dx < -0.35, s: dy > 0.35, w: dy < -0.35 } : {};
  },
  DODGE(game, ctx, { dx, dy }) {
    if (!ctx.down) pushCommand(game, 'dodge', { dx: num(dx), dy: num(dy) }, { heroId: ctx.id });
  },
  CAST_SKILL(game, ctx, { skillId }) {
    if (ctx.down || typeof skillId !== 'string') return;
    holdManualCast(game);
    pushCommand(game, 'cast', { skillId }, { heroId: ctx.id });
  },
  CAST_COMBO(game, ctx, { index }) {
    if (ctx.down || (index !== 0 && index !== 1)) return;
    holdManualCast(game);
    pushCommand(game, 'combo', { index }, { heroId: ctx.id });
  },
  PARRY(game, ctx) {
    const skill = getSkills(game).find((s) => s?.shape === 'parry');
    if (skill) HANDLERS.CAST_SKILL(game, ctx, { skillId: skill.id });
  },
  BASIC_TARGET(game, ctx, { x, y }) {
    if (!ctx.down) orderAt(game, num(x), num(y));
  },
  // Tasto E in spedizione: Bauli e Santuario sono del server
  INTERACT_DUNGEON(game, ctx) {
    if (game.dungeon && !ctx.down) interactNearby(game);
  },
  // Tasto E su un Evento di Zona: lo avvia solo il server, che ricontrolla distanza e stato
  INTERACT_EVENT(game, ctx) {
    if (!ctx.down) startZoneEvent(game);
  },
  REVIVE_HOLD(game, ctx, { target }) {
    ctx.reviving = !ctx.down && target !== ctx.id && game.party.members.has(target) ? target : null;
  },
  FOCUS(game, ctx, { target }) {
    ctx.focusId = game.party.members.has(target) ? target : null;
  },
  PING(game, ctx, { kind, x, y }) {
    if (!Object.hasOwn(PING_KINDS, kind)) return;
    const mine = game.pings.filter((p) => p.by === ctx.id && game.time - p.time < NET.ping.window);
    if (mine.length >= NET.ping.max) return;
    game.pings.push({ id: ++game.pingSeq, by: ctx.id, kind, x: Math.round(num(x)), y: Math.round(num(y)), time: game.time });
  },
  TOGGLE_MOUNT(game, ctx) {
    if (!ctx.down) pushCommand(game, 'mount', {}, { heroId: ctx.id });
  },
  TOGGLE_AFK(game) {
    if (!game.dungeon) toggleAuto(game);
  },
  AUTOCAST(game, ctx, { slot }) {
    toggleSkillAutoCast(game, slot);
  },
  TP(game, ctx, { target }) {
    teleport(game, ctx, target);
  },
  RESPAWN(game, ctx) {
    respawnAtCamp(game, ctx);
  },
  TRAVEL(game, ctx, { portal }) {
    if (!ctx.down && typeof portal === 'string') teleportToPortal(game, portal);
  },
  DUMMY(game, ctx, { action, mode }) {
    if (action === 'mode' && ['normal', 'boss'].includes(mode)) setDummyMode(game, mode);
    else if (action === 'practice') togglePractice(game);
    else if (action === 'reset') resetMeter(game);
  },
};

// Comandi di combattimento: contano come input manuale (Sopravvivenza) anche restando fermi
const ACTIVE = ['CAST_SKILL', 'BASIC_TARGET', 'DODGE', 'PARRY', 'CAST_COMBO'];

export function applyCommand(game, id, type, payload = {}) {
  const ctx = game.party.members.get(id);
  if (!ctx || !ctx.connected || !Object.hasOwn(HANDLERS, type)) return false;
  if (type !== 'MOVE_VEC' && type !== 'REVIVE_HOLD') ctx.idleSince = game.time;
  const data = payload && typeof payload === 'object' ? payload : {};
  onManualCommand(ctx, type, data);
  game.party.runAs(id, () => {
    if (ACTIVE.includes(type) && !ctx.down) game.lastManualInput = game.time;
    HANDLERS[type](game, ctx, data);
  });
  return true;
}
