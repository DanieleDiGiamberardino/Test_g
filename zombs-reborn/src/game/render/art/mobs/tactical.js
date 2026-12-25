// I quattro archetipi tattici: la sagoma dell'arma li distingue anche nel mucchio
export const TACTICAL_POINTS = { shoulders: [[20, 32], [42, 32]], chest: [30, 41], head: [31, 16], back: [16, 36] };

const boots = (k) => [
  k.cel('M21 46H29V55Q32 58 26 58H19Q19 53 21 52Z', ['#4a3424', '#231710']),
  k.cel('M34 46H42V52Q46 54 45 58H36Q34 56 34 52Z', ['#4a3424', '#231710']),
].join('');

// Cappello a tesa, occhio di mira e balestra lunga
export function sniper(k, [coat, dark], trim) {
  return [
    boots(k),
    k.cel('M21 30Q31 26 41 30L45 52L32 49L18 52Z', [coat, dark]),
    k.path('M20 41Q31 45 42 41V45Q31 49 20 45Z', k.mat('leather'), 1.8),
    k.cel('M22 21C22 11 41 11 41 22Q40 31 31 32Q22 30 22 21Z', ['#e0ab82', '#a8704c']),
    k.cel('M26 25Q34 22 42 24Q40 34 32 34Q26 31 26 25Z', [dark, '#2a0a14'], { drop: 2 }),
    k.disc(37.500, 20.500, 3.6, k.mat('ice'), 1.8),
    k.disc(29.500, 20.500, 1.3, '#14141c', 0),
    k.cel('M23 15Q23 4 33 4Q42 5 41 15Z', [coat, dark]),
    k.cel('M12 16Q30 8 52 17Q38 21 12 16Z', [coat, dark]),
    k.path('M25 12Q33 10 41 13', 'none', 2),
    k.line('M25 12.500Q33 10 40 12.500', trim, 2),
    // Balestra: calcio, arco, corda e dardo che sporge
    k.path('M24 39L52 37V42L27 45Z', k.mat('wood'), 2.2),
    k.line('M46 26L38 39L46 53', '#eee8d6', 1.2),
    k.path('M45 24Q58 39 45 55Q52 39 45 24Z', k.mat('steel'), 2),
    k.path('M36 36.500H58L63 39L58 41.500H36Z', k.mat('iron'), 1.6),
    k.path('M32 33H44V37H32Z', k.mat('bronze'), 1.6),
    k.disc(31, 42, 3.4, '#e0ab82', 1.8),
    k.disc(45, 41, 3.4, '#e0ab82', 1.8),
  ].join('');
}

// Grande scudo runico davanti a un corpo corazzato
export function shielder(k, [steel, dark], rune) {
  return [
    boots(k),
    k.cel('M16 31Q28 24 40 31L39 50Q28 55 17 50Z', ['#8895b3', '#45506b']),
    k.cel('M11 34Q10 24 21 26Q26 29 23 37Q16 41 11 34Z', [steel, dark]),
    k.cel('M19 17C19 3 41 3 41 17V28Q30 33 19 28Z', ['#aab6d0', '#56627f']),
    k.path('M27 16H40V20H36V27H32V20H27Z', '#14141c', 0),
    k.disc(31, 18, 1.2, rune, 0),
    k.disc(38, 18, 1.2, rune, 0),
    k.cel('M18 6Q30 -2 42 7L38 10Q29 5 21 10Z', [steel, dark], { w: 2 }),
    // Scudo a torre con runa
    k.cel('M31 24Q46 19 60 26V45Q57 56 45 60Q34 55 31 45Z', [steel, dark], { w: 3 }),
    k.path('M35.500 28Q45.500 25 55.500 29V44Q53 51 45 54.500Q37.500 51 35.500 44Z', 'none', 1.8),
    k.halo(45.500, 40, 11, rune),
    k.line('M45.500 30V50M39 35L45.500 41L52 35M40 46H51', rune, 2.6),
    ...[[34, 28], [57, 29], [34, 44], [56, 45]].map(([x, y]) => k.disc(x, y, 1.7, k.mat('gold'), 1)),
  ].join('');
}

