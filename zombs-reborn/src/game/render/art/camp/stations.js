// Stazioni del Campo Base su griglia 96×88, terra in y = 68. `lv` 1..5: ogni livello aggiunge
// dettagli, 3 e 5 cambiano l'aspetto. Fiamme, scintille e cristalli si animano nel renderer
const STONE = ['#8d95a6', '#525a6b'];
const WOOD = ['#a9713f', '#5e3718'];
const banner = (k, x, color) => k.path(`M${x} 14h3v54h-3z`, k.mat('wood'), 1.8) + k.cel(`M${x + 3} 16H${x + 17}L${x + 14} 26L${x + 17} 36L${x + 3} 34Z`, color, { w: 2 }) + k.path(`M${x + 9} 21l4 5l-4 5l-4-5z`, k.mat('gold'), 1.2) + k.disc(x + 1.500, 13, 3, k.mat('gold'), 1.4);
const brazier = (k, x) => k.path(`M${x - 2} 50h4v18h-4zM${x - 7} 68h14v4h-14z`, k.mat('iron'), 1.8) + k.cel(`M${x - 9} 44H${x + 9}L${x + 5} 52H${x - 5}Z`, ['#f0c860', '#8a5a10'], { w: 2 }) + k.halo(x, 40, 12, '#ff8a1f') + k.path(`M${x - 6} 44Q${x - 7} 36 ${x} 30Q${x + 7} 37 ${x + 6} 44Z`, k.mat('fire'), 1.6);
const rock = (k, x, y, r) => k.cel(`M${x - r} ${y}Q${x - r} ${y - r} ${x} ${y - r}Q${x + r} ${y - r * 0.8} ${x + r} ${y}Q${x + r * 0.5} ${y + r * 0.8} ${x - r * 0.4} ${y + r * 0.7}Z`, STONE, { w: 2, drop: 2 });

export function fire(k, { lv }) {
  return [
    lv >= 3 ? banner(k, 6, ['#c0352c', '#6d1418']) + banner(k, 74, ['#c0352c', '#6d1418']) : '',
    k.halo(48, 58, lv >= 5 ? 44 : 34, '#ff8a1f'),
    // Treppiede con paiolo
    lv >= 2 ? k.line('M28 66L48 22L68 66', '#14141c', 6) + k.line('M28 66L48 22L68 66', '#8a5a36', 2.6) + k.disc(48, 23, 4, k.mat('iron'), 1.8) : '',
    ...[[30, 64], [38, 59], [48, 57], [58, 59], [66, 64]].map(([x, y]) => rock(k, x, y, 6)),
    k.cel('M32 62L62 72L64 67L36 57Z', WOOD, { w: 2 }),
    k.cel('M64 62L34 72L32 67L60 57Z', WOOD, { w: 2 }),
    k.ellipse(48, 63, 13, 5, '#ff8a1f', 0),
    ...[[30, 69], [40, 74], [56, 74], [66, 69]].map(([x, y]) => rock(k, x, y, 6.5)),
    lv >= 4 ? k.cel('M10 72L24 68L26 74L12 78Z', WOOD, { w: 1.8 }) + k.cel('M14 66L27 63L28 68L16 72Z', WOOD, { w: 1.8 }) : '',
    lv >= 5 ? brazier(k, 16) + brazier(k, 80) : '',
  ].join('');
}

