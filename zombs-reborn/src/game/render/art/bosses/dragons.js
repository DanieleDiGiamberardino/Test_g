// I tre Draghi di Aldemara: stesso scheletro (coda, ali, zampe, collo), sagome diverse per ali, corna, cresta e coda
import { join, taper, BONE } from '../foes/palette.js';
import { tone } from '../mobKit.js';
import { WORLD, fissure } from './bossKit.js';

const PIVOTS = { tail: [18, 41], wingB: [35, 32], legB: [22, 42], torso: [32, 46], legF: [43, 41], head: [42, 37], wingF: [30, 34], pads: [32, 46] };
const POINTS = { crest: [48, 8], head: [52, 13], chest: [27, 41], shoulders: [[17, 20], [56, 14]], back: [14, 34], focus: [67, 21] };

const claws = (k, x, y) => k.solid(`M${x} ${y - 2.6}L${x + 1.8} ${y + 0.4}L${x + 3} ${y - 2.4}L${x + 4.8} ${y + 0.4}L${x + 6} ${y - 2.4}L${x + 8} ${y + 0.4}L${x + 8.4} ${y - 2.800}Z`, BONE, { w: 0.6 });
const scales = (k, mat, list) => list.map(([x, y]) => k.line(`M${x} ${y}Q${x + 1.6} ${y + 1.700} ${x + 3.2} ${y}`, mat[2], 0.8, 0.7));

const hind = (k, mat, dx = 0) => k.at(dx, 0, () => join([
  k.solid('M11.500 41Q18 32.500 27.500 38Q32 45.500 26 50L27 52.500L33 53.500L34 56H16.500L18.500 50Q10.500 47 11.500 41Z', mat), claws(k, 25.500, 56), k.line('M15 40Q19 36 24.500 38.500', mat[0], 0.8, 0.8), scales(k, mat, [[17, 42], [21.500, 43.500], [18.500, 46.500]]),
]));
const fore = (k, mat, dx = 0) => k.at(dx, 0, () => join([
  k.solid('M37 40Q43 34.500 49 39.500L48 48.500L48.500 52.500L54 53.500L55 56H40L42 49Q36 45.500 37 40Z', mat), claws(k, 46.500, 56), k.line('M39.500 39.500Q43 37 47 39', mat[0], 0.8, 0.8), scales(k, mat, [[41, 43], [44, 46.500]]),
]));

const body = (k, c, belly) => join([
  hind(k, c.d, 8), fore(k, c.d, 6),
  k.solid('M11 42C11 31 23 27.500 35 29C47 30 53 37 50 45C46.500 52.500 32 53.500 23 52C14.500 50.500 11 48 11 42Z', c.m), k.solid('M38 30.500Q51 33 50 44Q46 52.500 33 52.800Q42.500 43 38 30.500Z', belly, { w: 0.8 }), k.line('M42.500 36L49.500 36.500M43 40.500L50 41M41 45L48.500 46M37.500 49L45 50', belly[2], 0.9, 0.8),
  scales(k, c.m, [[18, 36], [23, 34], [28, 36.500], [33, 34.500], [24, 40], [30, 41], [35, 40], [28, 46], [33, 47]]), k.line('M15 36Q22 30.500 33 31', c.m[0], 0.9, 0.8),
]);

