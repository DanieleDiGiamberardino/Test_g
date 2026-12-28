// Dallo stato ricostruito degli snapshot agli oggetti che il renderer si aspetta.
// Gli oggetti restano gli stessi tra un aggiornamento e l'altro: sprite e animazioni li usano come chiave
import { TELEGRAPHS, EXPEDITION_BY_ID, NET } from '../data/config.js';
import { SACK_NOTICE } from '../data/dungeonInteractables.js';
import { getSkills } from '../game/SkillSystem.js';
import { createRunMetrics } from '../game/RunMetrics.js';
import { createMeter } from '../game/DpsMeter.js';
import { setWorld } from './CoopView.js';
import { layoutFor } from '../game/DungeonLayout.js';
import { landscapeOf } from '../data/landscape.js';
import { ZONE_EVENTS } from '../data/zoneEvents.js';
import { decodeLook } from '../game/Appearance.js';

const SWING = 0.2;

function sync(map, data, make, update) {
  for (const id of map.keys()) if (!data[id]) map.delete(id);
  for (const [id, raw] of Object.entries(data)) {
    let obj = map.get(id);
    if (!obj) {
      obj = make(raw, id);
      map.set(id, obj);
    }
    update(obj, raw, id);
  }
  return [...map.values()];
}

const newMob = (raw, id, defs) => ({ id, def: defs[raw.d], x: raw.x, y: raw.y, hitFlash: 0, attackAnim: 0, flags: 0 });

function updateMob(m, raw, view) {
  const f = raw.f;
  const rose = f & ~m.flags;
  m.def = view.defs[raw.d] || m.def;
  Object.assign(m, {
    radius: m.def.radius, hp: raw.h, maxHp: raw.mh, angle: raw.a, flags: f, dead: false, state: raw.c ? 'chase' : 'idle',
    states: { burn: f & 1 ? 1 : 0, frozen: f & 2 ? 1 : 0, mark: f & 4 ? 1 : 0, consecrated: f & 8 ? 1 : 0 },
    mark: f & 4 ? 1 : 0, stun: f & 16 ? 1 : 0, bleed: f & 32 ? {} : null, ash: f & 2048 ? 1 : 0,
    cast: f & 512 ? { interruptible: Boolean(f & 1024), time: 1, duration: 1 } : null,
    broken: raw.bk || 0, targetId: raw.tg || null, telegraph: raw.t || null,
    stagger: raw.sg === undefined ? null : { value: raw.sg, breaks: raw.br },
  });
  if (rose & 128) m.hitFlash = 1;
  if (rose & 256) m.attackAnim = 1;
}

const newAlly = (id) => ({ id, hero: { x: 0, y: 0, angle: 0, radius: 16, walkPhase: 0, swingTimer: 0, hitFlash: 0, hunterStacks: 0, eclipseTime: 0 } });

// `pa` = [skill, scadenza, finestra]; il tempo rimasto lo aggiorna `updateTimers`
const parryOf = (pa) => (pa ? { id: pa[0], due: pa[1], window: pa[2], time: pa[2] } : null);

// `cg` = [skill, scadenza, durata] di un colpo caricato
const chargeOf = (cg) => (cg ? { id: cg[0], due: cg[1], windup: cg[2], time: cg[2] } : null);

function updateAlly(ally, raw, card) {
  const { hero } = ally;
  ally.name = card?.name || '';
  ally.cp = card?.cp || 0;
  ally.classId = card?.classId || 'warrior';
  // La card cambia di rado: si decodifica solo quando arriva nuova
  if (ally.card !== card || !ally.look) {
    ally.card = card;
    ally.look = decodeLook(ally.classId, card?.look);
  }
  if (raw.hp < hero.hp) hero.hitFlash = 1;
  if (raw.sw && !hero.swung) hero.swingTimer = SWING;
  hero.swung = raw.sw;
  Object.assign(hero, {
    classId: ally.classId, hp: raw.hp, stats: { maxHp: raw.mh, maxMana: raw.mm }, mana: raw.mp, shield: raw.sh, level: raw.lv,
    angle: raw.a, dead: Boolean(raw.dd), dodging: Boolean(raw.dg), parry: parryOf(raw.pa), charge: chargeOf(raw.cg), mount: raw.mt || null,
  });
  Object.assign(ally, {
    down: raw.dn ? { bleed: raw.dn[0], progress: raw.dn[1] / 100, out: Boolean(raw.dn[2]) } : null,
    connected: Boolean(raw.co), idle: Boolean(raw.idle), debuff: Boolean(raw.db), sync: raw.sy || null, reviving: raw.rv || null,
  });
}

