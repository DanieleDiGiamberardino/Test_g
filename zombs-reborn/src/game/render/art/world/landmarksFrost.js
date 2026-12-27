// Landmark della Tundra
import { STONE, WOOD, ICE, SNOW, rubble, slab, beam } from './landmarkParts.js';

const spike = (k, x, y, w, h) => k.cel(`M${x - w} ${y}L${x - w * 0.2} ${y - h}L${x + w * 0.4} ${y - h * 0.5}L${x + w} ${y}Z`, ICE, { w: 2.4, drop: 3 });

export function icecamp(k) {
  return [
    k.ellipse(80, 106, 66, 22, 'rgba(240,250,255,0.55)', 0),
    k.cel('M22 96L50 52L80 96Z', ['#6b7f96', '#31405a'], { drop: 4 }), k.path('M34 76L50 52L66 76L56 72L50 78L42 72Z', '#f4f9ff', 1.8),
    k.cel('M98 92L120 62L142 94Z', ['#8a6a5a', '#453028'], { drop: 3 }), k.path('M108 78L120 62L132 78L122 76Z', '#f4f9ff', 1.8),
    beam(k, 74, 114, 100, 104, WOOD, 5), beam(k, 76, 104, 98, 114, WOOD, 5),
    spike(k, 88, 106, 8, 18),
    beam(k, 126, 118, 140, 92, WOOD, 4), k.path('M140 92L156 100L134 104Z', '#7dd3fc', 2),
    k.cel('M38 118Q34 106 50 106Q66 108 62 118Z', SNOW), rubble(k, [[108, 120, 7]], SNOW),
  ].join('');
}

export function beacon(k) {
  return [
    k.ellipse(80, 106, 50, 18, 'rgba(240,250,255,0.5)', 0),
    k.cel('M60 106L66 42H94L100 106Z', STONE, { drop: 5 }),
    k.line('M64 82H96M65 62H95', '#3a4356', 2.4),
    k.halo(80, 30, 28, '#7dd3fc'),
    k.cel('M62 42H98V34H62Z', STONE), spike(k, 80, 34, 11, 28),
    k.cel('M56 34L80 10L104 34L96 34L80 20L64 34Z', SNOW, { w: 2 }),
    spike(k, 52, 112, 10, 30), spike(k, 112, 110, 12, 24),
  ].join('');
}

export function barrows(k) {
  const mound = (x, y, w, h) => k.cel(`M${x - w} ${y}Q${x} ${y - h * 2} ${x + w} ${y}Z`, SNOW, { drop: 5 });
  return [
    mound(48, 88, 30, 20), mound(116, 90, 28, 17), mound(80, 116, 38, 24),
    slab(k, 48, 74, 14, 24), slab(k, 116, 76, 12, 20), slab(k, 80, 98, 18, 32),
    k.line('M80 74V88M74 79H86', '#7dd3fc', 2.4),
    beam(k, 26, 116, 30, 88, WOOD, 3), beam(k, 132, 118, 128, 96, WOOD, 3),
  ].join('');
}

export function frostring(k) {
  const back = [[50, 76, 9, 30], [80, 66, 11, 40], [110, 76, 9, 30]];
  const front = [[32, 100, 10, 38], [128, 100, 10, 38], [56, 118, 9, 24], [104, 118, 9, 24]];
  return [
    k.halo(80, 96, 52, '#bae6fd'),
    k.ellipse(80, 96, 50, 24, 'rgba(235,248,255,0.55)', 2),
    ...back.map((s) => spike(k, ...s)),
    k.line('M80 84V108M70 90L90 102M90 90L70 102', '#ffffff', 2.6),
    ...front.map((s) => spike(k, ...s)),
  ].join('');
}
