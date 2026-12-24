export const DEFAULT_MAP_THEME = {
  ground: '#4e8a4c',
  grid: 'rgba(0, 0, 0, 0.055)',
  border: 'rgba(15, 23, 42, 0.65)',
  minimapDay: '#2e5932',
  minimapNight: '#13241c',
  treeOuter: '#2e6b34',
  treeInner: '#3c8543',
  treeStroke: '#143317',
  stoneOuter: '#788496',
  stoneInner: '#94a3b8',
  stoneStroke: '#2b3340',
};

export function inViewCircle(x, y, pad, camX, camY, w, h) {
  return x + pad >= camX && x - pad <= camX + w && y + pad >= camY && y - pad <= camY + h;
}

export function inViewRect(x, y, rw, rh, camX, camY, w, h) {
  return x + rw >= camX - 40 && x <= camX + w + 40 && y + rh >= camY - 40 && y <= camY + h + 40;
}

export function roundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}