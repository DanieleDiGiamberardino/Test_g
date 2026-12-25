// Boss di zona, Cacciatore del Vuoto e Obelisco: disegnati sulla griglia 64×64 con tratto sottile
export const KING_POINTS = { shoulders: [[18, 34], [46, 34]], chest: [32, 43], head: [36, 21], back: [12, 36] };
export const LORD_POINTS = { shoulders: [[15, 29], [48, 29]], chest: [32, 39], head: [33, 16], back: [12, 38] };
export const HUNTER_POINTS = { shoulders: [[20, 30], [43, 30]], chest: [32, 40], head: [33, 17], back: [14, 36] };

// Re dei Ratkin: corpulento, corona, mantello regale e mazza di ferro
export function king(k, [fur, dark], gold) {
  return [
    k.cel('M20 26C8 32 3 48 7 58L15 54L20 59L28 50Z', ['#8f1d3a', '#4c0d1e']),
    k.line('M7 57L15 53L20 58', gold, 1.6),
    k.line('M17 50Q2 50 4 38Q5 32 10 33', '#14141c', 5),
    k.line('M17 50Q2 50 4 38Q5 32 10 33', '#f472b6', 2.4),
    k.cel('M19 49H28V55Q31 59 24 58H17Q17 53 19 49Z', [dark, '#2a1a16']),
    k.cel('M38 49H46V53Q52 55 50 58H39Q37 56 38 49Z', [dark, '#2a1a16']),
    k.cel('M13 40C11 27 24 24 36 27C50 29 54 46 43 54C30 60 15 55 13 40Z', [fur, dark]),
    k.cel('M27 36C42 33 48 46 40 53Q28 56 24 47Z', ['#d9bfae', '#a98a78'], { w: 1.4 }),
    k.path('M15 42Q32 50 50 42L49 47Q32 56 17 47Z', k.mat('leather'), 1.6),
    k.disc(34, 48.500, 4, k.mat('gold'), 1.4),
    k.disc(34, 48.500, 1.6, '#d0342c', 0),
    k.cel('M11 37Q9 26 20 27Q27 30 24 40Q16 44 11 37Z', ['#9aa7ba', '#4a556b']),
    // Testa, orecchie e muso
    k.cel('M25 16C13 12 12 2 21 3C28 4 30 11 31 17Z', [fur, dark]),
    k.path('M24 13C19 10 18 6 22 6Q26 8 27 14Z', '#f472b6', 0),
    k.cel('M24 25C23 12 41 11 47 19Q55 22 60 30Q57 37 47 36Q38 42 29 37Q24 33 24 25Z', [fur, dark]),
    k.disc(59, 30, 2.8, '#f472b6', 1.4),
    k.path('M39 21L46 23L43 27L39 25Z', '#ff4d3d', 1.2),
    k.path('M48 36L49 42L52 36ZM53 35L55 40L57 34Z', '#fdf6e3', 1),
    k.line('M50 33L62 36M49 34L57 41', '#14141c', 0.9),
    // Corona
    k.cel('M25 14L23 1L30 7L35 -1L40 7L48 2L45 15Q35 11 25 14Z', [gold, '#a8701a']),
    k.disc(35, 9, 2.2, '#d0342c', 1),
    // Mazza chiodata
    k.path('M44 49L57 27L60 29L48 51Z', k.mat('wood'), 1.8),
    k.path('M58 10L61 16L66 17L62 21L63 28L57 25L51 29L52 22L47 18L54 17Z', k.mat('iron'), 1.8),
    k.disc(57, 20, 4.5, k.mat('iron'), 1.4),
    k.cel('M38 42Q49 40 51 47Q46 53 39 48Z', [fur, dark]),
  ].join('');
}