export function forge(k, { lv }) {
  return [
    // Forno in pietra e camino
    lv >= 4 ? k.cel('M16 2H32L34 22H14Z', STONE) + k.path('M13 0H35V6H13Z', k.mat('iron'), 2) : k.cel('M18 12H30L31 24H17Z', STONE),
    k.cel('M6 68V34Q8 18 24 18Q42 18 44 34V68Z', STONE, { w: 3 }),
    k.line('M7 40H18M32 34H43M8 56H14M36 52H43M24 19V26', '#14141c', 1.3),
    k.path('M14 66V46Q14 36 25 36Q36 36 36 46V66Z', '#1a0a06', 2.2),
    k.halo(25, 56, 15, '#ff8a1f'),
    k.path('M17 66Q16 56 22 50Q23 57 27 46Q35 56 33 66Z', k.mat('fire'), 1.4),
    // Incudine sul ceppo
    k.cel('M54 60H74L77 76H51Z', WOOD),
    k.cel('M46 46H76Q82 46 84 50Q76 52 72 55L70 60H56L55 55Q48 53 46 46Z', lv >= 5 ? ['#c9d3e2', '#5c6780'] : ['#a4acbb', '#4d5361']),
    lv >= 5 ? k.halo(64, 51, 14, '#ff8a1f') + k.line('M56 49l4 3l4-4l4 4l4-3', '#ffb347', 2) : '',
    lv >= 2 ? k.path('M62 44L78 28L81 31L66 47Z', k.mat('wood'), 1.8) + k.cel('M72 22L80 16L90 28L82 34Z', ['#d9e1ee', '#6b7891'], { w: 2 }) : '',
    lv >= 3 ? k.cel('M80 56H94V76H80Z', WOOD) + k.line('M80 61H94M80 71H94', k.mat('iron'), 2.4) + k.path('M84 56L82 40L87 38L89 56Z', k.mat('steel'), 1.6) + k.path('M80 42h11v3h-11z', k.mat('gold'), 1.2) : '',
    lv >= 4 ? k.line('M46 16H62M50 16V30M58 16V26', '#14141c', 4) + k.path('M47 30h6v9h-6z', k.mat('steel'), 1.6) + k.path('M55 26l3 12l3-12z', k.mat('steel'), 1.4) : '',
  ].join('');
}

export function board(k, { lv }) {
  const sheets = [[20, 30], [38, 34], [56, 29], [28, 48], [50, 49]].slice(0, Math.min(lv + 1, 5));
  return [
    k.cel('M14 26H22V76H14Z', WOOD),
    k.cel('M74 26H82V76H74Z', WOOD),
    k.cel('M12 22H84V64H12Z', ['#b98752', '#7c4f28'], { w: 3 }),
    k.path('M17 27H79V59H17Z', '#6e4522', 1.6),
    ...sheets.map(([x, y], i) => k.path(`M${x} ${y}h15l-1 13l-14 1z`, '#f4ecd4', 1.6) + k.line(`M${x + 3} ${y + 5}h9M${x + 3} ${y + 9}h7`, '#7c6a4a', 1.2) + k.disc(x + 7.500, y + 1, 2.4, i % 2 ? '#e0a82e' : '#d0342c', 1.2)),
    lv >= 3 ? k.cel('M4 24L48 2L92 24L86 27L48 10L10 27Z', lv >= 5 ? ['#f3c84a', '#8a5a10'] : ['#a8502f', '#5c2412'], { w: 2.5 }) + k.disc(48, 16, 5, k.mat('gold'), 1.8) + k.path('M48 12.500l3.500 3.500l-3.500 3.500l-3.500-3.500z', '#d0342c', 0) : k.cel('M10 18H86V24H10Z', WOOD),
    lv >= 5 ? [8, 88].map((x) => k.line(`M${x} 22V34`, '#14141c', 1.5) + k.halo(x, 40, 10, '#ffdf6b') + k.path(`M${x - 4} 34h8l1 11h-10z`, k.mat('gold'), 1.6) + k.disc(x, 40, 2.6, '#fff3a6', 0)).join('') : '',
  ].join('');
}

const gem = (k, x, y, s) => k.halo(x, y, s * 2, '#c084fc') + k.cel(`M${x} ${y - s * 1.6}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`, ['#d9a8ff', '#6b2fb0'], { w: 1.8, drop: 2 });
const pillar = (k, x) => k.cel(`M${x - 5} 34H${x + 5}V70H${x - 5}Z`, STONE) + k.path(`M${x - 8} 30h16v5h-16zM${x - 8} 68h16v6h-16z`, k.mat('gold'), 1.8) + gem(k, x, 22, 6);

export function altar(k, { lv }) {
  return [
    lv >= 5 ? pillar(k, 12) + pillar(k, 84) : '',
    // Gradoni
    k.cel('M20 66Q48 58 76 66V76Q48 84 20 76Z', ['#6d4aa8', '#3a2064'], { w: 3 }),
    k.cel('M30 50H66L70 68Q48 74 26 68Z', STONE, { w: 2.5 }),
    k.cel('M24 42Q48 34 72 42V50Q48 58 24 50Z', ['#aab2c2', '#666e80'], { w: 2.5 }),
    k.ellipse(48, 43, 17, 5, '#3b1a5c', 1.6),
    k.halo(48, 43, 17, '#c084fc'),
    k.path('M36 52H60V66Q48 70 36 66Z', '#4c1d8f', 1.8),
    k.path('M48 54l6 6l-6 7l-6-7z', k.mat('gold'), 1.4),
    lv >= 2 ? [20, 76].map((x) => k.path(`M${x - 3} 48h6v14h-6z`, '#f4ecd4', 1.6) + k.halo(x, 44, 7, '#ffdf6b') + k.path(`M${x - 2.500} 47q0-5 2.500-8q2.500 3 2.500 8z`, k.mat('fire'), 1)).join('') : '',
    lv >= 3 ? gem(k, 24, 26, 5) + gem(k, 72, 26, 5) : '',
    lv >= 4 ? k.line('M27 46l4 2M69 46l-4 2M40 71l8 2l8-2', '#f0abfc', 2) : '',
  ].join('');
}