// Collo e testa; `extra`: corna, cresta e fiato di ogni Drago
const neck = (k, c, belly, back, front) => join([
  back,
  k.solid('M32.500 40C33 30 39 26.500 42 17L53 21C52.500 29 53 36 47 43.500Z', c.m), k.solid('M44.500 42.500C48 34 46 28 48.500 20L53 21C52.500 29 53 36 47 43.500Z', belly, { w: 0.7 }), k.line('M47 27L52.500 28M47 31.500L52 33M46.500 36L50.500 37.500', belly[2], 0.8, 0.8), scales(k, c.m, [[39, 27], [41.500, 31], [37, 34], [41, 37]]),
  k.solid('M46 20.500L63.500 21.500L59.500 26.500L50 27.500L45.500 25Z', c.d), k.flat('M49 21L64 21.500L60 24.500L50 24Z', '#3d0a12'),
  k.solid('M40.500 15C41 7 49.500 4.500 56 8.500L66.500 14.500Q69.500 17.500 67 20.500L54.500 21.500L49.500 24.500Q41 23.500 40.500 15Z', c.m), k.solid(taper(43.500, 19, 48, 21.500, 3.200, 2.400), c.m, { w: 0.7 }),
  k.flat('M53.500 21.200L54.800 24.500L56.300 21.200ZM57.500 21L58.700 23.500L60 20.900ZM61.500 20.800L62.800 24L64.500 20.700ZM51.500 26.500L52.700 24L54 26.300ZM56 26.200L57 23.800L58.200 26Z', '#fff6dc'), k.solid('M46.500 10Q52 6.500 58.500 12.500L55 13.500Q50 11 46.500 13Z', c.d, { w: 0.7 }),
  k.glare('M49.500 13.800L57.500 15.300L53 17.500Z', 53.500, 15.300, c.light, 6), k.line('M53.300 14.200L53.600 16.800', '#160a08', 0.9), k.line('M62.500 13.800L65 15.500', c.m[2], 1.100), k.line('M57 10.500L63 13.500', c.m[0], 0.8, 0.8),
  front,
]);

const tail = (k, c, tip) => join([
  k.solid('M25 36C17 37 9 38 6.500 33.500C4.500 29 7.500 25 11.500 25.500L10.500 21.500C3 21 -2 27 -0.500 34C1.500 45 13 48 25 48Z', c.m), k.line('M2 30Q3 39 12 42.500', c.m[2], 0.9, 0.6), scales(k, c.m, [[3, 35], [7, 39], [12.500, 40.500], [17.500, 42]]), k.line('M1 31Q1.500 26 6 23.500', c.m[0], 0.8, 0.8), tip,
]);

// Ala: membrana, poi dita e bordo. `d` la sagoma, `bones` le dita dal polso
const wing = (k, d, bones, membrane, bone, folds) => join([k.solid(d, membrane), k.line(folds, membrane[2], 0.9, 0.7), k.trim(bones, bone, 1.700)]);
const rig = (c, parts) => ({ rig: 'dragon', size: WORLD, peak: -5, focusOn: 'head', waist: [32, 48], light: c.light, pivots: PIVOTS, points: POINTS, parts });

const SAND = ['#fff0c4', '#dba75c', '#75481c'];

// Dune: ali di pipistrello lacerate, corna ricurve all'indietro, sonaglio a ventaglio
export const duneDragon = (c) => {
  const belly = c.isVoid ? c.a : SAND;
  const skin = c.isVoid ? c.m : ['#e58a4a', '#a13f16', '#451405'];
  const membrane = (dark) => (dark ? [skin[1], skin[2], '#1c0702'] : skin);
  const sail = 'M31 36L25 9L20.500 0.500L18.500 10L8 3.500L11 14L-4 11L5 21.500L1 24L9 27.500L2 34L15 33L19 39Z';
  const bones = 'M31 35L24.500 9L20.500 1M24.500 9L8.500 4M24.500 9L-3 11.500M24.500 9L3 33.500';
  const folds = 'M27 28L20 15M25 32L13 19M23 35L10 28';
  const horn = 'M45 12Q36 13 27 4Q31 15 42 18ZM48 8Q42 7 37 -1Q38 9 46 13Z';
  return rig(c, {
    tail: (k) => tail(k, c, join([k.solid('M10 26L1 18L6 18.500L4.500 10L11 15.500L15 9L16.500 17L22 15.500L15 26Z', c.a), k.line('M11 24L6.500 14M12.500 24L14.500 12M13.500 24.500L19 18', c.a[2], 0.8)])),
    wingB: (k) => k.at(9, -3, () => wing(k, sail, bones, membrane(true), c.d, folds)), wingF: (k) => wing(k, sail, bones, membrane(false), c.m, folds),
    legB: (k) => hind(k, c.m), legF: (k) => fore(k, c.m), torso: (k) => join([k.solid('M17 33L20 25L24 31L28 24L32 30.500L36 25L39 32Z', c.a, { w: 0.8 }), body(k, c, belly)]),
    head: (k) => neck(k, c, belly, k.solid('M36 30L29 28L35 25.500L31 21L39 21Z', c.a, { w: 0.8 }), join([k.solid(horn, BONE), k.line('M34 10L33 13M38 13.500L37.500 16M41 4.500L43 7', BONE[2], 0.8), k.solid(taper(47, 26.500, 44, 32, 1.500, 0.4), BONE, { w: 0.7 }), k.glow(67, 21, 9, c.isVoid ? c.light : '#ff9a3a', 0.6)])),
    wound: fissure(33, 41, c.light, 'M33 41L27 38L21 40M33 41L38 45L37 50M33 41L35 34L30 31'),
  });
};

