// Audit & Polish, blocco E: archetipi `vfx`, Parate per classe e trasporto co-op (PROTOCOL 6)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { referenceGame } from './helpers-tappa3.js';
import { coopGame, hero, member, openField, match } from './helpers-coop.js';

const { VFX_LIFE, CLASSIC_VFX, BURST_VFX, vfxLife } = await import('../src/data/vfx.js');
const { SKILL_BY_ID, CLASS_SKILLS, CLASS_IDS, ENEMY_TYPES } = await import('../src/data/config.js');
const { PROTOCOL } = await import('../src/net/protocol.js');
const { SHAPES } = await import('../src/game/skills/shapes.js');
const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { drawGroundVfx, drawAirVfx, isFieldVfx } = await import('../src/game/render/SkillVfxRenderer.js');
const { ARCHETYPES } = await import('../src/game/render/vfx/registry.js');
const { SHOTS } = await import('../src/game/render/vfx/shots.js');
const { drawProjectiles, drawAreas } = await import('../src/game/render/ProjectileRenderer.js');
const { drawCombatEffects } = await import('../src/game/render/EffectsRenderer.js');
const { drawParry, PARRY_SHAPES } = await import('../src/game/render/ParryRenderer.js');
const { drainFx } = await import('../server/fxRecorder.js');
const { playFx } = await import('../src/net/viewFrame.js');

// Contesto finto: registra chiamate e stili assegnati
const GRADIENT = { addColorStop: () => {} };
function fakeCtx() {
  const log = [];
  const target = { log };
  return new Proxy(target, {
    get: (t, key) => (key in t ? t[key] : (...args) => { log.push([key, ...args]); return key === 'createLinearGradient' ? GRADIENT : { width: 10 }; }),
    set: (t, key, value) => { t[key] = value; log.push([`=${String(key)}`, value]); return true; },
  });
}

const scene = (extra) => ({ rings: [], slashes: [], areas: [], lightnings: [], projectiles: [], shots: [], ...extra });
const draw = (game, now = 1, reduced = false) => {
  const ctx = fakeCtx();
  drawGroundVfx(ctx, game, now, reduced);
  drawAirVfx(ctx, game, now, reduced);
  return ctx.log;
};
const styles = (log) => log.filter(([k]) => k === '=fillStyle' || k === '=strokeStyle').map(([, v]) => v);

test('tutte le 76 skill dichiarano un `vfx` valido e ogni archetipo ha un disegno e chi lo usa', () => {
  const list = CLASS_IDS.flatMap((c) => CLASS_SKILLS[c]);
  assert.equal(list.length, 76);
  for (const s of list) assert.ok(VFX_LIFE[s.vfx] > 0 || CLASSIC_VFX.includes(s.vfx), `${s.id}: ${s.vfx}`);
  // Gli altri nomi nascono da un colpo: scoppi dei proiettili, segni sui colpiti, parate riuscite, cavalieri
  const used = new Set([...list.flatMap((s) => [s.vfx, s.hitVfx, s.touch, s.shape === 'parry' && s.id]), ...Object.values(BURST_VFX), 'knight']);
  for (const type of Object.keys(VFX_LIFE)) assert.ok(used.has(type), type);
  assert.deepEqual([...new Set([...Object.keys(ARCHETYPES), ...Object.keys(SHOTS), 'knight'])].sort(), Object.keys(VFX_LIFE).sort());
  assert.equal(vfxLife('arrow'), 0);
  assert.equal(vfxLife('toString'), 0);
});

