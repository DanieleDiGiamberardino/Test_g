import { $, setHtml, setText, show } from './dom.js';
import { DUNGEON_MODIFIERS, EXPEDITION_BY_ID, MASTERY } from '../data/config.js';
import { activeRatio } from '../game/RunMetrics.js';

export function renderDungeonHud(game) {
  const el = $('dungeon-hud');
  const d = game.dungeon;
  const { rerun } = game;
  show(el, Boolean(d || rerun) && !game.inMenu);
  if (!d) {
    if (!rerun) return;
    setHtml(el, `rerun|${rerun.id}`, () => `
      <span class="box-title">RIPETI: ${EXPEDITION_BY_ID[rerun.id].name}</span>
      <strong class="dungeon-time"></strong>
      <small>Muoviti per annullare</small>`);
    setText(el.querySelector('.dungeon-time'), `${Math.ceil(rerun.timer)}s`);
    return;
  }

  const { name } = EXPEDITION_BY_ID[d.id];
  const rooms = d.layout.rooms.filter((r) => r.critical).length;
  const stage = d.boss ? 'Boss' : `Sala ${Math.min(d.wave + 1, rooms)}/${rooms}`;
  setHtml(el, `${d.id}|${stage}|${d.modifiers.join()}|${Boolean(d.poison)}`, () => `
    <span class="box-title">${name}</span>
    <strong class="dungeon-time"></strong>
    <span>${stage}</span>
    <small>${d.modifiers.map((id) => DUNGEON_MODIFIERS[id].name).join(' • ')}</small>
    <small class="mastery-line"></small>
    ${d.poison ? '<small class="poisoned">Avvelenato!</small>' : ''}
    <button class="game-btn btn-red" data-action="dquit">ABBANDONA</button>`);
  setText(el.querySelector('.dungeon-time'), `${Math.ceil(d.time)}s`);
  const m = d.metrics;
  setText(el.querySelector('.mastery-line'),
    `Attivo ${Math.round(activeRatio(m) * 100)}% • Perfette ${m.perfectDodges}/${MASTERY.perfectDodges} • Interr. ${m.interrupts}/${MASTERY.interrupts}`);
}
