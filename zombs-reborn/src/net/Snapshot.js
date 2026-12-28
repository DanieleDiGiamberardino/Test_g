// Fotografia compatta della stanza vista da un giocatore, e differenza rispetto all'ultima spedita
import { NET } from '../data/config.js';
import { getSkills } from '../game/SkillSystem.js';
import { brakePace } from '../game/HeroMovement.js';
import { teleportWait } from '../coop/Teleport.js';

const r = Math.round;
const r2 = (v) => r(v * 100) / 100;
const due = (game, seconds) => game.tick + Math.ceil(seconds * NET.tickRate);

const DEF_KEYS = [
  'id', 'archetype', 'name', 'color', 'accent', 'radius', 'level', 'isBoss', 'elite', 'variant', 'sprite', 'art', 'aura',
  'buffRadius', 'dummy', 'guardian', 'hunter', 'mapColor', 'obelisk', 'order', 'shape', 'visualHint', 'void', 'staggerMult', 'affixName',
];

// Le definizioni uguali viaggiano una volta sola, per chiave
function defKey(state, def) {
  const view = {};
  for (const k of DEF_KEYS) if (def[k] !== undefined) view[k] = def[k];
  const text = JSON.stringify(view);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  const key = hash.toString(36);
  state.df[key] = view;
  return key;
}

const TELEGRAPH_FIELDS = ['shape', 'radius', 'angle', 'arc', 'length', 'width', 'inner', 'windup', 'interruptible', 'count', 'spread'];

function heroState(game, ctx, own) {
  const h = ctx.hero;
  const d = h.dodge;
  return {
    x: own ? h.x : r(h.x), y: own ? h.y : r(h.y), a: r2(h.angle), hp: r(h.hp), mh: h.stats.maxHp, sh: r(h.shield),
    lv: h.level, dd: h.dead ? 1 : 0, sw: h.swingTimer > 0 ? 1 : 0, co: ctx.connected ? 1 : 0,
    dn: ctx.down ? [Math.ceil(ctx.down.bleed), r(ctx.down.progress * 100), ctx.down.out ? 1 : 0] : 0,
    dg: d ? (own ? [d.f, d.ux, d.uy, d.cancelled ? 1 : 0] : 1) : 0,
    pa: h.parry ? [h.parry.id, due(game, h.parry.time), r2(h.parry.window)] : 0, cg: h.charge ? [h.charge.id, due(game, h.charge.time), h.charge.windup] : 0, mt: h.mount || 0,
    mp: r(h.mana), mm: h.stats.maxMana,
    idle: game.dungeon && game.time - ctx.idleSince >= NET.idle ? 1 : 0,
    rv: ctx.reviving || 0, sy: ctx.sync?.mode || 0,
    db: ctx.buffs.corrosion || h.venom || (ctx.id === game.party.activeId ? game.dungeon?.poison : ctx.poison) ? 1 : 0,
    vn: h.venom ? r2(h.venom.time) : 0,
  };
}

// Il parser del Manichino di chi riceve; i tempi sono secondi della stanza
const meterState = (m) => (m.start === null ? 0 : {
  s: r2(m.start), l: r2(m.last), t: r(m.total), x: r(m.max), g: r2(m.stagger),
  src: Object.fromEntries(Object.entries(m.bySource).map(([id, v]) => [id, r(v)])),
});

