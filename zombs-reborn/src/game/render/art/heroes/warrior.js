// Guerriero: corazza e mantello rosso; testa, elmo, spada e scudo su layer separati
import { CLASS_COLORS, tint } from '../bible.js';
import { colorsOf } from './palette.js';
import { pauldrons, bandCape } from './armor.js';
import { setPauldrons, setCape } from './setGear.js';

const { main, cloth } = CLASS_COLORS.warrior;
const STEEL = ['#c9d3e2', '#6b7891'];

export const cape = (k, o) => (o.aset ? setCape(k, o.aset)
  : bandCape(k, o.aband || 0, cloth, 'M22 30C12 34 7 46 9 56L18 52L22 57L29 46Z')).join('');

export const body = (k, o) => {
  const plate = colorsOf(o.armor, o.aset, STEEL);
  const shoulders = () => {
    if (o.aset) return setPauldrons(k, o.aset);
    if (o.aband) return pauldrons(k, o.armor, o.aband);
    return [
      k.cel('M14 34Q14 27 22 28Q27 30 25 37Q19 40 14 34Z', plate),
      k.cel('M41 28Q49 27 50 34Q46 40 39 37Q37 30 41 28Z', plate),
      k.disc(19.5, 33, 1.8, k.mat('gold'), 1),
      k.disc(44.5, 33, 1.8, k.mat('gold'), 1),
    ];
  };
  return [
    // Stivali
    k.cel('M22 46H30V55Q30 58 26 58H20Q19 53 22 52Z', ['#8a5a36', '#4a2c18']),
    k.cel('M34 46H42V52Q46 53 46 58H36Q34 58 34 55Z', ['#8a5a36', '#4a2c18']),
    // Corazza e sopravveste
    k.cel('M20 32Q32 27 44 32L43 49Q32 54 21 49Z', plate),
    k.cel('M27 33H39L38 52L33 55L28 52Z', main, { w: 2 }),
    k.path('M20 43Q32 47 44 43V47Q32 51 20 47Z', k.mat('leather'), 2),
    k.path('M30 43.5H37V49.5H30Z', k.mat('gold'), 1.8),
    ...shoulders(),
  ].join('');
};

// Impugnatura in (8, metà altezza), punta verso +x
export const shield = (k, o) => {
  const rim = colorsOf(o.armor, o.aset, ['#d9e1ee', '#77849c']);
  return [
    k.cel('M2 4Q12 0 22 4V14Q21 23 12 27Q3 23 2 14Z', rim),
    k.cel('M5.5 7Q12 4.5 18.5 7V14Q17.5 20 12 23Q6.500 20 5.5 14Z', o.aset ? colorsOf(null, o.aset) : main, { w: 1.6, drop: 2.5 }),
    k.path('M12 8L16 13L12 20L8 13Z', k.mat('gold'), 1.5),
    ...(o.aband >= 3 ? [k.spark(12, 14, 3, '#8fe3ff')] : []),
  ].join('');
};
