import { allyAlpha } from './allyAlpha.js';
import { TEXT_STYLES, TEXT_POP_TIME } from '../../data/fx.js';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

// Scintille che si aprono a stella e si spengono
function drawSparks(ctx, fx, x, y, t, distance) {
  const out = 1 - (1 - t) ** 3;
  ctx.strokeStyle = fx.color;
  for (const b of fx.bits) {
    const r = 8 + distance * b.reach * out;
    ctx.lineWidth = b.size * (1 - t) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(b.angle) * r * 0.65, y + Math.sin(b.angle) * r * 0.65);
    ctx.lineTo(x + Math.cos(b.angle) * r, y + Math.sin(b.angle) * r);
    ctx.stroke();
  }
}

// Colonna di luce con anello a terra e faville che salgono (level-up e quest)
function drawPillar(ctx, fx, x, y, t) {
  const height = 190 * Math.min(1, t * 5);
  const width = 46 * (1 - t) + 8;
  const gradient = ctx.createLinearGradient(0, y - height, 0, y);
  gradient.addColorStop(0, `${fx.color}00`);
  gradient.addColorStop(1, `${fx.color}aa`);
  ctx.fillStyle = gradient;
  ctx.fillRect(x - width / 2, y - height, width, height);
  ctx.strokeStyle = fx.color;
  ctx.lineWidth = 5 * (1 - t) + 1;
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 20 + t * 70, 10 + t * 35, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = fx.color;
  for (const b of fx.bits) {
    circle(ctx, x + Math.cos(b.angle) * 30 * b.reach, y + Math.sin(b.angle) * 12 - t * 150 * b.reach, b.size * (1 - t));
    ctx.fill();
  }
}

export function drawFx(ctx, game, reduced = false) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const source of game.fx || []) {
    // Effetti ridotti: una scintilla su due
    const fx = reduced ? { ...source, bits: source.bits.filter((_, i) => i % 2 === 0) } : source;
    const t = 1 - fx.life / fx.maxLife;
    const { x, y } = fx.follow ? game.hero : fx;
    ctx.globalAlpha = Math.max(0, 1 - t);
    if (fx.follow) drawPillar(ctx, fx, x, y, t);
    else drawSparks(ctx, fx, x, y, t, fx.type === 'crit' ? 34 : 48);
    if (fx.type === 'kill') {
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 4 * (1 - t) + 1;
      circle(ctx, x, y, 8 + t * 36);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawFloatingTexts(ctx, texts) {
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const t of texts) {
    const style = TEXT_STYLES[t.kind] || TEXT_STYLES.info;
    const age = t.maxLife - t.life;
    const scale = 1 + (style.pop || 0) * Math.max(0, 1 - age / TEXT_POP_TIME);
    ctx.font = `800 ${Math.round(style.size * scale)}px Rubik, sans-serif`;
    ctx.lineWidth = style.width;
    ctx.strokeStyle = style.stroke;
    ctx.globalAlpha = Math.min(1, t.life / 0.35) * allyAlpha(t);
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = style.fill || t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}
