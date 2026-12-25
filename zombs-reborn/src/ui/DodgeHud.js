// Le due cariche della schivata: DOM fisso in index.html, si aggiornano solo stile e classi
import { $, setText } from './dom.js';
import { getDodge } from '../game/DodgeSystem.js';

export function renderDodgeHud(game) {
  const el = $('dodge-pips');
  const { charges, recharge } = game.dodgeState;
  const { name, cd } = getDodge(game);
  const title = `${name} [Spazio / Shift]`;
  if (el.title !== title) el.title = title;
  for (let i = 0; i < 2; i++) {
    const pip = el.children[i];
    const fill = i < charges ? 1 : i === charges ? Math.min(1, recharge / cd) : 0;
    pip.style.setProperty('--fill', fill.toFixed(2));
    pip.classList.toggle('ready', i < charges);
  }
  setText(el.lastElementChild, 'SPC');
}
