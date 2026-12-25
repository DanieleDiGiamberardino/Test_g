import { DIFFICULTY_BY_ID, EXPEDITION_BY_ID } from '../../data/config.js';
import { art, shape, flat, line, disc, spark, grad } from './base.js';

const SHIELD = 'M32 4L57 12V31C57 47 46 57 32 61C18 57 7 47 7 31V12Z';

const crest = (field, ring, body) => art('neutral', [
  shape(SHIELD, field, 3),
  `<path d="${SHIELD}" stroke="${ring}" stroke-width="3.5" transform="translate(32 32) scale(0.86) translate(-32 -32)"/>`,
  flat('M11 15L32 8V20C24 21 17 26 12 32Z', '#fff', 0.12),
  body,
].join(''));

// Il simbolo di ogni spedizione; i colori vengono dal suo tema
const SYMBOLS = {
  crypt: (c) => shape('M16 20C23 17 29 19 32 23C35 19 41 17 48 20V43C41 40 35 42 32 46C29 42 23 40 16 43Z', c) + line('M32 23V45M21 26H27M21 32H27M37 26H43M37 32H43', '#07070b', 1.8),
  den: (c) => [[24, 40], [40, 40], [32, 27]].map(([x, y]) => disc(x, y, 9, c, 2) + disc(x, y, 3.5, '#07070b')).join(''),
  forge: (c) => shape('M14 24H44C50 24 52 28 50 31H40L37 38L43 46H21L27 38L24 33C18 33 14 30 14 24Z', c) + spark(30, 15, 7, c) + spark(45, 17, 4, c),
  ossuary: (c) => shape('M18 27C18 18 24 14 32 14S46 18 46 27C46 33 43 35 41 37V46H23V37C21 35 18 33 18 27Z', c) + disc(26, 28, 4.5, '#07070b') + disc(38, 28, 4.5, '#07070b') + line('M29 46V41M35 46V41', '#07070b', 2),
  citadel: (c) => shape('M17 48V18H23V23H29V18H35V23H41V18H47V48H37V38C37 31 27 31 27 38V48Z', c),
  bastion: (c) => shape('M20 16H44V46L32 40L20 46Z', c) + line('M32 21V35M25 28H39', '#07070b', 3.5),
  vault: (c) => disc(32, 31, 16, c, 2.5) + disc(38, 26, 13, '#07070b') + spark(45, 44, 6, c) + spark(19, 17, 4, c),
  furnace: (c) => shape('M32 12C41 22 48 27 46 37C44 48 21 50 18 38C17 30 22 26 26 29C24 22 28 17 32 12Z', c) + flat('M32 29C36 34 39 37 37 42C35 46 28 46 27 41C27 37 30 36 32 29Z', '#07070b', 0.55),
  spire: (c) => shape('M32 9L39 30L36 30L42 50H22L28 30L25 30Z', c) + line('M32 17V46', '#07070b', 2) + spark(46, 18, 6, c) + spark(18, 24, 4, c),
  throne: (c) => shape('M16 42L13 18L25 30L32 13L39 30L51 18L48 42Z', c) + shape('M17 44H47V50H17Z', c, 2) + disc(32, 35, 5, '#07070b'),
};

export const CREST_SVGS = Object.fromEntries(Object.entries(SYMBOLS).map(([id, draw]) => {
  const { theme } = EXPEDITION_BY_ID[id];
  return [id, crest(theme.floor, theme.ring, draw(theme.accent))];
}));

const DIFFICULTY_SYMBOLS = {
  normal: (c) => shape('M32 17L45 22V32C45 40 39 45 32 48C25 45 19 40 19 32V22Z', c) + line('M32 22V43', '#07070b', 2),
  heroic: (c) => shape('M29 14L32 9L35 14V37H29Z', grad('steel'), 2) + shape('M20 36H44V42H20Z', c, 2) + shape('M29 42H35V51H29Z', grad('leather'), 2) + spark(46, 20, 8, c) + spark(18, 24, 6, c),
  nightmare: (c) => shape('M10 15C18 17 22 22 24 28C28 25 36 25 40 28C42 22 46 17 54 15C54 26 50 32 45 34C43 45 38 50 32 52C26 50 21 45 19 34C14 32 10 26 10 15Z', c) + shape('M21 37Q32 27 43 37Q32 47 21 37Z', grad('bone'), 2) + disc(32, 37, 4, '#07070b'),
  torment: (c) => shape('M32 6C38 13 46 14 47 22C52 19 53 15 52 11C58 20 58 32 50 40H14C6 32 6 20 12 11C11 15 12 19 17 22C18 14 26 13 32 6Z', c, 2) + shape('M20 31C20 23 25 19 32 19S44 23 44 31C44 37 41 38 39 40V49H25V40C23 38 20 37 20 31Z', grad('bone'), 2) + disc(27, 31, 4, '#07070b') + disc(37, 31, 4, '#07070b') + line('M29 49V44M35 49V44', '#07070b', 2),
};

export const DIFFICULTY_SVGS = Object.fromEntries(Object.entries(DIFFICULTY_SYMBOLS)
  .map(([id, draw]) => [id, crest(grad('shadow'), DIFFICULTY_BY_ID[id].color, draw(DIFFICULTY_BY_ID[id].color))]));
