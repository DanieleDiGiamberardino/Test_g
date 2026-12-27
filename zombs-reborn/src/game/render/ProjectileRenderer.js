// Proiettili e aree a terra dell'eroe: solo disegno
import { getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { allyAlpha } from './allyAlpha.js';
import { isFieldVfx } from './SkillVfxRenderer.js';
import { SHOTS, drawKnight } from './vfx/shots.js';
import { getSettings } from '../../core/Settings.js';

// Alone pre-cotto al posto di `shadowBlur`
function glow(ctx, color, radius) {
  const halo = getRaster('fx/halo', { color });
  if (halo) drawSprite(ctx, halo, 0, 0, { scale: radius / 16 });
}

// Opacità di ciò che si sta disegnando (effetti dei compagni)
let fade = 1;

function disc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function orb(ctx, p, r, core) {
  glow(ctx, p.color, r + 11);
  ctx.fillStyle = p.color;
  disc(ctx, 0, 0, r);
  ctx.fillStyle = core;
  disc(ctx, r * 0.2, 0, r * 0.45);
  ctx.fillStyle = p.color;
  ctx.globalAlpha = 0.45 * fade;
  ctx.fillRect(-r * 3.2, -r * 0.4, r * 2.4, r * 0.8);
  ctx.globalAlpha = fade;
}

const SHAPES = {
  bolt: (ctx, p) => orb(ctx, p, 6, '#ede9fe'),
  holy: (ctx, p) => orb(ctx, p, 6.5, '#fffbeb'),
  fire: (ctx, p, now) => orb(ctx, p, 9 + Math.sin(now * 30), '#fef08a'),
  ice(ctx, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(-8, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
  arrow(ctx, p) {
    const s = p.size > 8 ? 1.4 : 1;
    ctx.scale(s, s);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-16, -1.3, 24, 2.6);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(6, -4.5);
    ctx.lineTo(6, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-18, -4, 6, 2.5);
    ctx.fillRect(-18, 1.5, 6, 2.5);
  },
  hammer(ctx, p, now) {
    ctx.rotate(now * 18);
    glow(ctx, p.color, 22);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-14, -2.5, 20, 5);
    ctx.fillStyle = p.color;
    ctx.fillRect(4, -10, 11, 20);
    ctx.strokeRect(4, -10, 11, 20);
  },
};

export function drawProjectiles(ctx, game, now) {
  // I cavalieri nascono in fila: il posto nel terzetto dice la corsia
  let knights = 0;
  for (const p of game.projectiles || []) {
    const lane = p.style === 'knight' ? (knights++ % 3) - 1 : 0;
    fade = allyAlpha(p);
    if (!fade) continue;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    const { reducedFx } = getSettings();
    if (Object.hasOwn(SHOTS, p.vfx)) SHOTS[p.vfx](ctx, p, now, reducedFx);
    else if (p.style === 'knight') drawKnight(ctx, p, now, reducedFx, lane);
    else (SHAPES[p.style] || SHAPES.bolt)(ctx, p, now);
    ctx.restore();
  }
}

function zone(ctx, a, fill, stroke, alpha) {
  ctx.globalAlpha = alpha * fade;
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3;
  disc(ctx, a.x, a.y, a.radius);
}

// Disco tenue, bordo e segni che ruotano
function ringZone(ctx, a, spin, marks) {
  const color = a.color || '#facc15';
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
  ctx.globalAlpha = 0.12 * fade;
  ctx.fill();
  ctx.globalAlpha = 0.8 * fade;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < marks; i++) {
    const angle = spin * 0.7 + (i * Math.PI * 2) / marks;
    ctx.fillRect(a.x + Math.cos(angle) * a.radius * 0.82 - 3, a.y + Math.sin(angle) * a.radius * 0.82 - 3, 6, 6);
  }
}

const AREAS = {
  fire(ctx, a, now) {
    zone(ctx, a, 'rgba(249, 115, 22, 0.3)', '#fb923c', 1);
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < 7; i++) {
      const r = a.radius * (0.2 + ((i * 0.37) % 0.7));
      ctx.fillRect(a.x + Math.cos(i * 2.4) * r - 2, a.y + Math.sin(i * 2.4) * r - 4 - ((now * 30 + i * 9) % 12), 4, 6);
    }
  },
  rain(ctx, a, now) {
    // Disco e bordo nel colore della skill (verde per la Pioggia di Frecce)
    const color = a.color || '#86efac';
    zone(ctx, a, color, color, 0.14);
    ctx.globalAlpha = 0.8 * fade;
    ctx.stroke();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = a.color ? color : '#e2e8f0';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) {
      const r = a.radius * Math.sqrt((i * 0.618) % 1);
      const x = a.x + Math.cos(i * 2.4) * r;
      const y = a.y + Math.sin(i * 2.4) * r;
      const fall = 60 * (1 - ((now * 2.5 + i * 0.29) % 1));
      ctx.beginPath();
      ctx.moveTo(x + fall * 0.2, y - fall - 14);
      ctx.lineTo(x, y - fall);
      ctx.stroke();
    }
  },
  consecrate(ctx, a, now) {
    zone(ctx, a, 'rgba(253, 224, 71, 0.18)', '#fde68a', 1);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    for (let i = 0; i < 8; i++) {
      const angle = now * 0.7 + (i * Math.PI) / 4;
      const x = a.x + Math.cos(angle) * a.radius * 0.84;
      const y = a.y + Math.sin(angle) * a.radius * 0.84;
      ctx.fillRect(x - 1.5, y - 6, 3, 12);
      ctx.fillRect(x - 5, y - 1.5, 10, 3);
    }
  },
  // Zone delle skill Evolute: tinte dal colore della skill
  banner(ctx, a, now) {
    ringZone(ctx, a, now, 6);
  },
  frost(ctx, a, now) {
    ringZone(ctx, a, -now * 2, 12);
  },
  orb(ctx, a, now) {
    ringZone(ctx, a, now * 5, 3);
  },
  trap(ctx, a, now) {
    ctx.setLineDash([8, 6]);
    const color = a.color || '#facc15';
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    disc(ctx, a.x, a.y, a.radius);
    ctx.globalAlpha = (0.6 + Math.sin(now * 5) * 0.2) * fade;
    ctx.stroke();
    ctx.setLineDash([]);
  },
};

export function drawAreas(ctx, game, now) {
  for (const a of game.areas || []) {
    fade = allyAlpha(a);
    if (!AREAS[a.style] || !fade || isFieldVfx(a)) continue;
    ctx.save();
    ctx.globalAlpha = fade;
    AREAS[a.style](ctx, a, now);
    ctx.restore();
  }
}
