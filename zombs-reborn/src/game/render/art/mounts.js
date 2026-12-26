// I Destrieri di Aldemara, rivolti a destra: corpo con sella, testa e una zampa che il renderer ripete
import { MOUNTS } from '../../../data/mounts.js';
import { INK, shade } from './bible.js';

const HOOF = '#2b2118';

// 72×52, appoggio a terra in (36, 46)
function body(k, m) {
  const tail = 'M14 20 C4 20 2 30 5 40 C9 36 9 30 17 28 Z';
  const barrel = 'M12 25 C12 14 22 13 33 16 C42 13 56 13 59 22 C62 32 52 36 36 35 C22 37 12 34 12 25 Z';
  const cloth = 'M24 15 L46 15 L48 29 Q36 33 22 29 Z';
  const saddle = 'M27 16 Q27 10 31 11 Q36 15 42 11 Q46 11 45 17 Q36 20 27 16 Z';
  const glow = m.id === 'obsidian' || m.id === 'frost' ? k.halo(36, 26, 26, m.mane) : '';
  return glow + k.path(tail, m.mane) + k.cel(barrel, m.coat) + k.cel(cloth, [m.cloth, shade(m.cloth, -0.4)], { drop: 2.5 })
    + k.cel(saddle, ['#8a5a2b', '#4a2f16'], { drop: 2 }) + k.disc(35, 27, 2.6, '#facc15', 1.5);
}

// 36×40, appoggio alla base del collo in (9, 32)
function head(k, m) {
  const neck = 'M3 30 C6 18 12 10 20 8 L26 16 C20 20 18 28 17 35 C11 37 5 35 3 30 Z';
  const skull = 'M18 8 C23 3 30 6 34 14 C35 18 31 20 28 19 C24 18 20 17 18 14 Z';
  const mane = 'M20 6 C11 8 6 16 3 28 C9 26 9 21 13 20 C13 15 17 12 22 10 Z';
  const horn = m.id === 'obsidian' ? k.path('M24 6 L29 0 L28 8 Z', '#fb923c', 1.5) : '';
  return k.cel(neck, m.coat) + k.path('M20 7 L20 1 L25 6 Z', m.coat[1], 1.5) + k.cel(skull, m.coat, { drop: 2.5 })
    + k.path(mane, m.mane) + horn + k.disc(26, 11, 1.6, INK, 0) + k.disc(32, 16, 0.9, INK, 0);
}

// 14×24, appoggio all'anca in (7, 3): coscia, stinco e zoccolo
function leg(k, m, far) {
  const coat = far ? [m.coat[1], shade(m.coat[1], -0.35)] : m.coat;
  const d = 'M3 2 Q7 -1 11 2 L10 12 L9.5 19 L4.5 19 L4 12 Z';
  return k.cel(d, coat, { drop: 2 }) + k.path('M4 18 L10 18 L11 22 L3 22 Z', HOOF, 2);
}

export const MOUNT_PARTS = {
  body: { draw: body, w: 72, h: 52, ax: 36, ay: 46 },
  head: { draw: head, w: 36, h: 40, ax: 9, ay: 32 },
  leg: { draw: leg, w: 14, h: 24, ax: 7, ay: 3 },
  legfar: { draw: (k, m) => leg(k, m, true), w: 14, h: 24, ax: 7, ay: 3 },
};

export function mountEntries() {
  return Object.fromEntries(MOUNTS.flatMap((m) => Object.entries(MOUNT_PARTS).map(([part, spec]) => [
    `mount/${m.id}/${part}`, { draw: (k) => spec.draw(k, m), w: spec.w, h: spec.h, ax: spec.ax, ay: spec.ay, tints: [] },
  ])));
}
