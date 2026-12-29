import { shape, flat, line, disc, grad } from './base.js';

// Emblema e colore di ogni Set, disegnati nel medaglione in basso a destra (centro 49,49)
export const SET_STYLES = {
  ratkin_king: { color: '#f2c14e', emblem: shape('M41 54L40 43L45 48L49 41L53 48L58 43L57 54Z', grad('gold'), 1.5) },
  ashen: { color: '#e8a58f', emblem: shape('M49 40C54 45 58 48 56 53C54 59 44 59 42 53C41 49 44 46 46 47C45 44 47 42 49 40Z', grad('fire'), 1.5) },
  sage: { color: '#7db8ff', emblem: shape('M40 43C44 41 47 42 49 45C51 42 54 41 58 43V55C54 53 51 54 49 57C47 54 44 53 40 55Z', grad('bone'), 1.5) + line('M49 45V56', '#16305f', 1.5) },
  seeker: { color: '#5ee6a8', emblem: shape('M39 49Q49 38 59 49Q49 60 39 49Z', grad('bone'), 1.5) + disc(49, 49, 4, grad('set-seeker'), 1.2) + disc(49, 49, 1.5, '#07070b') },
  conqueror: { color: '#ff7a6b', emblem: shape('M42 57V41H45V44H47V41H51V44H53V41H56V57H51V51H47V57Z', grad('set-conqueror'), 1.5) },
  eclipse: { color: '#ffb36b', emblem: disc(49, 49, 8.5, grad('fire'), 1.2) + disc(52, 46.5, 7.5, '#1d1145') + flat('M42 52C44 56 48 58 52 57C47 57 44 55 42 52Z', '#fff', 0.6) },
  void: { color: '#c45fdc', emblem: line('M49 49C52 46 55 51 51 53C45 55 42 48 46 44C51 39 59 43 58 50C57 59 46 61 41 55', '#e3a6f0', 2.5) },
};

// Cornice ornata e medaglione del Set, da sovrapporre al pezzo
export function setOverlay(setId) {
  const { color, emblem } = SET_STYLES[setId];
  return [
    `<rect x="3.5" y="3.5" width="57" height="57" rx="6" stroke="${color}" stroke-width="1.5"/>`,
    flat('M3 3H12L3 12ZM61 3H52L61 12ZM3 61V52L12 61Z', color),
    disc(49, 49, 12.5, '#0b0a10'),
    `<circle cx="49" cy="49" r="12.5" stroke="${color}" stroke-width="2"/>`,
    emblem,
  ].join('');
}
