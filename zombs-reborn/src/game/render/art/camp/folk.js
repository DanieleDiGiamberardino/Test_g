// Abitanti dei villaggi, stessa griglia degli eroi (64×60, piedi in 32, 56)
import { SKIN } from '../bible.js';

const boots = (k) => [k.cel('M21 50H30V57H19Z', ['#6a4228', '#341d10']), k.cel('M35 50H43L45 57H35Z', ['#6a4228', '#341d10'])].join('');
const eyes = (k) => k.disc(35, 22, 1.7, '#14141c', 0) + k.disc(42, 22, 1.7, '#14141c', 0);
const face = (k) => k.cel('M22 20C22 9 45 9 45 21Q45 33 33 33Q22 32 22 20Z', SKIN);

export const elder = (k) => [
  k.path('M50 8h3.500v49h-3.500z', k.mat('wood'), 1.8),
  k.disc(52, 8, 4.5, k.mat('gold'), 1.8),
  boots(k),
  k.cel('M23 31Q32 27 42 31L47 53Q32 58 18 53Z', ['#8b4ce0', '#46208a']),
  k.path('M22 42Q32 46 43 42V45.500Q32 49.500 22 45.500Z', k.mat('gold'), 1.8),
  face(k),
  k.cel('M23 27Q33 33 45 26Q45 40 35 48Q24 40 23 27Z', ['#f4f4fb', '#b9b9cf'], { w: 2 }),
  k.line('M31 19h7M40 19h5', '#f4f4fb', 2.4),
  eyes(k),
  k.cel('M21 20Q18 8 32 7Q45 7 46 17Q34 11 21 20Z', ['#f4f4fb', '#b9b9cf'], { w: 2 }),
  k.disc(49, 37, 3.6, '#f6c79b', 1.8),
].join('');

export const guard = (k) => [
  k.path('M50 10h3.500v47h-3.500z', k.mat('wood'), 1.8),
  k.path('M51.800 -1L57 9L51.800 13L46.500 9Z', k.mat('steel'), 1.8),
  boots(k),
  k.cel('M21 31Q32 27 43 31L42 51Q32 55 22 51Z', ['#38a3dc', '#12577f']),
  k.cel('M22 31Q32 28 42 31L41 40Q32 43 23 40Z', ['#c9d3e2', '#6b7891']),
  k.path('M22 43Q32 47 43 43V46.500Q32 50.500 22 46.500Z', k.mat('leather'), 1.8),
  face(k),
  k.line('M39 28h5', '#14141c', 1.4),
  eyes(k),
  k.cel('M19 19C19 2 47 2 47 19L42 17Q33 13 24 17Z', ['#c9d3e2', '#6b7891']),
  k.cel('M31 4Q22 -3 13 8Q22 5 29 9Z', ['#38a3dc', '#12577f'], { w: 2 }),
  k.cel('M9 33Q18 30 24 34V43Q23 50 16 54Q9 50 9 43Z', ['#38a3dc', '#12577f'], { w: 2.2 }),
  k.disc(16.500, 42, 3.4, k.mat('gold'), 1.4),
  k.disc(49, 37, 3.6, '#f6c79b', 1.8),
].join('');

export const scout = (k) => [
  k.cel('M22 29C13 33 9 45 11 54L22 50L29 36Z', ['#2f7a6f', '#0e3d36']),
  boots(k),
  k.cel('M23 31Q32 27 42 31L42 51Q32 55 23 51Z', ['#1f9c8a', '#0b5348']),
  k.line('M24 32L41 49', '#14141c', 4),
  k.line('M24 32L41 49', '#d8b77a', 1.8),
  k.path('M23 43Q32 47 43 43V46.500Q32 50.500 23 46.500Z', k.mat('leather'), 1.8),
  face(k),
  k.cel('M20 24C15 5 35 3 42 8Q49 12 46 19Q37 12 30 14Q27 20 28 28L20 36Z', ['#8a4a2a', '#4a2010']),
  k.line('M39 28q2 1.500 4 0', '#14141c', 1.4),
  eyes(k),
  k.path('M24 12Q34 8 45 14L44 17Q34 12 24 16Z', '#1f9c8a', 1.4),
  k.disc(45, 40, 3.6, '#f6c79b', 1.8),
  k.path('M43 36L58 33L59 38L45 42Z', k.mat('bronze'), 1.8),
].join('');

