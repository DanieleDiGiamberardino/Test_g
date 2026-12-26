// Ostacoli di Deserto, Tundra e Ossidiana: stessa griglia 80×80 e stessi colori di tema degli altri
import { shade } from '../bible.js';

export function cactus(k, { c1, c2 }) {
  const skin = [c2, shade(c1, -0.35)];
  return [
    k.cel('M22 40Q12 40 12 28V20Q12 14 18 14Q23 14 23 20V30L30 30V42Z', skin, { w: 2.8 }),
    k.cel('M56 48Q68 48 68 36V30Q68 24 62 24Q57 24 57 30V38L48 38V50Z', skin, { w: 2.8 }),
    k.cel('M29 72V16Q29 6 40 6Q51 6 51 16V72Z', skin, { w: 3, drop: 5 }),
    k.line('M36 14V68M45 16V68M17 20V32M63 30V40', shade(c1, -0.45), 1.8),
    k.line('M27 26h-4M27 48h-4M53 18h4M53 60h4M10 24h-3M70 34h3', '#f4ead0', 1.6),
    k.disc(40, 7, 3.6, '#f472b6', 1.8),
    k.cel('M18 72Q24 64 34 70Q44 66 52 70Q62 66 64 74H18Z', ['#c99a5b', '#8a6133'], { w: 2 }),
  ].join('');
}

export function redrock(k, { c1, c2 }) {
  return [
    k.cel('M8 70L14 44L24 42L26 20L46 14L54 30L66 34L73 70Z', [c2, shade(c1, -0.35)], { w: 3, drop: 6 }),
    k.cel('M26 20L46 14L48 26L30 30Z', [shade(c2, 0.28), c2], { w: 1.8 }),
    k.line('M14 52H70M16 61H71M26 40L52 38', shade(c1, -0.5), 2.4),
    k.line('M46 30l-4 12l6 8', '#14141c', 1.6),
  ].join('');
}

export function snowpine(k, { c1, c2 }) {
  const tier = (d) => k.cel(d, [c2, shade(c1, -0.35)], { w: 3, drop: 5 });
  return [
    k.cel('M35 60H45V74H35Z', ['#6e4a32', '#3a2418'], { w: 2.6 }),
    tier('M10 64L26 44H54L70 64Q55 58 48 66Q40 58 32 66Q24 58 10 64Z'),
    tier('M16 46L30 28H50L64 46Q52 41 46 48Q40 42 34 48Q27 41 16 46Z'),
    tier('M24 30L40 5L56 30Q48 26 44 32Q40 27 36 32Q31 26 24 30Z'),
    k.path('M32 18L40 5L48 18L43 16L40 20L36 16Z', '#f4f9ff', 1.6),
    k.line('M20 47l8-5M52 41l8 5M16 63l9-6M55 57l9 6', '#f4f9ff', 3),
  ].join('');
}

export function glacier(k, { c2 }) {
  const ice = ['#e6f6ff', shade(c2, -0.1)];
  return [
    k.cel('M6 70L16 38L28 48L36 10L50 36L58 24L74 70Z', ice, { w: 3, drop: 7 }),
    k.cel('M36 10L50 36L40 44L30 40Z', ['#ffffff', '#c3e4f6'], { w: 1.8 }),
    k.line('M40 44L36 68M50 36L58 66M16 38L24 68', shade(c2, -0.45), 2),
    k.line('M20 50l4 8M54 34l6 12', '#ffffff', 2.4),
  ].join('');
}

export function spire(k, { c1, c2 }) {
  const rock = [c2, shade(c1, -0.5)];
  return [
    k.cel('M10 72L18 34L24 44L30 72Z', rock, { w: 2.8 }),
    k.cel('M54 72L60 30L66 46L70 72Z', rock, { w: 2.8 }),
    k.cel('M24 74L32 30L40 4L47 24L44 30L56 74Z', rock, { w: 3, drop: 6 }),
    k.line('M40 14L37 34L43 46L38 62', '#fb923c', 2.6),
    k.line('M19 46l3 14M61 44l-2 16', '#c084fc', 2),
  ].join('');
}

export function basalt(k, { c1, c2 }) {
  const column = (x, y, w) => k.cel(`M${x} ${y}L${x + w / 2} ${y - 6}L${x + w} ${y}V70H${x}Z`, [c2, shade(c1, -0.4)], { w: 2.8, drop: 5 })
    + k.path(`M${x} ${y}L${x + w / 2} ${y - 6}L${x + w} ${y}L${x + w / 2} ${y + 6}Z`, shade(c2, 0.22), 1.8);
  return [
    column(12, 44, 20), column(46, 40, 20), column(28, 28, 22),
    k.line('M32 40L30 52L34 66', '#fb923c', 2.4),
    k.line('M8 72Q40 66 74 72', '#14141c', 2),
  ].join('');
}
