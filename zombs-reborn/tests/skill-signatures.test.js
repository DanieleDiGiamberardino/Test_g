// Firme (VFX 2.0): fasi a tempo imposto, leggibilità dei preavvisi nemici, compagni ed effetti ridotti
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './helpers3b.js';

const { drawGroundVfx, drawAirVfx, signatureShake, hasAirVfx } = await import('../src/game/render/SkillVfxRenderer.js');
const { FALL_TIME } = await import('../src/game/render/vfx/windup.js');
const { lavaColor } = await import('../src/game/render/vfx/signatures/meteor.js');
const { ALLY_FADE } = await import('../src/data/settings.js');

function fakeCtx() {
  const log = [];
  return new Proxy({ log }, {
    get: (t, k) => (k in t ? t[k] : (...args) => { log.push([k, ...args]); }),
    set: (t, k, v) => { t[k] = v; log.push([`=${String(k)}`, v]); return true; },
  });
}
const scene = (extra) => ({ rings: [], slashes: [], areas: [], impacts: [], ...extra });
const at = { x: 500, y: 400, radius: 220, color: '#ef4444' };
const falling = (left, extra) => scene({ areas: [{ ...at, vfx: 'sky', windup: 0.9, duration: 0.1, time: left + 0.1, ...extra }] });
const landed = (age, extra) => scene({
  rings: age < 0.7 ? [{ ...at, vfx: 'sky', life: 0.7 - age, maxLife: 0.7, ...extra }] : [],
  impacts: [{ ...at, theme: 'sky', weight: 3, life: 3 - age, maxLife: 3, ...extra }],
});
const paint = (draw, game, reduced = false) => { const ctx = fakeCtx(); draw(ctx, game, 1, reduced); return ctx.log; };

test('Meteora: la roccia appare solo negli ultimi 0,35 s; ogni fase è identica a parità di tempo', () => {
  assert.equal(FALL_TIME, 0.35);
  for (const left of [0.9, 0.67, 0.36]) {
    assert.ok(paint(drawGroundVfx, falling(left)).length > 30);
    assert.equal(paint(drawAirVfx, falling(left)).filter(([k]) => k === 'fill').length, 0, String(left));
  }
  for (const left of [0.34, 0.1, 0.01]) assert.ok(paint(drawAirVfx, falling(left)).filter(([k]) => k === 'fill').length > 5);
  for (const game of [falling(0.2), landed(0.09), landed(1.5)]) {
    for (const draw of [drawGroundVfx, drawAirVfx]) assert.deepEqual(paint(draw, game), paint(draw, game));
  }
  // Dopo il lampo resta solo il cratere, a terra
  assert.ok(paint(drawGroundVfx, landed(1.5)).length > 50);
  assert.equal(paint(drawAirVfx, landed(1.5)).length, 0);
});

test('Meteora: nessuna fase usa il rosso dei preavvisi nemici; il cratere si spegne in grigio', () => {
  for (const game of [falling(0.9), falling(0.3), falling(0.05), landed(0), landed(0.1), landed(1), landed(2.9)]) {
    for (const draw of [drawGroundVfx, drawAirVfx]) {
      for (const [k, v] of paint(draw, game)) if (k === '=fillStyle' || k === '=strokeStyle') assert.notEqual(v, '#ef4444');
    }
  }
  const [r, g, b] = lavaColor(1).match(/\d+/g).map(Number);
  assert.ok(Math.max(r, g, b) - Math.min(r, g, b) < 12);
  for (const age of [-1, 0, 0.3, 2]) assert.match(lavaColor(age), /^rgb\(\d+, \d+, \d+\)$/);
});

test('Meteora: scossa breve solo per la propria; quella del compagno è attenuata', () => {
  assert.ok(signatureShake(landed(0.02)) > 8);
  assert.equal(signatureShake(landed(0.2)), 0);
  assert.equal(signatureShake(landed(0.02, { ally: true })), 0);
  const alphas = [falling(0.1), landed(0.05), landed(1)].flatMap((g) => {
    for (const list of [g.areas, g.rings, g.impacts]) for (const o of list) o.ally = true;
    return [drawGroundVfx, drawAirVfx].flatMap((d) => paint(d, g)).filter(([k]) => k === '=globalAlpha').map(([, v]) => v);
  });
  assert.ok(alphas.length > 20 && Math.max(...alphas) <= ALLY_FADE + 1e-9);
});

test('effetti ridotti: niente fumo, braci e sassi; restano ombra, impatto e cratere fermo', () => {
  assert.ok(paint(drawAirVfx, falling(0.1), true).length < paint(drawAirVfx, falling(0.1)).length / 1.5);
  assert.equal(paint(drawAirVfx, landed(0.4), true).filter(([k]) => k === 'fill').length, 0);
  assert.deepEqual(
    paint(drawGroundVfx, landed(1), true).filter(([k]) => k === '=strokeStyle'),
    paint(drawGroundVfx, landed(2), true).filter(([k]) => k === '=strokeStyle'),
  );
  assert.ok(paint(drawGroundVfx, landed(0.1), true).length > 50);
});

test('preavvisi nemici: skill a terra sotto, bordi sempre ripassati sopra effetti, landmark e archi', () => {
  assert.ok(hasAirVfx(falling(0.5)) && hasAirVfx(landed(0.1)));
  assert.ok(!hasAirVfx(landed(1.5)) && !hasAirVfx(scene()));
  const code = fs.readFileSync(new URL('../src/game/Renderer.js', import.meta.url), 'utf8');
  const order = ['drawGroundVfx(ctx', 'drawTelegraphs(ctx', 'drawDungeonTelegraphs(ctx', 'drawEntrances(ctx', 'drawAirVfx(ctx', 'drawTelegraphOutlines(ctx', 'drawDungeonOutlines(ctx'].map((s) => code.indexOf(s));
  assert.ok(order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), order.join(' '));
  assert.ok(code.indexOf('drawLandmarks(ctx') < code.indexOf('drawTelegraphOutlines(ctx'));
  assert.ok(!code.includes('hasAirVfx'));
});