const CRYSTAL = ['#ffffff', '#a4dcf6', '#3f7fae'];

// Gelo: ali di lame di cristallo, cresta alta di schegge, coda a lancia
export const frostDragon = (c) => {
  const belly = c.isVoid ? c.a : ['#ffffff', '#c6dff0', '#6d92b0'];
  const shard = (k, list, mat) => list.map(([x, y, tx, ty, w]) => join([k.solid(taper(x, y, tx, ty, w, 0.3), mat, { w: 0.9 }), k.line(`M${x} ${y}L${x + (tx - x) * 0.85} ${y + (ty - y) * 0.85}`, mat[0], 0.6, 0.9)]));
  const blades = [[24, 31, -4, 32, 3], [24, 29, -5, 21, 3.400], [25, 27, 0, 8, 3.800], [26, 25, 10, -1, 4], [28, 26, 22, -2, 3.800]];
  const ice = c.isVoid ? ['#e4e0ff', '#7f74e2', '#2a2280'] : CRYSTAL;
  const dim = c.isVoid ? c.d : ['#9ccbea', '#4b83b4', '#1f4468'];
  return rig(c, {
    tail: (k) => tail(k, c, shard(k, [[11, 25, -1, 14, 2.800], [12, 24, 9, 9, 3], [13, 25, 19, 15, 2.600]], ice)),
    wingB: (k) => k.at(9, -2, () => join([shard(k, blades, dim), k.solid(taper(31, 35, 25, 25, 3.200, 3), c.d)])), wingF: (k) => join([shard(k, blades, ice), k.solid(taper(31, 36, 25, 26, 3.600, 3.400), c.m), k.gem(25.500, 27, 2.200, ice)]),
    legB: (k) => join([hind(k, c.m), shard(k, [[14, 41, 8, 35, 1.800]], ice)]), legF: (k) => join([fore(k, c.m), shard(k, [[40, 39, 35, 34, 1.600]], ice)]), torso: (k) => join([shard(k, [[18, 32, 15, 23, 2.200], [24, 31, 22, 19, 2.600], [30, 31, 31, 20, 2.400]], ice), body(k, c, belly)]),
    head: (k) => neck(k, c, belly, join(shard(k, [[36, 31, 27, 28, 2], [38, 26, 29, 19, 2.400], [41, 20, 32, 9, 2.600]], ice)), join([shard(k, [[44, 12, 34, 1, 2.600], [48, 9, 44, -2, 2.600], [52, 8, 54, -1, 2]], ice), shard(k, [[49, 26, 46.500, 32, 1.300], [52.500, 27, 52, 32, 1.100]], ice), k.glow(68, 21, 10, c.isVoid ? c.light : '#7dd3fc', 0.6), k.gem(70.500, 17, 1.300, ice), k.gem(72, 24, 1, ice)])),
    wound: fissure(33, 41, '#aeeaff', 'M33 41L28 36L22 37M33 41L30 47L24 48M33 41L39 39L42 34'),
  });
};

