// Blocco Visivo C2, tutte le famiglie: regole comuni dei disegni nuovi, luci, scie di scatto, guardie e scudi
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './helpers3b.js';

const { drawAirVfx, drawGroundVfx } = await import('../src/game/render/SkillVfxRenderer.js');
const { drawProjectiles } = await import('../src/game/render/ProjectileRenderer.js');
const { drawCombatEffects } = await import('../src/game/render/EffectsRenderer.js');
const { drawParry } = await import('../src/game/render/ParryRenderer.js');
const { drawShieldShell } = await import('../src/game/render/BuffAuraRenderer.js');
const { drawDashTrails } = await import('../src/game/render/vfx/dash.js');
const { LIGHT_CAP, hasFlash, skillLights } = await import('../src/game/render/vfx/lights.js');
const { elementColor } = await import('../src/game/render/juice.js');
const { ALLY_LIGHT, BURST_VFX, HOT, SUPPORT_VFX, VFX_LIFE } = await import('../src/data/vfx.js');
const { ALLY_FADE } = await import('../src/data/settings.js');
const { CLASS_IDS, CLASS_SKILLS, SKILL_BY_ID } = await import('../src/data/config.js');
const { setSetting } = await import('../src/core/Settings.js');

const RED = '#ef4444';
const WHITES = [HOT, '#ffffff'];

afterEach(() => { delete globalThis.document; setSetting('allyFx', 'reduced'); setSetting('reducedFx', false); });

// Aloni finti: ricordano solo il colore
function withCanvas() {
  globalThis.document = {
    createElement: () => {
      const canvas = {};
      canvas.getContext = () => ({ createRadialGradient: () => ({ addColorStop: (_, c) => { canvas.tint ||= c.slice(0, 7); } }), fillRect() {} });
      return canvas;
    },
  };
}

const GRADIENT = { addColorStop() {} };
function recorder() {
  const [marks, log, saved] = [[], [], []];
  let state = { globalAlpha: 1, globalCompositeOperation: 'source-over' };
  const ctx = new Proxy({}, {
    get: (_, key) => (key in state ? state[key] : (...args) => {
      log.push([key, ...args]);
      if (key === 'save') saved.push({ ...state });
      else if (key === 'restore') state = saved.pop();
      else if (key === 'createLinearGradient') return GRADIENT;
      else if (['fill', 'fillRect', 'stroke', 'drawImage'].includes(key)) {
        marks.push({ key, alpha: state.globalAlpha, mode: state.globalCompositeOperation, style: key === 'drawImage' ? args[0].tint : state[key === 'stroke' ? 'strokeStyle' : 'fillStyle'] });
      }
      return undefined;
    }),
    set: (_, key, value) => { assert.notEqual(key, 'shadowBlur'); state[key] = value; log.push([`=${key}`, value]); return true; },
  });
  return { ctx, marks, log, saved };
}

const at = { x: 400, y: 300 };
const scene = (extra) => ({ rings: [], slashes: [], areas: [], impacts: [], lightnings: [], projectiles: [], ...extra });
const ring = (vfx, color, radius) => (age, extra) => scene({ rings: [{ ...at, radius, color, vfx, life: VFX_LIFE[vfx] - age, maxLife: VFX_LIFE[vfx], ...extra }] });
const swing = (vfx, color, radius, arc) => (age, extra) => scene({ slashes: [{ ...at, radius, angle: 0.4, arc, color, vfx, life: VFX_LIFE[vfx] - age, maxLife: VFX_LIFE[vfx], ...extra }] });
const zone = (vfx, style, color, radius, duration) => (age, extra) => scene({ areas: [{ ...at, radius, duration, time: duration - age, interval: 0.5, style, color, vfx, ...extra }] });
const shot = (style, vfx, color, more = {}) => (age, extra) => scene({ projectiles: [{ x: 400 + age * 700, y: 300, angle: 0.4, size: 11, color, style, vfx, ...more, ...extra }] });

