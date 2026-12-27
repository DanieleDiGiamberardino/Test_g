// Landmark di Lightshire e Valscura
import { STONE, DARK, WOOD, BURNT, BONE, rubble, slab, beam } from './landmarkParts.js';

export function cippo(k) {
  return [
    k.ellipse(80, 100, 46, 16, '#6d6a5e', 2.4),
    k.cel('M56 100H104L100 88H60Z', STONE),
    slab(k, 80, 90, 30, 66),
    k.line('M72 46H88M72 56H88M74 66H86', '#4a5264', 2.6),
    k.line('M80 30V40M75 35H85', '#e5b94a', 3),
    beam(k, 46, 98, 46, 70, WOOD, 4), k.path('M46 70L66 76L46 82Z', '#9f1239', 2),
    rubble(k, [[112, 102, 9], [52, 110, 6]], STONE),
  ].join('');
}

export function cart(k) {
  return [
    k.cel('M42 96L48 62L112 72L106 108Z', WOOD, { drop: 4 }),
    k.line('M58 66L54 98M74 68L70 102M90 70L86 104', '#4a2c14', 2.4),
    k.disc(116, 86, 17, '#5f3b1c', 3), k.disc(116, 86, 6, '#9aa6b8', 2),
    k.line('M116 70V102M100 86H132', '#2b1a0c', 3),
    k.ellipse(40, 112, 16, 7, '#5f3b1c', 3), k.disc(40, 112, 3, '#9aa6b8', 1.6),
    beam(k, 44, 80, 18, 64),
    k.cel('M58 112Q52 100 62 98Q72 102 68 114Z', ['#d8c08a', '#8f7440']),
    k.cel('M82 118Q78 108 90 108Q100 112 92 120Z', ['#d8c08a', '#8f7440']),
  ].join('');
}

export function farm(k) {
  return [
    k.ellipse(80, 102, 66, 22, 'rgba(30,20,16,0.55)', 0),
    k.cel('M34 100V66L52 56V100Z', BURNT), k.cel('M52 100V76H66V100Z', BURNT, { w: 2 }),
    k.cel('M108 104V58L122 70V104Z', BURNT),
    beam(k, 34, 66, 72, 40, BURNT), beam(k, 72, 40, 92, 62, BURNT), beam(k, 60, 100, 118, 84, BURNT),
    k.cel('M84 100V46H98V100Z', DARK), k.cel('M81 46H101V38H81Z', DARK),
    rubble(k, [[62, 112, 10], [96, 114, 8], [124, 112, 7]], BURNT),
    k.line('M70 108l4-6M90 106l2-5M46 110l5-4', '#fb923c', 2.4),
  ].join('');
}

export function stonecircle(k) {
  const back = [[50, 74, 14, 30], [80, 64, 16, 34], [110, 74, 14, 30]];
  const front = [[34, 100, 15, 36], [126, 100, 15, 36], [58, 118, 14, 24], [102, 118, 14, 24]];
  return [
    k.ellipse(80, 96, 54, 28, 'rgba(36,66,36,0.6)', 0),
    ...back.map(([x, y, w, h]) => slab(k, x, y, w, h)),
    k.cel('M66 100Q80 90 94 100Q80 108 66 100Z', DARK),
    k.line('M72 99H88M80 94V104', '#a7f3d0', 2),
    ...front.map(([x, y, w, h]) => slab(k, x, y, w, h)),
  ].join('');
}

export function arch(k) {
  return [
    k.cel('M24 104V40H44V104Z', STONE, { drop: 4 }),
    k.cel('M116 104V58L124 50L136 62V104Z', STONE, { drop: 4 }),
    k.cel('M24 42Q52 6 92 22L86 38Q58 28 44 48Z', STONE),
    k.line('M28 56H40M28 72H40M120 70H132M120 86H132M56 24L62 38', '#3a4356', 2),
    k.path('M30 104Q34 84 30 68Q42 82 40 104Z', '#4d7c5a', 1.6),
    rubble(k, [[98, 112, 11], [76, 118, 7], [142, 110, 7], [20, 112, 8]], STONE),
  ].join('');
}

export function sanctum(k) {
  return [
    k.ellipse(80, 102, 62, 24, '#44424e', 2.4), k.ellipse(80, 100, 46, 17, '#55525f', 1.6),
    ...[[36, 92, 46], [124, 92, 30], [54, 76, 26], [106, 76, 50]].map(([x, y, h]) => k.cel(`M${x - 7} ${y}V${y - h}L${x + 1} ${y - h + 6}L${x + 7} ${y - h - 3}V${y}Z`, STONE, { w: 2.4, drop: 3 })),
    k.halo(80, 80, 24, '#a78bfa'),
    k.cel('M66 100L70 80H90L94 100Z', DARK), k.disc(80, 76, 6, '#c4b5fd', 2),
    rubble(k, [[46, 116, 8], [116, 114, 10]], STONE),
  ].join('');
}

export function ossuary(k) {
  const skull = (x, y, r) => k.disc(x, y, r, '#f1e6c8', 2.2) + k.disc(x - r * 0.4, y, r * 0.24, '#14141c', 0) + k.disc(x + r * 0.4, y, r * 0.24, '#14141c', 0);
  return [
    k.ellipse(80, 104, 58, 20, 'rgba(20,18,26,0.55)', 0),
    k.cel('M54 100V62Q54 40 80 40Q106 40 106 62V100Z', DARK, { drop: 5 }),
    k.path('M68 100V74Q68 62 80 62Q92 62 92 74V100Z', '#100d16', 2.4),
    skull(80, 50, 9),
    k.line('M34 108L58 98M40 118L66 112M104 110L130 100', '#e8dcbc', 4),
    skull(44, 100, 8), skull(56, 112, 7), skull(116, 108, 9), skull(102, 118, 6),
    beam(k, 122, 96, 128, 58, BONE, 4), k.path('M128 58L146 64L128 72Z', '#4c1d57', 2),
  ].join('');
}

export function bivouac(k) {
  return [
    k.ellipse(80, 104, 60, 20, 'rgba(60,40,24,0.45)', 0),
    k.cel('M24 96L52 50L82 96Z', ['#7c4a2a', '#3f2414'], { drop: 4 }), k.path('M44 96L52 70L62 96Z', '#1a100a', 2),
    k.cel('M96 90L118 58L140 90Z', ['#6b5a3a', '#342a18'], { drop: 3 }),
    k.halo(88, 104, 22, '#fb923c'),
    beam(k, 76, 112, 100, 102, BURNT, 5), beam(k, 76, 102, 100, 112, BURNT, 5),
    k.path('M82 104Q80 90 88 82Q96 92 94 104Z', '#fbbf24', 2),
    beam(k, 118, 116, 140, 96, WOOD, 4), k.disc(128, 114, 8, '#8a6238', 2.4),
  ].join('');
}