test('ogni archetipo disegna, è identico a parità di tempo e resta leggibile con gli effetti ridotti', () => {
  for (const [vfx, set] of Object.entries(ARCHETYPES)) {
    const base = { x: 400, y: 300, radius: 120, color: '#f87171', vfx, angle: 0.4, arc: 1.2, life: vfxLife(vfx) / 2, maxLife: vfxLife(vfx) };
    base.life = base.maxLife * 0.8;
    const game = ['cone', 'slash', 'slam', 'carnage', 'cavalry', 'deadshot'].includes(vfx) ? scene({ slashes: [base] }) : scene({ rings: [base] });
    const first = draw(game);
    assert.ok(first.length > 10, vfx);
    assert.deepEqual(draw(game), first, vfx);
    assert.ok(draw(game, 1, true).length > 5, `${vfx} ridotto`);
    assert.ok(set.ground || set.air, vfx);
    const ground = fakeCtx();
    drawCombatEffects(ground, game);
    assert.equal(ground.log.filter(([k]) => k === 'arc').length, 0, `${vfx}: niente disegno generico sotto`);
  }
  for (const vfx of Object.keys(ARCHETYPES).filter((k) => ARCHETYPES[k].field)) {
    const area = { x: 400, y: 300, radius: 130, color: '#86efac', vfx, style: 'banner' };
    assert.ok(isFieldVfx(area));
    assert.ok(draw(scene({ areas: [area] })).length > 10, vfx);
    const plain = fakeCtx();
    drawAreas(plain, scene({ areas: [area] }), 1);
    assert.equal(plain.log.filter(([k]) => k === 'arc').length, 0, `${vfx}: la zona non si disegna due volte`);
  }
  const lance = fakeCtx();
  drawProjectiles(lance, scene({ projectiles: [{ x: 1, y: 2, vx: 5, vy: 0, style: 'arrow', color: '#7dd3fc', size: 10, vfx: 'heavyarrow' }] }), 1);
  assert.ok(lance.log.some(([k]) => k === 'createLinearGradient'));
});

test('pioggia e trappola usano il colore della skill; senza colore tengono quello di prima', () => {
  const paint = (area) => {
    const ctx = fakeCtx();
    drawAreas(ctx, scene({ areas: [{ x: 0, y: 0, radius: 100, ...area }] }), 1);
    return styles(ctx.log);
  };
  assert.ok(paint({ style: 'rain', color: '#38bdf8' }).includes('#38bdf8'));
  assert.ok(paint({ style: 'rain' }).includes('#86efac'));
  assert.ok(paint({ style: 'trap', color: '#f472b6' }).includes('#f472b6'));
  assert.ok(paint({ style: 'trap' }).includes('#facc15'));
  for (const id of ['endlessrain', 'steeldeluge']) assert.equal(SKILL_BY_ID[id].color, '#86efac');
});

test('lanciando, le skill con archetipo lasciano il loro `vfx` nella simulazione', () => {
  const list = CLASS_IDS.flatMap((c) => CLASS_SKILLS[c]).filter((s) => vfxLife(s.vfx) && s.shape && SHAPES[s.shape] && !['leap', 'dash'].includes(s.shape));
  assert.ok(list.length > 10);
  for (const def of list) {
    const game = referenceGame({ level: 30, recommendedCp: 400 }, 1, 3, def.classId || 'warrior');
    game.mobs = [createMob(scaleToLevel(Object.values(ENEMY_TYPES)[0], 15), { alive: 1, spawn: {} }, game.hero.x + 60, game.hero.y)];
    assert.ok(SHAPES[def.shape](game, def, 1), def.id);
    const made = [...game.rings, ...game.slashes, ...game.areas, ...game.projectiles];
    assert.ok(made.some((o) => o.vfx === def.vfx), `${def.id} (${def.shape})`);
  }
});

test('Parata: una silhouette per classe, varia con la skill e si stringe col tempo', () => {
  assert.deepEqual(Object.keys(PARRY_SHAPES).sort(), [...CLASS_IDS].sort());
  const shot = (classId, id, time = 0.3) => {
    const ctx = fakeCtx();
    drawParry(ctx, { classId, x: 0, y: 0, radius: 18, angle: 0, parry: { id, time, window: 0.3 } });
    return ctx.log;
  };
  const prints = new Set();
  for (const classId of CLASS_IDS) {
    const parries = CLASS_SKILLS[classId].filter((s) => s.shape === 'parry');
    assert.ok(parries.length, classId);
    for (const s of parries) prints.add(JSON.stringify(shot(classId, s.id)));
    assert.notDeepEqual(shot(classId, parries[0].id), shot(classId, parries[0].id, 0.05));
  }
  assert.equal(prints.size, 8);
  const none = fakeCtx();
  drawParry(none, { classId: 'mage', parry: null });
  drawParry(none, { classId: 'mage', parry: { id: 'x' } }, 0);
  assert.equal(none.log.length, 0);
});

