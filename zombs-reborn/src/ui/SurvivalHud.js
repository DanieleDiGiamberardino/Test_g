// Pillola del Bonus Sopravvivenza sotto il blocco eroe, con i bonus attuali nel tooltip
import { $, setHtml } from './dom.js';
import { SURVIVAL } from '../data/survival.js';
import { survivalBonuses, sanitizeSurvival } from '../game/SurvivalSystem.js';

const pc = (v) => `${Math.round(v * 1000) / 10}%`.replace('.', ',');

export function renderSurvivalHud(game) {
  const value = Math.floor(sanitizeSurvival(game.survival));
  setHtml($('survival-pill'), String(value), () => `
    <span class="sv-label">Sopravvivenza</span>
    <span class="sv-track"><i style="width:${value}%"></i></span>
    <b>${value}%</b>`);
  $('survival-pill').classList.toggle('full', value >= SURVIVAL.max);
}

export function survivalTooltip(game) {
  const { xp, mf, gold } = survivalBonuses(game.survival);
  const { bonus } = SURVIVAL;
  return `<div class="tip-box">
    <strong>Bonus Sopravvivenza</strong>
    <span>+${pc(xp)} XP • +${pc(mf)} Magic Find • +${pc(gold)} Oro</span>
    <small>Al 100%: +${pc(bonus.xp)} XP, +${pc(bonus.mf)} Magic Find, +${pc(bonus.gold)} Oro. Sopra il ${SURVIVAL.elite.from}% un po’ più di Élite in mappa aperta.</small>
    <small>Cresce uccidendo con l’AFK spento, giocando. Si azzera se cadi; in squadra, rianimato ne conservi metà.</small>
  </div>`;
}
