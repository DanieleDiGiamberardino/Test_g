// Schivata, i-frame, cariche e Schivata Perfetta. Nessuna casualità qui
import { DODGE } from '../data/config.js';
import { resolveCollisions } from './WorldSystem.js';
import { holdAuto } from './AutoPilot.js';
import { applyBuff, flushBuffs } from './BuffSystem.js';
import { refreshHeroStats } from './HeroStats.js';
import { addRing } from './Effects.js';
import { emitCombatEvent } from './CombatEvents.js';

const EPS = 1e-6;
const TRAIL = 6;

export const getDodge = (game) => DODGE.classes[game.hero.classId];

export const createDodgeState = () => ({ charges: DODGE.charges, recharge: 0, icd: 0, staggerBonus: 0, last: null });

export function isInvulnerable(game) {
  const d = game.hero.dodge;
  return Boolean(d) && !d.cancelled && d.f > d.startup + EPS && d.f <= d.startup + d.iframes + EPS;
}

// Attaccare o lanciare una skill interrompe gli i-frame rimasti
export function cancelIframes(game) {
  if (game.hero.dodge) game.hero.dodge.cancelled = true;
}

// WASD se premuto, altrimenti verso il cursore (`game.aim` = scostamento dal centro dello schermo)
export function dodgeDirection(game) {
  const { keys, hero, aim, camera } = game;
  const x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  const y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (x || y) return { dx: x, dy: y };
  if (!aim) return { dx: 0, dy: 0 };
  return { dx: camera.x + aim.x - hero.x, dy: camera.y + aim.y - hero.y };
}

export function startDodge(game, { dx = 0, dy = 0 } = {}) {
  const { hero, dodgeState: state } = game;
  // Space interrompe la catena anche senza cariche
  hero.combo = null;
  if (hero.dead || hero.dodge || state.charges < 1 || game.isBlocked()) return false;
  const len = Math.hypot(dx, dy);
  const ux = len > EPS ? dx / len : Math.cos(hero.angle);
  const uy = len > EPS ? dy / len : Math.sin(hero.angle);
  const { dist, dur, startup, iframes, rec } = getDodge(game);
  state.charges -= 1;
  state.last = { time: game.time, x: hero.x, y: hero.y };
  // Annulla ogni animazione in corso: Carica, Turbine, fendente e ordini
  hero.dash = null;
  // Schivare abbandona la guardia
  hero.parry = null;
  if (hero.spin) {
    hero.spin = null;
    refreshHeroStats(game);
  }
  Object.assign(hero, { mount: null, swingTimer: 0, order: null, moveTarget: null, kite: null, angle: Math.atan2(uy, ux) });
  hero.dodge = { f: 0, ux, uy, dist, dur, startup, iframes, rec, cancelled: false, trail: [{ x: hero.x, y: hero.y }] };
  game.lastManualInput = game.time;
  holdAuto(game);
  game.sound.playDodge();
  game.party?.onDefense('dodge');
  return true;
}

// Curva ease-out quadratica
const ease = (u) => 1 - (1 - u) ** 2;

export function updateDodge(game, dt) {
  const { hero } = game;
  const d = hero.dodge;
  const from = ease(Math.min(1, d.f / d.dur));
  d.f += dt * 60;
  const step = (ease(Math.min(1, d.f / d.dur)) - from) * d.dist;
  if (step > 0) {
    hero.x += d.ux * step;
    hero.y += d.uy * step;
    // Il bordo circolare e gli ostacoli proiettano: si scivola, non ci si blocca
    resolveCollisions(game, hero);
    hero.walkPhase += dt * 20;
  }
  d.trail.push({ x: hero.x, y: hero.y });
  if (d.trail.length > TRAIL) d.trail.shift();
  if (d.f >= Math.max(d.dur + d.rec, d.startup + d.iframes) - EPS) hero.dodge = null;
}

// Cariche in sequenza, senza riduzione delle ricariche dal gear
export function updateDodgeCharges(game, dt) {
  const state = game.dodgeState;
  if (state.icd > 0) state.icd -= dt;
  if (state.charges >= DODGE.charges) {
    state.recharge = 0;
    return;
  }
  state.recharge += dt;
  const { cd } = getDodge(game);
  while (state.recharge >= cd - EPS && state.charges < DODGE.charges) {
    state.charges += 1;
    state.recharge = state.charges < DODGE.charges ? Math.max(0, state.recharge - cd) : 0;
  }
}

// `practice`: preavviso innocuo del Manichino, non conta per gli obiettivi
export function awardPerfectDodge(game, { practice = false } = {}) {
  const state = game.dodgeState;
  if (state.icd > EPS) return false;
  const { icd, buff, duration, mods, refund, staggerBonus } = DODGE.perfect;
  state.icd = icd;
  state.staggerBonus = staggerBonus;
  if (state.charges < DODGE.charges) state.recharge += refund * getDodge(game).cd;
  applyBuff(game, buff, { duration, mods });
  flushBuffs(game);
  game.hitstopSeq += 1;
  const { x, y } = game.hero;
  addRing(game, x, y, 46, '#67e8f9', 0.4);
  addRing(game, x, y, 62, '#fbbf24', 0.45);
  game.sound.playPerfectDodge();
  if (game.dungeon) game.dungeon.metrics.perfectDodges += 1;
  if (!practice) emitCombatEvent(game, 'perfectDodge');
  return true;
}

// Alla risoluzione di un attacco: in i-frame sul posto, oppure partiti all'ultimo da dentro l'area.
// `contains(punto)` dice se l'attacco copre quel punto; `threat.pdConsumed` evita il doppio premio
export function checkPerfectDodge(game, threat, contains) {
  const { hero, dodgeState: state } = game;
  // In squadra ogni eroe ha la sua Schivata Perfetta sullo stesso attacco
  const used = game.party ? `pd_${game.party.activeId}` : 'pdConsumed';
  if (hero.dead || threat[used]) return false;
  const inside = contains(hero);
  const standing = inside && isInvulnerable(game);
  const lastMoment = state.last && game.time - state.last.time <= DODGE.perfect.window + EPS
    && contains(state.last) && (!inside || isInvulnerable(game));
  if (!standing && !lastMoment) return false;
  threat[used] = true;
  return awardPerfectDodge(game, { practice: threat.harmless === true });
}

