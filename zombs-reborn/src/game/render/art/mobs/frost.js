// Bruto dei Ghiacci ed Elementale di Brina (Tundra Glaciale), rivolti verso destra
export const BRUTE_POINTS = { shoulders: [[14, 28], [48, 28]], chest: [31, 39], head: [35, 18], back: [11, 36] };
export const RIME_POINTS = { shoulders: [[19, 27], [45, 27]], chest: [32, 34], head: [32, 14], back: [16, 34] };

// Massiccio, pelliccia sulle spalle e pugni di ghiaccio
export function brute(k, [hide, dark], ice) {
  const crystal = (d) => k.cel(d, [ice, '#6ba3c9'], { w: 2, drop: 2 });
  return [
    k.cel('M19 45H29L28 55Q31 60 23 59H16Q15 54 20 52Z', [hide, dark]),
    k.cel('M36 45H46L46 52Q51 54 50 59H39Q35 57 37 52Z', [hide, dark]),
    k.cel('M15 27Q32 17 50 27L46 46Q32 55 19 46Z', [hide, dark]),
    k.path('M24 34Q32 39 42 34L39 46Q32 50 26 46Z', '#d7ecf7', 1.8),
    k.line('M27 40L32 43L38 40', '#4b6a80', 1.6),
    // Manto di pelliccia e cristalli sul dorso
    k.cel('M10 30Q11 17 24 19L28 24L22 27L25 32L17 31L16 37Z', ['#f4f8fb', '#aebccb']),
    k.cel('M41 20Q55 18 56 31L50 36L49 30L42 32L45 26L38 24Z', ['#f4f8fb', '#aebccb']),
    crystal('M14 20L9 6L21 17Z'),
    crystal('M22 18L24 4L30 17Z'),
    // Testa incassata, corna corte
    k.cel('M27 17C27 7 45 7 45 19Q45 27 36 28Q28 27 27 17Z', [hide, dark]),
    k.path('M29 12L22 7L31 9ZM43 11L51 6L47 14Z', '#e8e2d0', 1.8),
    k.path('M31 16L37 18L32 20ZM44 16L39 18L43 20Z', '#0b1620', 0),
    k.disc(34.500, 18, 1.2, '#7ee7ff', 0),
    k.disc(41.500, 18, 1.2, '#7ee7ff', 0),
    k.path('M32 24H41L39 27L37 25L35 27Z', '#f4f8fb', 1.2),
    // Pugni
    crystal('M5 38Q12 33 18 38L19 49Q11 54 4 47Z'),
    crystal('M46 37Q55 33 61 40L60 49Q52 55 45 48Z'),
  ].join('');
}

// Schegge sospese attorno a un nucleo, senza gambe
export function rime(k, [ice, dark], core) {
  const shard = (d, w = 2) => k.cel(d, [ice, dark], { w, drop: 2.5 });
  return [
    k.halo(32, 33, 24, ice),
    shard('M32 40L40 46L33 61L26 47Z'),
    shard('M22 24L32 17L43 25L40 43L32 49L23 42Z'),
    shard('M14 20L22 24L20 40L11 32Z'),
    shard('M45 22L55 18L53 34L45 40Z'),
    // Testa cristallina
    shard('M25 14L32 3L40 13L37 22L28 22Z'),
    k.path('M28 13L32 16L28 17ZM38 13L34 16L38 17Z', '#ffffff', 0),
    k.disc(32, 33, 6.5, core, 2),
    k.disc(30, 31, 2.2, '#ffffff', 0),
    shard('M7 41L13 44L9 52L4 46Z', 1.6),
    shard('M51 43L59 41L57 50Z', 1.6),
    k.spark(50, 9, 3, core),
    k.spark(10, 13, 2.5, core),
  ].join('');
}
