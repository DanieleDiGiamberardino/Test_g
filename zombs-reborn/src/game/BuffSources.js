// Buff di squadra: una voce di `game.buffs` con più fonti (`from`), una per lanciatore. Vale il valore più alto
// tra le fonti vive, quindi due copie non si sommano mai. In Solo nessuna voce ha `from`
import { SET_TUNING, SKILL_BY_ID, getClass } from '../data/config.js';

// Tra i buff ricevuti, di queste stat conta solo il più alto
export const TEAM_CAPPED = ['damagePct', 'atkSpeed'];

function highest(sources) {
  const mods = {};
  for (const source of sources) {
    for (const [k, v] of Object.entries(source.mods)) mods[k] = Math.max(mods[k] ?? 0, v);
  }
  return mods;
}

// Ricalcola la voce dalle fonti. `team` = non c'è un lancio proprio attivo
export function settle(game, entry) {
  const sources = Object.values(entry.from);
  const mods = highest(sources);
  const team = !entry.from.own;
  if (team !== entry.team || JSON.stringify(mods) !== JSON.stringify(entry.mods)) game.buffsDirty = true;
  Object.assign(entry, { mods, team, stacks: 1, time: Math.max(...sources.map((s) => s.time)) });
  entry.duration = Math.max(entry.duration || 0, entry.time);
}

export function ageSources(game, entry, dt) {
  for (const [key, source] of Object.entries(entry.from)) {
    source.time -= dt;
    if (source.time <= 1e-9) delete entry.from[key];
  }
  if (Object.keys(entry.from).length) settle(game, entry);
  else entry.time = 0;
}

// La copia ricevuta di un potenziamento che ho già lanciato io conta solo per ciò che lo supera
export function excessOverOwn(game, id, stats) {
  const { hero } = game;
  const own = {};
  if (id === 'eclipse' && hero.eclipseTime > 0) own.damagePct = SET_TUNING.eclipse.attack;
  if (hero.buffTimer > 0 && getClass(hero.classId).skills[3].id === id) {
    own.damagePct = hero.buffPower;
    own.atkSpeed = SKILL_BY_ID[id].variants.find((v) => v.id === hero.buffVariant)?.atkSpeed || 0;
  }
  return Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, own[k] ? Math.max(0, v - own[k]) : v]));
}
