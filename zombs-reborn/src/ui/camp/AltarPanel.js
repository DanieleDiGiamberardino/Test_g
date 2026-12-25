// Altare: Gradi delle Reliquie, Trasmutazione verso una mancante e Benedizione del Campo
import { RELIC_GRADES } from '../../data/config.js';
import { TRANSMUTE, BLESSINGS, BLESSING_FROM, blessingValue } from '../../data/camp.js';
import { getRelicUpgradeCost, canUpgradeRelic, relicDescription } from '../../game/RelicSystem.js';
import { ownedRelics, spareRelics, transmuteBlock, activeBlessing } from '../../game/AltarSystem.js';
import { stationLevel } from '../../game/CampSystem.js';
import { itemIcon } from '../icons.js';
import { itemColor } from '../role/shared.js';

function relicRow(game, item) {
  const cost = getRelicUpgradeCost(item);
  const action = cost === null ? '<button class="game-btn" disabled>MAX</button>' : `
    <button class="game-btn btn-awaken" data-action="relicup" data-arg="${item.uid}" ${canUpgradeRelic(game, item) ? '' : 'disabled'}>
      <strong>GRADO ${RELIC_GRADES.roman[item.grade]}</strong><small>${cost}◆</small>
    </button>`;
  return `
    <li class="forge-row">
      <span class="slot-ico" style="--rar:${itemColor(item)}">${itemIcon(item)}</span>
      <div><strong>${item.name} <small>Grado ${RELIC_GRADES.roman[item.grade - 1]}${game.equipped.relic === item ? ' • in uso' : ''}</small></strong><span>${relicDescription(item)}</span></div>
      ${action}
    </li>`;
}

function transmuteButton(game, mode, label, cost) {
  const block = transmuteBlock(game, mode);
  return `<button class="game-btn" data-action="transmute" data-arg="${mode}" ${block ? `disabled title="${block}"` : ''}><strong>${label}</strong><small>${cost}</small></button>`;
}

function blessingsHtml(game) {
  const level = stationLevel(game, 'altar');
  if (level < BLESSING_FROM) return `<p class="hint">Le Benedizioni si sbloccano con l’Altare al Lv. ${BLESSING_FROM}.</p>`;
  const active = activeBlessing(game);
  return `<div class="chest-choice">${BLESSINGS.map((b) => `
    <button class="game-btn ${active === b ? 'btn-green' : ''}" data-action="bless" data-arg="${b.id}">
      <b>${b.name}</b><small>+${Math.round(blessingValue(b, level) * 100)}% ${b.desc}</small>
    </button>`).join('')}</div>`;
}

export function altarHtml(game) {
  const relics = ownedRelics(game);
  return `
    <h3>BENEDIZIONE DEL CAMPO</h3>
    ${blessingsHtml(game)}
    <h3>TRASMUTAZIONE</h3>
    <p class="hint">Ottieni con certezza una Reliquia che ti manca.</p>
    <div class="chest-choice">
      ${transmuteButton(game, 'resources', 'Frammenti e Sigilli', `${TRANSMUTE.fragments}◆ + ${TRANSMUTE.sigils} Sigilli`)}
      ${transmuteButton(game, 'duplicates', `${TRANSMUTE.duplicates} Reliquie doppie`, `Doppie nello zaino: ${spareRelics(game).length}`)}
    </div>
    <h3>GRADI</h3>
    ${relics.length ? `<ul>${relics.map((r) => relicRow(game, r)).join('')}</ul>` : '<p class="hint">Nessuna Reliquia: le lasciano Boss, Élite e Spedizioni.</p>'}`;
}
