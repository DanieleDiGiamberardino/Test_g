// Arredi delle spedizioni: Bauli, Santuari e l'ingresso nel mondo aperto. Griglia 64×64
const WOOD = ['#a9713d', '#5f3b1c'];
const DARK_WOOD = ['#6d2f4a', '#38162a'];
const GOLD = ['#ffe08a', '#b7791f'];
const IRON = ['#9aa6b8', '#4a5568'];
const STONE = ['#c3ccd9', '#5b6577'];

// Cassa bombata; aperta mostra il coperchio ribaltato e il contenuto
function box(k, { open, body, trim }) {
  return [
    open ? k.cel('M12 14Q32 2 52 14L50 30H14Z', body) + k.cel('M18 18H46L45 28H19Z', ['#2a2030', '#151018'], { w: 2 }) : '',
    k.cel('M10 32H54V56Q54 60 50 60H14Q10 60 10 56Z', body),
    open ? k.cel('M12 30Q32 22 52 30L50 36H14Z', GOLD, { w: 2.4 }) + k.spark(24, 24, 3) + k.spark(42, 20, 2.4)
      : k.cel('M10 33Q10 16 32 16Q54 16 54 33Z', body),
    k.cel('M10 40H54V46H10Z', trim, { w: 2.4 }),
    k.cel('M15 33H20V59H15Z', trim, { w: 2 }),
    k.cel('M44 33H49V59H44Z', trim, { w: 2 }),
    open ? '' : k.cel('M27 34H37V48H27Z', GOLD, { w: 2.4 }) + k.disc(32, 40, 2.4, '#14141c', 0),
  ].join('');
}

export const chest = (k, { open } = {}) => box(k, { open: open === 'on', body: WOOD, trim: IRON });
export const treasure = (k, { open } = {}) => k.halo(32, 36, 30, '#facc15') + box(k, { open: open === 'on', body: DARK_WOOD, trim: GOLD });

const RUNES = {
  fury: 'M24 20l6 8-4 2 8 10-2-9 6 2-8-13Z',
  wind: 'M20 24h18q7-1 4-6M20 31h24M22 38h14q7 1 4 6',
  aegis: 'M32 17l11 5q0 13-11 20q-11-7-11-20Z',
};

// Stele su basamento; spenta dopo l'uso
export function shrine(k, { rune, color, used }) {
  const lit = used !== 'on';
  return [
    lit ? k.halo(32, 30, 30, color) : '',
    k.cel('M8 54H56L60 62H4Z', STONE),
    k.cel('M18 54V18L32 4L46 18V54Z', STONE, { drop: 5 }),
    k.line(RUNES[rune], lit ? color : '#4a5264', 3.4),
    k.disc(32, 12, 3.4, lit ? color : '#4a5264', 2),
  ].join('');
}

// Arco della cripta con le porte socchiuse, tinto col colore della spedizione
export function entrance(k, { color = '#94a3b8' } = {}) {
  return [
    k.halo(48, 54, 42, color),
    k.cel('M4 88H92L96 96H0Z', ['#8a93a5', '#3b4252']),
    k.cel('M10 88V38Q12 6 48 4Q84 6 86 38V88H70V42Q68 22 48 21Q28 22 26 42V88Z', STONE, { drop: 5 }),
    k.path('M26 88V42Q28 22 48 21Q68 22 70 42V88Z', '#12101c', 2.5),
    k.cel('M26 88V44L42 34V82Z', ['#4b3a52', '#241a2c'], { w: 2.4 }),
    k.cel('M70 88V44L54 34V82Z', ['#4b3a52', '#241a2c'], { w: 2.4 }),
    k.disc(48, 62, 7, color, 0),
    k.cel('M42 2L48 -4L54 2V16L48 21L42 16Z', GOLD, { w: 2.4 }),
    k.disc(48, 8, 3.6, color, 2),
    k.disc(18, 30, 3.6, color, 2),
    k.disc(78, 30, 3.6, color, 2),
  ].join('');
}

// Torcia da muro e braciere, senza fiamma: quella è animata dal renderer
export const torch = (k) => [
  k.cel('M7 22H21V30L17 36H11L7 30Z', IRON, { w: 2.2, drop: 2 }),
  k.cel('M11.5 14H16.5L16 32H12Z', WOOD, { w: 2, drop: 1.6 }),
  k.cel('M8 9H20L18 17H10Z', IRON, { w: 2.2, drop: 2 }),
].join('');
export const brazier = (k) => [
  k.cel('M14 20L9 36H14L20 22Z', IRON, { w: 2.2, drop: 2 }),
  k.cel('M30 20L35 36H30L24 22Z', IRON, { w: 2.2, drop: 2 }),
  k.cel('M7 10H37Q36 24 22 25Q8 24 7 10Z', IRON, { w: 2.4, drop: 3 }),
  k.cel('M5 6H39V12H5Z', GOLD, { w: 2.2, drop: 2 }),
].join('');
