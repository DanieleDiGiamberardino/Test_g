// Archetipi visivi delle skill (`vfx`): anelli, fendenti e zone che li portano si disegnano qui,
// in due passate (a terra sotto i nemici, in aria sopra). Solo lettura
import { allyAlpha } from './allyAlpha.js';
import { archetype, fieldArt } from './vfx/registry.js';
import { drawWindup, untilImpact } from './vfx/windup.js';

const DEFAULT_COLOR = '#fbbf24';

// Zone persistenti con un disegno proprio (le altre restano in ProjectileRenderer)
export const isFieldVfx = (area) => Boolean(fieldArt(area));

// Colpo annunciato: preavviso a terra, caduta in aria
function wait(ctx, area, left, layer, view) {
  if (!view.a) return;
  const o = area.color ? area : { ...area, color: DEFAULT_COLOR };
  ctx.save();
  const art = archetype(area.vfx);
  if (layer === 'air') art?.fall?.(ctx, o, left, view);
  else if (art?.wait) art.wait(ctx, o, left, view);
  else drawWindup(ctx, o, left, view.a);
  ctx.restore();
}

function pass(ctx, game, now, reduced, layer) {
  const draw = (o, t, art = archetype(o.vfx)) => {
    const paint = art?.[layer];
    const a = paint ? allyAlpha(o) : 0;
    if (!a) return;
    ctx.save();
    paint(ctx, o.color ? o : { ...o, color: DEFAULT_COLOR }, t, { a, now, reduced, own: a >= 1 });
    ctx.restore();
  };
  const progress = (o) => Math.max(0, Math.min(1, 1 - o.life / o.maxLife));
  for (const area of game.areas || []) {
    const left = untilImpact(area);
    if (left !== null) wait(ctx, area, left, layer, { a: allyAlpha(area), now, reduced });
    else if (isFieldVfx(area)) draw(area, null, fieldArt(area));
  }
  for (const ring of game.rings) if (ring.vfx) draw(ring, progress(ring));
  for (const slash of game.slashes) if (slash.vfx) draw(slash, progress(slash));
}

// Residui a terra degli impatti: nascono dal pacchetto effetti, quindi in squadra li vedono tutti
function drawMarks(ctx, game, now, reduced) {
  const seen = {};
  for (const o of game.impacts || []) {
    const mark = archetype(o.theme)?.mark;
    const a = mark ? allyAlpha(o) : 0;
    // `nth`: quanti ne sono già caduti nello stesso punto (i due solchi della Sentenza)
    const spot = `${o.theme}|${Math.round(o.x)}|${Math.round(o.y)}`;
    const nth = seen[spot] || 0;
    seen[spot] = nth + 1;
    if (!a) continue;
    ctx.save();
    mark(ctx, o, 1 - o.life / o.maxLife, { a, now, reduced, nth });
    ctx.restore();
  }
}

// Scossa secca dell'atterraggio delle proprie firme; mai per quelle dei compagni
const SHAKE = { time: 0.16, power: 12 };
export function signatureShake(game) {
  let shake = 0;
  for (const o of game.impacts || []) {
    const age = o.maxLife - o.life;
    if (o.ally || o.weight < 3 || age >= SHAKE.time || !archetype(o.theme)?.mark) continue;
    shake = Math.max(shake, SHAKE.power * (1 - age / SHAKE.time));
  }
  return shake;
}

// Qualcosa in aria può coprire un preavviso nemico?
export const hasAirVfx = (game) => (game.areas || []).some((a) => untilImpact(a) !== null)
  || [...game.rings, ...game.slashes].some((o) => archetype(o.vfx)?.air) || (game.areas || []).some((o) => isFieldVfx(o));

export function drawGroundVfx(ctx, game, now, reduced = false) {
  drawMarks(ctx, game, now, reduced);
  pass(ctx, game, now, reduced, 'ground');
}

export function drawAirVfx(ctx, game, now, reduced = false) {
  pass(ctx, game, now, reduced, 'air');
}
