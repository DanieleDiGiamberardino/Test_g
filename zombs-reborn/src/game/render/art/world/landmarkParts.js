// Pezzi comuni dei landmark. Griglia 160×140, il terreno passa per (80, 100)
export const STONE = ['#c3ccd9', '#5b6577'];
export const DARK = ['#77747c', '#35333d'];
export const WOOD = ['#a9713d', '#5f3b1c'];
export const BURNT = ['#5a453c', '#221916'];
export const BONE = ['#f1e6c8', '#a8966f'];
export const SAND = ['#d9a566', '#8a5c31'];
export const ICE = ['#e6f6ff', '#6fa6c8'];
export const SNOW = ['#ffffff', '#bcd8ea'];
export const BASALT = ['#6b657d', '#27222f'];

export const rubble = (k, list, colors) => list
  .map(([x, y, r]) => k.cel(`M${x - r} ${y}L${x - r * 0.6} ${y - r * 0.9}L${x + r * 0.4} ${y - r}L${x + r} ${y - r * 0.2}L${x + r * 0.7} ${y + r * 0.3}H${x - r * 0.6}Z`, colors, { w: 2, drop: 2 }))
  .join('');

// Stele verticale con la punta smussata
export const slab = (k, x, y, w, h, colors = STONE) => k.cel(`M${x - w / 2} ${y}V${y - h + 6}L${x - w / 4} ${y - h}H${x + w / 4}L${x + w / 2} ${y - h + 6}V${y}Z`, colors, { w: 2.6, drop: 3 });

export const beam = (k, x1, y1, x2, y2, color = WOOD, width = 7) => k.line(`M${x1} ${y1}L${x2} ${y2}`, '#14141c', width + 3) + k.line(`M${x1} ${y1}L${x2} ${y2}`, color[0], width);
