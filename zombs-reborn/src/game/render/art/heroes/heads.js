// Teste scoperte per classe: servono con l'elmo nascosto e sotto corone e cappucci. Centro in (33.5, 11), mento a 18
import { SKIN } from './materials.js';

const FACE = 'M27.5 9.5C27.5 3.5 39.5 3.5 39.8 10Q40 15.5 35.5 18.3Q30 18 28 14Z';
const eyes = (k, y = 11.2) => [
  k.line(`M33.6 ${y - 1.5}L36 ${y - 1.1}M37.5 ${y - 1.1}L39.3 ${y - 1.5}`, '#3a2016', 0.9),
  k.dot(35, y, 0.85, '#1b1216'), k.dot(38.3, y, 0.8, '#1b1216'),
  k.line(`M37 ${y + 0.5}L37.7 ${y + 2.2}`, SKIN[2], 0.8, 0.7),
];
const HAIR = {
  warrior: ['#a87848', '#643f22', '#2f1a0c'], mage: ['#f6f4ff', '#c1bed6', '#716d8c'], archer: ['#d98a4c', '#93491f', '#48200c'], cleric: ['#e9bd78', '#a87434', '#573815'],
};

export const BARE_HEADS = {
  warrior: (k) => [
    k.solid(FACE, SKIN, { w: 1 }), eyes(k),
    k.solid('M28.5 13.5Q34 17.5 39.8 13Q39.5 18 35 19.3Q29.8 18.5 28.5 13.5Z', HAIR.warrior, { w: 0.9 }),
    k.line('M35 15.6H38', '#5a2c20', 0.9),
    k.solid('M27.8 15Q24.5 8 28 4Q34 0 39.5 4.5Q41 6.5 39.5 8.5Q35 6 31.5 7.5Q30 10 30 13.5Z', HAIR.warrior),
  ],
  mage: (k) => [
    k.solid(FACE, SKIN, { w: 1 }), eyes(k),
    k.solid('M28.5 14Q31 15.5 34.5 14.3Q37.5 15.2 39.6 13.6Q41 21 36 28.5Q30 23.5 28.5 14Z', HAIR.mage),
    k.line('M32.5 17.5Q33 21.5 35.5 25', HAIR.mage[2], 0.8, 0.6),
    k.solid('M27.8 17.5Q23.5 9 28 4Q34 0 39.5 4.5Q40.5 6 39.5 7.5Q35 5.5 31.5 7.5Q30.5 11 30.5 16Z', HAIR.mage),
  ],
  archer: (k) => [
    k.solid('M27 6Q21 12 24.5 22Q28 20 29.5 15Z', HAIR.archer),
    k.solid(FACE, SKIN, { w: 1 }), eyes(k),
    k.line('M35.3 15.3Q36.8 16 38.3 15.2', '#7a3a2c', 0.9),
    k.solid('M27.5 14Q24.5 7 28.5 3.5Q34.5 0 39.5 4.5Q41 7.5 39.8 9.5Q36 5.5 32 7.5Q30 9.5 29.8 13.5Z', HAIR.archer),
  ],
  cleric: (k) => [
    k.solid(FACE, SKIN, { w: 1 }), eyes(k),
    k.line('M35.3 15.4Q36.8 16.1 38.3 15.4', '#7a3a2c', 0.9),
    k.solid('M27.6 15.5Q24.5 7 28.5 3.8Q34.5 0.5 39.5 4.8Q40.8 7 39.8 8.8Q35 6.5 31.5 8Q30.3 10.5 30.2 14.5Z', HAIR.cleric),
  ],
};
