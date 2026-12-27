// Landmark del Deserto
import { STONE, WOOD, BONE, SAND, rubble, slab, beam } from './landmarkParts.js';

export function well(k) {
  return [
    k.ellipse(80, 104, 54, 20, 'rgba(120,70,30,0.4)', 0),
    beam(k, 54, 100, 56, 46), beam(k, 106, 100, 104, 46), beam(k, 46, 48, 114, 44),
    k.line('M82 46V74', '#2b1a0c', 2.4), k.cel('M74 74H90L87 86H77Z', WOOD, { w: 2 }),
    k.cel('M52 90Q52 78 80 78Q108 78 108 90V104Q108 116 80 116Q52 116 52 104Z', SAND, { drop: 4 }),
    k.ellipse(80, 90, 22, 8, '#24140a', 2.4),
    k.line('M56 100H70M90 108H104M66 112V104', '#6b4423', 2),
    rubble(k, [[36, 114, 8], [124, 110, 7]], SAND),
  ].join('');
}

export function colossus(k) {
  return [
    k.cel('M40 96Q34 40 80 34Q126 40 120 96Z', SAND, { drop: 7 }),
    k.cel('M52 50Q80 40 108 50L104 62Q80 54 56 62Z', ['#e8c48a', '#a9763f'], { w: 2 }),
    k.path('M58 66L72 68L68 76L60 74ZM102 66L88 68L92 76L100 74Z', '#2a1808', 2),
    k.line('M80 62V86M68 92H92', '#6b4423', 3),
    k.line('M98 40l-8 20l8 10l-6 18', '#3a2410', 2),
    k.cel('M16 108Q44 84 74 100Q100 84 146 108Q116 122 80 118Q44 122 16 108Z', ['#d9a566', '#b07a3e'], { w: 2.4 }),
    k.cel('M126 104V84L134 80V104Z', SAND, { w: 2 }), k.cel('M122 84V74L142 70V80Z', SAND, { w: 2 }),
  ].join('');
}

export function caravan(k) {
  return [
    k.ellipse(80, 106, 66, 22, 'rgba(120,70,30,0.35)', 0),
    k.cel('M28 92H88L82 108H34Z', WOOD), k.cel('M30 92Q34 56 58 56Q82 56 86 92Z', ['#f0e2c0', '#b09a6c'], { drop: 4 }),
    k.path('M52 92Q54 72 62 68Q66 80 64 92Z', '#3a2a14', 2),
    k.disc(42, 110, 11, '#5f3b1c', 3), k.disc(74, 110, 11, '#5f3b1c', 3),
    k.line('M42 100V120M32 110H52M74 100V120M64 110H84', '#2b1a0c', 2),
    k.cel('M100 100H122V118H100Z', WOOD), k.cel('M118 92H136V108H118Z', WOOD, { w: 2 }),
    k.line('M100 100L122 118M122 100L100 118', '#4a2c14', 2.4),
    beam(k, 108, 90, 120, 56, WOOD, 3), k.path('M120 56L140 62L122 70Z', '#b91c1c', 2),
    k.line('M14 112l22-4M24 122l18-8', '#c9bfa0', 3),
  ].join('');
}

export function obelisks(k) {
  const needle = (x, y, h, lean) => k.cel(`M${x - 9} ${y}L${x - 6 + lean} ${y - h}L${x + lean} ${y - h - 12}L${x + 6 + lean} ${y - h}L${x + 9} ${y}Z`, SAND, { w: 2.6, drop: 4 })
    + k.line(`M${x + lean * 0.7} ${y - h * 0.75}v8M${x + lean * 0.5} ${y - h * 0.45}h4v6`, '#fde68a', 2);
  return [
    needle(52, 96, 56, -6), needle(108, 92, 66, 8), needle(84, 112, 30, 3),
    k.cel('M24 112Q52 96 80 112Q110 96 140 110Q110 124 80 120Q48 124 24 112Z', ['#d9a566', '#b07a3e'], { w: 2 }),
    slab(k, 30, 108, 16, 18, STONE), rubble(k, [[128, 116, 8]], SAND),
    k.line('M62 120l12-4', BONE[0], 4),
  ].join('');
}