function updateOwn(view, mine, me) {
  const { hero } = view;
  if (mine.hp < hero.hp) hero.hitFlash = 1;
  if (mine.sw && !hero.swung) hero.swingTimer = SWING;
  hero.swung = mine.sw;
  hero.stats = { ...hero.stats, ...me.st };
  Object.assign(hero, {
    hp: mine.hp, shield: mine.sh, level: mine.lv, mana: mine.mp, dead: Boolean(mine.dd), parry: parryOf(mine.pa), charge: chargeOf(mine.cg),
    venom: mine.vn ? { time: mine.vn } : null,
    respawnTimer: mine.dn ? Infinity : 0, mount: mine.mt || null,
  });
  view.down = mine.dn ? { bleed: mine.dn[0], progress: mine.dn[1] / 100, out: Boolean(mine.dn[2]) } : null;
  view.reviving = mine.rv || null;
  view.sync = mine.sy || null;
  view.auto.enabled = Boolean(me.au);
  view.skillAutoCast = me.ac.map(Boolean);
  view.dodgeState = { charges: me.dc, recharge: me.dr, icd: 0, staggerBonus: 0, last: null };
  getSkills(view).forEach((skill, i) => { if (skill) view.skillCd[skill.id] = me.cd[i] || 0; });
  Object.assign(view.skillCd, me.cc);
  view.buffDue = me.bf;
  view.tpWait = me.tp || 0;
  view.survival = me.sv || 0;
  const [gold, fragments, count, sigils] = me.sk || [0, 0, 0, 0];
  if (gold > (view.sack?.gold || 0)) view.pushToast('Baule', SACK_NOTICE);
  view.sack = me.sk ? { gold, fragments, items: Array(count).fill(null), sigils: Boolean(sigils) } : null;
  if (me.wp) view.discoveredPortals = me.wp;
  if (me.ev > view.hitstopSeq) view.hitstopSeq = me.ev;
}

// L'orologio della vista non è quello della stanza: si conservano le distanze da adesso
function updateDummyState(view, g, me, tick) {
  const offset = view.time - tick / NET.tickRate;
  const m = me.mr;
  view.meter = m ? { start: m.s + offset, last: m.l + offset, total: m.t, max: m.x, stagger: m.g, bySource: m.src } : createMeter();
  view.dummyMode = g.dm;
  view.dummyPractice = Boolean(me.dp);
}

function updateDungeon(view, state, me) {
  const du = state.g.du;
  if (!du) {
    view.dungeon = null;
    return;
  }
  view.dungeon = {
    id: du.id, layout: layoutFor(du.id), open: Boolean(du.br), chests: du.ch, shrine: du.sh, wave: du.w, boss: Boolean(du.b), partySize: du.ps, time: du.t, modifiers: EXPEDITION_BY_ID[du.id].modifiers,
    metrics: me.mt || createRunMetrics(), poison: state.h[view.youId].db ? {} : null,
    telegraphs: [], pools: [], hazards: [], shots: [],
  };
}

// L'Evento arriva dentro `g`: si vede su tracker e minimappa anche da lontano. Proposta e avvio si annunciano qui
function updateZoneEvent(view, ze) {
  const previous = view.zoneEvent;
  const spot = ze && Object.hasOwn(ZONE_EVENTS, ze.k) ? landscapeOf(view.currentZone).landmarks.find((l) => l.id === ze.i) : null;
  if (!spot) {
    view.zoneEvent = null;
    return;
  }
  const state = ze.s ? 'active' : 'offer';
  const known = previous?.spot === spot;
  view.zoneEvent = { type: ze.k, spot, state, due: ze.d, time: known ? previous.time : 0, progress: ze.p, goal: ze.n };
  if (known && previous.state === state) return;
  const def = ZONE_EVENTS[ze.k];
  if (state === 'active') view.pushBanner('boss', 'EVENTO', def.name.toUpperCase(), def.goal, def.color, 2600);
  else view.pushToast(`Evento: ${def.name}`, `${spot.name} • raggiungilo e premi [E]`);
}

