import { art, shape, flat, line, disc, glow, spark, grad } from '../base.js';

// Freccia rivolta verso l'alto, con punta in (x, y)
const arrow = (x, y, length, head = 'steel') => [
  line(`M${x} ${y + 8}V${y + length}`, '#07070b', 6),
  line(`M${x} ${y + 8}V${y + length}`, '#b98752', 3),
  shape(`M${x} ${y}L${x + 6} ${y + 13}L${x} ${y + 9}L${x - 6} ${y + 13}Z`, grad(head), 2),
  shape(`M${x} ${y + length - 9}L${x + 6} ${y + length - 3}V${y + length + 3}L${x} ${y + length - 2}L${x - 6} ${y + length + 3}V${y + length - 3}Z`, grad('leaf'), 1.5),
].join('');

export const ARCHER_SKILL_ART = {
  // Tre frecce a ventaglio
  rapidshot: art('archer', [
    glow('leaf'),
    line('M8 50L18 36M56 50L46 36M32 62V56', '#d9ffd2', 2.5, 0.7),
    `<g transform="rotate(16 32 58)">${arrow(32, 8, 46)}</g>`,
    `<g transform="rotate(52 32 52)">${arrow(32, 10, 40)}</g>`,
    `<g transform="rotate(-20 32 58)">${arrow(32, 8, 46)}</g>`,
    spark(52, 12, 5),
  ].join('')),
  // Freccia pesante che sfonda un anello d'urto
  pierce: art('archer', [
    glow('leaf', 40, 24),
    `<ellipse cx="34" cy="30" rx="9" ry="20" transform="rotate(45 34 30)" stroke="#d9ffd2" stroke-width="3" stroke-opacity="0.85"/>`,
    `<ellipse cx="22" cy="42" rx="6" ry="13" transform="rotate(45 22 42)" stroke="#d9ffd2" stroke-width="2" stroke-opacity="0.5"/>`,
    line('M7 57L44 20', '#07070b', 9),
    line('M7 57L44 20', '#b98752', 5),
    shape('M60 4L54 30L47 23L41 17L34 10Z', grad('steel'), 2.5),
    flat('M58 6L47 17L38 11Z', '#fff', 0.7),
    shape('M16 48L6 46L2 52L10 54L12 62L18 58Z', grad('leaf'), 2),
  ].join('')),
  // Nube scura che riversa frecce
  rain: art('archer', [
    glow('leaf', 32, 46),
    shape('M12 22C3 22 4 9 14 10C17 2 31 1 34 8C42 2 54 6 52 14C62 13 63 24 52 23Z', grad('shadow')),
    flat('M15 11C19 5 28 4 32 10C26 8 20 8 15 11Z', '#fff', 0.35),
    `<g transform="rotate(180 16 41)">${arrow(16, 22, 30)}</g>`,
    `<g transform="rotate(180 34 46)">${arrow(34, 30, 30)}</g>`,
    `<g transform="rotate(180 51 40)">${arrow(51, 21, 30)}</g>`,
  ].join('')),
  // Stivale alato che balza all'indietro
  leap: art('archer', [
    glow('leaf', 30, 28),
    line('M57 55C55 30 34 14 14 24', '#d9ffd2', 4, 0.8),
    shape('M22 20L8 22L14 34Z', grad('leaf'), 2),
    shape('M30 16H45V34L55 42C59 45 59 52 56 54H30Z', grad('leather'), 3),
    shape('M28 15H47V23H28Z', grad('gold'), 2),
    shape('M30 49H56V55H30Z', grad('iron'), 2),
    shape('M31 28C20 22 12 26 7 36C15 34 17 36 18 39C22 36 25 37 26 40C28 37 30 36 32 37Z', grad('bone'), 2),
    spark(52, 12, 5),
  ].join('')),
};
