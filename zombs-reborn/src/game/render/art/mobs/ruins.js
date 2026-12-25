// Predone, Guardiano d'Ossa e Cultista delle Rovine
export const RAIDER_POINTS = { shoulders: [[21, 32], [43, 32]], chest: [32, 40], head: [33, 16], back: [16, 36] };
export const GUARDIAN_POINTS = { shoulders: [[16, 30], [46, 30]], chest: [31, 39], head: [33, 15], back: [13, 36] };
export const CULTIST_POINTS = { shoulders: [[23, 32], [42, 32]], chest: [32, 42], head: [33, 14], back: [18, 38] };

// Snello, bandana e due lame ricurve
export function raider(k, [cloth, dark], trim) {
  const blade = 'M0 0Q12 -5 20 -14Q18 -2 4 5Z';
  return [
    `<g transform="translate(14 42) scale(-1 1) rotate(-8)">${k.path(blade, k.mat('steel'), 2)}</g>`,
    k.cel('M22 45H30L28 55Q31 58 25 58H19Q19 53 23 52Z', ['#5a3b28', '#2f1c10']),
    k.cel('M34 45H42L42 52Q46 53 46 58H37Q34 56 35 52Z', ['#5a3b28', '#2f1c10']),
    k.cel('M22 30Q32 26 43 30L41 48Q32 52 23 48Z', [cloth, dark]),
    k.line('M24 31L40 47', '#14141c', 4.5),
    k.line('M24 31L40 47', trim, 2),
    k.path('M22 43Q32 47 42 43V47Q32 51 22 47Z', k.mat('leather'), 1.8),
    k.cel('M17 30Q22 25 27 30L22 37Z', [dark, '#241505'], { w: 2 }),
    // Testa con cappuccio e maschera
    k.cel('M22 20C22 9 30 7 34 7C42 7 46 13 45 22Q44 31 34 32Q22 31 22 20Z', ['#e0ab82', '#a8704c']),
    k.cel('M20 20C17 6 32 3 40 6Q48 9 46 18Q34 12 20 20Z', [cloth, dark]),
    k.path('M21 18L11 24L14 17L8 15L21 13Z', trim, 2),
    k.cel('M27 25Q36 23 46 23Q44 33 36 34Q28 32 27 25Z', [dark, '#2b1a06'], { drop: 2 }),
    k.path('M30 19L37 20.500L36 23L31 22ZM40 20.500L45 19L44.500 22L41 23Z', '#14141c', 0),
    k.disc(34, 21, 1.1, '#ffd24a', 0),
    k.disc(42.500, 21, 1.1, '#ffd24a', 0),
    `<g transform="translate(46 42) rotate(4)">${k.path(blade, k.mat('steel'), 2)}${k.path('M-2 -2L5 6L1 8L-4 1Z', k.mat('leather'), 1.6)}</g>`,
  ].join('');
}

// Scheletro massiccio: costole, scudo rotondo e mazza d'osso
export function guardian(k, [bone, shadow], plate) {
  return [
    k.cel('M20 45H28V55Q31 59 24 58H17Q17 54 20 52Z', [bone, shadow]),
    k.cel('M36 45H44V52Q49 54 48 58H38Q36 56 36 52Z', [bone, shadow]),
    k.path('M20 28Q32 22 44 28L40 48Q32 52 24 48Z', '#2a2320', 2.5),
    // Costole e colonna
    ...[31, 36, 41].map((y) => k.line(`M23 ${y}Q32 ${y + 4} 42 ${y}`, '#14141c', 5) + k.line(`M23 ${y}Q32 ${y + 4} 42 ${y}`, bone, 2.6)),
    k.line('M32 28L32 48', bone, 3),
    k.cel('M24 45Q32 42 41 45L38 51Q32 54 27 51Z', [bone, shadow], { w: 2 }),
    // Spallacci di ferro
    k.cel('M10 33Q9 22 21 23Q28 26 24 36Q16 41 10 33Z', [plate, '#2c2926']),
    k.cel('M40 24Q53 21 54 33Q48 41 39 35Q36 27 40 24Z', [plate, '#2c2926']),
    // Teschio
    k.cel('M22 17C22 4 46 4 46 18Q46 24 42 25L42 31Q34 34 27 30L26 25Q22 23 22 17Z', [bone, shadow]),
    k.path('M29 16Q33 14 35 18Q33 22 29 20ZM39 18Q41 14 45 16Q45 21 41 21Z', '#14141c', 0),
    k.disc(32.500, 18, 1.4, '#ff6a3d', 0),
    k.disc(42, 18, 1.4, '#ff6a3d', 0),
    k.line('M30 27H41M33 26V30M37 26V30', '#14141c', 1.3),
    // Scudo rotondo e mazza
    k.cel('M4 42A11 11 0 1 1 4 42.100Z', [plate, '#2c2926']),
    k.disc(15, 42, 3.5, k.mat('bronze'), 1.8),
    k.path('M47 44L55 30L58 32L51 46Z', k.mat('wood'), 2),
    k.cel('M52 22Q58 17 62 23Q64 30 58 33Q51 32 52 22Z', [bone, shadow]),
    k.cel('M43 39Q51 38 52 45Q48 50 42 46Z', [bone, shadow], { w: 2 }),
  ].join('');
}

// Veste a punta, volto nel buio e globo d'ombra
export function cultist(k, [robe, dark], rune) {
  return [
    k.cel('M23 30Q32 25 42 30L50 55L44 53L40 58L33 54L26 58L22 53L14 56Z', [robe, dark]),
    k.path('M29 34H36L39 53L32 50L27 53Z', '#1e1b4b', 1.8),
    k.line('M32.500 37V48M29 42L36 42', rune, 1.5),
    k.path('M21 42Q32 46 43 42V45.500Q32 49.500 21 45.500Z', k.mat('leather'), 1.8),
    // Cappuccio a punta piegata
    k.cel('M45 24C46 13 38 8 31 7C24 6 18 0 10 2C17 6 17 13 19 20C19 31 26 36 33 35C42 35 45 31 45 24Z', [robe, dark]),
    k.path('M28 20Q34 12 42 16Q46 22 42 29Q35 33 30 29Q26 25 28 20Z', '#0b0716', 0),
    k.path('M31 21L37 23L32 25ZM43 21L38 23L42 25Z', rune, 0),
    k.cel('M19 36Q26 34 27 40L21 46Q15 43 19 36Z', [robe, dark], { w: 2 }),
    // Manica e globo
    k.cel('M37 34Q48 33 52 41L45 45Q40 41 36 40Z', [robe, dark], { w: 2 }),
    k.halo(53, 37, 11, rune),
    k.disc(53, 37, 5, rune, 1.8),
    k.disc(51.500, 35.500, 1.6, '#ffffff', 0),
  ].join('');
}
