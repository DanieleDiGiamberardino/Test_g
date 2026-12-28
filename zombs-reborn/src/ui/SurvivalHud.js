// Pillola del Bonus Sopravvivenza sotto il blocco eroe, con i bonus attuali nel tooltip
import { $, setHtml } from './dom.js';
import { SURVIVAL } from '../data/survival.js';
import { survivalBonuses, sanitizeSurvival } from '../game/SurvivalSystem.js';
import { getDifficulty } from '../game/DifficultySystem.js';

// Per difetto: il valore pieno compare solo quando c'è davvero
const pc = (v) => `${Math.floor(v * 1000 + 1e-6) / 10}%`.replace('.', ',');

export function renderSurvivalHud(game) {
  const value = Math.floor(sanitizeSurvival(game.survival));
  setHtml($('survival-pill'), String(value), () => `
    <span class="sv-label">Sopravvivenza</span>
    <span class="sv-track"><i style="width:${value}%"></i></span>
    <b>${value}%</b>${value >= SURVIVAL.max ? '<em class="sv-max">MAX</em>' : ''}`);
  $('survival-pill').classList.toggle('full', value >= SURVIVAL.max);
}

export function survivalTooltip(game) {
  const { xp, mf, gold } = survivalBonuses(game.survival);
  const { bonus, elite } = SURVIVAL;
  const full = sanitizeSurvival(game.survival) >= SURVIVAL.max;
  // In Normale non esistono Élite
  const where = getDifficulty(game).eliteChance ? '' : ' (da Eroica in su)';
  return `<div class="tip-box">
    <strong>Bonus Sopravvivenza${full ? ' • MAX' : ''}</strong>
    <span>+${pc(xp)} XP • +${pc(mf)} Magic Find • +${pc(gold)} Oro</span>
    ${full ? '' : `<small>Al 100%: +${pc(bonus.xp)} XP, +${pc(bonus.mf)} Magic Find, +${pc(bonus.gold)} Oro.</small>`}
    <small>Sopra il ${elite.from}%: più Élite in mappa aperta${where}.</small>
    <small>Cresce uccidendo con l’AFK spento, giocando. Si azzera se cadi; in squadra, rianimato ne conservi metà.</small>
  </div>`;
}