// Piccolo ratto con un barile incandescente sulla schiena e miccia accesa
export function detonator(k, [fur, dark], glow) {
  return [
    k.halo(23, 30, 24, '#ff8a1f'),
    boots(k),
    // Barile crepato
    k.cel('M8 20Q22 11 38 20Q42 34 36 47Q22 54 10 45Q4 33 8 20Z', ['#8a4a22', '#4a220c'], { w: 3 }),
    k.path('M7 25Q22 31 39 25L40 29Q23 36 6.500 29ZM8 41Q22 47 37 41L35.500 45Q23 51 10 45Z', k.mat('iron'), 1.8),
    k.path('M21 18L25 27L19 33L25 39L22 46L29 38L25 32L31 26Z', k.mat('fire'), 1.2),
    k.line('M24 15Q22 6 30 7Q36 8 35 3', '#14141c', 4),
    k.line('M24 15Q22 6 30 7Q36 8 35 3', '#d8b77a', 1.6),
    k.halo(35, 3.500, 7, '#ffdf6b'),
    k.spark(35, 3.500, 5, '#fff3a6'),
    // Ratto in preda al panico, davanti
    k.cel('M31 36Q42 31 47 40Q48 50 40 52Q31 50 31 36Z', [fur, dark]),
    k.cel('M38 28C33 16 40 14 43 18L45 25Z', [fur, dark]),
    k.cel('M35 30C35 21 49 20 52 27Q58 30 60 34Q56 40 47 39Q36 40 35 30Z', [fur, dark]),
    k.disc(59.500, 34, 2.2, glow, 1.4),
    k.disc(47, 29, 3.2, '#ffffff', 1.4),
    k.disc(48, 29.500, 1.2, '#14141c', 0),
    k.line('M45 36Q49 34 53 37', '#14141c', 1.4),
  ].join('');
}

// Mortaio tozzo sulla spalla e cintura di fiale tossiche
export function artillery(k, [moss, dark], toxin) {
  return [
    boots(k),
    k.cel('M19 30Q31 25 43 31L42 50Q31 54 20 50Z', [moss, dark]),
    // Canna inclinata verso l'alto
    k.cel('M4 25L28 3Q37 2 40 11L18 37Q8 37 4 25Z', ['#7b8291', '#343a48'], { w: 3 }),
    k.path('M11 19L24 32L20 36L7 23ZM22 8L35 21L32 25L19 11Z', k.mat('iron'), 1.8),
    k.ellipse(34, 7, 7.5, 6, '#14141c', 2),
    k.halo(34, 7, 9, toxin),
    k.disc(34, 7, 3, toxin, 0),
    k.cel('M24 22C24 12 45 12 45 23Q44 34 34 34Q24 32 24 22Z', ['#e0ab82', '#a8704c']),
    k.cel('M22 21C20 8 46 7 47 20Q34 15 22 21Z', [moss, dark]),
    k.disc(32.500, 23, 3.8, k.mat('leaf'), 1.8),
    k.disc(42.500, 23, 3.8, k.mat('leaf'), 1.8),
    k.cel('M31 28Q38 26 45 28Q44 35 38 36Q32 35 31 28Z', ['#56606e', '#2c323d'], { drop: 2 }),
    k.path('M19 40Q31 46 43 40V44Q31 50 19 44Z', k.mat('leather'), 1.8),
    ...[[23, 42], [31, 45], [39, 43]].map(([x, y]) => k.path(`M${x} ${y}h4v3q3 2 2 6q-4 3-8 0q-1-4 2-6z`, toxin, 1.6) + k.disc(x + 1, y + 6, 1, '#fff', 0)),
    k.disc(45, 39, 3.6, '#e0ab82', 1.8),
  ].join('');
}
