import { $, setHtml, setText, show } from './dom.js';
import { DUNGEON, DUNGEON_MODIFIERS } from '../data/config.js';

export function renderDungeonHud(game) {
  const el = $('dungeon-hud');
  const d = game.dungeon;
  show(el, Boolean(d) && !game.inMenu);
  if (!d) return;

  const stage = d.boss ? 'Boss Mitico' : `Gruppo ${d.wave}/${DUNGEON.waves.length}`;
  setHtml(el, `${d.tier}|${stage}|${d.modifiers.join()}|${Boolean(d.poison)}`, () => `
    <span class="box-title">DUNGEON TIER ${d.tier}</span>
    <strong class="dungeon-time"></strong>
    <span>${stage}</span>
    <small>${d.modifiers.map((id) => DUNGEON_MODIFIERS[id].name).join(' • ')}</small>
    ${d.poison ? '<small class="poisoned">Avvelenato!</small>' : ''}
    <button class="game-btn btn-red" data-action="dquit">ABBANDONA</button>`);
  setText(el.querySelector('.dungeon-time'), `${Math.ceil(d.time)}s`);
}
