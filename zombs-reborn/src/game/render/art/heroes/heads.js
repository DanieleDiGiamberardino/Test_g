// Teste scoperte per classe (volto, capelli, barba): servono con l'elmo nascosto e sotto gli elmi dei Set
import { SKIN } from '../bible.js';

const eyes = (k, x1, x2, y) => [k.disc(x1, y, 1.6, '#14141c', 0), k.disc(x2, y, 1.6, '#14141c', 0)];

export const BARE_HEADS = {
  warrior: (k) => [
    k.cel('M23 18C23 8 46 8 46 20Q46 31 35 32Q23 31 23 18Z', SKIN),
    k.cel('M20 22C17 6 36 3 44 9Q49 13 46 18Q40 12 33 13Q28 15 28 23Q27 27 23 29Q20 26 20 22Z', ['#8a5a36', '#4a2c18']),
    ...eyes(k, 37.5, 43.5, 20),
    k.line('M35 17.5L39.5 18.5M41.5 18.5L45 17.5', '#14141c', 1.6),
    k.line('M38 26.5H43', '#14141c', 1.5),
  ],
  mage: (k) => [
    k.cel('M22 18C22 8 46 8 45 21V30Q35 36 25 31Z', SKIN),
    k.cel('M21 24C16 8 33 4 41 8Q46 11 46 16Q38 12 31 15Q27 19 28 29Q22 30 21 24Z', ['#e4e4f0', '#a9a9c4']),
    k.cel('M27 29Q35 34 44 28Q43 38 37 45Q29 39 27 29Z', ['#f4f4fb', '#b9b9cf'], { w: 2 }),
    ...eyes(k, 36.5, 42.5, 23),
    k.disc(37, 22.5, 0.7, '#8fe3ff', 0),
    k.disc(43, 22.5, 0.7, '#8fe3ff', 0),
  ],
  archer: (k) => [
    k.cel('M23 19C23 9 45 9 45 21Q44 31 35 32Q24 31 23 19Z', SKIN),
    k.cel('M19 30C14 8 32 3 42 9Q48 13 46 19Q37 11 31 15Q27 20 29 31Q24 33 19 30Z', ['#c8662a', '#7a3510']),
    ...eyes(k, 36.5, 42, 22),
    k.line('M33 19L38 19.5M40 19.5L44 19', '#14141c', 1.5),
    k.line('M37 26.5Q39 27.5 42 26.5', '#14141c', 1.5),
  ],
  cleric: (k) => [
    k.cel('M22 19C22 9 46 9 46 20Q46 33 34 33Q22 32 22 19Z', SKIN),
    k.cel('M20 24C16 6 34 4 41 8Q49 12 47 20Q40 13 34 14Q28 15 28 22Q28 28 25 31Q20 29 20 24Z', ['#d9984a', '#8a5420']),
    ...eyes(k, 36.5, 42.5, 22),
    k.line('M38 27.5Q40 29 42.5 27.5', '#14141c', 1.5),
  ],
};