export const nomad = (k) => [
  k.path('M9 14h3.500v43h-3.500z', k.mat('wood'), 1.8),
  k.disc(10.750, 12, 4, '#38bdf8', 1.8),
  boots(k),
  k.cel('M22 31Q32 27 42 31L48 54Q32 59 17 54Z', ['#e8c27a', '#9a6b2c']),
  k.cel('M29 30L36 30L38 54L27 54Z', ['#b4532a', '#6e2a12'], { w: 1.8 }),
  k.path('M22 41Q32 45 43 41V45Q32 49 22 45Z', k.mat('leather'), 1.8),
  face(k),
  k.cel('M19 22C16 2 50 2 47 22L43 18Q33 12 23 18L20 34Z', ['#c0352c', '#6d1418']),
  k.path('M22 26Q33 30 45 26L43 37Q33 42 24 36Z', '#e8c27a', 1.8),
  eyes(k),
  k.disc(33, 11, 2.6, k.mat('gold'), 1.4),
  k.disc(14, 40, 3.6, '#f6c79b', 1.8),
].join('');

export const warden = (k) => [
  k.cel('M20 30C9 34 7 48 10 56L22 51L28 36Z', ['#64748b', '#293548']),
  boots(k),
  k.cel('M21 31Q32 27 43 31L43 52Q32 56 21 52Z', ['#3b6ea8', '#1b3558']),
  k.path('M19 30Q32 24 45 30Q44 39 32 37Q20 39 19 30Z', '#eef4fb', 2),
  k.path('M22 43Q32 47 43 43V46.500Q32 50.500 22 46.500Z', k.mat('leather'), 1.8),
  face(k),
  eyes(k),
  k.cel('M23 27Q33 31 45 26Q43 39 34 41Q25 38 23 27Z', ['#9a5b30', '#56300f'], { w: 2 }),
  k.cel('M19 18C19 0 48 0 47 18L42 16Q33 12 24 16Z', ['#c9d3e2', '#6b7891']),
  k.path('M19 17Q33 11 47 17V21Q33 16 19 21Z', '#eef4fb', 1.6),
  k.path('M54 6h3v51h-3z', k.mat('wood'), 1.8),
  k.path('M55.500 -2L61 10L55.500 14L50 10Z', k.mat('steel'), 1.8),
  k.disc(52, 38, 3.6, '#f6c79b', 1.8),
].join('');

export const smith = (k) => [
  boots(k),
  k.cel('M21 31Q32 27 43 31L43 51Q32 55 21 51Z', ['#7f3a22', '#3d1608']),
  k.cel('M25 34H40L42 54Q32 58 23 54Z', ['#8a6a4a', '#46311f'], { w: 2 }),
  k.line('M26 35l-3-5M39 35l3-5', '#14141c', 1.8),
  face(k),
  k.line('M31 18h6M40 18h5', '#14141c', 2),
  eyes(k),
  k.cel('M24 27Q33 31 44 27Q45 38 34 45Q24 39 24 27Z', ['#2e2a30', '#141218'], { w: 2 }),
  k.disc(33, 8, 2.4, '#c4845c', 0),
  k.path('M50 22h3.500v26h-3.500z', k.mat('wood'), 1.8),
  k.cel('M43 14H61V25H43Z', ['#c9d3e2', '#566174']),
  k.disc(52, 38, 3.8, '#f6c79b', 1.8),
  k.path('M14 36Q20 34 22 40L18 47Q12 44 14 36Z', '#f6c79b', 1.8),
].join('');
