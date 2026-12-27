// Copricapi per classe: la fascia 0 è quello di sempre, poi Ferro, Acciaio, Runico e Draconico
import { SKIN, CLASS_COLORS, tint } from '../bible.js';
import { BARE_HEADS } from './heads.js';
import { GILT, IRON, RUNE } from './palette.js';

const STEEL = ['#c9d3e2', '#6b7891'];
const HORN = ['#f2e6c8', '#9c8a60'];

// Corna curve speculari ai lati della testa
const horns = (k, y = 14, colors = HORN) => [
  k.cel(`M22 ${y}C13 ${y - 1} 8 ${y - 9} 10 ${y - 18}C13 ${y - 10} 18 ${y - 8} 25 ${y - 7}Z`, colors, { drop: 2 }),
  k.cel(`M44 ${y}C53 ${y - 1} 58 ${y - 9} 56 ${y - 18}C53 ${y - 10} 48 ${y - 8} 41 ${y - 7}Z`, colors, { drop: 2 }),
];

const runes = (k, points) => points.flatMap(([x, y]) => [k.spark(x, y, 2.6, RUNE)]);

function warrior(k, o) {
  const band = o.hband || 0;
  const plate = tint(o.helm, band === 1 ? IRON : STEEL);
  const crest = CLASS_COLORS.warrior.cloth;
  return [
    ...(band === 4 ? horns(k, 16) : []),
    ...(band === 2 ? [
      k.cel('M21 18L8 6L12 16L7 17L20 25Z', STEEL, { drop: 2 }),
    ] : []),
    ...(band >= 3 ? [k.cel('M41 8C36 -9 14 -8 10 9C18 2 25 3 28 12Z', band === 4 ? ['#ff8a1f', '#b3200f'] : crest)] : []),
    k.cel(band === 1 ? 'M34 9C28 3 20 5 18 12C23 10 26 11 27 13Z' : 'M37 8C30 0 17 3 14 16C20 11 24 12 26 14Z', crest),
    k.cel('M20 20C20 10 26 6 34 6C43 6 47 13 47 21V29Q35 35 22 30Z', plate),
    k.path('M31 17Q40 15 47 18V23Q39 21 36 24V31L31 32Z', '#14141c', 0),
    k.disc(37.5, 20, 1.5, RUNE, 0),
    k.disc(43.5, 20, 1.5, RUNE, 0),
    k.line('M22 27Q27 29 31 29', '#14141c', 1.6),
    k.flat('M24 17Q25 10 32 8Q28 12 28 17Z', '#fff', 0.55),
    ...(band >= 1 ? [k.disc(24, 23, 1.6, k.mat('steel'), 1), k.disc(29, 25, 1.6, k.mat('steel'), 1), k.path('M39 15H42V27L40.5 29L39 27Z', k.mat('steel'), 1.4)] : []),
    ...(band === 3 ? runes(k, [[26, 13], [31, 11]]) : []),
    ...(band === 4 ? [k.path('M20 14Q33 8 46 14V17.5Q33 12 20 18Z', k.mat('gold'), 1.4), k.disc(33, 12, 2.4, k.mat('blood'), 1.2)] : []),
  ];
}

function mage(k, o) {
  const band = o.hband || 0;
  const hat = tint(o.helm, CLASS_COLORS.mage.cloth);
  return [
    ...BARE_HEADS.mage(k).slice(0, 1),
    k.cel('M27 29Q35 34 44 28Q43 38 37 45Q29 39 27 29Z', ['#f4f4fb', '#b9b9cf'], { w: 2 }),
    k.disc(36.5, 25, 1.7, '#14141c', 0),
    k.disc(42.5, 25, 1.7, '#14141c', 0),
    k.disc(37, 24.5, 0.7, RUNE, 0),
    k.disc(43, 24.5, 0.7, RUNE, 0),
    ...(band === 4 ? horns(k, 18) : []),
    k.cel('M22 20C24 11 27 6 20 4C14 3 11 7 8 11C10 1 20 -1 29 2C39 5 43 12 45 20Z', hat),
    k.cel('M22.5 15.5Q33 11 44 15.5L45.5 21Q33 17 21.5 21Z', ['#f3c84a', '#a8701a'], { w: 1.6, drop: 2 }),
    k.cel(band >= 2 ? 'M7 23Q20 14 34 15Q51 15 61 24Q48 29 33 25Q19 24 7 23Z' : 'M12 22Q22 15 34 16Q48 16 56 23Q46 27 33 24Q20 23 12 22Z', hat),
    k.spark(29, 9, 3.5, '#ffe9a8'),
    k.disc(8.5, 11.5, 2.8, k.mat('gold'), 1.6),
    ...(band >= 1 ? [k.path('M30 13.5H37V19.5H30Z', k.mat(band === 1 ? 'iron' : 'gold'), 1.4)] : []),
    ...(band >= 2 ? [k.line('M10 23Q34 17 58 24', '#c9d3e2', 1.8), k.disc(33.5, 16.5, 2.2, k.mat('ice'), 1)] : []),
    ...(band >= 3 ? runes(k, [[22, 8], [38, 9], [50, 4]]) : []),
    ...(band === 4 ? [k.disc(33.5, 16.5, 3.4, k.mat('blood'), 1.4), k.halo(8.5, 11.5, 9, '#ffdf6b')] : []),
  ];
}

