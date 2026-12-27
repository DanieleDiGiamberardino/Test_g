// I sette Set di Spedizione: elmo, spallacci e mantello con sagome proprie, uguali per tutte le classi.
// L'elmo copre la testa scoperta: `back` va dietro, `front` davanti
import { colorsOf, setColors, setLight } from './palette.js';

const dot = (k, x, y, color) => k.disc(x, y, 1.6, color, 0);

const HELMS = {
  // Corona di posate
  ratkin_king: (k, c) => ({ front: [
    k.path('M22 12L20 -4L23 2L25 -6L27 2L29 -4L30 11Z', k.mat('steel'), 1.6),
    k.path('M34 10Q30 -2 35 -9Q40 -2 36.5 10Z', k.mat('steel'), 1.6),
    k.path('M40 11L42 -6L46 -4L45 2L47 4L45 13Z', k.mat('bone'), 1.6),
    k.cel('M20 11Q33 4 48 12L47 17Q34 11 21 17Z', c, { drop: 2 }),
    k.disc(34, 11, 2.2, k.mat('blood'), 1),
  ] }),
  // Visiera chiusa con braci
  ashen: (k, c) => ({ front: [
    k.cel('M20 22C18 8 28 2 36 3C45 4 49 12 48 23L45 34Q34 37 23 32Z', c),
    k.path('M30 17L49 16L48 23L31 24Z', '#14141c', 0),
    k.halo(37, 20, 7, '#ff8a1f'), dot(k, 37, 20, '#ffd27a'), dot(k, 44, 20, '#ffd27a'),
    k.line('M28 6L32 12L29 16M40 27L37 33', '#ff8a1f', 1.6),
    k.path('M26 4Q20 -4 28 -8Q26 -2 33 2Z', k.mat('shadow'), 1.6),
  ] }),
  // Cappuccio profondo con pergamena
  sage: (k, c, light) => ({
    back: [k.cel('M45 17C43 3 29 -2 19 3Q8 10 9 24L5 37L22 33Z', c)],
    front: [
      k.cel('M20 24C16 7 30 0 40 5Q47 9 48 18Q40 9 32 12Q25 16 27 32Q22 32 20 24Z', c),
      k.line('M27 31Q25 15 33 12Q41 9 47 17', light, 1.8),
      k.path('M6 19L17 15L20 25L9 29Z', '#f4ecd4', 1.6),
      k.line('M10 21L16 19M11 24.5L17 22.5', '#6f6248', 1),
    ],
  }),
  // Visiera a occhio
  seeker: (k, c, light) => ({ front: [
    k.cel('M20 19C20 7 29 3 36 4C44 5 47 10 47 16Q33 11 20 19Z', c),
    k.path('M29 20Q39 11 50 20Q39 29 29 20Z', light, 2),
    k.disc(40, 20, 4.2, k.mat(`set-seeker`), 1.4), dot(k, 40, 20, '#07070b'), dot(k, 41.5, 18.5, '#fff'),
    k.path('M22 9L12 -1L27 6Z', k.mat('leaf'), 1.6),
  ] }),
  // Elmo a torre merlata
  conqueror: (k, c) => ({ front: [
    k.cel('M21 27C19 19 20 12 22 9V2H27V7H31V2H37V7H41V2H45V9C48 14 48 22 46 29Q40 35 33 34Q24 33 21 27Z', c),
    k.path('M29 16H48V21H29Z', '#14141c', 0),
    k.path('M36 16H41L40 30H37Z', '#14141c', 0),
    k.path('M21 10Q34 7 46 10V13Q34 11 21 13.5Z', k.mat('gold'), 1.4),
    k.path('M23 17Q22 24 26 29L29 30Q25 24 26 17Z', k.mat('steel'), 1.2),
    dot(k, 33, 19, '#ffd2c4'), dot(k, 44.5, 19, '#ffd2c4'),
  ] }),
  // Disco dell'eclissi e falce in fronte
  eclipse: (k, c, light) => ({
    back: [k.halo(33, 14, 22, '#ffb36b'), k.disc(33, 14, 17, k.mat('fire'), 2), k.disc(36, 12, 14.5, '#1d1145', 0)],
    front: [
      k.cel('M22 13Q33 7 45 13L45.5 17Q33 12 22 17.5Z', c, { w: 1.6, drop: 1.5 }),
      k.path('M30 9Q34 -4 41 8Q36 3 30 9Z', light, 1.6),
      k.disc(35.5, 11, 2.2, k.mat('fire'), 1),
    ],
  }),
  // Diadema a spirale sospeso
  void: (k, c, light) => ({ front: [
    k.halo(33, 1, 14, '#ff6bd6'),
    k.line('M33 1C37 -2 41 3 36 5C29 7 25 0 31 -4C39 -9 48 -3 46 4C43 11 25 12 21 5', '#14141c', 4.5),
    k.line('M33 1C37 -2 41 3 36 5C29 7 25 0 31 -4C39 -9 48 -3 46 4C43 11 25 12 21 5', light, 2.2),
    k.cel('M15 17L19 5L23 18Z', c, { w: 1.4, drop: 1.5 }),
    k.cel('M46 16L52 4L53 19Z', c, { w: 1.4, drop: 1.5 }),
    k.line('M30 17H47', light, 1.4, 0.8),
  ] }),
};

