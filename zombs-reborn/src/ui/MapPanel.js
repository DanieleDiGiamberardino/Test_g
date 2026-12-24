import { $, setHtml, show } from './dom.js';
import { ZONES } from '../data/config.js';
import { canTravel } from '../game/ZoneSystem.js';

function zoneRow(game, zone) {
  const here = zone.id === game.currentZone;
  const open = canTravel(game, zone.id);
  const label = here ? 'SEI QUI' : open ? 'VIAGGIA' : 'BLOCCATA';
  const off = here || !open || game.dungeon || game.hero.dead ? 'disabled' : '';
  return `
    <li class="quest-row ${here ? 'active' : ''}">
      <div><strong>${zone.name}</strong><span>Livello consigliato ${zone.recommended}</span></div>
      <button class="game-btn btn-green" data-action="travel" data-arg="${zone.id}" ${off}>${label}</button>
      ${open ? '' : `<small>${zone.unlock.hint}</small>`}
    </li>`;
}

export function renderMapPanel(game) {
  const el = $('map-panel');
  const open = game.panel === 'map';
  show(el, open);
  if (!open) return;
  const zones = Object.values(ZONES);
  const sig = `${game.currentZone}|${zones.map((z) => canTravel(game, z.id))}|${Boolean(game.dungeon)}|${game.hero.dead}`;
  setHtml(el, sig, () => `
    <header><h2>MAPPA</h2><button class="close-btn" data-action="battle">✕</button></header>
    <ul>${zones.map((z) => zoneRow(game, z)).join('')}</ul>
    <p class="hint">Il viaggio ti porta all’area sicura della zona.</p>`);
}
