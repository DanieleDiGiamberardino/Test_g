// Stazioni del Campo Base su griglia 96×88, terra in y = 68. `lv` 1..5: ogni livello aggiunge dettagli, 3 e 5 cambiano
// l'aspetto. Fiamme, scintille e cristallo si animano nel renderer e restano negli stessi punti
import { join, poly, taper, DARK_LEATHER, LEATHER } from '../foes/palette.js';
import { round, tone, GOLD, IRON, STEEL } from '../mobKit.js';

const STONE = ['#c6cedb', '#7e889b', '#383f4f'];
const DARK_STONE = ['#8f98aa', '#555e70', '#262b38'];
const SANDSTONE = ['#ffe6b0', '#cf9c52', '#6a431a'];
const WOOD = ['#d0965c', '#8b5a30', '#432712'];
const DARK_WOOD = ['#96683f', '#5a3a20', '#29180b'];
const FIRE = ['#fff3bd', '#ff932e', '#a8330a'];
const RED = ['#e6705f', '#a32c2b', '#460d14'];
const VIOLET = ['#eed8ff', '#a45be6', '#42157d'];
const DEEP = ['#8a63d2', '#4a2a8c', '#1e0e46'];
const PAPER = ['#fffaea', '#e6d8b4', '#94805a'];

const banner = (k, x) => join([
  k.solid(taper(x + 1.5, 69, x + 1.500, 13, 1.500, 1.300), DARK_WOOD), k.ball(x + 1.500, 11.500, 2.800, GOLD), k.solid(`M${x + 3} 15Q${x + 10} 17.500 ${x + 18} 15L${x + 15} 25L${x + 18} 36Q${x + 10} 33 ${x + 3} 35Z`, RED), k.line(`M${x + 6} 18V32`, RED[2], 1, 0.6), k.trim(`M${x + 3.500} 33.500Q${x + 10} 31.500 ${x + 17} 34`, GOLD, 0.900), k.gem(x + 10, 25, 3, GOLD),
]);
const brazier = (k, x) => join([
  k.solid(`M${x - 2} 50H${x + 2}L${x + 3} 68H${x - 3}Z`, IRON), k.solid(`M${x - 8} 67H${x + 8}L${x + 9} 72H${x - 9}Z`, IRON), k.glow(x, 39, 14, '#ff8a1f', 0.7), k.solid(`M${x - 6} 45Q${x - 7} 37 ${x - 2} 34Q${x - 1} 37 ${x + 1} 29Q${x + 8} 37 ${x + 6} 45Z`, FIRE, { w: 0.9 }), k.solid(`M${x - 9.500} 43.500Q${x} 46.500 ${x + 9.500} 43.500L${x + 5} 52H${x - 5}Z`, GOLD), k.line(`M${x - 6} 47.500Q${x} 49.500 ${x + 6} 47.500`, GOLD[2], 1),
]);
const rock = (k, x, y, r) => join([k.solid(`M${x - r} ${y}Q${x - r} ${y - r} ${x - r * 0.2} ${y - r}Q${x + r} ${y - r * 0.8} ${x + r} ${y}Q${x + r * 0.5} ${y + r * 0.8} ${x - r * 0.4} ${y + r * 0.7}Z`, STONE), k.line(`M${x - r * 0.1} ${y - r * 0.4}L${x + r * 0.35} ${y + r * 0.1}`, STONE[2], 0.8, 0.6)]);
const log = (k, x1, y1, x2, y2, r = 2.8) => join([k.solid(taper(x1, y1, x2, y2, r, r), WOOD), k.line(`M${x1 + (x2 - x1) * 0.25} ${y1 + (y2 - y1) * 0.25}L${x1 + (x2 - x1) * 0.7} ${y1 + (y2 - y1) * 0.7}`, WOOD[2], 0.9, 0.7), k.dot(x2, y2, r * 0.75, WOOD[0]), k.dot(x2, y2, r * 0.3, WOOD[2])]);
const gem = (k, x, y, s) => join([k.glow(x, y, s * 2.200, '#c084fc', 0.6), k.solid(poly([[x, y - s * 1.6], [x + s, y - s * 0.1], [x, y + s * 1.2], [x - s, y - s * 0.1]]), VIOLET, { w: 0.9 }), k.line(`M${x} ${y - s * 1.4}V${y + s}M${x - s * 0.8} ${y - s * 0.1}H${x + s * 0.8}`, '#ffffff', 0.7, 0.6)]);

