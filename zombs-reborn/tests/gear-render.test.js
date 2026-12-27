// Renderer del gear: ordine degli strati, aure (reducedFx, alleati, Parata, schivata), sella
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { drawHero } = await import('../src/game/render/HeroRenderer.js');
const { drawHeroGhost } = await import('../src/game/render/HeroSprite.js');
const { lookFor, spriteOptions, heroLayers } = await import('../src/game/render/HeroLayers.js');
const { getRaster, clearRasters } = await import('../src/game/render/sprites/SpriteCache.js');
const { setSetting } = await import('../src/core/Settings.js');
const { CLASS_IDS } = await import('../src/data/classes.js');

const real = Math.random;
before(() => {
  // Immagini che si caricano subito: tutti i raster sono pronti alla prima richiesta
  globalThis.Image = class { set src(v) { this.url = v; this.onload?.(); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }) }) };
  clearRasters();
  Math.random = () => assert.fail('Math.random nel disegno');
});
after(() => { Math.random = real; delete globalThis.Image; delete globalThis.document; clearRasters(); });

// Registra i raster disegnati, con l'opacità in quel momento
function recorder(alpha = 1) {
  const log = [];
  const stack = [];
  const state = { globalAlpha: alpha };
  return {
    log,
    ctx: new Proxy(state, {
      get(t, k) {
        if (k in t) return t[k];
        if (k === 'drawImage') return (canvas) => log.push({ canvas, alpha: t.globalAlpha });
        if (k === 'fill') return () => log.push({ fill: t.fillStyle, alpha: t.globalAlpha });
        if (k === 'save') return () => stack.push({ ...t });
        if (k === 'restore') return () => Object.assign(t, stack.pop());
        return () => {};
      },
    }),
  };
}

const gear = (level, setId) => Object.fromEntries(['weapon', 'helm', 'armor'].map((slot) => [slot, {
  slot, rarity: 'legendary', level, ...(setId && slot !== 'weapon' ? { setId } : {}),
}]));
const scene = (extra = {}, hero = {}) => ({
  hero: { classId: 'warrior', x: 100, y: 100, radius: 16, angle: 0.3, swingTimer: 0, walkPhase: 0, hitFlash: 0, shield: 0, ...hero },
  equipped: gear(80, 'void'), enhance: { weapon: 10, armor: 10 }, ...extra,
});
const isHalo = (e) => e.canvas && e.canvas.width === 64 && e.canvas.height === 64;
const count = (game, alpha) => {
  const r = recorder(alpha);
  drawHero(r.ctx, game, 1.2);
  return { halos: r.log.filter(isHalo), runes: r.log.filter((e) => e.fill && e.alpha > 0 && /^#/.test(e.fill)), log: r.log };
};

test('strati: mantello, corpo, testa sotto l’arma, per ogni classe', () => {
  for (const classId of CLASS_IDS) {
    const game = scene({}, { classId });
    drawHero(recorder().ctx, game, 1);
    const parts = heroLayers(classId, spriteOptions(lookFor(game), 1));
    const r = recorder();
    drawHero(r.ctx, game, 1);
    const at = (part) => r.log.findIndex((e) => e.canvas === part.canvas);
    assert.ok(at(parts.cape) >= 0 && at(parts.cape) < at(parts.body) && at(parts.body) < at(parts.head) && at(parts.head) < at(parts.main), classId);
  }
});

test('l’aspetto si ricalcola solo quando cambia qualcosa', () => {
  const game = scene();
  const look = lookFor(game);
  assert.equal(lookFor(game), look);
  game.enhance = { weapon: 5, armor: 10 };
  assert.equal(lookFor(game).auraW, 1);
  game.transmog = { weapon: null, helm: null, armor: null, hideHelm: true };
  assert.equal(lookFor(game).helm, 'x');
  assert.equal(spriteOptions(lookFor(game), -1).hidden, true);
  const given = { ...look };
  assert.equal(lookFor({ ...game, look: given }), given);
});

test('aura: niente sotto +5, cresce fino a +10, ridotta ed assente dove serve', () => {
  setSetting('reducedFx', false);
  const at = (level, extra, hero) => count(scene({ enhance: { weapon: level, armor: level }, ...extra }, hero));
  const [off, five, eight, ten] = [0, 5, 8, 10].map((l) => at(l));
  assert.ok(off.halos.length < five.halos.length && five.halos.length < eight.halos.length);
  assert.ok(ten.runes.length > eight.runes.length && eight.runes.length > five.runes.length);
  // In guardia e in schivata si spegne
  assert.equal(at(10, {}, { parry: { time: 0.3, window: 0.3 } }).runes.length, off.runes.length);
  assert.equal(at(10, {}, { dodge: { ux: 1, uy: 0 } }).runes.length, off.runes.length);
  // Compagni: attenuata o nascosta secondo «Effetti Alleati»
  assert.ok(at(10, { auraAlpha: 0.4 }).halos.length === ten.halos.length);
  assert.equal(at(10, { auraAlpha: 0 }).halos.length, off.halos.length);
  setSetting('reducedFx', true);
  const low = at(10);
  assert.equal(low.runes.length, off.runes.length);
  assert.ok(low.halos.length > off.halos.length);
  assert.ok(Math.max(...low.halos.slice(off.halos.length).map((h) => h.alpha)) < 1);
  setSetting('reducedFx', false);
});

test('compagno scollegato: anche aloni e aure restano sbiaditi', () => {
  const { halos } = count(scene(), 0.4);
  assert.ok(halos.length && halos.every((h) => h.alpha <= 0.4));
});

test('in sella e in schivata gli strati ci sono tutti', () => {
  const mounted = scene({}, { mount: 'lightshire' });
  const parts = heroLayers('warrior', spriteOptions(lookFor(mounted), 1));
  const r = recorder();
  drawHero(r.ctx, mounted, 1);
  assert.ok([parts.cape, parts.body, parts.head, parts.main].every((p) => r.log.some((e) => e.canvas === p.canvas)));
  const ghost = recorder();
  assert.ok(drawHeroGhost(ghost.ctx, mounted, 0, 0, 0.3));
  assert.ok([parts.cape, parts.body, parts.head].every((p) => ghost.log.some((e) => e.canvas === p.canvas)));
  assert.ok(getRaster('hero/warrior/head'));
});

test('senza sprite resta la riserva vettoriale, anche a elmo nascosto', () => {
  delete globalThis.Image;
  clearRasters();
  const r = recorder();
  drawHero(r.ctx, scene({ transmog: { weapon: null, helm: null, armor: null, hideHelm: true } }), 1);
  assert.ok(r.log.length > 5);
});

test('nei renderer e nei disegni del gear niente Math.random né shadowBlur', () => {
  const root = new URL('../src/game/render/', import.meta.url);
  const files = ['HeroLayers.js', 'GearAuraRenderer.js', 'HeroSprite.js', 'HeroRenderer.js', 'art/heroManifest.js',
    ...fs.readdirSync(new URL('art/heroes/', root)).map((f) => `art/heroes/${f}`)];
  for (const f of files) {
    const code = fs.readFileSync(new URL(f, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur'), f);
    assert.ok(code.split('\n').length < 350, f);
  }
});
