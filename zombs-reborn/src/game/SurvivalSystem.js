// Bonus Sopravvivenza: funzioni pure sul campo `game.survival`. Nessuna casualità
import { SURVIVAL } from '../data/survival.js';

export const sanitizeSurvival = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(SURVIVAL.max, v)) : 0);

export function survivalBonuses(value) {
  const k = sanitizeSurvival(value) / SURVIVAL.max;
  const { xp, mf, gold } = SURVIVAL.bonus;
  return { xp: xp * k, mf: mf * k, gold: gold * k };
}

export function eliteMult(value) {
  const { from, bonus } = SURVIVAL.elite;
  return 1 + bonus * Math.max(0, sanitizeSurvival(value) - from) / (SURVIVAL.max - from);
}

export const gainOf = (def) => (def.isBoss || def.obelisk ? SURVIVAL.gain.boss : def.elite ? SURVIVAL.gain.elite : SURVIVAL.gain.common);

// La parte che supera la soglia vale meno
export function addSurvival(value, amount) {
  const { soft, softRate, max } = SURVIVAL;
  const full = Math.max(0, Math.min(amount, soft - value));
  return Math.min(max, Math.round((value + full + (amount - full) * softRate) * 100) / 100);
}

// `survivalOn` lo accendono l'app e il server: un `Game` headless resta senza bonus
export function gainSurvival(game, def) {
  if (!game.survivalOn || def.dummy || game.hero.dead || game.auto.enabled) return false;
  if (def.level < game.hero.level - SURVIVAL.levelGap) return false;
  if (!(game.time - game.lastManualInput <= SURVIVAL.inputWindow)) return false;
  game.survival = addSurvival(sanitizeSurvival(game.survival), gainOf(def));
  return true;
}

export const reviveSurvival = (value) => Math.round(sanitizeSurvival(value) * SURVIVAL.reviveKeep * 100) / 100;