export function applyState(view, state, { seed, cards, tick = 0 }) {
  const { g, me } = state;
  if (!g || !me) return;
  view.defs = state.df;
  setWorld(view, seed, g.zone, g.du?.id);
  updateZoneEvent(view, g.ze);
  view.difficulty = g.diff;
  view.squad = { leader: g.lead, charges: g.ch, content: g.cl };
  updateDungeon(view, state, me);
  updateDummyState(view, g, me, tick);
  updateOwn(view, state.h[view.youId], me);
  const maps = (view.maps ||= { m: new Map(), a: view.allies, pr: new Map(), sh: new Map() });
  view.mobs = sync(maps.m, state.m || {}, (raw, id) => newMob(raw, id, view.defs), (m, raw) => updateMob(m, raw, view));
  const others = Object.fromEntries(Object.entries(state.h).filter(([id]) => id !== view.youId));
  sync(maps.a, others, (raw, id) => newAlly(id), (ally, raw, id) => updateAlly(ally, raw, cards.get(id)));
  view.projectiles = sync(maps.pr, state.pr || {}, (raw, id) => ({ id, x: raw.x, y: raw.y }),
    (p, raw) => Object.assign(p, { vx: raw.vx, vy: raw.vy, angle: Math.atan2(raw.vy, raw.vx), style: raw.s, color: raw.c, size: raw.z, vfx: raw.v || undefined, ally: Boolean(raw.al) }));
  const shots = sync(maps.sh, state.sh || {}, (raw, id) => ({ id, x: raw.x, y: raw.y }),
    (s, raw) => Object.assign(s, { vx: raw.vx, vy: raw.vy, radius: raw.r, color: raw.c }));
  // `time` subito: l'HUD può ridisegnarsi tra lo snapshot e il prossimo `updateTimers`
  const spots = (section, extra) => Object.values(state[section] || {}).map((o) => ({
    x: o.x, y: o.y, radius: o.r, due: o.due, time: secondsUntil(o.due, tick), duration: o.dur, windup: o.dur, delay: o.dur, ...extra?.(o),
  }));
  view.areas = spots('ar', (o) => ({ style: o.s || undefined, color: o.c || undefined, ring: o.c || undefined, trap: Boolean(o.tr), windup: o.w || 0, vfx: o.v || undefined, ally: Boolean(o.al) }));
  const pools = spots('pl');
  view.blasts = spots('bl', () => ({ shape: 'circle' }));
  if (view.dungeon) {
    Object.assign(view.dungeon, {
      shots, pools, hazards: spots('hz'),
      telegraphs: Object.values(state.tg || {}).map((t) => ({
        ...TELEGRAPHS[t.k], key: t.k, x: t.x, y: t.y, ux: t.ux, uy: t.uy, due: t.due, windup: t.w,
        towers: t.tw ? t.tw.map(([x, y]) => ({ x, y, radius: TELEGRAPHS[t.k].radius })) : undefined,
      })),
    });
    view.pools = [];
  } else Object.assign(view, { pools, shots });
  view.drops = Object.values(state.dr || {}).map((o) => ({
    x: o.x, y: o.y, color: o.c, kind: o.k, life: 30, item: o.rr ? { rarity: o.rr, stats: {} } : undefined,
  }));
  view.pings = Object.entries(state.pg || {}).map(([id, p]) => ({ id, by: p.by, kind: p.k, x: p.x, y: p.y }));
}

const secondsUntil = (due, tick) => Math.max(0, (due - tick) / NET.tickRate);

// Conti alla rovescia tra uno snapshot e l'altro, sul tick stimato del server
export function updateTimers(view, tick) {
  const left = (o) => { o.time = secondsUntil(o.due, tick); };
  for (const list of [view.areas, view.pools, view.blasts]) list.forEach(left);
  if (view.zoneEvent) left(view.zoneEvent);
  for (const m of view.mobs) if (m.telegraph) left(m.telegraph);
  for (const h of [view.hero, ...[...view.allies.values()].map((a) => a.hero)]) {
    if (h.parry) h.parry.time = Math.min(h.parry.window, Math.max(0, (h.parry.due - tick) / NET.tickRate));
    if (h.charge) h.charge.time = Math.min(h.charge.windup, Math.max(0, (h.charge.due - tick) / NET.tickRate));
  }
  const d = view.dungeon;
  if (d) for (const list of [d.pools, d.hazards, d.telegraphs]) list.forEach(left);
  view.buffs = Object.fromEntries((view.buffDue || []).map(([id, stacks, due, duration, mods = {}]) => (
    [id, { stacks, duration, mods, time: Math.max(0, (due - tick) / NET.tickRate) }])));
}