export function setHelm(k, setId, head) {
  const { back = [], front } = HELMS[setId](k, setColors(setId), setLight(setId));
  return [...back, ...head, ...front];
}

const pair = (k, d1, d2, c) => [k.cel(d1, c), k.cel(d2, c)];

const PAULDRONS = {
  // Coperchi di pentola
  ratkin_king: (k, c) => [k.disc(18, 32, 9, c[0]), k.disc(46, 32, 9, c[0]), k.disc(18, 32, 5, c[1], 1.4), k.disc(46, 32, 5, c[1], 1.4),
    k.path('M12 24L7 13L11 17L13 12L16 23Z', k.mat('steel'), 1.4)],
  ashen: (k, c) => [...pair(k, 'M9 38L10 27L22 24L28 34L18 41Z', 'M55 38L54 27L42 24L36 34L46 41Z', c),
    k.line('M13 30L18 34L16 38M51 30L46 34L48 38', '#ff8a1f', 1.6)],
  // Mantellina con fermaglio
  sage: (k, c) => [k.cel('M13 40Q14 27 32 28Q50 27 51 40Q42 36 32 40Q22 36 13 40Z', c), k.disc(32, 34, 3, k.mat('gold'), 1.4)],
  // Foglie inclinate
  seeker: (k, c) => pair(k, 'M7 30Q18 20 28 34Q17 42 7 30Z', 'M57 30Q46 20 36 34Q47 42 57 30Z', c),
  // Blocchi a gradoni con punte
  conqueror: (k, c) => [k.path('M10 27L12 17L16 26ZM54 27L52 17L48 26Z', k.mat('steel'), 1.6),
    ...pair(k, 'M6 26H26V33H23V40H9V33H6Z', 'M38 26H58V33H55V40H41V33H38Z', c), k.path('M9 32H23V35H9ZM41 32H55V35H41Z', k.mat('gold'), 1)],
  // Falci di luna
  eclipse: (k, c) => pair(k, 'M27 30Q8 20 6 41Q14 31 27 39Z', 'M37 30Q56 20 58 41Q50 31 37 39Z', c),
  // Schegge sospese
  void: (k, c, light) => [k.halo(14, 27, 10, '#ff6bd6'), k.halo(50, 27, 10, '#ff6bd6'),
    ...pair(k, 'M14 18L21 27L14 38L8 28Z', 'M50 18L56 28L50 38L43 27Z', c), k.disc(14, 28, 2, light, 0), k.disc(50, 28, 2, light, 0)],
};

export const setPauldrons = (k, setId) => PAULDRONS[setId](k, setColors(setId), setLight(setId));

const CAPES = {
  // Stendardi rubati e rattoppati
  ratkin_king: (k, c) => [k.cel('M23 30C10 33 4 45 5 56L11 52L13 59L20 53L23 57L31 44Z', c),
    k.path('M8 45L15 43L17 50L10 52Z', '#6d1418', 1.4), k.path('M16 36L22 35L23 41L17 42Z', '#1f3f9c', 1.4)],
  ashen: (k, c) => [k.cel('M23 30C9 32 2 46 3 58L8 49L10 57L14 48L18 59L22 49L26 56L31 44Z', c),
    k.spark(8, 50, 2.6, '#ffb35c'), k.spark(17, 53, 2.2, '#ff8a1f'), k.spark(11, 40, 2, '#ffd27a')],
  // Lungo, con fodera chiara
  sage: (k, c, light) => [k.cel('M23 30C15 34 10 46 11 58L31 59L31 46Z', c), k.line('M13 55.5H30', light, 1.8, 0.6), k.line('M17 40L15 53', light, 1, 0.45)],
  // Due code corte
  seeker: (k, c) => [k.cel('M23 30C12 31 5 36 2 46L18 41Z', c), k.cel('M24 34C14 40 10 48 10 58L26 46Z', c)],
  // Vessillo squadrato
  conqueror: (k, c) => [k.cel('M24 30L6 34L4 56H12L14 52L16 56H28L31 44Z', c), k.path('M11 36L17 35L15 55H10Z', k.mat('gold'), 1.2)],
  // Colletto alto e falce
  eclipse: (k, c, light) => [k.cel('M24 31L11 20L15 36C8 42 5 50 6 58Q18 52 30 57L31 44Z', c),
    k.path('M18 40Q10 46 16 53Q14 46 21 44Z', light, 1.2)],
  // Filamenti staccati
  void: (k, c, light) => [k.cel('M24 30C13 33 8 41 9 47L19 44L30 44Z', c), k.cel('M11 49L17 47L12 59L5 61Z', c, { drop: 2 }),
    k.cel('M19 48L26 46L24 58L19 56Z', c, { drop: 2 }), k.halo(9, 56, 7, '#ff6bd6'), k.disc(9, 56, 1.8, light, 0)],
};

export const setCape = (k, setId) => CAPES[setId](k, colorsOf(null, setId), setLight(setId));
