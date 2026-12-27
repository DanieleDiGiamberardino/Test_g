// Aura di potenziamento: attaccata ad arma e spalle, mai a terra (lì parlano buff e Parate).
// +5 alone tenue, +8 alone pieno e scintilla, +10 rune. Funzione del solo tempo
import { AURA_COLORS } from '../../data/gearLooks.js';
import { MATERIALS } from '../../ui/icons/defs.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

const ALPHA = [0.4, 0.75, 0.9];
const SIZE = [0.75, 1, 1.15];
// Spalle rispetto ai piedi
const SHOULDERS = [[-12, -23], [12, -23]];

const colorOf = (stage, accent) => (accent ? MATERIALS[`set-${accent}`][0] : AURA_COLORS[stage - 1]);

function halo(ctx, x, y, color, scale, alpha) {
  const raster = getRaster('fx/halo', { color });
  const base = ctx.globalAlpha ?? 1;
  ctx.globalAlpha = base * alpha;
  if (raster) drawSprite(ctx, raster, x, y, { scale });
  else {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 9 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = base;
}

function rune(ctx, x, y, size, color, alpha) {
  const base = ctx.globalAlpha ?? 1;
  ctx.globalAlpha = base * alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#14141c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - size * 1.5);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x, y + size * 1.5);
  ctx.lineTo(x - size, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = base;
}

// `fade`: 1 per il proprio eroe, meno per i compagni
function glow(ctx, x, y, stage, color, { now, reduced, fade }) {
  const pulse = reduced ? 1 : 0.85 + Math.sin(now * 4 + x) * 0.15;
  halo(ctx, x, y, color, SIZE[stage - 1], ALPHA[stage - 1] * pulse * fade * (reduced ? 0.5 : 1));
}

// Nello spazio dell'arma, impugnata in (0, 0). `length` fino alla punta; l'arco si allunga in verticale
export function drawWeaponAura(ctx, stage, accent, length, upright, fx) {
  if (!stage || fx.fade <= 0) return;
  const color = colorOf(stage, accent);
  const at = (t) => (upright ? [4, (t - 0.5) * 36] : [length * t, 0]);
  glow(ctx, ...at(0.75), stage, color, fx);
  if (stage >= 2) glow(ctx, ...at(0.35), stage, color, fx);
  if (fx.reduced || stage < 2) return;
  const a = fx.now * 3.4;
  const [cx, cy] = at(0.7);
  rune(ctx, cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 2, '#ffffff', fx.fade);
  if (stage < 3) return;
  [0.3, 0.55, 0.85].forEach((t, i) => {
    const [x, y] = at(t);
    rune(ctx, x, y - (upright ? 0 : 8), 2.6, color, fx.fade * (0.6 + Math.sin(fx.now * 5 - i * 1.6) * 0.4));
  });
}

// Nello spazio dei piedi, sopra il corpo
export function drawShoulderAura(ctx, stage, accent, fx) {
  if (!stage || fx.fade <= 0) return;
  const color = colorOf(stage, accent);
  for (const [x, y] of SHOULDERS) glow(ctx, x, y, stage, color, fx);
  if (fx.reduced || stage < 3) return;
  SHOULDERS.forEach(([x, y], i) => {
    rune(ctx, x * 1.45, y - 6 + Math.sin(fx.now * 2.5 + i * 3) * 3, 2.4, color, fx.fade);
  });
}