// Signore delle Ceneri: armatura annerita, elmo cornuto, braci e spadone
export function ashLord(k, [iron, dark], ember) {
  return [
    k.cel('M19 24C7 30 2 46 5 60L12 53L16 60L22 52L27 57L30 40Z', ['#8a3410', '#3f1405']),
    k.cel('M19 45H29L28 55Q31 59 24 59H16Q16 54 19 52Z', [iron, dark]),
    k.cel('M37 45H46V52Q52 54 50 59H39Q37 56 37 52Z', [iron, dark]),
    k.cel('M18 28Q32 20 47 28L43 50Q32 56 21 50Z', [iron, dark]),
    k.halo(32, 38, 13, '#ff8a1f'),
    k.path('M32 29L38 37L32 47L26 37Z', k.mat('fire'), 1.6),
    k.line('M22 34L27 38L24 44M43 33L39 39L43 45', ember, 1.3),
    k.path('M20 46Q32 52 44 46L43 51Q32 57 21 51Z', k.mat('leather'), 1.6),
    // Spallacci a lame
    k.cel('M6 34L3 18L13 25L14 14L23 23Q30 28 25 36Q15 42 6 34Z', [iron, dark]),
    k.cel('M39 23L48 14L50 24L60 18L57 34Q48 42 39 35Q34 28 39 23Z', [iron, dark]),
    k.line('M9 33Q16 38 23 34M41 34Q48 38 55 33', ember, 1.5),
    // Elmo con corna e visiera ardente
    k.cel('M23 11Q10 10 9 -1Q17 5 26 5Z', ['#d8d2cf', '#6f6660'], { w: 1.6 }),
    k.cel('M41 8Q53 7 55 -2Q60 10 45 15Z', ['#d8d2cf', '#6f6660'], { w: 1.6 }),
    k.cel('M22 15C22 2 46 2 46 16V27Q34 33 22 27Z', [iron, dark]),
    k.path('M27 14L35 17L45 14V19L38 20L37 28L33 28L32 20L27 19Z', '#14141c', 0),
    k.path('M28.500 15.500L33 17.200L29 18.500ZM43.500 15.500L38 17.200L43 18.500Z', ember, 0),
    // Spadone rovente
    k.path('M47 44L53 46L51 53L46 51Z', k.mat('leather'), 1.6),
    k.path('M44 40L58 45L57 49L43 44Z', k.mat('bronze'), 1.6),
    k.cel('M49 43L56 3L63 -2L62 8L55 45Z', ['#ffb347', '#b3200f']),
    k.line('M59 4L52 42', '#fff3a6', 1.2),
    k.cel('M38 40Q48 38 50 46Q45 52 38 47Z', [iron, dark]),
  ].join('');
}

// Cacciatore del Vuoto: figura alta, cappuccio spezzato, arco lungo di luce
export function hunter(k, [cloak, dark], gold) {
  return [
    k.halo(32, 34, 32, '#6366f1'),
    k.cel('M21 26C9 33 6 47 4 60L13 52L17 61L24 50L29 55L32 38Z', [cloak, dark]),
    k.cel('M22 44H30L27 55Q30 59 23 59H18Q18 54 21 52Z', [dark, '#0b0820']),
    k.cel('M35 44H43L44 52Q50 55 47 59H38Q36 56 37 52Z', [dark, '#0b0820']),
    k.cel('M21 28Q32 23 43 28L41 49Q32 54 23 49Z', [cloak, dark]),
    k.line('M24 31L32 38L40 31M32 38V50', gold, 1.5),
    k.cel('M13 33Q13 23 22 25Q28 29 24 36Q17 39 13 33Z', ['#4f46e5', '#24205c']),
    k.cel('M41 25Q51 23 51 33Q46 39 40 35Z', ['#4f46e5', '#24205c']),
    k.cel('M47 20C47 8 38 4 31 5C24 6 18 1 14 6C19 9 19 15 20 21C20 31 26 34 33 33Q46 34 47 20Z', [cloak, dark]),
    k.path('M28 17Q35 10 43 14Q46 22 41 28Q34 31 30 27Q26 22 28 17Z', '#05030f', 0),
    k.halo(36.500, 20, 6, gold),
    k.path('M30 18L36 20.500L31 22.500ZM44 18L38 20.500L43 22.500Z', gold, 0),
    ...[[12, 16], [52, 12], [8, 40]].map(([x, y]) => k.path(`M${x} ${y - 5}l3 5l-3 5l-3-5z`, '#4f46e5', 1.4) + k.spark(x, y, 2.2, gold)),
    // Arco del Vuoto
    k.line('M50 14L44 36L50 58', gold, 1),
    k.cel('M48 10Q66 20 60 36Q66 52 48 62L47 58Q58 48 54 36Q58 24 47 14Z', ['#6d5ce8', '#2b2378'], { w: 1.8 }),
    k.halo(57, 36, 7, gold),
    k.path('M38 34.500H60L64 36L60 37.500H38Z', gold, 1),
    k.cel('M37 33Q46 32 47 38Q42 42 37 38Z', [cloak, dark], { w: 1.6 }),
  ].join('');
}

// Obelisco Corrotto: monolite con runa pulsante e catene
export function obelisk(k, [stone, dark], glow) {
  return [
    k.halo(32, 28, 30, glow),
    k.cel('M15 52H49L54 58H10Z', [stone, dark]),
    k.cel('M22 52L25 12L32 0L40 11L43 52Z', [stone, dark]),
    k.line('M32 1L33 52', '#14141c', 1.2, 0.5),
    k.line('M32 14l-4 8l8 6l-7 8l4 9', '#14141c', 4),
    k.line('M32 14l-4 8l8 6l-7 8l4 9', glow, 2),
    k.disc(32, 29, 4.5, glow, 1.6),
    k.disc(30.500, 27.500, 1.4, '#fff', 0),
    k.line('M13 30Q22 40 30 37M36 38Q45 41 52 30', '#14141c', 3),
    k.line('M13 30Q22 40 30 37M36 38Q45 41 52 30', '#8b83a8', 1.2),
    k.cel('M9 22L14 18L17 30L13 36L8 30Z', [stone, dark], { w: 1.8 }),
    k.cel('M48 20L54 18L57 30L51 36L47 29Z', [stone, dark], { w: 1.8 }),
  ].join('');
}
