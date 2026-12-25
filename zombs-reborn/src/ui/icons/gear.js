import { art, shape, flat, line, disc, grad } from './base.js';
import { WEAPON_SHAPES } from './weapons.js';

// Sagome dei pezzi d'armatura: `m` materiale, `t` finitura, `gem` colore della gemma
export const GEAR_SHAPES = {
  helm: (m, t, gem) => [
    shape('M13 54V30C13 16 22 8 32 8S51 16 51 30V54H40V40H36V46H28V40H24V54Z', grad(m), 3),
    shape('M29 8C27 2 38 0 46 5C40 5 37 8 36 11Z', grad('blood'), 2),
    shape('M14 27C24 23 40 23 50 27V33C40 30 24 30 14 33Z', grad(t), 2),
    shape('M29 30H35V47L32 50L29 47Z', grad(t), 1.5),
    flat('M18 30C18 18 24 12 31 11C24 16 22 22 22 30Z', '#fff', 0.55),
    disc(32, 27, 3.5, gem, 1.5),
  ].join(''),
  armor: (m, t, gem) => [
    shape('M22 9C25 17 39 17 42 9L52 14V42L46 46V55C38 60 26 60 18 55V46L12 42V14Z', grad(m), 3),
    shape('M12 14C4 14 2 24 5 31C11 28 17 25 19 20Z', grad(t), 2.5),
    shape('M52 14C60 14 62 24 59 31C53 28 47 25 45 20Z', grad(t), 2.5),
    shape('M18 45H46V51C38 55 26 55 18 51Z', grad('leather'), 2),
    line('M32 20V44M21 33C27 37 37 37 43 33', '#07070b', 2, 0.6),
    flat('M16 17L22 13C21 24 21 34 18 41L16 39Z', '#fff', 0.45),
    shape('M32 22L38 29L32 37L26 29Z', gem, 2),
  ].join(''),
  pants: (m, t, gem) => [
    shape('M18 9H46L51 56H37L32 27L27 56H13Z', grad(m), 3),
    shape('M17 8H47L48 17H16Z', grad('leather'), 2.5),
    shape('M17 33L27 31L26 42L20 46L16 41Z', grad(t), 2),
    shape('M47 33L37 31L38 42L44 46L48 41Z', grad(t), 2),
    flat('M20 19H24L19 53H16Z', '#fff', 0.4),
    shape('M28 8H36V17H28Z', grad(t), 1.5),
    disc(32, 12.5, 2.5, gem),
  ].join(''),
  boots: (m, t, gem) => [
    shape('M17 9H39V36L52 44C57 47 57 54 54 56H17Z', grad(m), 3),
    shape('M14 7H42V18H14Z', grad(t), 2.5),
    shape('M16 51H56V58H16Z', grad('leather'), 2.5),
    line('M22 26H34M22 33H34M38 44L32 50', '#07070b', 2, 0.6),
    flat('M20 20H24V48H20Z', '#fff', 0.4),
    disc(28, 12.5, 3, gem, 1.5),
  ].join(''),
  relic: (m, t, gem) => [
    shape('M32 4C40 4 44 10 42 16H22C20 10 24 4 32 4Z', grad(t), 2),
    shape('M32 13L54 30L46 54L32 61L18 54L10 30Z', grad(m), 3),
    shape('M32 24L43 34L32 50L21 34Z', gem, 2),
    flat('M16 30L30 18C24 26 20 32 20 44Z', '#fff', 0.45),
  ].join(''),
  ring: (m, t, gem) => [
    `<circle cx="32" cy="40" r="16" stroke="#07070b" stroke-width="11"/>`,
    `<circle cx="32" cy="40" r="16" stroke="${grad(m)}" stroke-width="6.5"/>`,
    `<path d="M19 34A14 14 0 0 1 30 26" stroke="#fff" stroke-width="2" stroke-opacity="0.7"/>`,
    shape('M22 22L27 25H37L42 22L38 31H26Z', grad(t), 2),
    shape('M32 4L44 16L32 28L20 16Z', gem, 2.5),
    flat('M32 7L38 15L32 14L26 15Z', '#fff', 0.75),
  ].join(''),
};

// Base neutra degli slot vuoti (l'arma dipende dalla classe: vedi itemIcon.js)
export const SLOT_SVGS = Object.fromEntries(Object.entries({ weapon: WEAPON_SHAPES.warrior, ...GEAR_SHAPES })
  .map(([slot, draw]) => [slot, art('neutral', draw('iron', 'bronze', grad('shadow')))]));
