// Guerriero: elmo crestato, piastre e mantello rosso; spada larga e scudo su layer separati
import { CLASS_COLORS, tint } from '../bible.js';

const { main, cloth } = CLASS_COLORS.warrior;
const STEEL = ['#c9d3e2', '#6b7891'];

export const body = (k, o) => {
  const plate = tint(o.armor, STEEL);
  const helm = tint(o.helm, STEEL);
  return [
    // Mantello
    k.cel('M22 30C12 34 7 46 9 56L18 52L22 57L29 46Z', cloth),
    // Stivali
    k.cel('M22 46H30V55Q30 58 26 58H20Q19 53 22 52Z', ['#8a5a36', '#4a2c18']),
    k.cel('M34 46H42V52Q46 53 46 58H36Q34 58 34 55Z', ['#8a5a36', '#4a2c18']),
    // Corazza e sopravveste
    k.cel('M20 32Q32 27 44 32L43 49Q32 54 21 49Z', plate),
    k.cel('M27 33H39L38 52L33 55L28 52Z', main, { w: 2 }),
    k.path('M20 43Q32 47 44 43V47Q32 51 20 47Z', k.mat('leather'), 2),
    k.path('M30 43.5H37V49.5H30Z', k.mat('gold'), 1.8),
    // Spallacci
    k.cel('M14 34Q14 27 22 28Q27 30 25 37Q19 40 14 34Z', plate),
    k.cel('M41 28Q49 27 50 34Q46 40 39 37Q37 30 41 28Z', plate),
    k.disc(19.5, 33, 1.8, k.mat('gold'), 1),
    k.disc(44.5, 33, 1.8, k.mat('gold'), 1),
    // Cresta
    k.cel('M37 8C30 0 17 3 14 16C20 11 24 12 26 14Z', cloth),
    // Elmo
    k.cel('M20 20C20 10 26 6 34 6C43 6 47 13 47 21V29Q35 35 22 30Z', helm),
    k.path('M31 17Q40 15 47 18V23Q39 21 36 24V31L31 32Z', '#14141c', 0),
    k.disc(37.5, 20, 1.5, '#8fe3ff', 0),
    k.disc(43.5, 20, 1.5, '#8fe3ff', 0),
    k.line('M22 27Q27 29 31 29', '#14141c', 1.6),
    k.flat('M24 17Q25 10 32 8Q28 12 28 17Z', '#fff', 0.55),
  ].join('');
};

// Impugnatura in (8, 10), punta verso +x
export const sword = (k, o) => {
  const blade = tint(o.weapon, ['#eef3fa', '#8d9ab1']);
  return [
    k.path('M5 7.8H13V12.2H5Z', k.mat('leather'), 2),
    k.disc(4, 10, 2.8, k.mat('gold'), 2),
    k.cel('M15 5.5H33L39 10L33 14.5H15Z', blade, { drop: 2.5 }),
    k.line('M17 10H32', '#14141c', 1, 0.45),
    k.path('M12.5 2H16.5V18H12.5Z', k.mat('gold'), 2),
  ].join('');
};

export const shield = (k, o) => {
  const rim = tint(o.armor, ['#d9e1ee', '#77849c']);
  return [
    k.cel('M2 4Q12 0 22 4V14Q21 23 12 27Q3 23 2 14Z', rim),
    k.cel('M5.5 7Q12 4.5 18.5 7V14Q17.5 20 12 23Q6.500 20 5.5 14Z', main, { w: 1.6, drop: 2.5 }),
    k.path('M12 8L16 13L12 20L8 13Z', k.mat('gold'), 1.5),
  ].join('');
};