function ownState(game, ctx) {
  const h = ctx.hero;
  const s = h.stats;
  const state = game.dodgeState;
  return {
    // Con il freno di chi ha appena tirato: la predizione del client non conosce i tiri
    st: { ...s, speed: s.speed * brakePace(h) },
    mr: meterState(game.meter), dp: game.dummyPractice ? 1 : 0,
    cd: getSkills(game).map((k) => (k ? r(game.skillCd[k.id] * 10) / 10 : 0)),
    // Ricariche delle skill in catena che non stanno sulla barra
    cc: Object.fromEntries(game.skillCombos.flat().filter((id) => !game.equippedSkills.includes(id)).map((id) => [id, r(game.skillCd[id] * 10) / 10])),
    dc: state.charges, dr: r(state.recharge * 10) / 10,
    tp: Math.ceil(teleportWait(game, ctx)),
    bf: Object.entries(game.buffs).map(([id, b]) => [id, b.stacks, due(game, b.time), r2(b.duration), b.mods]),
    au: game.auto.enabled ? 1 : 0, ac: game.skillAutoCast.map(Number),
    ev: game.hitstopSeq,
    wp: game.discoveredPortals,
    sv: game.survival || 0,
    // Il sacco dei Bauli: solo i totali, gli oggetti arrivano alla vittoria
    sk: game.dungeon && game.sack ? [game.sack.gold, game.sack.fragments, game.sack.items.length, game.sack.sigils ? 1 : 0] : 0,
    mt: game.dungeon ? Object.fromEntries(Object.entries(ctx.metrics).map(([k, v]) => [k, typeof v === 'number' ? r(v) : v])) : 0,
  };
}

function mobState(game, state, m) {
  const t = m.telegraph;
  const flags = (m.states?.burn > 0 ? 1 : 0) | (m.states?.frozen > 0 ? 2 : 0) | (m.states?.mark > 0 || m.mark > 0 ? 4 : 0)
    | (m.states?.consecrated > 0 ? 8 : 0) | (m.stun > 0 ? 16 : 0) | (m.bleed ? 32 : 0) | (m.broken > 0 ? 64 : 0)
    | (m.hitFlash > 0.4 ? 128 : 0) | (m.attackAnim > 0.4 ? 256 : 0) | (m.cast ? 512 : 0) | (m.cast?.interruptible ? 1024 : 0) | (m.ash > 0 ? 2048 : 0);
  const out = { d: defKey(state, m.def), x: r(m.x), y: r(m.y), h: Math.ceil(m.hp), mh: m.maxHp, a: r2(m.angle), f: flags, c: m.state === 'chase' ? 1 : 0 };
  if (m.def.isBoss) {
    out.tg = m.targetId || 0;
    out.sg = m.stagger ? r(m.stagger.value) : 0;
    out.br = m.stagger?.breaks || 0;
    out.bk = m.broken > 0 ? r(m.broken * 10) / 10 : 0;
  }
  if (t) out.t = { ...Object.fromEntries(TELEGRAPH_FIELDS.filter((k) => t[k] !== undefined).map((k) => [k, t[k]])), x: r(t.x), y: r(t.y), ux: r2(t.ux), uy: r2(t.uy), due: due(game, t.time) };
  return out;
}

const byId = (list, fn) => Object.fromEntries(list.map((o, i) => [o.id ?? i, fn(o)]));
const spot = (game, o) => ({ x: r(o.x), y: r(o.y), r: r(o.radius), due: due(game, o.time), dur: r2(o.duration ?? o.windup ?? o.delay ?? o.time) });

// Evento di Zona: scadenza in tick, così il delta non cambia a ogni pacchetto
const eventState = (game, ev) => (ev ? {
  k: ev.type, i: ev.spot.id, s: ev.state === 'active' ? 1 : 0, d: game.tick + r((ev.endsAt - game.time) * NET.tickRate), p: ev.progress, n: ev.goal,
} : 0);

