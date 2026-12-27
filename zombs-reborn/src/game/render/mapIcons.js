// Icone discrete dei landmark su minimappa e Mappa Tattica
const SHAPES = {
  stone: [[0, -1], [0.62, 1], [-0.62, 1]],
  camp: [[-1, 1], [0, -1], [1, 1], [0.3, 1], [0, 0.35], [-0.3, 1]],
  ruin: [[-1, 1], [-1, -1], [-0.3, -1], [-0.3, 0], [0.3, -0.4], [0.3, -1], [1, -0.6], [1, 1]],
  water: [[0, -1], [0.75, 0.25], [0.45, 0.9], [-0.45, 0.9], [-0.75, 0.25]],
  bones: [[-1, -0.6], [-0.5, -1], [0, -0.45], [0.5, -1], [1, -0.6], [0.45, 0], [1, 0.6], [0.5, 1], [0, 0.45], [-0.5, 1], [-1, 0.6], [-0.45, 0]],
  forge: [[-1, -0.5], [1, -0.5], [0.4, 0.1], [0.4, 1], [-0.4, 1], [-0.4, 0.1]],
};

export function drawMapIcon(ctx, icon, x, y, r) {
  ctx.beginPath();
  (SHAPES[icon] || SHAPES.stone).forEach(([dx, dy], i) => (i ? ctx.lineTo(x + dx * r, y + dy * r) : ctx.moveTo(x + dx * r, y + dy * r)));
  ctx.closePath();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#14141c';
  ctx.stroke();
  ctx.fillStyle = '#e7d8b0';
  ctx.fill();
}