// Colpi: hanno un istante di contatto, l'unico in cui il bianco è lecito
const HITS = {
  crack: ring('crack', '#fbbf24', 100), vortex: ring('vortex', '#38bdf8', 135), force: ring('force', '#c4b5fd', 145), volt: ring('volt', '#a78bfa', 110),
  novaHoly: ring('novaHoly', '#fde68a', 90), slam: swing('slam', '#fbbf24', 105, 2), cone: swing('cone', '#fb923c', 190, 1.7),
  novaFrost: ring('novaFrost', '#7dd3fc', 145), novaBlood: ring('novaBlood', '#be123c', 120), novaShout: ring('novaShout', '#fb923c', 230), brand: ring('brand', '#fb923c', 120), mine: ring('mine', '#f97316', 100),
  arc: (age, extra) => scene({ lightnings: [{ x1: 400, y1: 300, x2: 560, y2: 340, life: 0.22 - age, maxLife: 0.22, ...extra }] }),
};
const GUARDS = CLASS_IDS.flatMap((classId) => CLASS_SKILLS[classId].filter((d) => d.shape === 'parry').map((d) => ({ classId, id: d.id })));
for (const { id } of GUARDS) HITS[id] = ring(id, '#f8fafc', 48);
// Zone nuove: portata vera sul bordo, nessun lampo
const FIELDS = {
  blizzard: zone('blizzard', 'frost', '#7dd3fc', 140, 5), rainMire: zone('rainMire', 'rain', '#86efac', 160, 6), well: zone('well', 'banner', '#fde68a', 130, 6), ward: zone('ward', 'banner', '#7dd3fc', 140, 7),
  banner: zone('banner', 'banner', '#f87171', 150, 10), prayer: zone(undefined, 'banner', '#4ade80', 170, 4), trap: zone('mine', 'trap', '#f97316', 100, 10),
};
// Senza contatto: zone e potenziamenti non hanno mai il bianco
const CALM = {
  auraHaste: ring('auraHaste', '#22c55e', 90), auraWar: ring('auraWar', '#f59e0b', 170), auraIron: ring('auraIron', '#94a3b8', 90), auraArcane: ring('auraArcane', '#a78bfa', 90),
  auraFire: ring('auraFire', '#fb923c', 110), auraHoly: ring('auraHoly', '#fde68a', 220), novaHeal: ring('novaHeal', '#4ade80', 170), ...FIELDS,
  storm: (age, extra) => scene({ areas: [{ ...at, radius: 100, duration: 3, time: 3 - age, interval: 0.3, style: 'orb', color: '#818cf8', vfx: 'storm', ...extra }] }),
};
const FLYING = {
  basic: shot('arrow', undefined, '#e2e8f0'), arrow: shot('arrow', 'arrow', '#84cc16'), heavyarrow: shot('arrow', 'heavyarrow', '#fde68a'), hammer: shot('hammer', undefined, '#fde68a', { size: 16 }),
  icelance: shot('ice', 'icelance', '#bae6fd'), beam: shot('holy', 'beam', '#fde68a'), boltArcane: shot('bolt', 'boltArcane', '#a78bfa'), boltHoly: shot('holy', 'boltHoly', '#fde68a', { explode: 90 }),
};
const ALL = { ...HITS, ...CALM, ...FLYING };
// Aiuti: dai compagni arrivano senza segno, quindi si vedono come i propri
const HELP = new Set([...SUPPORT_VFX, 'well', 'ward', 'banner', 'prayer']);
const AGES = [0.02, 0.09, 0.19];

function draw(game, { reduced = false, now = 1.3 } = {}) {
  const r = recorder();
  setSetting('reducedFx', reduced);
  drawGroundVfx(r.ctx, game, now, reduced);
  drawProjectiles(r.ctx, game, now);
  drawCombatEffects(r.ctx, game);
  drawAirVfx(r.ctx, game, now, reduced);
  assert.equal(r.saved.length, 0);
  return r;
}

test('stesso stato = stesso disegno; sola lettura, numeri validi, mai il rosso dei preavvisi', () => {
  withCanvas();
  const roll = Math.random;
  Math.random = () => assert.fail('Math.random nel disegno');
  try {
    for (const [name, make] of Object.entries(ALL)) {
      for (const age of AGES) {
        const game = make(age);
        const before = JSON.stringify(game);
        const first = draw(game);
        assert.ok(first.marks.length > 3, name);
        assert.deepEqual(draw(game).log, first.log, name);
        assert.equal(JSON.stringify(game), before, name);
        assert.ok(first.log.every((c) => c.every((v) => typeof v !== 'number' || Number.isFinite(v))), `${name} ${age}`);
        assert.ok(first.marks.every((m) => m.style !== RED), name);
      }
    }
  } finally { Math.random = roll; }
});