function archer(k, o) {
  const band = o.hband || 0;
  const hood = tint(o.helm, CLASS_COLORS.archer.main);
  return [
    ...(band === 4 ? horns(k, 15, ['#b98752', '#5e3720']) : []),
    k.cel('M46 20C46 10 39 5 31 6C24 7 20 10 12 9C17 13 18 17 19 22C19 30 24 35 33 35C42 35 46 29 46 20Z', hood),
    k.path('M29 20Q33 12 41 14Q46 18 45 26Q40 32 32 31Q28 27 29 20Z', '#14141c', 0),
    k.cel('M31 23Q36 19 44 22Q44 29 38 31Q32 30 31 23Z', SKIN, { w: 0, drop: 2 }),
    k.disc(36.5, 24, 1.6, '#14141c', 0),
    k.disc(42, 24, 1.6, '#14141c', 0),
    k.line('M33 21L38 21.5M40 21.5L44 21', '#14141c', 1.5),
    ...(band === 1 ? [k.path('M25 13Q34 8 44 13L45 16.5Q35 12 24 17Z', k.mat('leather'), 1.4), k.disc(34, 12.5, 1.8, k.mat('steel'), 1)] : []),
    ...(band >= 2 ? [
      k.cel('M26 12C20 0 11 -3 7 0C15 2 18 8 22 15Z', ['#e25b4a', '#8a2418'], { drop: 2 }),
      k.path('M24 13Q34 7 45 13L45.5 16.5Q35 11 23.5 17Z', k.mat(band === 4 ? 'gold' : 'steel'), 1.4),
    ] : []),
    ...(band >= 3 ? [
      k.path('M31 25Q38 28 45 25Q43 32 37 32Q32 31 31 25Z', CLASS_COLORS.archer.cloth[1], 1.4),
      ...runes(k, [[22, 22], [24, 29]]),
    ] : []),
    ...(band === 4 ? [k.disc(35, 11.5, 2.6, k.mat('leaf'), 1.2)] : []),
  ];
}

const halo = (k) => [
  k.halo(32, 5, 13, '#ffdf6b'),
  '<ellipse cx="32" cy="4.500" rx="11" ry="3.200" stroke="#14141c" stroke-width="4.200"/>',
  '<ellipse cx="32" cy="4.500" rx="11" ry="3.200" stroke="#ffdf6b" stroke-width="2"/>',
];

function cleric(k, o) {
  const band = o.hband || 0;
  const circlet = tint(o.helm, band === 1 ? IRON : GILT);
  const mitre = tint(o.helm, CLASS_COLORS.cleric.main);
  const tip = band === 2 ? 0 : -6;
  return [
    ...BARE_HEADS.cleric(k),
    ...(band === 4 ? [
      k.cel('M23 13L6 2L11 10L5 12L13 15L9 18L23 18Z', ['#fffdf0', '#ffdf6b'], { drop: 2 }),
      k.cel('M45 13L60 2L55 10L61 12L53 15L57 18L45 18Z', ['#fffdf0', '#ffdf6b'], { drop: 2 }),
    ] : []),
    ...(band >= 2 ? [
      k.cel(`M22 16Q21 4 33.5 ${tip}Q46 4 45 16Q33 11 22 16Z`, mitre),
      k.path(`M32 ${tip + 2}H35.5V13H32Z`, k.mat('gold'), 1.2),
    ] : [
      k.cel('M23 14Q33 9 45 14L45.5 17Q33 13 22.5 17.5Z', circlet, { w: 1.4, drop: 1.5 }),
    ]),
    ...(band === 1 ? [k.disc(34, 12.5, 2.4, k.mat('ice'), 1.2)] : []),
    ...(band >= 3 ? runes(k, [[27, 7], [40, 7]]) : []),
    ...(band >= 2 ? [k.path('M22 14.5Q33 9.5 45 14.5V17.5Q33 13 22 18Z', k.mat('gold'), 1.4)] : []),
    ...(band >= 2 ? [] : halo(k)),
  ];
}

export const HELMS = { warrior, mage, archer, cleric };
