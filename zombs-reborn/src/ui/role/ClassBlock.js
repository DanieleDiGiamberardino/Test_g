// Classe dell'oggetto, implicita e Potere Leggendario nella card
import { getClass } from '../../data/config.js';
import { IMPLICIT_LABELS } from '../../data/classLoot.js';
import { powerIcon } from '../icons.js';
import { POWER_BY_ID } from '../../data/legendaryPowers.js';

const percent = (v) => `${String(Math.round(v * 1000) / 10).replace('.', ',')}%`;

export function classBlock(game, item) {
  if (!item.classId) return '';
  const cls = getClass(item.classId);
  const active = item.classId === game.hero.classId;
  const power = POWER_BY_ID[item.power];
  return `
    <div class="class-box ${active ? '' : 'off'}" style="--cls:${cls.color}">
      <strong>${cls.name}${active ? '' : ' • inattivo per questo eroe'}</strong>
      ${item.implicit ? `<p>+${percent(item.implicit.value)} ${IMPLICIT_LABELS[item.implicit.key]}</p>` : ''}
      ${power ? `<p class="power"><i class="power-ico">${powerIcon(power.id)}</i><b>${power.name}</b> ${power.desc}</p>` : ''}
    </div>`;
}
