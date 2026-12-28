import { BUFFS, BUFF_CATEGORY_RANK, SET_TUNING, DUNGEON_MODIFIERS, SKILL_BY_ID, getClass } from '../data/config.js';
import { WARMTH } from '../data/camp.js';
import { refreshHeroStats } from './HeroStats.js';
import { TEAM_CAPPED, settle, ageSources, excessOverOwn } from './BuffSources.js';

// Buff a tempo dei proc (`game.buffs`, mai salvati) più la lettura di quelli che vivono altrove
// (Grido e simili, scudo, Set, veleno). Nessuna casualità qui

export function createBuffState(game) {
  game.buffs = {};
  game.buffIcds = {};
  game.buffsDirty = false;
}

// Al cambio di zona, spedizione, eroe e alla morte. Chi chiama ricalcola poi le stat
export const clearBuffs = createBuffState;

export const hasBuff = (game, id) => Boolean(game.buffs?.[id]);
export const getBuffStacks = (game, id) => game.buffs?.[id]?.stacks || 0;

function sameMods(a, b) {
  const keys = Object.keys(b);
  return keys.length === Object.keys(a).length && keys.every((k) => a[k] === b[k]);
}

// `mods` = bonus di una carica. Ritorna false se il buff è in ricarica interna
export function applyBuff(game, id, { duration, mods = {}, stacks = 1, maxStacks, icd } = {}) {
  const def = BUFFS[id];
  if (!def || game.buffIcds[id] > 0) return false;
  const wait = icd ?? def.icd;
  if (wait > 0) game.buffIcds[id] = wait;
  const time = duration ?? def.duration;
  const cap = maxStacks ?? def.maxStacks;
  const prev = game.buffs[id];
  // Già ricevuto da un compagno: il proprio lancio è una fonte in più
  if (prev?.from) {
    prev.from.own = { time, mods };
    settle(game, prev);
    return true;
  }
  const entry = prev || { stacks: 0, time: 0, duration: time, mods, instances: [] };
  const before = entry.stacks;
  if (def.stackMode === 'independent') {
    // Ogni carica scade per conto suo; oltre il massimo cade la più vecchia
    for (let i = 0; i < stacks; i++) entry.instances.push(time);
    while (entry.instances.length > cap) entry.instances.shift();
    entry.stacks = entry.instances.length;
    entry.time = Math.max(...entry.instances);
  } else {
    entry.stacks = Math.min(cap, entry.stacks + stacks);
    entry.time = Math.max(entry.time, time);
  }
  entry.duration = Math.max(time, entry.time);
  if (!prev || entry.stacks !== before || !sameMods(entry.mods, mods)) game.buffsDirty = true;
  entry.mods = mods;
  game.buffs[id] = entry;
  return true;
}

// Copia di un buff o di un'aura di squadra: `source` è chi l'ha lanciata
export function receiveBuff(game, id, source, { duration, mods }) {
  if (!BUFFS[id]) return false;
  let entry = game.buffs[id];
  if (!entry) {
    entry = game.buffs[id] = { stacks: 1, time: duration, duration, mods: {}, instances: [], from: {} };
    game.buffsDirty = true;
  } else entry.from ||= { own: { time: entry.time, mods: entry.mods } };
  entry.from[source] = { time: duration, mods };
  settle(game, entry);
  return true;
}

// Prolunga un buff attivo senza toccare le cariche
export function extendBuff(game, id, seconds) {
  const entry = game.buffs[id];
  if (!entry) return false;
  entry.time += seconds;
  entry.duration = Math.max(entry.duration, entry.time);
  return true;
}

export function removeBuff(game, id) {
  if (!game.buffs[id]) return false;
  delete game.buffs[id];
  game.buffsDirty = true;
  return true;
}

// Ricalcola le stat una volta sola dopo una serie di inneschi
export function flushBuffs(game) {
  if (!game.buffsDirty) return;
  game.buffsDirty = false;
  refreshHeroStats(game);
}

export function updateBuffs(game, dt) {
  for (const id of Object.keys(game.buffIcds)) {
    game.buffIcds[id] -= dt;
    if (game.buffIcds[id] <= 0) delete game.buffIcds[id];
  }
  for (const [id, entry] of Object.entries(game.buffs)) {
    if (entry.from) ageSources(game, entry, dt);
    else if (BUFFS[id].stackMode === 'independent') {
      entry.instances = entry.instances.map((t) => t - dt).filter((t) => t > 1e-9);
      if (entry.instances.length !== entry.stacks) game.buffsDirty = true;
      entry.stacks = entry.instances.length;
      entry.time = entry.stacks ? Math.max(...entry.instances) : 0;
    } else entry.time -= dt;
    if (entry.time <= 1e-9) removeBuff(game, id);
  }
  flushBuffs(game);
}

