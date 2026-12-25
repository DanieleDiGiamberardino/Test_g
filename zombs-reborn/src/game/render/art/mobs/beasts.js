// Ratkin e lupo, di 3/4 verso destra, piedi in (32, 56). `points`: dove si attaccano gli ornamenti
export const RATKIN_POINTS = { shoulders: [[21, 34], [40, 34]], chest: [33, 42], head: [39, 20], back: [17, 34] };
export const WOLF_POINTS = { shoulders: [[24, 30], [38, 30]], chest: [34, 40], head: [46, 23], back: [15, 32] };

export function ratkin(k, [fur, dark], belly) {
  return [
    // Coda
    k.line('M19 46Q6 52 7 40Q8 34 13 35', '#14141c', 5.5),
    k.line('M19 46Q6 52 7 40Q8 34 13 35', belly, 2.5),
    k.cel('M22 49H29V55Q31 58 26 58H20Q19 52 22 49Z', [dark, '#2a1a16']),
    k.cel('M35 49H42V53Q47 54 46 58H36Q34 56 35 49Z', [dark, '#2a1a16']),
    // Corpo curvo
    k.cel('M17 42C16 30 26 27 35 31C45 35 46 50 34 53C24 55 18 51 17 42Z', [fur, dark]),
    k.cel('M29 37C38 36 42 45 37 51Q29 52 27 45Z', ['#d9bfae', '#a98a78'], { w: 1.6 }),
    k.path('M20 40Q30 45 42 41L41 45Q30 49 21 44Z', k.mat('leather'), 1.8),
    // Orecchie
    k.cel('M28 17C18 12 17 2 25 4C32 6 33 13 33 18Z', [fur, dark]),
    k.path('M27 14C22 11 22 6 25 7C28 9 30 12 30 15Z', belly, 0),
    // Testa e muso appuntito
    k.cel('M25 24C25 13 40 11 45 19Q52 23 58 29Q56 35 46 34Q38 39 29 35Q25 31 25 24Z', [fur, dark]),
    k.cel('M42 17C38 8 44 3 49 7C52 11 49 18 46 21Z', [fur, dark]),
    k.path('M44 16C42 11 45 8 47 10C48 13 47 16 45 18Z', belly, 0),
    k.disc(57, 29, 2.8, belly, 1.6),
    k.disc(40, 23, 2.6, '#ffcf3f', 1.4),
    k.disc(41, 23, 1.1, '#14141c', 0),
    k.path('M47 34L48 39L51 34Z', '#fdf6e3', 1.2),
    k.line('M50 32L60 34M49 33L56 38', '#14141c', 1),
    // Zampa con coltello arrugginito
    k.path('M40 40L53 33L55 37L43 45Z', k.mat('iron'), 1.8),
    k.cel('M34 40Q43 38 45 44Q42 48 36 46Z', [fur, dark], { w: 1.8 }),
  ].join('');
}

export function wolf(k, [fur, dark], pale) {
  return [
    // Coda folta
    k.cel('M17 36C8 34 2 24 6 17C9 25 15 27 21 29Z', [fur, dark]),
    // Zampe posteriori e anteriori
    k.cel('M17 40H25L23 55Q27 58 20 58H16Q16 50 17 40Z', [dark, '#1f2430']),
    k.cel('M39 40H46L47 54Q52 57 45 58H40Q38 50 39 40Z', [dark, '#1f2430']),
    // Tronco
    k.cel('M14 36C14 26 28 26 38 29C48 30 50 42 42 47C30 50 15 48 14 36Z', [fur, dark]),
    k.cel('M22 41L28 57Q33 59 33 55L31 44Z', [fur, dark]),
    k.cel('M34 43L36 55Q42 59 42 55L42 40Z', [fur, dark]),
    // Criniera a ciuffi
    k.cel('M28 33L24 26L30 27L29 18L37 23L41 14L47 24L45 40L38 46L37 40L32 43L34 36Z', [fur, dark]),
    // Orecchie, testa e fauci
    k.path('M37 19L39 6L46 16Z', dark, 2),
    k.path('M47 17L54 7L54 21Z', fur, 2),
    k.cel('M36 25C36 15 50 13 54 22L62 28Q62 32 58 33L52 33L57 37Q50 42 44 38Q36 34 36 25Z', [fur, dark]),
    k.path('M50 33L60 32L56 36L57 37L50 37Z', '#5c0d12', 1.4),
    k.path('M52 33L53.500 36L55 33ZM56 33L57 35L58.500 32.500Z', '#fdf6e3', 0.8),
    k.cel('M40 30Q45 32 48 36L44 38Q40 36 40 30Z', [pale, fur], { w: 0, drop: 2 }),
    k.disc(61, 28.5, 2.4, '#14141c', 0),
    k.path('M45 22L52 24L49 27Z', '#ffcf3f', 1.2),
  ].join('');
}
