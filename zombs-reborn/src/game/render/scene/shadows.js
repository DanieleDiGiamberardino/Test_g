// Ombre di una luce sola, da in alto a sinistra: sagome tinte cotte nel terreno per ciò che sta fermo,
// un'ombra allungata già pronta per ciò che si muove. Senza luce attiva resta l'ellisse nera di sempre
let light = null;

// Vale per un fotogramma: anteprime e gallerie disegnano fuori e restano con l'ombra classica
export function setLight(value) { light = value; }
export const isLit = () => Boolean(light);

const shapes = new WeakMap();
const blobs = new WeakMap();

function canvasOf(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  return canvas;
}

// Sagoma piena nella tinta dell'ombra. A risoluzione bassa: ingrandita, il bordo si ammorbidisce da solo
function silhouette(raster, l) {
  let byLight = shapes.get(raster);
  if (!byLight) shapes.set(raster, byLight = new Map());
  if (!byLight.has(l)) {
    const canvas = canvasOf(raster.w * l.soft, raster.h * l.soft);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(raster.flash, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = `rgb(${l.tint})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    byLight.set(l, canvas);
  }
  return byLight.get(l);
}

// Buio di contatto alla base
export function contact(ctx, l, x, y, rx, ry, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const grad = ctx.createRadialGradient(0, 0, 0.25, 0, 0, 1);
  grad.addColorStop(0, `rgba(${l.tint}, ${l.ao * k})`);
  grad.addColorStop(0.6, `rgba(${l.tint}, ${l.ao * k * 0.55})`);
  grad.addColorStop(1, `rgba(${l.tint}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// Ombra distesa a terra: ciò che nello sprite sta in alto finisce lontano, in basso a destra.
// `foot` = quota della base nello sprite; `flip` per gli sprite specchiati
export function castShape(ctx, l, raster, x, y, { foot, scale = 1, flip = false, reach = 1 }) {
  const [lx, ly] = l.reach;
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(1, 0, -lx * reach, -ly * reach, 0, 0);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.globalAlpha = l.alpha;
  ctx.drawImage(silhouette(raster, l), -raster.ax, -foot, raster.w, raster.h);
  ctx.restore();
}

// Oggetti bassi o larghi (landmark): la stessa sagoma scostata
export function offsetShape(ctx, l, raster, x, y, scale, by) {
  ctx.save();
  ctx.translate(x + l.reach[0] * by, y + l.reach[1] * by);
  ctx.scale(scale, scale);
  ctx.globalAlpha = l.alpha;
  ctx.drawImage(silhouette(raster, l), -raster.ax, -raster.ay, raster.w, raster.h);
  ctx.restore();
}

const UNIT = 32;
const PAD = 52;

// Contatto più coda lungo la luce, disegnati una volta sola
function blob(l) {
  if (!blobs.has(l)) {
    const canvas = canvasOf(PAD * 2 + UNIT * 2, PAD * 2 + UNIT * 2);
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    const [lx, ly] = l.reach;
    const steps = 14;
    for (let i = steps; i >= 0; i--) {
      const k = i / steps;
      const r = UNIT * (1.02 - k * 0.3);
      ctx.save();
      // L'altezza si schiaccia quando si disegna: qui la discesa è già compensata
      ctx.translate(lx * k * UNIT * 1.15, (ly / 0.42) * k * UNIT * 0.62);
      const grad = ctx.createRadialGradient(0, 0, r * (0.25 + l.soft * 0.6), 0, 0, r);
      grad.addColorStop(0, `rgba(${l.tint}, ${l.alpha * 0.24})`);
      grad.addColorStop(1, `rgba(${l.tint}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    }
    contact(ctx, l, 0, 0, UNIT, UNIT, 1.3);
    blobs.set(l, canvas);
  }
  return blobs.get(l);
}

// Ombra a terra di eroi, nemici, abitanti e stazioni
export function groundShadow(ctx, x, y, rx, ry, alpha = 0.3) {
  if (light) {
    const canvas = blob(light);
    const [w, h] = [(canvas.width / UNIT) * rx, (canvas.height / UNIT) * ry];
    ctx.drawImage(canvas, x - w / 2, y - h / 2, w, h);
    return;
  }
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