// Il cristallo fluttua: sprite a parte, mosso dal renderer
export const crystal = (k, { lv }) => k.halo(16, 20, 16, lv >= 5 ? '#ffdf6b' : '#c084fc')
  + k.cel('M16 3L25 17L16 35L7 17Z', lv >= 5 ? ['#ffe89a', '#c8901c'] : ['#e0b8ff', '#7b34c9'], { w: 2.2 })
  + k.line('M16 4V34M8 17H24', '#fff', 0.9, 0.5) + k.spark(12, 13, 3);

export function stash(k, { lv }) {
  const trim = lv >= 3 ? k.mat('gold') : k.mat('iron');
  return [
    lv >= 5 ? k.halo(48, 52, 40, '#ffdf6b') : '',
    k.cel('M24 48H72V74H24Z', WOOD, { w: 3 }),
    k.cel('M24 48Q24 30 48 30Q72 30 72 48Z', ['#b98752', '#7c4f28'], { w: 3 }),
    k.path('M31 33h7v41h-7zM58 33h7v41h-7z', trim, 1.8),
    k.path('M22 46H74V52H22Z', trim, 2),
    k.path('M42 45H54V59Q48 63 42 59Z', k.mat('gold'), 2),
    k.disc(48, 52, 2.2, '#14141c', 0),
    k.path('M47 52h2v5h-2z', '#14141c', 0),
    lv >= 3 ? [[18, 74], [24, 78], [76, 76]].map(([x, y]) => k.ellipse(x, y, 5.5, 3, k.mat('gold'), 1.4)).join('') : '',
    lv >= 5 ? k.path('M48 33l6 7l-6 7l-6-7z', k.mat('ice'), 1.8) + [[72, 70], [80, 72], [17, 68]].map(([x, y]) => k.ellipse(x, y, 5, 2.8, k.mat('gold'), 1.4)).join('') + k.spark(68, 34, 5, '#fff3a6') + k.spark(28, 40, 3.5, '#fff3a6') : '',
  ].join('');
}

// Portale ad arco: il vortice si anima nel renderer, dentro l'apertura (centro 48, 44)
export function portal(k, { lv = 1, glow = '#c084fc', warm }) {
  const stone = warm ? ['#e3b670', '#8f6026'] : STONE;
  return [
    warm ? k.halo(48, 42, 48, '#ffc23d') : '',
    lv >= 5 ? [[10, 26], [86, 26], [48, -2]].map(([x, y]) => gem(k, x, y + 4, 5)).join('') : '',
    k.ellipse(48, 44, 22, 30, warm ? '#7a4305' : '#1d1145', 0),
    warm ? k.halo(48, 46, 26, '#ffd76a') : '',
    k.cel('M16 74V42Q16 6 48 6Q80 6 80 42V74H68V44Q68 18 48 18Q28 18 28 44V74Z', stone, { w: 3 }),
    k.line('M18 56h9M69 56h9M19 34l9 3M77 34l-9 3M34 10l4 9M62 10l-4 9', '#14141c', 1.4),
    k.path('M11 70H33V77H11ZM63 70H85V77H63Z', k.mat(warm ? 'bronze' : 'iron'), 2),
    k.path('M42 4H54L51 20H45Z', k.mat('gold'), 2),
    k.disc(48, 11, 3, glow, 1.2),
    lv >= 3 ? [[22, 46], [74, 46], [27, 24], [69, 24], [22, 64], [74, 64]].map(([x, y]) => k.halo(x, y, 7, glow) + k.path(`M${x} ${y - 4}l2.500 4l-2.500 4l-2.500-4z`, glow, 1)).join('') : '',
  ].join('');
}