export function fire(k, { lv }) {
  return join([
    lv >= 3 && [banner(k, 6), banner(k, 72)],
    k.glow(48, 58, lv >= 5 ? 42 : 34, '#ff8a1f', 0.6),
    ...[[30, 64], [38, 59], [48, 57], [58, 59], [66, 64]].map(([x, y]) => rock(k, x, y, 6)),
    // Treppiede col paiolo
    lv >= 2 && [k.solid(taper(27, 67, 47, 22, 1.700, 1.400), DARK_WOOD), k.solid(taper(69, 67, 49, 22, 1.700, 1.400), DARK_WOOD), k.trim('M48 24V38', IRON, 1), k.solid('M41 37.500Q48 35.500 55 37.500Q58 47 52 50H44Q38 47 41 37.500Z', IRON), k.trim('M40.500 38Q48 40.500 55.500 38', lv >= 4 ? GOLD : IRON, 1.500), k.ball(48, 21.500, 3, IRON), k.trim('M45 24.500L51 22.500M45 22.500L51 24.500', LEATHER, 1.100)],
    log(k, 32, 63, 63, 70.500), log(k, 64, 63, 33, 70.500), k.solid(round(48, 63.500, 13, 4.800), FIRE, { w: 0 }), k.dot(42, 63.500, 1.400, '#fff3bd'), k.dot(53, 64.500, 1.700, '#fff3bd'),
    ...[[30, 69], [40, 74], [56, 74], [66, 69]].map(([x, y]) => rock(k, x, y, 6.500)),
    lv >= 4 && [log(k, 9, 74.500, 24, 71, 2.600), log(k, 12, 79, 28, 75.500, 2.600), log(k, 14, 69.500, 26, 66.500, 2.500)],
    lv >= 5 && [brazier(k, 16), brazier(k, 80)],
  ]);
}

export function forge(k, { lv }) {
  const anvil = lv >= 5 ? STEEL : IRON;
  return join([
    lv >= 4 ? [k.solid('M16 4H32L34 24H14Z', STONE), k.line('M15.500 12H33M24 4V12M20 12V20M28 12V20', STONE[2], 1, 0.7), k.solid('M12.500 0H35.500V6H12.500Z', IRON), k.trim('M13 5.500H35', GOLD, 1)] : [k.solid('M18 12H30L31 24H17Z', STONE), k.solid('M16 9.500H32V14H16Z', IRON)],
    k.solid('M5 68V35Q7 18 25 18Q43 18 45 35V68Z', STONE), k.line('M7 32Q12 33 15 31M6 41H13M5.500 50H12M5.500 59H12M37 41H44.500M38 50H44.500M38 59H44.500M14 24L17 29M25 19V28M36 24L33 29M9 41V50M41 41V50M8 59V67M42 59V67', STONE[2], 1.100, 0.7),
    k.solid('M12.500 67V46Q12.500 34 25 34Q37.500 34 37.500 46V67Z', DARK_STONE), k.solid('M15.500 67V47Q15.500 37.500 25 37.500Q34.500 37.500 34.500 47V67Z', ['#5c1f10', '#260a06', '#0d0303']),
    k.glow(25, 57, 16, '#ff8a1f', 0.8), k.solid('M17 66Q15.500 57 21 51Q22 55 26 46Q34.500 56 33 66Z', FIRE, { w: 0.8 }), k.solid('M21.500 66Q21 60 25 56Q29 60 28.500 66Z', ['#ffffff', '#fff0a8', '#ffb23e'], { w: 0 }), k.solid('M13 66H37.500V69.500H13Z', IRON), k.line('M18 66.500V69M25 66.500V69M32 66.500V69', IRON[2], 1),
    // Incudine sul ceppo
    k.solid('M54 60H74L77 76H51Z', WOOD), k.trim('M52.500 66H75.500', IRON, 1.700), k.line('M58 69L57 75M65 69V75M71 69L72 75', WOOD[2], 1, 0.7),
    k.solid('M45.500 46Q50 45 56 45.500H76Q83 45.500 85.500 49.500Q77 52 72 55L71 60.500H56L55 55Q47.500 53 45.500 46Z', anvil), k.line('M56 47H76', anvil[0], 1.200, 0.9), k.line('M57 55H70', anvil[2], 1.100),
    lv >= 5 && [k.glow(64, 50, 14, '#ff8a1f', 0.5), k.rune('M57 50L60.500 53L64 49.500L67.500 53L71 50', '#ffb347', 1.100)],
    lv >= 2 && [k.solid(taper(64, 45, 77, 31, 1.500, 1.400), WOOD), k.solid('M71 23L80 15.500L91 27.500L82 35Z', STEEL), k.trim('M74.500 26.500L84 31.500', GOLD, 1)],
    lv >= 3 && [k.solid('M79 57Q87 54.500 95 57L94 76H80Z', WOOD), k.trim('M79.500 61.500Q87 63.500 94.500 61.500M80 71.500Q87 73.500 94 71.500', IRON, 1.500), k.solid(taper(87, 57, 84.500, 41, 1.900, 1.500), STEEL), k.solid('M79 40L90.500 38.500L90.800 41L79.300 42.500Z', GOLD, { w: 0.8 }), k.solid(taper(84.500, 38, 84, 34.500, 1.100, 1.200), DARK_LEATHER, { w: 0.8 })],
    lv >= 4 && [k.trim('M45 16H64', IRON, 2), k.trim('M50 17V29M59 17V25', IRON, 0.900), k.solid('M46.500 29H53.500L52.500 38.500H47.500Z', STEEL), k.solid('M55.500 25H62.500L59 38Z', STEEL)],
  ]);
}

