// Aura di potenziamento: attaccata ad arma e spalle, mai a terra (lì parlano buff e Parate).
// +5 filo di luce e un riflesso sull'arma, +8 anche sulle spalle con due scintille, +10 rune in orbita e braci. Funzione del solo tempo
import { AURA_COLORS } from '../../data/gearLooks.js';
import { MATERIALS } from '../../ui/icons/defs.js';
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';

const ALPHA = [0.42, 0.55, 0.72];
const SIZE = [0.65, 1, 1.35];
// Spalle rispetto ai piedi
const SHOULDERS = [[-8, -34], [8, -34]];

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

// Scintilla a quattro punte
function spark(ctx, x, y, r, color, alpha) {
  const base = ctx.globalAlpha ?? 1;
  ctx.globalAlpha = base * alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.quadraticCurveTo(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.fill();
  ctx.globalAlpha = base;
}

// `fade`: 1 per il proprio eroe, meno per i compagni
function glow(ctx, x, y, stage, color, { now, reduced, fade }) {
  const pulse = reduced ? 1 : 0.85 + Math.sin(now * 4 + x) * 0.15;
  halo(ctx, x, y, color, SIZE[stage - 1], ALPHA[stage - 1] * pulse * fade * (reduced ? 0.5 : 1));
}

// Aloni sotto l'arma, nel suo spazio: impugnata in (0, 0). `length` fino alla punta; l'arco si allunga in verticale
export function drawWeaponAura(ctx, stage, accent, length, upright, fx) {
  if (!stage || fx.fade <= 0) return;
  const color = colorOf(stage, accent);
  const at = (t) => (upright ? [4, (t - 0.5) * 36] : [length * t, 0]);
  glow(ctx, ...at(0.75), stage, color, fx);
  if (stage >= 2) glow(ctx, ...at(0.35), stage, color, fx);
}

// Scintilla e rune, sopra la lama
export function drawWeaponRunes(ctx, stage, accent, length, upright, fx) {
  if (fx.fade <= 0 || fx.reduced || !stage) return;
  const color = colorOf(stage, accent);
  const at = (t) => (upright ? [4, (t - 0.5) * 36] : [length * t, 0]);
  if (stage === 1) {
    // Un solo riflesso che corre lungo il filo
    const t = 0.25 + ((fx.now * 0.6) % 1) * 0.65;
    spark(ctx, ...at(t), 3, color, fx.fade * Math.sin(((t - 0.25) / 0.65) * Math.PI));
    return;
  }
  const a = fx.now * 3.4;
  const [cx, cy] = at(0.7);
  for (const turn of [0, Math.PI]) spark(ctx, cx + Math.cos(a + turn) * 10, cy + Math.sin(a + turn) * 10, 3.6, '#ffffff', fx.fade);
  if (stage < 3) return;
  // Tre rune che risalgono l'arma una dopo l'altra
  [0.3, 0.6, 0.9].forEach((t, i) => {
    const [x, y] = at(t);
    rune(ctx, x + (upright ? 8 : 0), y - (upright ? 0 : 9), 2.8, color, fx.fade * (0.65 + Math.sin(fx.now * 5 - i * 1.6) * 0.35));
  });
}

// Nello spazio dei piedi, dietro il busto: accende il contorno delle spalle senza velare l'armatura
export function drawShoulderAura(ctx, stage, accent, fx) {
  // A +5 brilla solo l'arma: le spalle si accendono da +8
  if (stage < 2 || fx.fade <= 0) return;
  const color = colorOf(stage, accent);
  for (const [x, y] of SHOULDERS) glow(ctx, x, y, stage, color, fx);
  if (fx.reduced || stage < 3) return;
  SHOULDERS.forEach(([x, y], i) => {
    rune(ctx, x * 2.1, y - 4 + Math.sin(fx.now * 2.5 + i * 3) * 3, 2.6, color, fx.fade);
    // Brace che sale dalla spalla e si spegne
    const rise = (fx.now * 0.7 + i * 0.5) % 1;
    spark(ctx, x * (1.5 + rise * 0.5), y - 8 - rise * 22, 2.6 * (1 - rise * 0.6), color, fx.fade * (1 - rise));
  });
}
