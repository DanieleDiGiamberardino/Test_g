// Stemmi delle quattro classi: scudo smaltato con l'arma di mestiere. Gradienti da ICON_DEFS
import { shape, flat, line, disc, spark, grad, INK } from './base.js';
import { getClass } from '../../data/classes.js';

const FIELD = 'M32 3L56 10V31C56 46 46 56 32 61C18 56 8 46 8 31V10Z';
const WEAPONS = {
  warrior: shape('M29.5 17H34.5V54H29.5Z', grad('leather'), 2) + shape('M34 14C44 11 50 17 51 26C46 25 40 28 34 33Z', grad('steel')) + shape('M30 14C20 11 14 17 13 26C18 25 24 28 30 33Z', grad('steel')) + shape('M32 7L36 14H28Z', grad('gold'), 2) + line('M18 21C22 19 26 19 29 21M46 21C42 19 38 19 35 21', '#fff', 1.6, 0.6),
  mage: shape('M30 27H34V56H30Z', grad('wood'), 2) + shape('M20 21C18 32 25 37 32 37S46 32 44 21C42 29 38 31 32 31S22 29 20 21Z', grad('gold')) + disc(32, 19, 9.5, grad('arcane'), 2.4) + flat('M27 16Q29 12 33 12Q29 15 28 19Z', '#fff', 0.8) + spark(47, 14, 5, '#e9d5ff') + spark(17, 39, 4, '#e9d5ff'),
  archer: `<path d="M22 11C46 17 46 46 22 53" stroke="${INK}" stroke-width="8.5"/><path d="M22 11C46 17 46 46 22 53" stroke="${grad('wood')}" stroke-width="4.5"/>` + line('M22 11L17 32L22 53', '#f4ead2', 1.8) + line('M14 32H47', INK, 5.5) + line('M14 32H47', '#e8c08a', 2.4) + shape('M44 25L55 32L44 39L47 32Z', grad('steel'), 2) + shape('M10 27L19 32L10 37L13 32Z', grad('leaf'), 2),
  cleric: spark(32, 27, 24, '#ffe9a0') + shape('M27 11H37V20H46V30H37V52H27V30H18V20H27Z', grad('gold')) + disc(32, 25, 5, grad('holy'), 2) + flat('M29 13H31V21H29Z', '#fff', 0.7),
};

const crest = (id) => {
  const { color } = getClass(id);
  return `<svg class="crest" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape(FIELD, grad('gold'), 3)}<path d="${FIELD}" fill="${color}" stroke="${INK}" stroke-width="2.4" transform="translate(32 32) scale(0.86) translate(-32 -32)"/>${flat('M12 13L32 7.5V57C20 52 12 44 12 31Z', '#000', 0.22)}${flat('M12 13L32 7.5V13L12 19Z', '#fff', 0.25)}${WEAPONS[id]}</svg>`;
};

export const CLASS_CRESTS = Object.fromEntries(Object.keys(WEAPONS).map((id) => [id, crest(id)]));
export const classCrest = (id) => CLASS_CRESTS[id] || CLASS_CRESTS.warrior;