export function board(k, { lv }) {
  const sheets = [[20, 30], [38, 34], [56, 29], [28, 48], [50, 49]].slice(0, Math.min(lv + 1, 5));
  const roof = lv >= 5 ? GOLD : ['#d07a58', '#933f2b', '#451512'];
  return join([
    k.solid('M13.5 26H21.500L22.500 76H12.500Z', DARK_WOOD), k.solid('M74.500 26H82.500L83.500 76H73.500Z', DARK_WOOD), rock(k, 12, 75, 4), rock(k, 85, 75, 4),
    k.solid('M11 22H85V64.500H11Z', WOOD), k.solid('M16.500 27H79.500V59.500H16.500Z', DARK_WOOD), k.line('M17 35H79M17 43H79M17 51H79', DARK_WOOD[2], 1, 0.7), ...[[13.700, 24.500], [82.300, 24.500], [13.700, 62], [82.300, 62]].map(([x, y]) => k.ball(x, y, 1.500, lv >= 3 ? GOLD : IRON, 0.7)),
    ...sheets.map(([x, y], i) => join([k.solid(`M${x} ${y}L${x + 15} ${y + 0.500}L${x + 14} ${y + 13}Q${x + 7} ${y + 12} ${x} ${y + 14}Z`, PAPER, { w: 0.9 }), i % 2 ? k.solid(round(x + 7, y + 8, 2.600), RED, { w: 0.6 }) : k.line(`M${x + 3} ${y + 5}H${x + 12}M${x + 3} ${y + 7.500}H${x + 10}M${x + 3} ${y + 10}H${x + 11}`, '#6b5836', 0.900, 0.8), k.ball(x + 7.500, y + 1, 1.800, i % 2 ? GOLD : RED, 0.6)])),
    lv >= 3 ? [
      k.solid('M2.500 25L48 0L93.500 25L87 29L48 9.500L9 29Z', roof), k.line('M17 17.500L22 22M31 10L35.500 15M65 10L60.500 15M79 17.500L74 22', roof[2], 1.200, 0.8), k.solid(round(48, 17, 5.500), GOLD), k.gem(48, 17, 2.700, lv >= 5 ? VIOLET : RED),
    ] : [k.solid('M8 17.500H88L90 24.500H6Z', WOOD), k.line('M28 18L27.500 24M48 18V24M68 18L68.500 24', WOOD[2], 1, 0.7)],
    lv >= 5 && [8, 88].map((x) => join([k.trim(`M${x} 26V34`, IRON, 1), k.glow(x, 40, 11, '#ffdf6b', 0.75), k.solid(`M${x - 4} 34H${x + 4}L${x + 5} 45H${x - 5}Z`, GOLD, { w: 0.9 }), k.dot(x, 40, 2.700, '#fff7cf')])),
  ]);
}

