// I tre Draghi di Aldemara, disegnati da zero sulla griglia 64×64 (sguardo a destra): stesso corpo,
// ali, cresta e respiro diversi per elemento
export const DRAGON_POINTS = { shoulders: [[22, 29], [40, 29]], chest: [34, 42], head: [50, 14], back: [16, 36] };

// `membrane`: colori dell'ala; `rim`: bordo interno acceso
function wing(k, d, membrane, rim, bone) {
  return [k.cel(d, membrane, { w: 2.4, drop: 5 }), k.line(bone, '#14141c', 2), k.line(bone, rim, 0.9)].join('');
}

function body(k, skin, belly) {
  return [
    // Coda, zampe posteriori, tronco, collo
    k.line('M20 46Q4 50 2 40Q1 31 9 30', '#14141c', 9),
    k.line('M20 46Q4 50 2 40Q1 31 9 30', skin[0], 5),
    k.cel('M17 46Q15 58 12 61H27Q26 54 29 50Z', [skin[1], '#1a1014']),
    k.cel('M14 42C14 29 28 28 37 32C48 36 48 53 36 56C24 59 14 53 14 42Z', skin, { drop: 6 }),
    k.cel('M33 36C43 36 47 50 37 55Q28 56 30 47Z', belly, { w: 1.6 }),
    k.line('M33 42h9M32 47h11M32 52h8', '#14141c', 1),
    k.cel('M36 38C38 28 40 22 43 17L53 20C50 27 49 33 46 42Z', skin),
    k.cel('M37 47Q39 56 36 61H49Q45 55 46 46Z', skin),
    k.path('M38 61l2 3 2-3 2 3 2-3 2 3 1-3ZM14 61l2 3 2-3 2 3 2-3 2 3 1-3Z', '#f4ead0', 0.9),
  ].join('');
}

function head(k, skin, eye) {
  return [
    // Mascella, muso e occhio
    k.cel('M47 22L62 24L57 28L47 27Z', [skin[1], '#1a1014'], { w: 2 }),
    k.cel('M41 14C43 7 52 6 56 11L65 17L63 22L50 22Q43 22 41 14Z', skin, { w: 2.6 }),
    k.path('M52 22l1.500 3 2-3 1.500 3 2-3 1.500 2.500 1.500-2.500Z', '#fdf6e3', 0.8),
    k.path('M48 12L55 14L51 17L48 15Z', eye, 1),
    k.disc(61, 17.500, 1, '#14141c', 0),
  ].join('');
}

// Sabbia e braci: ali da pipistrello lacerate, corna curve all'indietro, ventaglio alla coda
export function duneDragon(k, [scale, dark], ember) {
  const skin = [scale, dark];
  return [
    wing(k, 'M30 33L22 2L14 12L5 9L8 22L1 29L15 30L20 39Z', ['#a8431c', '#5a1d08'], ember, 'M30 33L22 3M28 30L6 10M25 33L3 28'),
    body(k, skin, ['#f3d08a', '#b98a45']),
    k.cel('M9 30L2 22L12 24L14 16L16 29Z', [ember, '#a8431c'], { w: 1.8 }),
    wing(k, 'M34 35L40 4L32 15L24 13L27 25L19 33L31 36Z', ['#d9622a', '#83300f'], ember, 'M34 35L40 5M32 33L25 14M31 35L21 33'),
    k.path('M42 12Q34 8 31 0Q40 2 47 9ZM47 9Q44 3 45 -3Q52 2 52 9Z', '#f4ead0', 1.8),
    head(k, skin, ember),
    k.halo(63, 25, 6, '#ff8a1f'),
    k.line('M18 33l4-5 3 6 4-5 3 6', ember, 2),
  ].join('');
}

// Ghiaccio: ali a lame di cristallo, cresta di schegge, soffio di brina
export function frostDragon(k, [scale, dark], glow) {
  const skin = [scale, dark];
  const crystal = ['#eaf8ff', '#7fb8dd'];
  return [
    wing(k, 'M30 33L26 -2L20 14L13 2L13 19L2 13L10 27L1 34L18 34L22 40Z', ['#8cc9ec', '#3d6f9c'], glow, 'M29 32L26 0M27 31L14 4M25 33L4 15'),
    body(k, skin, ['#f4fbff', '#a9cbe0']),
    k.cel('M9 31L0 24L8 22L5 14L13 22L14 30Z', crystal, { w: 1.8 }),
    k.cel('M17 33L19 22L24 31L29 19L32 32Z', crystal, { w: 1.8 }),
    wing(k, 'M34 36L42 6L35 18L31 8L29 22L22 18L27 31L20 36L32 38Z', crystal, glow, 'M34 36L42 8M32 34L31 10M31 35L23 20'),
    k.cel('M43 11L36 -2L46 6L49 -4L52 9Z', crystal, { w: 1.8 }),
    head(k, skin, glow),
    k.path('M50 27l3 6 2-5M56 27l2 4 1-4', '#eaf8ff', 1.2),
    k.halo(64, 27, 7, '#7dd3fc'),
    k.spark(60, 32, 2.4) + k.spark(66, 24, 1.8),
  ].join('');
}

// Ossidiana: ali pesanti a punte, corna gemelle, vene di lava
export function obsidianDragon(k, [scale, dark], magma) {
  const skin = [scale, dark];
  return [
    wing(k, 'M29 34L18 0L13 11L2 2L5 17L-4 20L7 27L0 37L17 34L21 40Z', ['#4c1d57', '#220b2b'], magma, 'M29 33L19 2M26 31L3 4M24 33L-2 20'),
    body(k, skin, ['#6b5a78', '#322640']),
    k.path('M9 30L1 30L6 24L3 17L11 21L16 19L14 30Z', '#1c1626', 2),
    k.halo(33, 43, 11, '#ff6a1f'),
    k.line('M20 40l6 4-3 6 6 3M38 30l3 6-4 5M16 58l3-7M44 58l-1-8', magma, 1.8),
    wing(k, 'M34 36L47 1L40 9L33 2L32 15L23 9L27 24L17 28L31 38Z', ['#6b297a', '#321039'], magma, 'M34 36L47 3M33 33L33 4M31 34L24 11'),
    k.path('M43 11Q33 11 28 3Q39 1 47 8ZM48 8Q42 1 45 -5Q55 -1 55 10Z', '#2a2233', 2),
    k.line('M31 4q6 5 13 5M46 -2q5 4 6 10', magma, 1),
    head(k, skin, magma),
    k.line('M52 23h9', magma, 2),
    k.halo(64, 25, 6, '#ff6a1f'),
  ].join('');
}
