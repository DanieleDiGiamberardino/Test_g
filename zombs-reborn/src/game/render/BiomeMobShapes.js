// Riserva vettoriale dei nemici di bioma, vista dall'alto e rivolta verso +x
function shape(ctx, r, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x * r, y * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function orb(ctx, x, y, rad, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function outline(ctx, width = 3) {
  ctx.lineWidth = width;
  ctx.strokeStyle = '#14141c';
}

function drawScorpion(ctx, r, m, color, accent, step) {
  outline(ctx);
  for (const side of [-1, 1]) {
    for (const x of [-0.5, 0, 0.45]) shape(ctx, r, [[x, side * 0.5], [x - 0.15 + step * 0.1, side * 1.25], [x + 0.2, side * 0.55]], color);
    shape(ctx, r, [[0.7, side * 0.35], [1.6, side * 0.95], [1.9, side * 0.45], [1.35, side * 0.55], [1.55, side * 0.2]], color);
  }
  orb(ctx, 0, 0, r * 0.75, color);
  for (const [x, rad] of [[-0.85, 0.34], [-1.3, 0.28], [-1.6, 0.22]]) orb(ctx, x * r, step * r * 0.1, rad * r, color);
  shape(ctx, r, [[-1.65, -0.2], [-1.05, -0.05], [-1.65, 0.2]], accent);
}

function drawPriest(ctx, r, m, color, accent, step) {
  outline(ctx);
  shape(ctx, r, [[-1.3, step * 0.2], [-0.4, -0.9], [0.6, -0.55], [0.6, 0.55], [-0.4, 0.9]], color);
  orb(ctx, 0.1 * r, 0, r * 0.55, accent);
  orb(ctx, 0.1 * r, 0, r * 0.3, '#b9784f');
  orb(ctx, r * 1.15, r * 0.6, r * (m.telegraph ? 0.45 : 0.28), '#fb923c');
}

function drawBrute(ctx, r, m, color, accent, step) {
  outline(ctx, 4);
  for (const side of [-1, 1]) orb(ctx, r * 0.55 + step * 3 * side, side * r * 0.85, r * 0.38, accent);
  orb(ctx, 0, 0, r * 0.9, color);
  shape(ctx, r, [[-0.7, -0.9], [0.1, -0.7], [-0.2, 0], [0.1, 0.7], [-0.7, 0.9], [-1.05, 0]], '#f4f8fb');
  orb(ctx, r * 0.55, 0, r * 0.4, color);
}

function drawRime(ctx, r, m, color, accent, step) {
  outline(ctx, 2.5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + step * 0.25;
    const c = Math.cos(a);
    const s = Math.sin(a);
    shape(ctx, r, [[c * 1.45, s * 1.45], [c * 0.6 - s * 0.35, s * 0.6 + c * 0.35], [c * 0.6 + s * 0.35, s * 0.6 - c * 0.35]], color);
  }
  orb(ctx, 0, 0, r * 0.55, accent);
}

function drawGolem(ctx, r, m, color, accent, step) {
  outline(ctx, 4);
  for (const side of [-1, 1]) orb(ctx, r * 0.45 + step * 3 * side, side * r * 0.9, r * 0.36, color);
  shape(ctx, r, [[-1, -0.55], [-0.4, -0.95], [0.6, -0.75], [0.95, 0], [0.6, 0.75], [-0.4, 0.95], [-1, 0.55]], color);
  ctx.strokeStyle = accent;
  ctx.beginPath();
  for (const [x, y] of [[-0.6, -0.5], [-0.1, -0.1], [0.35, -0.45]]) ctx.lineTo(x * r, y * r);
  ctx.moveTo(-0.1 * r, -0.1 * r);
  ctx.lineTo(0.1 * r, 0.55 * r);
  ctx.stroke();
  outline(ctx);
}

function drawFury(ctx, r, m, color, accent, step) {
  outline(ctx);
  for (const side of [-1, 1]) {
    shape(ctx, r, [[-0.2, side * 0.4], [-1.55, side * (1.1 + step * 0.15)], [-0.7, side * 0.15]], color);
    orb(ctx, r * 0.9, side * r * 0.75, r * 0.26, accent);
  }
  shape(ctx, r, [[-0.8, 0], [-0.1, -0.7], [0.85, 0], [-0.1, 0.7]], color);
  orb(ctx, r * 0.35, 0, r * 0.3, accent);
}

export const BIOME_SHAPES = {
  dune_scorpion: drawScorpion, sun_priest: drawPriest, frost_brute: drawBrute,
  rime_elemental: drawRime, basalt_golem: drawGolem, obsidian_fury: drawFury,
};
