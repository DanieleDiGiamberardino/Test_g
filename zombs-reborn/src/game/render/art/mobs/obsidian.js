// Golem di Basalto e Furia d'Ossidiana (Terre Ossidiana), rivolti verso destra
export const GOLEM_POINTS = { shoulders: [[13, 27], [50, 27]], chest: [32, 37], head: [34, 16], back: [11, 36] };
export const FURY_POINTS = { shoulders: [[22, 30], [43, 30]], chest: [32, 38], head: [35, 17], back: [17, 35] };

// Blocchi di roccia con vene di magma accese
export function golem(k, [rock, dark], magma) {
  const block = (d, w) => k.cel(d, [rock, dark], w ? { w } : {});
  const vein = (d) => k.line(d, '#14141c', 4) + k.line(d, magma, 2);
  return [
    block('M18 45L29 44L30 58L16 59L15 51Z'),
    block('M36 44L47 45L50 58L35 59Z'),
    block('M13 24L27 17L46 19L53 29L47 46L32 51L19 45Z'),
    k.halo(32, 36, 12, magma),
    vein('M24 24L31 32L28 40M41 25L35 34L41 43M31 32H36'),
    k.disc(32.500, 35, 3.5, '#ffd27a', 1.4),
    // Testa a masso
    block('M26 13L33 5L44 9L45 21L36 25L27 22Z'),
    k.path('M30 14L37 15.500L31 17.500ZM44 14L39 15.500L43 17.500Z', magma, 0),
    // Spalle e pugni
    block('M4 26L14 17L23 24L19 36L7 37Z'),
    block('M43 22L54 17L61 27L56 37L44 34Z'),
    vein('M9 26L15 29M52 23L50 30'),
    block('M4 41L15 38L19 50L10 55L3 49Z', 2),
    block('M47 40L59 40L62 51L52 56L45 49Z', 2),
  ].join('');
}

// Snella, appuntita, con le mani piene di lava
export function fury(k, [glass, dark], ember) {
  const blade = (d) => k.cel(d, [glass, dark], { w: 2, drop: 2 });
  const orb = (x, y) => k.halo(x, y, 9, ember) + k.disc(x, y, 4, k.mat('fire'), 1.6);
  return [
    blade('M19 31L4 12L24 24Z'),
    blade('M22 36L3 34L22 28Z'),
    blade('M45 28L58 8L40 22Z'),
    k.cel('M24 44L30 45L27 55L31 58H19L22 52Z', [glass, dark]),
    k.cel('M36 45L42 44L42 52L48 58H36Z', [glass, dark]),
    k.cel('M23 28Q33 22 43 29L39 48L32 53L26 47Z', [glass, dark]),
    k.line('M30 30L34 38L30 46', '#14141c', 4),
    k.line('M30 30L34 38L30 46', ember, 1.8),
    // Testa cornuta
    k.cel('M27 18C27 9 43 9 43 20L36 28L29 24Z', [glass, dark]),
    k.path('M29 13L22 2L35 9ZM40 11L48 2L45 16Z', ember, 1.8),
    k.path('M31 17L37 19L32 21ZM43 17L39 19L42 21Z', '#fde047', 0),
    k.line('M31 24L35 22L38 24', ember, 1.4),
    blade('M25 33L14 40L13 47L22 42Z'),
    blade('M40 32L51 37L53 44L43 41Z'),
    orb(12, 49),
    orb(54, 46),
  ].join('');
}