const pillar = (k, x) => join([k.solid(`M${x - 5} 34H${x + 5}L${x + 6} 70H${x - 6}Z`, STONE), k.rune(`M${x} 42L${x - 2} 46L${x + 2} 50L${x} 54`, '#d9a8ff'), k.solid(`M${x - 8} 29.500H${x + 8}L${x + 6} 35.500H${x - 6}Z`, GOLD), k.solid(`M${x - 7} 68H${x + 7}L${x + 9} 75H${x - 9}Z`, GOLD), gem(k, x, 20, 5.800)]);
export function altar(k, { lv }) {
  return join([
    lv >= 5 && [pillar(k, 12), pillar(k, 84)],
    // Gradoni
    k.solid('M18 67Q48 58 78 67V76Q48 85 18 76Z', DEEP), k.trim('M18.500 69Q48 78 77.500 69', GOLD, 1),
    k.solid('M30 50H66L71 68.500Q48 75 25 68.500Z', STONE), k.line('M36 53L33 69M60 53L63 69M29 61Q32 62 34 62M62 62L68 61', STONE[2], 1, 0.7),
    k.solid('M22.500 42Q48 34 73.500 42V49.500Q48 58 22.500 49.500Z', STONE), k.trim('M23.500 49.500Q48 57 72.500 49.500', GOLD, 1.100), k.solid(round(48, 43, 18, 5.300), ['#6d3aa8', '#331152', '#14042a'], { w: 0.9 }), k.glow(48, 43, 17, '#c084fc', 0.85), k.line('M36 43Q48 47 60 43', '#f0d9ff', 0.900, 0.7),
    k.solid('M37 53.500Q48 56 59 53.500L60 67Q48 71 36 67Z', DEEP), k.gem(48, 61.500, 4.300, GOLD),
    lv >= 2 && [20, 76].map((x) => join([k.solid(`M${x - 4.500} 60.500H${x + 4.500}L${x + 3} 64H${x - 3}Z`, GOLD, { w: 0.9 }), k.solid(`M${x - 2.800} 48Q${x} 46.500 ${x + 2.800} 48V61H${x - 2.800}Z`, PAPER, { w: 0.9 }), k.line(`M${x + 1.500} 48.500V53`, PAPER[2], 0.900, 0.6), k.glow(x, 43, 8, '#ffdf6b', 0.75), k.solid(`M${x - 2.300} 47Q${x - 2.300} 42.500 ${x} 38.500Q${x + 2.500} 42.500 ${x + 2.300} 47Z`, FIRE, { w: 0.6 })])),
    lv >= 3 && [gem(k, 24, 27, 4.800), gem(k, 72, 27, 4.800)],
    lv >= 4 && k.rune('M28 46L31.500 48M68 46L64.500 48M40 72L48 74L56 72M34 73L30 71.500M62 73L66 71.500', '#f0abfc', 1.200),
  ]);
}

// Il cristallo fluttua: sprite a parte, mosso dal renderer
export function crystal(k, { lv }) {
  const mat = lv >= 5 ? ['#fff8d6', '#e8ac33', '#7d4c0c'] : VIOLET;
  return join([k.glow(16, 20, 16, lv >= 5 ? '#ffdf6b' : '#c084fc', 0.7), k.solid('M16 3L25 16L16 36L7 16Z', mat), k.flat('M16 3L12.500 16L16 36L7 16Z', '#ffffff', 0.35), k.line('M7 16H12.500L16 18L19.500 16H25M12.500 16L16 3L19.500 16L16 36L12.500 16', '#ffffff', 0.700, 0.7), k.dot(12, 12, 1, '#ffffff')]);
}

