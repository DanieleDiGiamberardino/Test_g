// Tutti i pericoli a terra in un solo elenco: al buio servono sia al foro nella lightmap sia al ripasso dei
// bordi, così un tipo nuovo non può averne uno senza l'altro. Non dipende da `reducedFx`
import { drawAim, telegraphPath } from '../EffectsRenderer.js';
import { drawOutline, traceShape } from '../TelegraphRenderer.js';

const RED = '#ef4444';
const POOL = '#a3e635';
const BLAST = '#fb923c';
const DRAWN = ['line', 'donut'];

const disc = (o, color) => ({ t: { shape: 'circle', x: o.x, y: o.y, radius: o.radius }, color });

export function hazardList(game) {
  const d = game.dungeon;
  const marks = [...game.mobs.filter((m) => !m.dead && m.telegraph).map((m) => m.telegraph), ...(game.blasts || [])];
  const casts = (d?.telegraphs || []).filter((t) => t.shape !== 'none');
  return [
    ...[...(game.pools || []), ...(d?.pools || [])].map((p) => disc(p, POOL)),
    ...(d?.hazards || []).map((h) => disc(h, BLAST)),
    // I coni dei nemici hanno `angle`, quelli dei Boss una direzione: due tracciati diversi
    ...marks.map((t) => (t.shape === 'fan' ? { t, fan: true } : { t, color: RED, open: !DRAWN.includes(t.shape) })),
    ...casts.flatMap((t) => (t.soak ? t.towers : [t]).map((o) => ({ t: o, color: t.color }))),
  ];
}

// Forme bianche nella lightmap: lì il `multiply` è neutro e il preavviso conserva i suoi colori
export function paintHoles(ctx, hazards) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineJoin = 'round';
  for (const { t, fan, open } of hazards) {
    ctx.lineWidth = fan ? 30 : 10;
    if (fan) {
      ctx.beginPath();
      for (let i = 0; i < t.count; i++) {
        const a = t.angle + (i - (t.count - 1) / 2) * t.spread;
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + Math.cos(a) * t.length * 0.7, t.y + Math.sin(a) * t.length * 0.7);
      }
      ctx.stroke();
      continue;
    }
    if (open) telegraphPath(ctx, t, t.radius);
    else traceShape(ctx, t);
    ctx.fill();
    ctx.stroke();
  }
}

// Bordi nitidi sopra ogni luce ed effetto. `backing`: filo scuro sotto, dove la pietra ha la tinta dei bordi
export function drawHazardOutlines(ctx, hazards, backing = null) {
  for (const { t, fan, open, color } of hazards) {
    if (fan) drawAim(ctx, t);
    else if (!open) drawOutline(ctx, t, color);
    else {
      if (backing) {
        ctx.strokeStyle = backing;
        ctx.lineWidth = 8;
        telegraphPath(ctx, t, t.radius);
        ctx.stroke();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      telegraphPath(ctx, t, t.radius);
      ctx.stroke();
    }
  }
}
