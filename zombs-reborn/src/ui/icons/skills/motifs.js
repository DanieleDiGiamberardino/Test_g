// Sagome riusabili delle skill Evolute (tela 64×64): ogni icona ne combina due o tre
import { art, shape, flat, line, disc, glow, spark, grad } from '../base.js';

export { spark, line, disc, grad };

export const icon = (bg, halo, ...layers) => art(bg, [glow(halo), ...layers].join(''));

export const turn = (body, angle, scale = 1, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy}) rotate(${angle} 32 32) translate(${32 * (1 - scale)} ${32 * (1 - scale)}) scale(${scale})">${body}</g>`;

export const sword = (m = 'steel') => [
  shape('M32 4L38 14V42H26V14Z', grad(m)), flat('M32 8L32 40L28 40V15Z', '#fff', 0.6),
  shape('M18 42H46V48H18Z', grad('gold'), 2), shape('M29 48H35V59H29Z', grad('leather'), 2), disc(32, 60, 3.5, grad('gold'), 1.5),
].join('');

export const axe = (m = 'steel') => [
  shape('M28 14H35V60H28Z', grad('wood'), 2),
  shape('M35 8C52 6 60 18 56 36C50 28 44 27 35 32Z', grad(m)), shape('M28 14L14 20L28 30Z', grad(m), 2),
  flat('M38 10C48 10 54 16 55 24C50 17 45 14 38 14Z', '#fff', 0.7),
].join('');

export const shield = (m = 'steel', crest = 'gold') => [
  shape('M32 5L55 13C55 36 46 51 32 60C18 51 9 36 9 13Z', grad(m), 3),
  shape('M32 13L47 18C46 34 41 44 32 50C23 44 18 34 17 18Z', grad(crest), 2),
  flat('M32 7L53 14V22C45 16 38 13 32 12Z', '#fff', 0.45),
].join('');

export const arrow = (m = 'steel') => [
  line('M11 53L43 21', '#07070b', 7), line('M11 53L43 21', '#b98752', 3.5),
  shape('M36 14L57 7L50 28L46 22L42 18Z', grad(m), 2),
  shape('M11 53L5 49L13 41L19 45ZM11 53L15 59L23 51L19 45Z', grad('leaf'), 1.5),
].join('');

export const bow = (m = 'wood') => [
  shape('M20 4C48 14 48 50 20 60L22 52C38 42 38 22 22 12Z', grad(m), 2.5),
  line('M21 6L21 58', '#fdf6e3', 1.8),
].join('');

export const orb = (m, r = 14, x = 32, y = 32) => [
  disc(x, y, r, grad(m), 2.5), flat(`M${x - r * 0.6} ${y - r * 0.2}Q${x - r * 0.3} ${y - r * 0.8} ${x + r * 0.4} ${y - r * 0.65}Q${x - r * 0.1} ${y - r * 0.4} ${x - r * 0.6} ${y - r * 0.2}Z`, '#fff', 0.8),
].join('');

export const burst = (m, points = 10, outer = 27, inner = 13) => {
  const d = Array.from({ length: points * 2 }, (_, i) => {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    return `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`;
  });
  return shape(`M${d.join('L')}Z`, grad(m), 2);
};

export const bolt = (m = 'bolt') => [
  shape('M36 3L14 36H28L22 61L50 24H35L44 3Z', grad(m), 2.5), flat('M37 7L20 33L28 33Z', '#fff', 0.75),
].join('');

export const flame = (m = 'fire') => [
  shape('M32 4C36 18 52 24 50 42C48 54 40 60 32 60C22 60 14 52 14 42C14 32 20 28 22 20C26 26 25 30 29 32C26 22 28 12 32 4Z', grad(m), 2.5),
  flat('M32 34C36 40 42 43 40 50C38 56 26 57 25 49C24 43 30 41 32 34Z', '#fff', 0.7),
].join('');

export const crystal = (m = 'ice') => [
  shape('M32 3L45 20L40 58H24L19 20Z', grad(m), 2.5), flat('M32 6L32 55L26 55L21 21Z', '#fff', 0.55),
  shape('M13 30L20 38L19 56L9 50ZM51 28L55 48L45 57L43 38Z', grad(m), 2),
].join('');

export const eye = (m = 'arcane') => [
  shape('M4 32C16 14 48 14 60 32C48 50 16 50 4 32Z', grad('bone'), 2.5), disc(32, 32, 10, grad(m), 2), disc(32, 32, 4, '#07070b'), spark(36, 28, 4),
].join('');

export const banner = (m = 'blood') => [
  line('M16 6V60', '#07070b', 7), line('M16 6V60', '#b98752', 3.5), disc(16, 6, 4, grad('gold'), 1.5),
  shape('M18 10H54L46 24L54 38H18Z', grad(m), 2.5), flat('M19 12H49L46 18H19Z', '#fff', 0.35),
].join('');

export const horn = (m = 'bone') => [
  shape('M9 50C5 45 7 41 11 39C24 34 31 25 34 11L51 29C39 32 26 42 18 54C15 57 11 55 9 50Z', grad(m), 2.5),
  shape('M34 9C40 7 54 23 53 31C49 34 32 16 34 9Z', grad('gold'), 2),
].join('');

export const heart = (m = 'blood') => [
  shape('M32 56C14 44 7 32 9 22C12 9 27 8 32 19C37 8 52 9 55 22C57 32 50 44 32 56Z', grad(m), 2.5),
  flat('M14 22C16 14 24 13 28 19C22 17 17 19 14 28Z', '#fff', 0.7),
].join('');

export const cross = (m = 'holy') => shape('M26 6H38V22H54V34H38V58H26V34H10V22H26Z', grad(m), 2.5);

export const hourglass = (m = 'gold') => [
  shape('M16 6H48V12C48 22 38 27 36 32C38 37 48 42 48 52V58H16V52C16 42 26 37 28 32C26 27 16 22 16 12Z', grad('bone'), 2.5),
  flat('M22 16H42C40 23 34 26 32 30C30 26 24 23 22 16ZM32 38L44 54H20Z', grad(m)),
].join('');

export const ring = (color, r = 24, width = 3, dash = '') => `<circle cx="32" cy="32" r="${r}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

export const speed = (color) => line('M3 20H18M2 32H14M5 45H20', color, 3, 0.85);

export const drop = (m = 'leaf', x = 46, y = 40) => [
  shape(`M${x} ${y - 14}C${x + 4} ${y - 6} ${x + 10} ${y} ${x + 9} ${y + 6}C${x + 8} ${y + 16} ${x - 8} ${y + 16} ${x - 9} ${y + 6}C${x - 10} ${y} ${x - 4} ${y - 6} ${x} ${y - 14}Z`, grad(m), 2),
  disc(x - 3, y + 4, 2.5, '#fff'),
].join('');