test('PROTOCOL 9: `vfx` passa nel pacchetto effetti, anche dorato e affollato', () => {
  assert.equal(PROTOCOL, 9);
  const game = coopGame();
  const ring = (extra) => ({ x: 10, y: 20, radius: 90, color: '#fde68a', life: 0.3, maxLife: 0.3, by: 'h2', ...extra });
  game.rings.push(ring({ vfx: 'judgement' }), ...Array.from({ length: 12 }, () => ring({ color: '#fbbf24' })));
  game.slashes.push({ ...ring({ vfx: 'cone' }), angle: 1, arc: 2 });
  const fx = drainFx(game);
  const tagged = fx.find((e) => e.wire[0] === 'r' && e.wire[5] === 'judgement');
  assert.ok(tagged, 'l\'anello della skill non si perde');
  assert.equal(tagged.by, 'h2', 'un pilastro dorato resta un colpo, non un aiuto');
  assert.equal(fx.filter((e) => e.wire[0] === 'r').length, 8);
  const view = scene({ floatingTexts: [], particles: [], sound: {} });
  playFx(view, { fx: [[...tagged.wire, 1], fx.find((e) => e.wire[0] === 's').wire] });
  assert.equal(view.rings[0].vfx, 'judgement');
  assert.equal(view.rings[0].maxLife, VFX_LIFE.judgement);
  assert.equal(view.rings[0].ally, true);
  assert.equal(view.slashes[0].vfx, 'cone');
  assert.equal(view.slashes[0].ally, false);
});

test('snapshot: Parata, zone e proiettili arrivano al compagno con archetipo e tempo', () => {
  const room = match([['warrior', 30], ['mage', 30]], { setup: { t: 'SETUP', activity: 'campaign' }, latency: 20, jitter: 0 });
  const { game, players } = room;
  const [first, second] = [...game.party.members.keys()];
  openField(game);
  game.mobs = [];
  const at = hero(game, first);
  member(game, first).hero.guard = 1e9;
  at.parry = { id: CLASS_SKILLS.warrior.find((s) => s.shape === 'parry').id, time: 2, window: 2 };
  game.areas.push({ x: at.x, y: at.y, radius: 90, duration: 5, interval: 9, timer: 9, style: 'banner', color: '#f87171', vfx: 'banner', mult: 0, hit: {}, by: first });
  room.play(500);
  const [mine, mate] = players.map((p) => p.session.view);
  assert.equal(mine.hero.parry.id, at.parry.id);
  const seen = mate.allies.get(first).hero.parry;
  assert.equal(seen.window, 2);
  assert.ok(seen.time > 0 && seen.time < 2, `tempo ${seen.time}`);
  assert.ok(mate.areas.some((a) => a.vfx === 'banner'));
  assert.ok(second);
});

test('alleati attenuati: in «solo aiuti» i loro archetipi spariscono', () => {
  const ring = { x: 0, y: 0, radius: 80, vfx: 'crack', color: '#fff', life: 0.3, maxLife: 0.65, ally: true };
  const alphas = draw(scene({ rings: [ring] })).filter(([k]) => k === '=globalAlpha').map(([, v]) => v);
  assert.ok(alphas.length && Math.max(...alphas) <= 0.5);
});

test('nei disegni nuovi o toccati niente Math.random né shadowBlur, e restano sotto le 350 righe', () => {
  const root = new URL('../src/game/render/', import.meta.url);
  const files = ['SkillVfxRenderer.js', 'ParryRenderer.js', 'ProjectileRenderer.js', 'EffectsRenderer.js', 'DodgeFxRenderer.js', 'coop/AllyRenderer.js',
    ...fs.readdirSync(new URL('vfx/', root), { recursive: true }).map((f) => `vfx/${String(f).replaceAll('\\', '/')}`).filter((f) => f.endsWith('.js'))];
  for (const f of files) {
    const code = fs.readFileSync(new URL(f, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur'), f);
    assert.ok(code.split('\n').length < 350, f);
  }
});