test('bianco solo nei propri colpi e solo entro 0,15 s dal contatto', () => {
  withCanvas();
  const white = (r) => r.marks.some((m) => WHITES.includes(m.style));
  for (const [name, make] of Object.entries(HITS)) {
    assert.ok(white(draw(make(0.02))), `${name}: il contatto si accende`);
    for (const age of [0.151, 0.19, 0.21]) assert.ok(!white(draw(make(age))), `${name} ${age}`);
  }
  for (const [name, make] of Object.entries(CALM)) for (const age of [0.02, 0.1, 0.4]) assert.ok(!white(draw(make(age))), name);
  for (const [name, make] of Object.entries(ALL)) for (const age of AGES) assert.ok(!white(draw(make(age, { ally: true }))), `${name}: compagno`);
});

test('compagni: più sobri, forme entro ALLY_FADE e luce ancora più bassa; «solo aiuti» li toglie', () => {
  withCanvas();
  for (const [name, make] of Object.entries(ALL)) {
    let [mines, mates] = [0, 0];
    for (const age of AGES) {
      const [mine, mate] = [draw(make(age)), draw(make(age, { ally: true }))];
      assert.ok(mate.marks.length > 0, name);
      mines += mine.marks.length;
      mates += mate.marks.length;
      for (const m of mate.marks) assert.ok(m.alpha <= (m.mode === 'lighter' ? ALLY_FADE * ALLY_LIGHT : ALLY_FADE) + 1e-9, `${name}: ${m.alpha}`);
    }
    // La freccia base è già ridotta all'osso per tutti
    assert.ok(name === 'basic' || HELP.has(name) ? mates <= mines : mates < mines, `${name}: ${mates}/${mines}`);
    setSetting('allyFx', 'support');
    assert.equal(draw(make(0.05, { ally: true })).marks.length, 0, name);
    setSetting('allyFx', 'reduced');
  }
});

test('effetti ridotti: più leggeri, senza lampi, con la stessa portata', () => {
  withCanvas();
  for (const [name, make] of Object.entries(ALL)) {
    for (const age of AGES) {
      const [full, low] = [draw(make(age)), draw(make(age), { reduced: true })];
      assert.ok(low.marks.length > 0 && (FIELDS[name] ? low.marks.length <= full.marks.length : low.marks.length < full.marks.length), `${name} ${age}`);
      if (name !== 'storm' && !FIELDS[name]) assert.ok(low.marks.every((m) => m.mode !== 'lighter'), `${name}: niente lampi`);
    }
  }
  for (const [name, make] of Object.entries({ ...HITS, ...FIELDS, auraFire: CALM.auraFire }).filter(([n]) => n !== 'arc' && !SKILL_BY_ID[n]?.counter)) {
    const [o] = Object.values(make(0.3)).flat();
    for (const reduced of [false, true]) {
      const arcs = draw(make(0.3), { reduced }).log.filter(([k, x, y, r]) => k === 'arc' && x === o.x && y === o.y && Math.abs(r - o.radius) < 0.5);
      assert.ok(arcs.length >= 3, `${name}: portata`);
    }
  }
});

test('cono e schianto restano dentro l’arco e la portata del colpo', () => {
  for (const [name, half] of [['slam', 1], ['cone', 0.85]]) {
    for (const age of [0.02, 0.1, 0.2, 0.3]) {
      const { log } = draw(HITS[name](age));
      const radius = name === 'slam' ? 105 : 190;
      let [open, far, wide] = [0, 0, 0];
      for (const [key, x, y] of log) {
        if (key === 'save') open += 1;
        else if (key === 'restore') open -= 1;
        // Solo i punti in coordinate di mondo: dentro translate/rotate valgono altri assi
        else if (key === 'translate' || !['lineTo'].includes(key) || open > 1) continue;
        const d = Math.hypot(x - 400, y - 300);
        if (!(d > radius * 0.35 && d < radius * 3)) continue;
        far = Math.max(far, d);
        wide = Math.max(wide, Math.abs(Math.atan2(Math.sin(Math.atan2(y - 300, x - 400) - 0.4), Math.cos(Math.atan2(y - 300, x - 400) - 0.4))));
      }
      assert.ok(far <= radius + 1, `${name} ${age}: ${far}`);
      assert.ok(wide <= half + 0.35, `${name} ${age}: ${wide}`);
    }
  }
});

