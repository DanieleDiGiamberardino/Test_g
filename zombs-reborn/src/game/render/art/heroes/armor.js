// Spallacci e mantelli per fascia, uguali nella forma per tutte le classi
import { colorsOf, GILT, IRON, RUNE } from './palette.js';

const STEEL = ['#c9d3e2', '#6b7891'];
const LEATHER = ['#a9724a', '#5e3720'];

// Spalle in (19.5, 33) e (44.5, 33). Fascia 0: nessuno (il Guerriero ha i suoi)
export function pauldrons(k, rarity, band) {
  if (!band) return [];
  if (band === 1) {
    const c = colorsOf(rarity, null, LEATHER);
    return [
      k.cel('M14 35Q14 28 22 29Q27 31 25 36Q19 39 14 35Z', c),
      k.cel('M41 29Q49 28 50 35Q45 39 39 36Q37 31 41 29Z', c),
      k.disc(19.5, 33, 1.7, k.mat('iron'), 1), k.disc(44.5, 33, 1.7, k.mat('iron'), 1),
    ];
  }
  const c = colorsOf(rarity, null, band === 4 ? ['#e0a82e', '#7a4a0c'] : STEEL);
  return [
    ...(band === 4 ? [
      k.path('M14 30L6 20L19 27Z', k.mat('bone'), 1.6), k.path('M50 30L58 20L45 27Z', k.mat('bone'), 1.6),
    ] : []),
    k.cel('M11 37Q10 26 21 26Q29 28 27 37Q18 42 11 37Z', c),
    k.cel('M38 26Q50 25 53 36Q46 42 37 37Q34 30 38 26Z', c),
    k.line('M13 34Q19 31 26 33M38 33Q45 31 51 34', '#14141c', 1.4, 0.7),
    ...(band === 3 ? [k.spark(19, 31, 3.2, RUNE), k.spark(45, 31, 3.2, RUNE)] : [
      k.disc(19.5, 31, 2, k.mat('gold'), 1), k.disc(44.5, 31, 2, k.mat('gold'), 1),
    ]),
  ];
}

const LONG = 'M23 30C11 34 4 46 5 58L13 54L19 59L24 53L31 46Z';
const DRAGON = 'M25 30C10 27 1 40 1 57L7 50L10 59L16 51L21 59L25 51L32 44Z';

// `base` = il mantello di fascia 0 della classe (o null): resta anche in fascia 1
export function bandCape(k, band, colors, base) {
  if (band <= 1) return base ? [k.cel(base, colors)] : band ? [k.cel('M24 31C17 34 14 42 15 50L22 47L26 50L31 42Z', colors)] : [];
  if (band === 4) {
    return [
      k.cel(DRAGON, colors),
      k.line('M3 55L7 50L10 57L16 51L21 57L25 51', GILT[1], 1.2),
      k.line('M22 32C12 34 6 42 4 50', GILT[0], 1.4, 0.8),
    ];
  }
  return [
    k.cel(LONG, colors),
    ...(band === 3 ? [k.line('M6 55L13 51L19 56L24 50', IRON[0], 1.8), k.spark(13, 45, 3, RUNE)] : []),
  ];
}