const GLASS = ['#8b76a3', '#30233f', '#0d0814'];

// Ossidiana: ali pesanti a uncini, corna d'ariete in avanti, vene di lava, mazza alla coda
export const obsidianDragon = (c) => {
  const belly = c.isVoid ? c.a : ['#8d7a9c', '#4e3d5e', '#1f1529'];
  const hot = c.isVoid ? c.light : '#ff8f2e';
  const plate = c.isVoid ? c.d : GLASS;
  const skin = c.isVoid ? c.m : tone('#6d2a63');
  const vane = 'M32 37L29 13L31 4L21 9L12 -1L11 10L-1 4L2 15L-9 19L0 25L-7 36L7 33L12 41L21 36Z';
  const bones = 'M32 36L28 12L30.500 5M28 12L12 0M28 12L-8 19M28 12L-6 35M28 12L12.500 39.500';
  const cracks = 'M24 17L15 11M20 20L6 20M21 24L8 30M23 27L15 35';
  const vane2 = (k, mat, edge) => join([k.solid(vane, mat), k.vein(cracks, hot, 0.7), k.trim(bones, edge, 2)]);
  return rig(c, {
    tail: (k) => tail(k, c, join([...[[1, 16], [7, 9], [16, 11], [20, 19], [15, 28]].map(([x, y]) => k.solid(taper(10.500, 20, x, y, 2.800, 0.4), plate, { w: 0.9 })), k.ball(10.500, 20, 5, plate, 0.9), k.vein('M7.500 18L10.500 20.500L9.500 23M10.500 20.500L14 18.500', hot, 0.8)])),
    wingB: (k) => k.at(8, -3, () => vane2(k, [skin[1], skin[2], '#0e0510'], c.d)), wingF: (k) => join([vane2(k, skin, plate), k.solid('M26 14L31 -1L33 13Z', plate, { w: 0.9 })]),
    legB: (k) => join([hind(k, c.m), k.solid('M13 40L18 34.500L25 36.500L22 41Z', plate, { w: 0.9 }), k.vein('M19 43L22 46L21 49.500', hot, 0.8)]), legF: (k) => join([fore(k, c.m), k.solid('M38 39L43.500 34L49 38.500L44 42Z', plate, { w: 0.9 }), k.vein('M44 44L46 47.500', hot, 0.8)]),
    torso: (k) => join([body(k, c, belly), k.solid('M13 36L16 27L22 31L27 24.500L32 30L38 26L41 32L34 35L26 33.500L19 36.500Z', plate), k.glow(33, 42, 11, hot, 0.5), k.vein('M22 40L27 42.500L25 47L30 49M36 34L38 39L35 43', hot, 0.9)]),
    head: (k) => neck(k, c, belly, k.solid('M34 34L27 33L33 28.500L28 23.500L36 22.500L35 16L42 18Z', plate), join([
      k.solid('M43 13Q32 13 30 3Q29 -2 35 -1Q34.500 7 47 7.500Z', plate), k.solid('M49 9Q48 0 57 -1.500Q64 -1 63 5Q58 1.500 55 5.500L54 10Z', plate), k.line('M33 3L36 2.500M35 7.500L38 5.500M54 1L55.500 3.500M59 0.500L59 3', hot, 0.7), k.vein('M44 18L48 19.500M50 10L54 11.500', hot, 0.7), k.solid(taper(49, 26, 47, 32, 1.800, 0.4), plate, { w: 0.8 }), k.glow(67, 21, 10, hot, 0.7), k.line('M50 23.500L61 23.500', hot, 1),
    ])),
    wound: fissure(33, 41, '#ffc24a', 'M33 41L27 37L19 39M33 41L31 47L36 50M33 41L40 37L43 31M27 37L25 32'),
  });
};