export function buildState(game, ctx) {
  const { party, dungeon: d } = game;
  const me = ctx.hero;
  const near = (o) => !!d || Math.hypot(o.x - me.x, o.y - me.y) <= NET.viewRadius;
  const state = { df: {} };
  state.g = {
    zone: game.currentZone, diff: game.difficulty, lead: party.leaderId, ch: party.charges,
    cl: party.content, ze: eventState(game, game.zoneEvent), dm: game.dummyMode, du: d ? { id: d.id, t: Math.ceil(d.time), w: d.wave, b: d.boss ? 1 : 0, ps: d.partySize, br: d.open ? 1 : 0, ch: d.chests.map((c) => ({ ...c })), sh: { ...d.shrine } } : 0,
  };
  state.h = Object.fromEntries([...party.members.values()].map((m) => [m.id, heroState(game, m, m === ctx)]));
  state.me = party.runAs(ctx.id, () => ownState(game, ctx));
  // Grandi cerchi: conta il bordo, non il centro
  const reach = (o) => !!d || Math.hypot(o.x - me.x, o.y - me.y) - (o.radius || 0) <= NET.viewRadius;
  // Colpi e aree dei compagni (le aure che aiutano no): il client li può attenuare
  const ally = (o) => (o.owner && o.owner !== ctx.id ? { al: 1 } : {});
  const mobs = game.mobs.filter((m) => !m.dead && (near(m) || m.def.isBoss));
  state.m = byId(mobs, (m) => mobState(game, state, m));
  state.pr = byId(game.projectiles.filter(near), (p) => ({ x: r(p.x), y: r(p.y), vx: r(p.vx), vy: r(p.vy), s: p.style, c: p.color, z: p.size, v: p.vfx || 0, ...ally(p) }));
  state.ar = byId(game.areas.filter((a) => near(a) && a.radius < 2000), (a) => ({ ...spot(game, a), s: a.style || 0, c: a.color || a.ring || 0, v: a.vfx || 0, w: a.windup || 0, tr: a.trap ? 1 : 0, ...(a.aura || a.regenPct || a.manaPct ? {} : ally(a)) }));
  state.sh = byId(d ? d.shots : game.shots.filter(near), (s) => ({ x: r(s.x), y: r(s.y), vx: r(s.vx), vy: r(s.vy), r: s.radius, c: s.color }));
  state.tg = byId(d?.telegraphs || [], (t) => ({
    k: t.key, x: r(t.x), y: r(t.y), ux: r2(t.ux), uy: r2(t.uy), due: due(game, t.time), w: r2(t.windup),
    tw: t.towers ? t.towers.map((p) => [r(p.x), r(p.y)]) : 0,
  }));
  state.pl = byId((d ? [...d.pools, ...game.pools] : game.pools).filter(reach), (p) => spot(game, p));
  state.bl = byId(game.blasts.filter(reach), (b) => spot(game, b));
  state.hz = byId(d?.hazards || [], (h) => spot(game, h));
  state.dr = byId(ctx.drops.filter(near), (o) => ({ x: r(o.x), y: r(o.y), c: o.color, k: o.kind, rr: o.item?.rarity || 0 }));
  state.pg = byId(game.pings, (p) => ({ by: p.by, k: p.kind, x: p.x, y: p.y }));
  return state;
}

const same = (a, b) => a === b || (typeof a === 'object' && typeof b === 'object' && a && b && JSON.stringify(a) === JSON.stringify(b));

// Campi cambiati di un oggetto, o null
function diffObject(prev, next) {
  if (!prev) return next;
  let out = null;
  for (const [k, v] of Object.entries(next)) if (!same(prev[k], v)) (out ||= {})[k] = v;
  for (const k of Object.keys(prev)) if (!(k in next)) (out ||= {})[k] = null;
  return out;
}

const FLAT = ['g', 'me'];

export function diffState(prev, next) {
  const delta = {};
  for (const [section, value] of Object.entries(next)) {
    if (FLAT.includes(section)) {
      const d = diffObject(prev?.[section], value);
      if (d) delta[section] = d;
      continue;
    }
    const before = prev?.[section] || {};
    let out = null;
    for (const [id, entity] of Object.entries(value)) {
      const d = diffObject(before[id], entity);
      if (d) (out ||= {})[id] = d;
    }
    // Le definizioni restano note: non si tolgono mai
    if (section !== 'df') for (const id of Object.keys(before)) if (!(id in value)) (out ||= {})[id] = null;
    if (out) delta[section] = out;
  }
  if (prev) next.df = { ...prev.df, ...next.df };
  if (prev && delta.df) {
    const fresh = Object.entries(delta.df).filter(([id]) => !prev.df[id]);
    if (fresh.length) delta.df = Object.fromEntries(fresh);
    else delete delta.df;
  }
  return delta;
}

export function applyDelta(state, delta) {
  for (const [section, value] of Object.entries(delta)) {
    const target = (state[section] ||= {});
    if (FLAT.includes(section)) {
      Object.assign(target, value);
      continue;
    }
    for (const [id, entity] of Object.entries(value)) {
      if (entity === null) delete target[id];
      else target[id] = { ...target[id], ...entity };
    }
  }
  return state;
}
