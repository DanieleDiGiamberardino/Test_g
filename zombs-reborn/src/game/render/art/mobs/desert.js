// Scorpione delle Dune e Sacerdote Solare (Deserto Cremisi), rivolti verso destra
export const SCORPION_POINTS = { shoulders: [[23, 36], [42, 36]], chest: [33, 43], head: [48, 34], back: [14, 40] };
export const PRIEST_POINTS = { shoulders: [[23, 32], [42, 32]], chest: [32, 42], head: [33, 14], back: [18, 38] };

// Basso e largo, chele davanti e coda col pungiglione arcuata sopra il dorso
export function scorpion(k, [shell, dark], sting) {
  const leg = (d) => k.line(d, '#14141c', 6) + k.line(d, dark, 3);
  return [
    ...['M22 46L12 50L10 57', 'M29 48L24 53L22 58', 'M38 48L42 53L42 58', 'M44 45L52 50L54 57'].map(leg),
    // Coda a segmenti
    k.cel('M19 42Q6 40 6 28Q7 18 15 15L19 22Q13 26 15 32Q18 36 25 36Z', [shell, dark]),
    k.cel('M10 18Q14 6 27 8Q33 11 32 17L25 20Q22 15 18 18Z', [shell, dark], { w: 2 }),
    k.path('M27 13Q38 12 40 25Q33 19 27 19Z', sting, 2),
    k.disc(40, 27, 2, sting, 1.2),
    // Corpo corazzato
    k.cel('M17 42Q20 31 34 32Q48 33 49 43Q45 51 32 51Q19 50 17 42Z', [shell, dark]),
    k.line('M26 34Q23 42 27 49M35 33Q33 42 36 50', '#14141c', 1.8),
    // Chele
    k.cel('M44 40Q50 34 56 36L63 31Q64 40 58 42L63 46Q55 50 50 45Q45 47 44 40Z', [shell, dark]),
    k.cel('M36 46Q42 44 47 49L56 46Q55 54 49 54L54 59Q44 61 40 54Z', [shell, dark], { w: 2 }),
    k.disc(44, 36, 1.8, sting, 0.8),
    k.disc(48.500, 37.500, 1.5, sting, 0.8),
  ].join('');
}

// Veste chiara, copricapo a disco solare e bastone con la brace
export function priest(k, [linen, dark], gold) {
  return [
    k.halo(32, 14, 17, gold),
    k.disc(32, 13, 11, gold, 2),
    k.disc(32, 13, 6, '#fff3c4', 0),
    k.cel('M24 30Q32 25 42 30L47 56Q32 61 18 56Z', [linen, dark]),
    k.path('M29 31H37L39 57H28Z', '#b91c1c', 1.8),
    k.line('M33 36V52', gold, 2),
    k.path('M22 44Q32 48 43 44V48Q32 52 22 48Z', gold, 1.8),
    // Testa rasata con fascia
    k.cel('M25 20C25 10 43 10 42 21Q41 30 33 30Q26 29 25 20Z', ['#b9784f', '#7d4a2c']),
    k.path('M25 17Q33 13 42 17V20Q33 16 25 20Z', gold, 1.6),
    k.disc(35, 22.500, 1.3, '#fff7d6', 0),
    k.disc(40, 22.500, 1.3, '#fff7d6', 0),
    k.cel('M19 33Q26 30 28 37L23 46Q15 42 19 33Z', [linen, dark], { w: 2 }),
    k.cel('M37 33Q47 32 50 40L44 45Q40 40 36 39Z', [linen, dark], { w: 2 }),
    // Bastone solare
    k.path('M50 16H53L51 57H48Z', k.mat('wood'), 1.8),
    k.halo(52, 13, 10, '#ff8a1f'),
    k.disc(52, 13, 4.5, k.mat('fire'), 1.8),
    k.path('M45 10Q52 1 59 10Q52 7 45 10Z', gold, 1.4),
  ].join('');
}
