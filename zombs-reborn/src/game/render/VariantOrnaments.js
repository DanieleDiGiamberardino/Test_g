// Varianti di difficoltà: la sagoma del nemico base più un ornamento. Uno sprite registrato con la
// stessa chiave (`mob/<variante>`) sostituisce tutto senza toccare la simulazione
import { registerSprite, getSprite } from './SpriteRegistry.js';

function poly(ctx, r, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x * r, y * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

const ORNAMENTS = {
  // Corna da berserker
  horns: (ctx, r, accent) => { for (const s of [-1, 1]) poly(ctx, r, [[0.6, s * 0.3], [1.15, s * 0.95], [0.3, s * 0.55]], accent); },
  // Criniera del capobranco
  mane: (ctx, r, accent) => poly(ctx, r, [[0.5, -0.8], [-0.1, -1.1], [0, -0.55], [-0.75, -0.75], [-0.4, 0], [-0.75, 0.75], [0, 0.55], [-0.1, 1.1], [0.5, 0.8]], accent),
  // Spallacci chiodati
  spikes: (ctx, r, accent) => { for (const s of [-1, 1]) poly(ctx, r, [[0.25, s * 0.7], [0, s * 1.35], [-0.3, s * 0.7]], accent); },
  // Fiamma sul cappuccio
  flame: (ctx, r, accent) => poly(ctx, r, [[0.2, -0.35], [-0.2, 0], [0.2, 0.35], [-1.15, 0]], accent),
  scope: (ctx, r, accent) => { poly(ctx, r, [[0.4, -0.12], [1.7, -0.08], [1.7, 0.08], [0.4, 0.12]], accent); },
  tower: (ctx, r, accent) => poly(ctx, r, [[0.8, -0.85], [1.25, -0.6], [1.25, 0.6], [0.8, 0.85]], accent),
  barrel: (ctx, r, accent) => poly(ctx, r, [[-0.3, -0.45], [-1.2, -0.45], [-1.2, 0.45], [-0.3, 0.45]], accent),
};

function register(key, base, ornament, crown = false) {
  registerSprite(`mob/${key}`, (ctx, r, m, color, accent, step) => {
    getSprite(`mob/${base}`)(ctx, r, m, color, accent, step);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ornament?.(ctx, r, accent);
    // Le varianti del Vuoto portano un nucleo spettrale
    if (crown) poly(ctx, r, [[0.25, 0], [-0.05, -0.22], [-0.35, 0], [-0.05, 0.22]], '#fde047');
  });
}

const VARIANTS = [
  ['ratkin_berserker', 'ratkin', 'horns'], ['alpha_wolf', 'wolf', 'mane'], ['veteran_raider', 'ruin_raider', 'spikes'],
  ['veteran_guardian', 'bone_guardian', 'spikes'], ['pyro_cultist', 'shadow_cultist', 'flame'],
  ['field_sniper', 'shadow_cultist', 'scope'], ['field_shielder', 'bone_guardian', 'tower'], ['field_artillery', 'ruin_raider', 'barrel'],
];

// Dopo MobRenderer, che registra le sagome di base
export function registerVariantSprites() {
  for (const [key, base, ornament] of VARIANTS) {
    register(key, base, ORNAMENTS[ornament]);
    register(`void_${key}`, base, ORNAMENTS[ornament], true);
  }
  for (const boss of ['ratkin_king', 'ash_lord', 'dune_dragon', 'frost_dragon', 'obsidian_dragon']) register(`void_${boss}`, boss, ORNAMENTS.spikes, true);
  register('void_hunter', 'bone_guardian', ORNAMENTS.mane, true);
  registerSprite('mob/obelisk', (ctx, r, m, color, accent) => {
    ctx.rotate(-m.angle);
    ctx.strokeStyle = '#0f0618';
    ctx.lineWidth = 3;
    poly(ctx, r, [[-0.6, 0.7], [-0.45, -1.2], [0, -1.75], [0.45, -1.2], [0.6, 0.7]], color);
    poly(ctx, r, [[0, -1.1], [0.2, -0.55], [0, 0.1], [-0.2, -0.55]], accent);
  });
}
