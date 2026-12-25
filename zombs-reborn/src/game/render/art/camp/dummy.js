// Manichino d'Allenamento, griglia 64×64, piedi in (32, 56). La versione Boss ha elmo e corazza
export function dummy(k, { boss }) {
  const straw = ['#e9c96a', '#a9832c'];
  return [
    k.path('M29 34h6v24h-6z', k.mat('wood'), 2),
    k.path('M18 55h28v5H18z', k.mat('wood'), 2),
    k.path('M6 29h52v6H6z', k.mat('wood'), 2),
    k.cel('M4 26L14 25L13 39L5 40Z', straw, { w: 2 }),
    k.cel('M50 25L60 26L59 40L51 39Z', straw, { w: 2 }),
    k.cel('M20 24Q32 19 44 24L42 46Q32 51 22 46Z', straw, { w: 3 }),
    k.line('M24 27l3 8M40 29l-3 9M27 44l2-6', '#8a6a1c', 1.2),
    boss ? k.cel('M19 24Q32 20 45 24L42 42Q32 47 22 42Z', ['#c9d3e2', '#5c6780']) + k.path('M32 27l7 7l-7 9l-7-9z', k.mat('blood'), 1.8) : k.disc(32, 34, 8, '#fdf6e3', 1.8) + k.disc(32, 34, 5, '#d0342c', 0) + k.disc(32, 34, 2, '#fdf6e3', 0),
    k.path('M22 45h20v4H22z', k.mat('leather'), 1.6),
    k.cel('M23 14Q23 4 33 4Q43 4 42 15Q41 24 33 24Q23 23 23 14Z', ['#d9b98a', '#9a7648']),
    k.line('M27 12l5 5M32 12l-5 5M36 12l4 4M40 12l-4 4M28 20q5 3 10 0', '#14141c', 1.6),
    boss ? k.cel('M21 14Q21 0 33 0Q45 0 44 15L38 13V8H28V13Z', ['#aab6d0', '#56627f']) + k.path('M23 4L22 -7L28 -1L33 -9L38 -1L44 -7L42 4Q33 0 23 4Z', k.mat('gold'), 1.8) + [-1, 1].map((s) => k.path(`M${32 + 13 * s} 26l${9 * s} -8l${-1 * s} 10l${5 * s} 2l${-10 * s} 5z`, k.mat('iron'), 1.8)).join('') : k.cel('M20 7Q32 -3 46 9L40 8Q33 4 26 9Z', straw, { w: 1.8 }),
  ].join('');
}