const coin = (k, x, y) => join([k.solid(round(x, y, 4.800, 2.700), GOLD, { w: 0.8 }), k.line(`M${x - 2.500} ${y - 0.300}H${x + 2}`, GOLD[2], 0.800, 0.7)]);
export function stash(k, { lv }) {
  const trim = lv >= 3 ? GOLD : IRON;
  const plank = lv >= 5 ? DEEP : WOOD;
  return join([
    lv >= 5 && k.glow(48, 52, 40, '#ffdf6b', 0.55),
    lv >= 3 && [coin(k, 78, 72), coin(k, 17, 72)],
    k.solid('M24 48H72L71 74.500H25Z', plank), k.line('M26 57H70M26 65.500H70', plank[2], 1.100, 0.7),
    k.solid('M23 48.500Q23 29.500 48 29.500Q73 29.500 73 48.500Z', plank), k.line('M27 40Q48 35.500 69 40', plank[2], 1.100, 0.7), k.line('M31 33.500Q40 30.800 50 31.500', plank[0], 1.200, 0.8),
    k.solid('M30.500 33Q33.500 31 37.500 30.500V74.500H31Z', trim), k.solid('M58.500 30.500Q62.500 31 65.500 33L65 74.500H58.500Z', trim), ...[36, 57, 69].flatMap((y) => [34, 62].map((x) => k.dot(x, y, 1, trim[0]))),
    k.solid('M21.500 45.500H74.500V52H21.500Z', trim), k.line('M23 47H73', trim[0], 0.900, 0.8), k.solid('M23.500 71.500H32L30 77H24.500ZM64 71.500H72.500L71.500 77H66Z', trim, { w: 0.9 }),
    k.solid('M41.500 44.500H54.500V58Q48 63.500 41.500 58Z', GOLD), k.dot(48, 51.500, 2, '#1c0f06'), k.solid('M47.200 52H48.800L49.500 57H46.500Z', ['#1c0f06', '#1c0f06', '#1c0f06'], { w: 0, rim: 0, core: 0 }),
    lv >= 3 && [coin(k, 20, 76), coin(k, 26, 79), coin(k, 75, 77)],
    lv >= 5 && [k.glow(48, 38, 9, '#7dd3fc', 0.6), k.gem(48, 38.500, 5, ['#f0fbff', '#5cc4f2', '#175a86']), k.trim('M42.500 38.500L48 31L53.500 38.500L48 46Z', GOLD, 0.900), coin(k, 81, 75.500), coin(k, 14, 77), k.gem(71, 78.500, 2.200, VIOLET), k.gem(30.500, 80, 2, RED)],
  ]);
}

// Portale ad arco: il vortice si anima nel renderer, dentro l'apertura (centro 48, 44)
export function portal(k, { lv = 1, glow = '#c084fc', warm }) {
  const stone = warm ? SANDSTONE : STONE;
  const foot = warm ? SANDSTONE : DARK_STONE;
  const light = tone(glow, 0.5);
  return join([
    warm && k.glow(48, 42, 47, '#ffc23d', 0.5),
    k.solid('M27 75V44Q27 16 48 16Q69 16 69 44V75Z', warm ? ['#c77f1f', '#7a4305', '#331a02'] : ['#4a34a0', '#1d1145', '#090420'], { w: 0 }), k.glow(48, 46, 26, warm ? '#ffd76a' : '#7c5cff', warm ? 0.8 : 0.45),
    k.solid('M15 74V42Q16 5.500 48 5.500Q80 5.500 81 42V74H68.500V44Q68.500 18.500 48 18.500Q27.500 18.500 27.500 44V74Z', stone),
    k.line('M16 64H27M16 53.500H27M16.500 42H27.500M19.500 30L30 34M27 17.500L35 25M69 64H80M69 53.500H80M68.500 42H79.500M76.500 30L66 34M69 17.500L61 25M39 8L42 19M57 8L54 19', stone[2], 1.300, 0.8), k.line('M28.300 70V44Q28.500 19.500 48 19.300Q67.500 19.500 67.700 44V70', glow, 1, 0.55),
    k.solid('M10 70Q21 67.500 33.500 70L35 78H8.500Z', foot), k.solid('M62.500 70Q75 67.500 86 70L87.500 78H61Z', foot), k.trim('M10.500 71.500H33M63 71.500H85.500', GOLD, 1),
    k.solid('M41 2.500H55L52 21H44Z', GOLD), k.glow(48, 11, 6, glow, 0.7), k.gem(48, 11, 3.200, light),
    lv >= 2 && [21.500, 74.500].map((x) => k.rune(`M${x} 55.500L${x - 2} 58.500L${x + 2} 60.500L${x} 63`, glow, 0.900)),
    lv >= 3 && [[21.500, 47.500], [74.500, 47.500], [24.500, 27], [71.500, 27], [21.500, 69], [74.500, 69]].map(([x, y]) => join([k.glow(x, y, 7, glow, 0.6), k.gem(x, y, 2.700, light)])),
    lv >= 4 && k.trim('M15.500 42Q16.500 6 48 6Q79.500 6 80.500 42', GOLD, 1),
    lv >= 5 && [[9, 28], [87, 28], [48, -1.500]].map(([x, y]) => gem(k, x, y, 4.800)),
  ]);
}
