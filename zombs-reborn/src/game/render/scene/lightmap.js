// Il buio: un canvas a un quarto dello schermo con la luce che arriva in ogni punto, steso in `multiply`.
// Vale per ogni spedizione: colori e fonti arrivano da fuori
import { glowSprite } from './glow.js';

export const RATIO = 4;
let map = null;

function surface(w, h) {
  if (typeof document === 'undefined') return null;
  map ||= document.createElement('canvas');
  const [cw, ch] = [Math.ceil(w / RATIO), Math.ceil(h / RATIO)];
  if (map.width !== cw || map.height !== ch) Object.assign(map, { width: cw, height: ch });
  return map;
}

// `lights`: { x, y, r, color, k }; `holes(ctx)` dipinge in bianco ciò che non si deve mai scurire
export function drawDarkness(ctx, dark, lights, holes, { camX, camY, w, h }) {
  const canvas = surface(w, h);
  if (!canvas) return;
  const m = canvas.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-over';
  m.globalAlpha = 1;
  m.fillStyle = dark.ambient;
  m.fillRect(0, 0, canvas.width, canvas.height);
  // La vignetta sta qui: un secondo velo sopra scurirebbe due volte gli angoli
  const [r, g, b, a] = dark.edge;
  const [cx, cy] = [canvas.width / 2, canvas.height / 2];
  const edge = m.createRadialGradient(cx, cy, Math.min(cx, cy) * 0.8, cx, cy, Math.hypot(cx, cy));
  edge.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
  edge.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${a})`);
  m.fillStyle = edge;
  m.fillRect(0, 0, canvas.width, canvas.height);

  m.setTransform(1 / RATIO, 0, 0, 1 / RATIO, -camX / RATIO, -camY / RATIO);
  m.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    const sprite = glowSprite(l.color);
    if (!sprite || l.k <= 0.01) continue;
    m.globalAlpha = Math.min(1, l.k);
    m.drawImage(sprite, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  m.globalCompositeOperation = 'source-over';
  m.globalAlpha = 1;
  m.save();
  holes(m);
  m.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(canvas, camX, camY, canvas.width * RATIO, canvas.height * RATIO);
  ctx.restore();
}
