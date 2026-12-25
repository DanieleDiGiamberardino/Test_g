// Oggetti scenici delle difficoltà, cotti nel terreno
export const banner = (k) => [
  k.ellipse(12, 56, 9, 3.5, '#14141c', 0),
  k.path('M10 6h4v50h-4z', k.mat('wood'), 2),
  k.cel('M14 7L38 11L34 25L39 37L14 33Z', ['#b32a24', '#5c0d12'], { w: 2.2 }),
  k.line('M20 16l13 14M33 16L20 30', '#14141c', 3.6),
  k.line('M20 16l13 14M33 16L20 30', '#fbbf24', 1.8),
  k.path('M12 -2l4 8h-8z', k.mat('steel'), 1.8),
].join('');

export const barricade = (k) => [
  ...[8, 24, 40].map((x) => k.cel(`M${x} 32L${x + 15} 6L${x + 21} 4L${x + 21} 11L${x + 8} 35Z`, ['#a9713f', '#54300f'], { w: 2.2 })),
  k.cel('M3 22L68 17L69 25L4 30Z', ['#8a5a36', '#452810'], { w: 2.2 }),
  ...[18, 34, 50].map((x) => k.disc(x, 24, 2, k.mat('iron'), 1)),
].join('');

export const pillar = (k) => [
  k.halo(20, 34, 20, '#6366f1'),
  k.cel('M8 60H32L35 70H5Z', ['#4a4090', '#1f1948']),
  k.cel('M10 61L13 16L20 4L28 14L30 61Z', ['#564aa8', '#241d52'], { w: 2.5 }),
  k.line('M17 22l6 8l-6 8l6 8l-3 8', '#fde08a', 2),
  k.path('M5 24l4-6l3 8l-4 4zM32 40l5 4l-3 7l-3-4z', '#4f46e5', 1.6),
].join('');
