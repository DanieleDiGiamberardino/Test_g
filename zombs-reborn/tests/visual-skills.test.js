// Blocco Visivo C1: primitive, 4 skill simbolo, luci al buio, compagni e fascia di leggibilità
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './helpers3b.js';

const { drawAirVfx, drawGroundVfx } = await import('../src/game/render/SkillVfxRenderer.js');
const { drawProjectiles } = await import('../src/game/render/ProjectileRenderer.js');
const { drawCombatEffects } = await import('../src/game/render/EffectsRenderer.js');
const { LIGHT_CAP, skillLights } = await import('../src/game/render/vfx/lights.js');
const { bolt } = await import('../src/game/render/vfx/kit/bolt.js');
const { ALLY_LIGHT, HOT, VFX_LIFE } = await import('../src/data/vfx.js');
const { ALLY_FADE } = await import('../src/data/settings.js');
const { setSetting } = await import('../src/core/Settings.js');

afterEach(() => { delete globalThis.document; setSetting('allyFx', 'reduced'); setSetting('reducedFx', false); });

// Contesto finto che tiene lo stato dentro save/restore. `marks` = ogni tratto con stile e opacità
function recorder() {
  const [marks, log, saved] = [[], [], []];
  let state = { globalAlpha: 1, globalCompositeOperation: 'source-over' };
  const ctx = new Proxy({}, {
    get: (_, key) => (key in state ? state[key] : (...args) => {
      log.push([key, ...args]);
      if (key === 'save') saved.push({ ...state });
      else if (key === 'restore') state = saved.pop();
      else if (['fill', 'fillRect', 'stroke', 'drawImage'].includes(key)) {
        marks.push({ key, alpha: state.globalAlpha, mode: state.globalCompositeOperation, style: key === 'drawImage' ? args[0].tint : state[key === 'stroke' ? 'strokeStyle' : 'fillStyle'], args });
      }
      return undefined;
    }),
    set: (_, key, value) => { assert.notEqual(key, 'shadowBlur'); state[key] = value; log.push([`=${key}`, value]); return true; },
  });
  return { ctx, marks, log, saved };
}

// Gli aloni nascono su canvas finti che ricordano il colore del primo punto del gradiente
function withCanvas() {
  globalThis.document = {
    createElement: () => {
      const canvas = {};
      canvas.getContext = () => ({ createRadialGradient: () => ({ addColorStop: (_, c) => { canvas.tint ||= c.slice(0, 7); } }), fillRect() {} });
      return canvas;
    },
  };
}

const at = { x: 400, y: 300 };
const scene = (extra) => ({ rings: [], slashes: [], areas: [], impacts: [], lightnings: [], projectiles: [], ...extra });
const PILOTS = {
  cleave: (age, extra) => scene({ slashes: [{ ...at, radius: 100, angle: 0.4, arc: Math.PI * 2, color: '#fbbf24', vfx: 'slash', life: VFX_LIFE.slash - age, maxLife: VFX_LIFE.slash, ...extra }] }),
  arc: (age, extra) => scene({ slashes: [{ ...at, radius: 110, angle: 0.4, arc: 2.4, color: '#60a5fa', vfx: 'slash', life: VFX_LIFE.slash - age, maxLife: VFX_LIFE.slash, ...extra }] }),
  blast: (age, extra) => scene({ rings: [{ ...at, radius: 127, color: '#fb923c', vfx: 'novaFire', life: VFX_LIFE.novaFire - age, maxLife: VFX_LIFE.novaFire, ...extra }] }),
  fireball: (age, extra) => scene({ projectiles: [{ ...at, x: 400 + age * 520, angle: 0, size: 12, color: '#fb923c', style: 'fire', vfx: 'boltFire', ...extra }] }),
  rain: (age, extra) => scene({ areas: [{ ...at, radius: 120, duration: 2.5, time: 2.5 - age, style: 'rain', vfx: 'rainFire', ...extra }] }),
  consecrate: (age, extra) => scene({ areas: [{ ...at, radius: 168, duration: 6, time: 6 - age, style: 'consecrate', ...extra }] }),
};
const AGES = [0.03, 0.1, 0.24, 0.4];

function draw(game, { reduced = false, now = 1.3 } = {}) {
  const r = recorder();
  setSetting('reducedFx', reduced);
  drawGroundVfx(r.ctx, game, now, reduced);
  drawProjectiles(r.ctx, game, now);
  drawAirVfx(r.ctx, game, now, reduced);
  assert.equal(r.saved.length, 0);
  return r;
}

