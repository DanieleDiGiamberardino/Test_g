// Archetipi visivi delle skill (`vfx`): anelli, fendenti e zone che li portano si disegnano qui,
// in due passate (a terra sotto i nemici, in aria sopra). Solo lettura
import { allyAlpha } from './allyAlpha.js';
import { sky, pillar, crack } from './vfx/impacts.js';
import { banner, vortex, storm, net } from './vfx/fields.js';
import { cone } from './vfx/flows.js';

export const ARCHETYPES = { sky, cone, pillar, banner, crack, vortex, storm, net };
// Zone persistenti con un disegno proprio (le altre restano in ProjectileRenderer)
const FIELDS = ['banner', 'vortex', 'storm', 'net'];
const DEFAULT_COLOR = '#fbbf24';

export const isFieldVfx = (area) => FIELDS.includes(area.vfx);

function pass(ctx, game, now, reduced, layer) {
  const draw = (o, t) => {
    const paint = Object.hasOwn(ARCHETYPES, o.vfx) && ARCHETYPES[o.vfx][layer];
    const a = paint ? allyAlpha(o) : 0;
    if (!a) return;
    ctx.save();
    paint(ctx, o.color ? o : { ...o, color: DEFAULT_COLOR }, t, { a, now, reduced });
    ctx.restore();
  };
  const progress = (o) => Math.max(0, Math.min(1, 1 - o.life / o.maxLife));
  for (const area of game.areas || []) if (isFieldVfx(area)) draw(area, null);
  for (const ring of game.rings) if (ring.vfx) draw(ring, progress(ring));
  for (const slash of game.slashes) if (slash.vfx) draw(slash, progress(slash));
}

export function drawGroundVfx(ctx, game, now, reduced = false) {
  pass(ctx, game, now, reduced, 'ground');
}

export function drawAirVfx(ctx, game, now, reduced = false) {
  pass(ctx, game, now, reduced, 'air');
}