test('luci: ogni famiglia illumina, nessuna due volte, mai col rosso dei preavvisi', () => {
  for (const [name, make] of Object.entries({ ...HITS, ...CALM, ...FLYING })) {
    const [mine] = skillLights(make(0.02));
    const [mate] = skillLights(make(0.02, { ally: true }));
    assert.ok(mine?.k > 0.2 && mine.k <= 1 && mine.r > 60, name);
    assert.match(mine.color, /^#[\da-f]{6}$/i, name);
    assert.ok(Math.abs(mate.k - mine.k * ALLY_FADE * ALLY_LIGHT) < 1e-9, name);
  }
  // Un proiettile che scoppia: la luce è dello scoppio, l'impatto col suo tema non ne aggiunge un'altra
  for (const theme of [...Object.keys(BURST_VFX), 'crack', 'slam', 'cone', 'force', 'volt']) assert.ok(hasFlash(theme), theme);
  for (const theme of ['glacial', 'meteor', 'toString', null, undefined]) assert.ok(!hasFlash(theme));
  assert.equal(skillLights(HITS.arc(0.02), true).length, 0);
  const bolts = scene({ lightnings: Array.from({ length: 12 }, (_, i) => ({ x1: 0, y1: 0, x2: i * 9, y2: 0, life: 0.2, maxLife: 0.22, ally: i < 11 })) });
  assert.equal(skillLights(bolts).length, LIGHT_CAP.flashes);
  assert.equal(skillLights(bolts)[0].ally, false);
  for (const def of CLASS_IDS.flatMap((c) => CLASS_SKILLS[c])) {
    assert.notEqual(elementColor(def.vfx), RED, def.id);
    const made = scene({ areas: [{ ...at, radius: 100, duration: 1, time: 1, color: def.color, vfx: def.vfx, windup: def.windup }] });
    assert.ok(skillLights(made).every((l) => l.color !== RED), def.id);
  }
});

test('zone: col passare del tempo restano senza bianco e leggere a terra', () => {
  withCanvas();
  for (const [name, make] of Object.entries(FIELDS)) {
    for (const age of [0.6, 1.7, 2.9, 3.9]) {
      const { marks } = draw(make(age), { now: age });
      assert.ok(marks.length > 3 && marks.every((m) => !WHITES.includes(m.style)), `${name} ${age}`);
      assert.ok(!draw(make(age)).marks.some((m) => m.style === RED), name);
    }
  }
  // Lo Stendardo ha il bordo di bronzo e oro: il colore rosso della skill resta solo sul drappo
  assert.ok(!draw(FIELDS.banner(2)).log.some(([k, v]) => k === '=strokeStyle' && v === '#f87171'));
});

test('Scudo Vendicativo: si vede la portata vera, senza l’anello generico in più', () => {
  const reachOf = SKILL_BY_ID.avengingshield.counter.radius;
  const plain = (more) => ({ ...at, radius: reachOf, color: '#fde68a', life: 0.3, maxLife: 0.4, ...more });
  const parried = HITS.avengingshield(0.1).rings[0];
  const generic = (rings) => { const { ctx, marks } = recorder(); drawCombatEffects(ctx, scene({ rings })); return marks.length; };
  assert.equal(generic([parried, plain()]), 0);
  // Un anello qualsiasi altrove, di un altro raggio o senza parata resta disegnato
  for (const rings of [[plain()], [parried, plain({ x: 900 })], [parried, plain({ radius: 80 })], [HITS.steelguard(0.1).rings[0], plain()]]) assert.equal(generic(rings), 1);
  assert.ok(draw(HITS.avengingshield(0.25)).log.filter(([k, x, y, r]) => k === 'arc' && x === 400 && y === 300 && r === reachOf).length >= 3);
});

test('guardie e scudo assorbente: forme incise, mai bianche né rosse, opacità dell’alleato rispettata', () => {
  for (const { classId, id } of GUARDS) {
    for (const [alpha, time] of [[1, 0.5], [ALLY_FADE, 0.5], [1, 0.05]]) {
      const { ctx, marks, saved } = recorder();
      drawParry(ctx, { classId, ...at, radius: 18, angle: 0.4, parry: { id, time, window: 0.6 } }, alpha);
      assert.equal(saved.length, 0);
      assert.ok(marks.length > 4, id);
      for (const m of marks) assert.ok(![...WHITES, RED].includes(m.style) && m.alpha <= alpha + 1e-9, `${id}: ${m.style} ${m.alpha}`);
    }
  }
  const { ctx, log, saved } = recorder();
  drawShieldShell(ctx, { ...at, radius: 18 }, 1, false);
  assert.equal(saved.length, 0);
  assert.ok(log.some(([k]) => k === 'lineTo') && !log.some(([k]) => k === 'arc'));
});

test('scia di scatto: Carica e balzi la lasciano; corsa, galoppo, schivata e teletrasporto no', () => {
  // `path(i)` = posizione al fotogramma i; ritorna quanti tratti si vedono in tutto
  const run = (classId, path, { dt = 1 / 60, frames = 24, hero = {}, reduced = false } = {}) => {
    const game = { hero: { classId, x: 0, y: 0, ...hero } };
    let marks = 0;
    for (let i = 0; i < frames; i++) {
      Object.assign(game.hero, path(i * dt));
      const { ctx, marks: seen, saved } = recorder();
      drawDashTrails(ctx, game, 5 + i * dt, reduced);
      assert.equal(saved.length, 0);
      marks += seen.length;
    }
    return marks;
  };
  const speed = (v, stop = 9) => (t) => ({ x: v * Math.min(t, stop), y: 0 });
  const jump = (d) => (t) => ({ x: t > 0.1 ? d : 0, y: 0 });
  for (const dt of [1 / 30, 1 / 60, 1 / 144]) {
    const options = { dt, frames: Math.round(0.4 / dt) };
    assert.ok(run('warrior', speed(900, 0.3), options) > 0, `Carica ${dt}`);
    assert.ok(run('mage', jump(170), options) > 0, 'Passo Voltaico');
    assert.ok(run('archer', jump(190), options) > 0, 'Balzo');
    for (const classId of CLASS_IDS) {
      assert.equal(run(classId, speed(470), options), 0, `${classId}: galoppo`);
      assert.equal(run(classId, jump(900), options), 0, `${classId}: teletrasporto`);
    }
    // Schivata di un compagno: in rete non è segnata, la riconosce solo la velocità
    assert.equal(run('warrior', speed(580, 0.25), options), 0);
    assert.equal(run('mage', speed(875, 0.2), options), 0);
    assert.equal(run('archer', speed(710, 0.23), options), 0);
  }
  assert.equal(run('warrior', speed(900, 0.3), { hero: { dodge: {} } }), 0);
  assert.ok(run('warrior', speed(900, 0.3), { reduced: true }) < run('warrior', speed(900, 0.3)));
  // A 144 Hz la simulazione resta a 60: fotogrammi fermi alternati a passi interi
  const stepped = (v) => (t) => ({ x: v * Math.floor(t * 60 + 1e-6) / 60, y: 0 });
  assert.equal(run('warrior', stepped(470), { dt: 1 / 144, frames: 60 }), 0);
  assert.ok(run('warrior', stepped(900), { dt: 1 / 144, frames: 40 }) > 0);
});

test('file nuovi o toccati: sotto le 350 righe, niente Math.random né shadowBlur', () => {
  const root = new URL('../src/game/render/', import.meta.url);
  const files = ['BuffAuraRenderer.js', 'HeroRenderer.js', 'ParryRenderer.js', 'EffectsRenderer.js', 'ProjectileRenderer.js', 'juice.js', 'scene/darkDungeon.js', '../Renderer.js', ...fs.readdirSync(new URL('vfx/', root), { recursive: true }).map((f) => `vfx/${String(f).replaceAll('\\', '/')}`).filter((f) => f.endsWith('.js'))];
  for (const f of files) {
    const code = fs.readFileSync(new URL(f, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur') && code.split('\n').length < 350, f);
  }
});
