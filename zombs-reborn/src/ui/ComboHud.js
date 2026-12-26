// I due mini-slot Combo ai lati della barra
import { $, setHtml } from './dom.js';
import { skillIcon } from './icons.js';
import { CHAIN } from '../data/comboChains.js';
import { SKILL_BY_ID } from '../data/config.js';
import { isSkillReady } from '../game/SkillSystem.js';

export function renderComboHud(game) {
  CHAIN.keys.forEach((key, i) => {
    const el = $(`combo-${i}`);
    const ids = game.skillCombos?.[i] || [];
    const usable = ids.length >= CHAIN.min;
    setHtml(el, `${ids}`, () => `${usable ? ids.map((id, at) => `<span class="combo-ico" data-drag="step:${i}:${at}" data-drop="step:${i}:${at}">${skillIcon(id)}</span>`).join('') : '<span class="combo-empty">+</span>'}<span class="keycap">${key}</span>`);
    el.dataset.action = usable ? 'combo' : 'combobook';
    const title = usable ? `Combo ${i + 1} [${key}]: ${ids.map((id) => SKILL_BY_ID[id].name).join(' → ')}` : `Combo ${i + 1} vuota: componila nella scheda Skill`;
    if (el.title !== title) el.title = title;
    el.classList.toggle('cooling', usable && !ids.some((id) => isSkillReady(game, id)));
    el.classList.toggle('running', game.hero.combo?.index === i);
  });
}