test('le 4 skill: stesso stato = stesso disegno, sola lettura, niente Math.random né NaN', () => {
  withCanvas();
  const roll = Math.random;
  Math.random = () => assert.fail('Math.random nel disegno');
  try {
    for (const [name, make] of Object.entries(PILOTS)) {
      for (const age of AGES) {
        const game = make(age);
        const before = JSON.stringify(game);
        const first = draw(game);
        assert.ok(first.marks.length > 3, `${name} ${age}`);
        assert.deepEqual(draw(game).log, first.log, name);
        assert.equal(JSON.stringify(game), before, name);
        assert.ok(first.log.every((call) => call.every((v) => typeof v !== 'number' || Number.isFinite(v))), `${name} ${age}: numeri validi`);
        assert.ok(first.marks.every((m) => m.style !== '#ef4444'), name);
      }
    }
  } finally { Math.random = roll; }
});

test('compagni: forme entro ALLY_FADE, luce ancora più bassa, mai il bianco del contatto', () => {
  withCanvas();
  for (const [name, make] of Object.entries(PILOTS)) {
    for (const age of AGES) {
      const [mine, mate] = [draw(make(age)), draw(make(age, { ally: true }))];
      assert.ok(mate.marks.length > 0 && mate.marks.length < mine.marks.length, `${name}: più sobrio`);
      assert.ok(mate.marks.every((m) => m.alpha <= ALLY_FADE + 1e-9), name);
      for (const m of mate.marks) if (m.mode === 'lighter') assert.ok(m.alpha <= ALLY_FADE * ALLY_LIGHT + 1e-9, `${name}: luce ${m.alpha}`);
      assert.ok(mate.marks.every((m) => m.style !== HOT && m.style !== '#ffffff'), `${name}: niente bianco`);
    }
    assert.ok(AGES.some((age) => draw(make(age)).marks.some((m) => m.style === HOT)), `${name}: il proprio ha il nucleo`);
  }
});

test('«Effetti Alleati»: completi = come i propri, solo aiuti = spariti', () => {
  withCanvas();
  for (const [name, make] of Object.entries(PILOTS)) {
    setSetting('allyFx', 'full');
    assert.deepEqual(draw(make(0.1, { ally: true })).marks, draw(make(0.1)).marks, name);
    setSetting('allyFx', 'support');
    assert.equal(draw(make(0.1, { ally: true })).marks.length, 0, name);
  }
});

test('effetti ridotti: più leggeri, senza lampi, ma con la portata vera', () => {
  withCanvas();
  for (const [name, make] of Object.entries(PILOTS)) {
    for (const age of AGES) {
      const low = draw(make(age), { reduced: true });
      assert.ok(low.marks.length > 0 && low.marks.length < draw(make(age)).marks.length, `${name} ${age}`);
    }
    if (name === 'fireball') continue;
    const [o] = Object.values(make(0.4)).flat();
    const arcs = draw(make(0.4), { reduced: true }).log.filter(([k, x, y, r]) => k === 'arc' && x === o.x && y === o.y && Math.abs(r - o.radius) < 0.5);
    assert.ok(arcs.length >= 3, `${name}: portata`);
  }
  // Una zona ridotta non si muove con l'orologio dello schermo
  for (const name of ['rain', 'consecrate']) assert.deepEqual(draw(PILOTS[name](1), { reduced: true, now: 1 }).log, draw(PILOTS[name](1), { reduced: true, now: 9 }).log);
});

test('Cerchio: segue l’eroe senza cambiare forma e l’anello generico del lancio non si vede', () => {
  const shape = (x) => draw(scene({ areas: [{ ...at, x, radius: 168, duration: 6, time: 4, style: 'consecrate' }] })).marks.map((m) => [m.key, m.style, m.alpha]);
  assert.deepEqual(shape(400), shape(733));
  const ring = { ...at, radius: 168, color: '#fde68a', life: 0.4, maxLife: 0.5 };
  const arcs = (areas, r = ring) => { const { ctx, log } = recorder(); drawCombatEffects(ctx, scene({ rings: [r], areas })); return log.filter(([k]) => k === 'arc').length; };
  const area = { ...at, radius: 168, duration: 6, time: 5.9, style: 'consecrate' };
  assert.equal(arcs([area]), 0);
  assert.equal(arcs([]), 1);
  assert.equal(arcs([{ ...area, time: 2 }]), 1, 'un anello a cerchio già aperto è di altri');
  assert.equal(arcs([area], { ...ring, radius: 90 }), 1);
});