// Somma dei bonus di tutti i proc attivi: stat → valore
export function sumBuffStats(game) {
  const total = {};
  const team = {};
  for (const [id, entry] of Object.entries(game.buffs || {})) {
    let stats = BUFFS[id].statsFn?.(entry.stacks, entry.mods)
      ?? Object.fromEntries(Object.entries(entry.mods).map(([k, v]) => [k, v * entry.stacks]));
    if (entry.team) stats = excessOverOwn(game, id, stats);
    for (const [k, v] of Object.entries(stats)) {
      if (entry.team && TEAM_CAPPED.includes(k)) team[k] = Math.max(team[k] || 0, v);
      else total[k] = (total[k] || 0) + v;
    }
  }
  for (const [k, v] of Object.entries(team)) total[k] = (total[k] || 0) + v;
  return total;
}

// Buff che hanno già il loro stato altrove: si leggono e basta
const ADAPTERS = {
  // Il Calore del Falò vive in `game.warmth`: sopravvive a morte e viaggio
  campfire(game) {
    if (!(game.warmth > 0)) return null;
    const level = game.camp.stations.fire;
    return {
      time: game.warmth, duration: WARMTH.duration,
      desc: `+${Math.round(WARMTH.xpPct[level - 1] * 100)}% XP e +${Math.round(WARMTH.goldPct[level - 1] * 1000) / 10}% Oro. Scorre solo fuori dal villaggio.`,
    };
  },
  skill_buff(game) {
    const { hero } = game;
    if (!(hero.buffTimer > 0)) return null;
    const skill = getClass(hero.classId).skills[3];
    const variant = SKILL_BY_ID[skill.id].variants.find((v) => v.id === hero.buffVariant);
    return {
      time: hero.buffTimer, duration: Math.max(skill.duration, hero.buffTimer), name: skill.name, iconKey: `skill:${skill.id}`,
      desc: variant?.desc, mods: { damagePct: hero.buffPower, atkSpeed: variant?.atkSpeed || 0, speedPct: variant?.speedPct || 0, thorns: variant?.thorns || 0 },
    };
  },
  shield: (game) => (game.hero.shield > 0
    ? { time: game.hero.shieldTime, duration: game.hero.shieldTime, amount: Math.ceil(game.hero.shield) } : null),
  consecrated_ground(game) {
    const { hero } = game;
    const area = game.areas?.find((a) => a.style === 'consecrate' && Math.hypot(hero.x - a.x, hero.y - a.y) <= a.radius + hero.radius);
    return area ? { time: area.time, duration: area.duration } : null;
  },
  hunter(game) {
    const { hero } = game;
    if (!hero.hunterStacks) return null;
    const { attack, atkSpeed, duration } = SET_TUNING.hunter;
    return { time: hero.hunterTime, duration, stacks: hero.hunterStacks, mods: { damagePct: attack * hero.hunterStacks, atkSpeed: atkSpeed * hero.hunterStacks } };
  },
  eclipse: (game) => (game.hero.eclipseTime > 0
    ? { time: game.hero.eclipseTime, duration: SET_TUNING.eclipse.duration, mods: { damagePct: SET_TUNING.eclipse.attack } } : null),
  // Veleno delle spedizioni (modificatore) o morso di un nemico (`hero.venom`)
  poison(game) {
    // In co-op il veleno di spedizione arriva senza durata (`{}`): se c'è anche un morso, valgono i suoi secondi
    const sources = [game.dungeon?.poison, game.hero.venom].filter(Boolean);
    const poison = sources.find((p) => Number.isFinite(p.time)) || sources[0];
    return poison ? { time: poison.time, duration: poison.duration || DUNGEON_MODIFIERS.poison.duration } : null;
  },
};

const compare = (a, b) => BUFF_CATEGORY_RANK[a.category] - BUFF_CATEGORY_RANK[b.category] || a.order - b.order || a.id.localeCompare(b.id);

// Mai `undefined` o `NaN` a chi disegna: 0 = durata sconosciuta
const seconds = (value) => (Number.isFinite(value) ? value : 0);

// Tutto ciò che si vede sull'eroe, in ordine fisso: la durata residua non sposta le icone
export function listActiveBuffs(game) {
  const list = [];
  for (const [id, adapter] of Object.entries(ADAPTERS)) {
    const live = adapter(game);
    if (live) list.push({ ...BUFFS[id], stacks: 1, mods: {}, ...live });
  }
  for (const [id, { stacks, time, duration, mods = {} }] of Object.entries(game.buffs || {})) {
    // Set o potenziamento proprio e copia ricevuta: un'icona sola
    if (list.some((b) => b.id === id)) continue;
    const total = Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, v * stacks]));
    list.push({ ...BUFFS[id], stacks, time, duration, mods: total });
  }
  for (const b of list) Object.assign(b, { time: seconds(b.time), duration: seconds(b.duration) });
  return list.sort(compare);
}
