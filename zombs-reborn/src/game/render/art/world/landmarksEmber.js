// Landmark delle Terre Ossidiana
import { BASALT, DARK, WOOD, rubble, slab, beam } from './landmarkParts.js';

export function forge(k) {
  return [
    k.ellipse(80, 106, 60, 20, 'rgba(10,6,16,0.55)', 0),
    k.cel('M30 104V60H74V104Z', BASALT, { drop: 4 }),
    k.path('M40 104V84Q40 74 52 74Q64 74 64 84V104Z', '#0d0a12', 2.4),
    k.line('M46 100h12', '#6b2a14', 3),
    k.cel('M36 60L44 30H62L68 60Z', DARK), k.cel('M40 30H66V22H40Z', BASALT),
    k.cel('M90 92H128L122 82H134V76H90L84 82L96 82Z', ['#9aa6b8', '#4a5568'], { w: 2.4 }),
    k.cel('M100 92H118L122 108H96Z', DARK),
    beam(k, 120, 118, 140, 92, WOOD, 4), k.cel('M132 86L148 92L142 100L128 94Z', DARK, { w: 2 }),
    rubble(k, [[46, 118, 8], [72, 116, 6]], BASALT),
  ].join('');
}

export function altar(k) {
  const column = (x, y, h) => k.cel(`M${x - 8} ${y}V${y - h}L${x} ${y - h - 6}L${x + 8} ${y - h}V${y}Z`, BASALT, { drop: 3 });
  return [
    k.ellipse(80, 106, 62, 22, '#1c1626', 2.4),
    column(36, 96, 46), column(124, 96, 46), column(54, 80, 30), column(106, 80, 30),
    k.halo(80, 84, 26, '#c084fc'),
    k.cel('M50 108L58 88H102L110 108Z', BASALT), k.cel('M54 88H106V80H54Z', DARK),
    k.line('M66 94l8 8l6-6l8 8l6-10', '#c084fc', 2.6),
    k.disc(80, 72, 5, '#e9d5ff', 2),
  ].join('');
}

export function quarry(k) {
  return [
    k.ellipse(80, 102, 66, 26, '#140d16', 2.6), k.ellipse(80, 104, 44, 16, '#3a120c', 0),
    k.halo(80, 106, 34, '#fb923c'),
    k.line('M50 106l16-6l12 10l18-8l14 6', '#fdba74', 3),
    slab(k, 32, 92, 24, 30, BASALT), slab(k, 128, 90, 20, 40, BASALT), slab(k, 108, 82, 18, 22, BASALT),
    beam(k, 56, 84, 66, 40, WOOD, 5), beam(k, 66, 40, 96, 50, WOOD, 4), k.line('M96 50V70', '#cbd5e1', 2),
    k.cel('M88 70H104V82H88Z', DARK, { w: 2 }),
    rubble(k, [[44, 120, 9], [112, 122, 8]], BASALT),
  ].join('');
}

export function rift(k) {
  return [
    k.halo(80, 96, 60, '#a855f7'),
    k.path('M22 112L48 96L60 100L74 80L86 92L104 74L112 92L140 82L118 104L100 104L88 118L74 106L50 116Z', '#14081f', 3),
    k.line('M34 108L58 101L74 90L86 100L104 86L112 98L128 90', '#d8b4fe', 3.4),
    slab(k, 40, 88, 14, 30, BASALT), slab(k, 122, 118, 16, 26, BASALT),
    ...[[66, 62, 6], [96, 46, 8], [112, 58, 4]].map(([x, y, r]) => k.cel(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, ['#d8b4fe', '#7e22ce'], { w: 2 })),
  ].join('');
}
