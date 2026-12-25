// Barra Minaccia di Zona, sotto la minimappa: solo in Tormento
import { $, setHtml, show, pct } from './dom.js';
import { getThreat, findHunter } from '../game/ThreatSystem.js';
import { THREAT } from '../data/variants.js';

export function renderThreatHud(game) {
  const el = $('threat-hud');
  const open = game.difficulty === 'torment' && !game.dungeon && !game.inMenu;
  show(el, open);
  if (!open) return;
  const hunting = Boolean(findHunter(game));
  const value = Math.floor(getThreat(game));
  setHtml(el, `${value}|${hunting}`, () => `
    <span>${hunting ? '☠ Cacciatore del Vuoto in caccia' : 'Minaccia di Zona'}</span>
    <div class="bar-track"><div class="bar-fill threat" style="width:${pct(hunting ? THREAT.max : value, THREAT.max)}"></div></div>
    <small>${hunting ? 'Segnato sulla minimappa' : `${value}%`}</small>`);
  el.classList.toggle('hunting', hunting);
}
