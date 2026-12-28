// Dove stanno torce e bracieri: si ricavano dalla pianta, senza dati a mano. Solo scena, non fermano nessuno.
// Torce sui muri in alto (gli unici che mostrano la faccia) e ai lati dei corridoi, bracieri negli angoli
import { allPillars, inShape } from '../../DungeonLayout.js';

const FROM_PILLAR = 70;
const FROM_SPOT = 90;
const NARROW = 200;
const STEP = 230;
const INSET = 52;

const plan = new WeakMap();

function build(layout) {
  const parts = [...layout.rooms, ...layout.corridors];
  const pillars = allPillars(layout);
  const spots = [...Object.values(layout.spots), layout.entry];
  const out = [];
  // Un punto di muro vale solo se nessun'altra sala o corridoio passa di lì: niente torce negli imbocchi
  const add = (part, kind, x, y, pad) => {
    if (parts.some((p) => p !== part && inShape(p.shape, x, y, -pad))) return;
    if (pillars.some((p) => Math.hypot(p.x - x, p.y - y) < FROM_PILLAR)) return;
    if (spots.some((p) => Math.hypot(p.x - x, p.y - y) < FROM_SPOT)) return;
    if (out.some((t) => Math.hypot(t.x - x, t.y - y) < 110)) return;
    out.push({ kind, x, y, part });
  };
  const topWall = (part, s) => {
    const count = Math.max(1, Math.round(s.w / STEP));
    for (let i = 0; i < count; i++) add(part, 'torch', s.x + ((i + 0.5) / count) * s.w, s.y + 2, 30);
  };
  for (const part of parts) {
    const s = part.shape;
    if (s.radius !== undefined) {
      // Quattro anche nella Sala Boss, che è grande il doppio: resta più cupa delle altre
      for (let i = 0; i < 4; i++) {
        const a = ((i + 0.5) / 4) * Math.PI * 2;
        add(part, 'brazier', s.x + Math.cos(a) * (s.radius - INSET), s.y + Math.sin(a) * (s.radius - INSET), 20);
      }
    } else if (s.w <= NARROW) {
      const count = Math.max(1, Math.round(s.h / STEP));
      for (let i = 0; i < count; i++) add(part, 'torch', i % 2 ? s.x + s.w - 6 : s.x + 6, s.y + ((i + 0.5) / count) * s.h, 12);
    } else if (s.h <= NARROW) topWall(part, s);
    else {
      topWall(part, s);
      for (const [i, j] of [[0, 1], [1, 1], [0, 0], [1, 0]]) add(part, 'brazier', i ? s.x + s.w - INSET : s.x + INSET, j ? s.y + s.h - INSET : s.y + INSET + 26, 20);
    }
  }
  return out;
}

// { kind: 'torch' | 'brazier', x, y, part }: `part` è la sala o il corridoio che la accende
export function torchesFor(layout) {
  if (!plan.has(layout)) plan.set(layout, build(layout));
  return plan.get(layout);
}

// Quota della fiamma sopra il punto a terra
export const flameY = (t) => t.y - (t.kind === 'torch' ? 24 : 27);
