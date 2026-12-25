// Disegna un raster poggiato sul suo punto d'appoggio in (x, y)
export function drawSprite(ctx, r, x, y, { angle = 0, scale = 1, flash = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.drawImage(flash ? r.flash : r.canvas, -r.ax, -r.ay, r.w, r.h);
  ctx.restore();
}
