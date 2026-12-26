// Composizione dei branchi fuori da Normale. Tutti i tiri arrivano dal generatore delle varianti
import { ENEMY_TYPES, MINION_ARCHETYPES } from '../data/config.js';
import { VETERANS, BOSS_EXTRA, TACTICAL, VOID, VETERAN_CHANCE, TACTICAL_FROM } from '../data/variants.js';
import { scaleMob, rollAreaLevel } from './DifficultySystem.js';

const pick = (list, rand) => list[Math.floor(rand() * list.length)];
const isOuter = (spawn) => (spawn.tier || 0) >= 1;

export function planPack(spawn, difficulty, rand) {
  if (ENEMY_TYPES[spawn.type].isBoss) return {};
  const veteran = rand() < VETERAN_CHANCE[difficulty.id];
  const tactical = TACTICAL_FROM.includes(difficulty.id) && isOuter(spawn) ? pick(Object.keys(TACTICAL), rand) : null;
  return { veteran, tactical };
}

function withMods(def, mods) {
  const { hp = 1, damage = 1, speed = 1, attackRate = 1 } = mods;
  return {
    ...def,
    hp: Math.round(def.hp * hp),
    damage: Math.round(def.damage * damage),
    speed: Math.round(def.speed * speed),
    attackRate: def.attackRate * attackRate,
  };
}

// Tinta e anello del Vuoto sopra una variante o un Boss
function voided(def, base) {
  return {
    ...withMods(def, VOID), color: VOID.color, accent: VOID.accent, ring: def.ring || VOID.ring,
    name: `${def.name} del Vuoto`, sprite: `void_${base}`, void: true,
  };
}

function veteranDef(def) {
  const v = VETERANS[def.id];
  // Tutto ciò che non è un moltiplicatore è una mossa, che si aggiunge o sostituisce quella base
  const { key, name, color, accent, hp, damage, speed, attackRate, ...moves } = v;
  return { ...withMods(def, v), ...moves, variant: key, sprite: key, name, color, accent };
}

function tacticalDef(id, level, difficulty) {
  const t = TACTICAL[id];
  const a = MINION_ARCHETYPES[t.archetype];
  const base = scaleMob(ENEMY_TYPES[a.base], level, difficulty);
  return {
    ...base, cast: undefined, variant: t.key, sprite: t.key, shape: a.base, name: t.name, radius: a.radius, speed: a.speed,
    hp: Math.round(base.hp * a.hpMult), color: a.color, accent: a.accent, keepRange: t.keepRange || 0,
    ...(t.line ? { line: t.line } : {}), ...(t.mortar ? { mortar: t.mortar } : {}), ...(t.aura ? { aura: t.aura } : {}),
  };
}

// Il nemico `index` del branco: l'ultimo di un branco esterno è l'unità tattica
export function packMember(game, spawn, difficulty, plan, index, rand) {
  const level = rollAreaLevel(game, spawn, rand);
  if (plan.tactical && index === spawn.packSize - 1) return tacticalDef(plan.tactical, level, difficulty);
  let def = scaleMob(ENEMY_TYPES[spawn.type], level, difficulty);
  if (def.isBoss) def = { ...def, ...BOSS_EXTRA[def.id] };
  else if (plan.veteran) def = veteranDef(def);
  else return def;
  return difficulty.id === 'torment' ? voided(def, def.variant || def.id) : def;
}