test('luci: colpi, scoppi e zone illuminano; le proprie mai tagliate da quelle altrui', () => {
  for (const [name, make] of Object.entries(PILOTS)) {
    const [mine] = skillLights(make(0.03));
    const [mate] = skillLights(make(0.03, { ally: true }));
    assert.ok(mine.k > 0.2 && mine.k <= 1 && mine.r > 60, name);
    assert.match(mine.color, /^#[\da-f]{6}$/i, name);
    assert.ok(Math.abs(mate.k - mine.k * ALLY_FADE * ALLY_LIGHT) < 1e-9, name);
  }
  for (const name of ['cleave', 'blast']) {
    assert.equal(skillLights(PILOTS[name](0.03), true).length, 0, 'ridotti: niente lampi');
    assert.equal(skillLights(PILOTS[name](0.52)).length, 0, 'un lampo è breve');
  }
  assert.equal(skillLights(PILOTS.consecrate(1), true).length, 1);
  const crowd = (list, make, n) => { const mates = Array.from({ length: n }, () => make(0.03, { ally: true })[list][0]); return scene({ [list]: [...mates, make(0.03)[list][0]] }); };
  for (const [list, make, cap] of [['projectiles', PILOTS.fireball, LIGHT_CAP.shots], ['areas', PILOTS.rain, LIGHT_CAP.fields], ['rings', PILOTS.blast, LIGHT_CAP.flashes]]) {
    const lights = skillLights(crowd(list, make, 12));
    assert.equal(lights.length, cap, list);
    assert.equal(lights[0].ally, false, list);
  }
  assert.equal(skillLights(scene({ areas: [{ ...at, radius: 1e6 }] })).length, 0);
});

test('saetta: ramificata, ripetibile, più semplice con gli effetti ridotti', () => {
  const run = (options) => { const { ctx, log, marks } = recorder(); bolt(ctx, 0, 0, 180, 60, 7, options); return { log, marks }; };
  assert.deepEqual(run().log, run().log);
  assert.equal(run().marks.length, 8);
  assert.equal(run({ reduced: true }).marks.length, 2);
  assert.ok(run({ own: false }).marks.every((m) => m.style !== HOT));
});

test('all’aperto barre, nomi, targhette e pozze stanno sopra ogni effetto', () => {
  const code = fs.readFileSync(new URL('../src/game/Renderer.js', import.meta.url), 'utf8');
  const body = code.slice(code.indexOf('  drawScene(ctx'));
  const steps = ['drawGroundVfx(ctx', 'drawPools(ctx', 'deferStatus: true', "'bodies'", 'drawProjectiles(ctx', 'drawCombatEffects(ctx', 'drawAirVfx(ctx', 'drawTelegraphOutlines(ctx', 'drawHazardOutlines(ctx', 'drawMobStatus(ctx', 'drawEliteTag(ctx', "'signs'"];
  const found = steps.map((s) => body.indexOf(s));
  assert.ok(found.every((v, i) => v > 0 && (i === 0 || v > found[i - 1])), found.join(' '));
});

test('file toccati: sotto le 350 righe, niente Math.random né shadowBlur', () => {
  const root = new URL('../src/game/', import.meta.url);
  const kit = fs.readdirSync(new URL('render/vfx/kit/', root)).map((f) => `render/vfx/kit/${f}`);
  assert.equal(kit.length, 5);
  for (const f of ['Renderer.js', 'render/scene/dungeonLights.js', 'render/vfx/lights.js', 'render/vfx/consecrate.js', ...kit]) {
    const code = fs.readFileSync(new URL(f, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur') && code.split('\n').length < 350, f);
  }
});

// --- Blocco Visivo C2: le stesse regole su tutto il catalogo ---
const { ARCHETYPES, fieldArt } = await import('../src/game/render/vfx/registry.js');
const { CLASS_IDS, CLASS_SKILLS } = await import('../src/data/config.js');
const { PROTOCOL } = await import('../src/net/protocol.js');

// Il contesto finto sopra non dà gradienti, che qualche firma usa: qui se ne aggiunge uno vuoto
const FLAT_GRADIENT = { addColorStop() {} };
function paint(game, { reduced = false } = {}) {
  const r = recorder();
  const ctx = new Proxy(r.ctx, { get: (t, key) => (key === 'createLinearGradient' || key === 'createRadialGradient' ? () => FLAT_GRADIENT : t[key]) });
  setSetting('reducedFx', reduced);
  drawGroundVfx(ctx, game, 1.3, reduced);
  drawProjectiles(ctx, game, 1.3);
  drawAirVfx(ctx, game, 1.3, reduced);
  assert.equal(r.saved.length, 0);
  return r;
}

// Ogni archetipo, da anello (con `t`) o da zona persistente
const everything = (extra) => Object.entries(ARCHETYPES).flatMap(([vfx, art]) => {
  const life = VFX_LIFE[vfx];
  const base = { ...at, radius: 120, angle: 0.4, arc: 1.6, color: '#f87171', vfx, ...extra };
  const rings = [0.04, 0.3, 0.7].map((k) => [`${vfx} ${k}`, scene({ rings: [{ ...base, life: life * (1 - k), maxLife: life }] })]);
  return art.field ? [...rings, [`${vfx} zona`, scene({ areas: [{ ...base, duration: 6, time: 3, style: 'banner' }] })]] : rings;
});

test('C2: ogni archetipo è ripetibile, in sola lettura, senza Math.random, NaN né il rosso dei preavvisi', () => {
  withCanvas();
  const roll = Math.random;
  Math.random = () => assert.fail('Math.random nel disegno');
  try {
    for (const extra of [{}, { ally: true }]) {
      for (const [name, game] of everything(extra)) {
        const before = JSON.stringify(game);
        for (const reduced of [false, true]) {
          const first = paint(game, { reduced });
          assert.deepEqual(paint(game, { reduced }).log, first.log, name);
          assert.ok(first.log.every((call) => call.every((v) => typeof v !== 'number' || Number.isFinite(v))), `${name}: numeri validi`);
          assert.ok(first.marks.every((m) => m.style !== '#ef4444'), name);
        }
        assert.equal(JSON.stringify(game), before, name);
      }
    }
  } finally { Math.random = roll; }
});

test('C2: aiuti e zone di squadra non hanno mai il nucleo bianco, nemmeno i propri', () => {
  withCanvas();
  const helpers = new Set(['miracle', 'blessed', 'novaHeal', 'auraWar', 'auraHoly', 'well', 'ward', 'banner']);
  // Le firme approvate in C1 restano com'erano
  for (const name of ['miracle', 'blessed']) helpers.delete(name);
  let seen = 0;
  for (const [name, game] of everything({})) {
    if (!helpers.has(name.split(' ')[0])) continue;
    seen += 1;
    assert.ok(paint(game).marks.every((m) => m.style !== HOT && m.style !== '#ffffff'), name);
  }
  assert.ok(seen > 15, `${seen}`);
});

test('C2: la cura della Preghiera si riconosce dallo stile solo se l’area non ha un nome suo', () => {
  assert.ok(fieldArt({ style: 'banner' }));
  assert.equal(fieldArt({ style: 'banner' }), fieldArt({ style: 'banner', vfx: undefined }));
  assert.notEqual(fieldArt({ style: 'banner' }), fieldArt({ style: 'banner', vfx: 'banner' }));
  assert.equal(fieldArt({ style: 'toString' }), null);
});

test('C2: ogni skill del catalogo ha un disegno o un tipo classico, PROTOCOL 9 e file sotto le 350 righe', () => {
  assert.equal(PROTOCOL, 9);
  assert.equal(CLASS_IDS.flatMap((c) => CLASS_SKILLS[c]).length, 76);
  const root = new URL('../src/game/render/', import.meta.url);
  const files = ['BuffAuraRenderer.js', 'HeroRenderer.js', 'ParryRenderer.js', 'EffectsRenderer.js', 'ProjectileRenderer.js', ...fs.readdirSync(new URL('vfx/', root), { recursive: true }).map((f) => `vfx/${String(f).replaceAll('\\', '/')}`).filter((f) => f.endsWith('.js'))];
  for (const f of files) {
    const code = fs.readFileSync(new URL(f, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur') && code.split('\n').length < 350, f);
  }
});
