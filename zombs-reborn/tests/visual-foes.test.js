// Blocco D2: nemici a pezzi, Élite, Destrieri, abitanti e campo. Solo disegno: niente qui tocca la simulazione
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { FOES, FOE } = await import('../src/game/render/art/foeManifest.js');
const { place } = await import('../src/game/render/art/mobRigs.js');
const { boxOf } = await import('../src/game/render/art/mobKit.js');
const { ELITE_ART } = await import('../src/game/render/art/foes/elite.js');
const { mobPose } = await import('../src/game/render/sprites/mobPose.js');
const { recallMob, windupOf } = await import('../src/game/render/sprites/mobMotion.js');
const { drawMobSprite, mobTop, spriteId } = await import('../src/game/render/MobSprite.js');
const { drawEliteRing, drawEliteTag, eliteMarks } = await import('../src/game/render/EliteSigns.js');
const { drawMounted } = await import('../src/game/render/MountRenderer.js');
const { clearRasters } = await import('../src/game/render/sprites/SpriteCache.js');
const { ENEMY_TYPES, MINION_ARCHETYPES, ELITE, ELITE_AFFIXES } = await import('../src/data/config.js');
const { VETERANS, TACTICAL } = await import('../src/data/variants.js');
const { MOUNTS } = await import('../src/data/mounts.js');
const { PROTOCOL } = await import('../src/net/protocol.js');

const COMMON = Object.values(ENEMY_TYPES).filter((d) => !d.isBoss);
const ARCHETYPES = Object.entries(MINION_ARCHETYPES).map(([id, a]) => ({ ...ENEMY_TYPES[a.base], ...a, archetype: id }));
const TIERS = [undefined, 'heroic', 'nightmare', 'torment'];
const mine = (key) => /^(elite|mount|npc|camp)\//.test(key) || /^mob\/training/.test(key) || FOES[key.split('/')[1]];

const real = Math.random;
before(() => {
  globalThis.Image = class { set src(v) { this.url = v; this.onload?.(); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }) }) };
  clearRasters();
  Math.random = () => assert.fail('Math.random nel disegno');
});
after(() => { Math.random = real; delete globalThis.Image; delete globalThis.document; clearRasters(); });

const deepFreeze = (o) => { for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v); return Object.freeze(o); };
const mobOf = (def, extra = {}) => ({ def: { level: 10, ...def }, radius: def.radius, x: 100, y: 100, angle: 0.2, state: 'idle', homeX: 3, attackAnim: 0, hitFlash: 0, maxHp: 100, hp: 100, states: {}, ...extra });
const eliteOf = (def, affixes, extra = {}) => ({ ...def, elite: affixes, radius: Math.round(def.radius * ELITE.radiusMult), ...extra });
// Ogni chiamata al canvas, coi suoi numeri
function record(draw) {
  const log = [];
  const state = {};
  draw(new Proxy(state, {
    get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 40 }) : (...args) => { log.push([k, ...args.map((a) => (typeof a === 'object' ? 'canvas' : a))]); }),
    set: (t, k, v) => { t[k] = v; log.push([k, v]); return true; },
  }));
  return log;
}
const drawing = (m, now, scene = {}) => record((ctx) => assert.equal(drawMobSprite(ctx, m, now, { hit: { x: 0, y: 0 }, difficulty: 'normal', ...scene }), true));

test('ogni nemico comune, archetipo, Veterano e versione del Vuoto è montato a pezzi', () => {
  const ids = [...COMMON.map((d) => d.id), ...Object.keys(MINION_ARCHETYPES), ...Object.values(VETERANS).flatMap((v) => [v.key, `void_${v.key}`]), ...Object.values(TACTICAL).flatMap((t) => [t.key, `void_${t.key}`])];
  assert.equal(ids.length, 11 + 4 + 22 + 6);
  for (const id of ids) {
    assert.ok(FOES[id], id);
    assert.ok(MANIFEST[`mob/${id}`], `${id}: figura intera`);
    assert.ok(FOES[id].bones.length >= 5, `${id}: ${FOES[id].bones.length} pezzi`);
    for (const { key } of FOES[id].bones) assert.ok(MANIFEST[key], key);
  }
});

test('SVG completi nei due versi, senza il rosso dei preavvisi né il vecchio contorno', () => {
  let seen = 0;
  for (const key of Object.keys(MANIFEST).filter(mine)) {
    const levels = key.startsWith('camp/') ? [1, 3, 5] : [undefined];
    const tiers = MANIFEST[key].tints.includes('tier') ? TIERS : [undefined];
    for (const west of [false, true]) for (const lv of levels) for (const tier of tiers) {
      const svg = buildSvg(key, { west, lv, tier, glow: '#f0abfc' });
      assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), key);
      assert.doesNotMatch(svg, /undefined|NaN|\[object|Infinity/, key);
      assert.doesNotMatch(svg, /#ef4444/i, `${key}: rosso dei preavvisi`);
      assert.doesNotMatch(svg, /#14141c/i, `${key}: vecchio contorno`);
      assert.equal((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length, key);
      seen += 1;
    }
  }
  assert.ok(seen > 700, String(seen));
});

test('i pezzi stanno nel loro riquadro e nessuno misura come un alone', () => {
  for (const [key, s] of Object.entries(MANIFEST).filter(([k]) => /^(elite|mount)\//.test(k) || /^mob\/[^/]+\/./.test(k))) {
    assert.ok(s.w > 2 && s.h > 2 && s.w <= 112 && s.h <= 112, `${key} ${s.w}×${s.h}`);
    assert.ok(!(s.w * s.res === 64 && s.h * s.res === 64), `${key} è 64×64 come fx/halo`);
  }
  // Il metro conta tratti e punti di controllo
  const [x, y, w, h] = boxOf([(k) => k.solid('M10 10L20 10L20 30Z', ['#fff', '#888', '#000'])], 1);
  assert.ok(x <= 9 && y <= 9 && x + w >= 21 && y + h >= 31);
});

test('i ruoli si riconoscono dalla sagoma, senza colori', () => {
  const outline = (id) => FOES[id].bones.map(({ key }) => (buildSvg(key).match(/ d="[^"]+"/g) || []).join()).join('|');
  const shapes = [...COMMON.map((d) => d.id), ...Object.keys(MINION_ARCHETYPES)];
  assert.equal(new Set(shapes.map(outline)).size, shapes.length);
  const size = (id, part) => MANIFEST[`mob/${id}/${part}`];
  const arm = size('sniper', 'armF');
  assert.ok(arm.w > arm.h * 1.3, 'arma lunga orizzontale');
  for (const id of ['shadow_cultist', 'sun_priest']) assert.ok(size(id, 'armF').h > size(id, 'armF').w * 1.5, `${id}: asta alta`);
  for (const id of ['frost_brute', 'basalt_golem']) assert.ok(size(id, 'torso').w > size('ruin_raider', 'torso').w * 1.5, `${id}: spalle larghe`);
  const wolf = size('wolf', 'torso');
  assert.ok(wolf.w > wolf.h, 'il Lupo è basso e lungo');
});

test('pose finite in ogni stato e per ogni sagoma', () => {
  const states = [{}, { moving: true, phase: 2 }, { windup: 1 }, { strike: 0.9 }, { strike: 0.4 }, { hurt: 1 }, { down: 1 }, { fierce: true }, { still: true }, { moving: true, windup: 0.6, strike: 0.5, hurt: 1, down: 1 }];
  for (const [id, { shape, bones }] of Object.entries(FOES)) for (const s of states) {
    const pose = mobPose(shape.rig, { now: 3.3, seed: 2, aim: shape.aim, ...s });
    for (const { bone } of bones) {
      const p = place(shape, pose, bone);
      assert.ok([p.x, p.y, p.a].every(Number.isFinite), `${id}/${bone}`);
      assert.ok(Math.hypot(p.x - 32, p.y - 32) < 60, `${id}/${bone} resta attaccato`);
    }
  }
});

test('camminata, colpo, annuncio e stordimento cambiano la posa', () => {
  for (const def of [...COMMON, ...ARCHETYPES]) {
    const rest = JSON.stringify(drawing(mobOf(def), 5));
    for (const state of [{ attackAnim: 0.6 }, { telegraph: { time: 0.2, windup: 1 } }, { stun: 1 }, { broken: 2 }]) assert.notEqual(JSON.stringify(drawing(mobOf(def, state), 5)), rest, `${def.id} ${Object.keys(state)}`);
    const m = mobOf(def, { state: 'chase' });
    const frames = [0, 1, 2, 3].map((i) => { m.x += 4; return JSON.stringify(drawing(m, 5 + i / 60).filter(([k]) => k === 'transform')); });
    assert.ok(new Set(frames).size >= 3, `${def.id}: il passo si muove`);
  }
});

test('disegno ripetibile: stesso stato, stesso fotogramma, nemico mai modificato', () => {
  for (const def of [...COMMON, ...ARCHETYPES, eliteOf(ENEMY_TYPES.wolf, ['chill', 'mortar'], { guardian: true })]) {
    const m = deepFreeze(mobOf(def, { telegraph: { time: 0.3, windup: 1, x: 1, y: 1 }, hitFlash: 0.2 }));
    assert.deepEqual(drawing(m, 7.25), drawing(m, 7.25), def.id);
  }
});

test('effetti ridotti: fermo a parità di stato', () => {
  for (const def of [...COMMON, ...ARCHETYPES, eliteOf(ENEMY_TYPES.ruin_raider, ['frenzied', 'explosive'])]) {
    const m = mobOf(def);
    assert.deepEqual(drawing(m, 3, { reduced: true }), drawing(m, 9.7, { reduced: true }), def.id);
    assert.notDeepEqual(drawing(m, 3), drawing(m, 9.7), `${def.id}: altrimenti respira`);
  }
  const m = mobOf(eliteOf(ENEMY_TYPES.wolf, ['swift', 'vampiric']));
  const ring = (now, reduced) => record((ctx) => drawEliteRing(ctx, m, now, reduced));
  assert.deepEqual(ring(1, true), ring(5, true));
  assert.notDeepEqual(ring(1), ring(5));
});

test('mobTop resta entro 6 px da prima: barre e nomi non si spostano', () => {
  for (const def of [...COMMON, ...ARCHETYPES]) {
    const m = mobOf(def);
    drawing(m, 1);
    const old = m.y + def.radius * 0.7 - 54 * (def.radius / 18);
    assert.ok(Math.abs(mobTop(m) - old) < 0.01, `${def.id}: ${(mobTop(m) - old).toFixed(1)}`);
  }
  const [plain, elite] = [mobOf(ENEMY_TYPES.wolf), mobOf({ ...ENEMY_TYPES.wolf, elite: ['swift'] })];
  for (const m of [plain, elite]) drawing(m, 1);
  assert.ok(Math.abs(mobTop(plain) - mobTop(elite)) <= 6);
});

test('Élite: cresta, un segno per affisso e insegne speciali', () => {
  for (const id of [...COMMON.map((d) => d.id), ...Object.keys(MINION_ARCHETYPES)]) for (const affix of Object.keys(ELITE_AFFIXES)) {
    const { under, over } = eliteMarks({ elite: [affix] }, FOES[id].shape);
    const all = [...under, ...over];
    const keys = all.map((m) => m.key);
    assert.ok(keys.includes('elite/crest') && keys.includes(`elite/${affix}`), `${id} ${affix}`);
    for (const m of all) {
      assert.ok(MANIFEST[m.key] && FOES[id].shape.pivots[m.bone], `${id} ${m.key} su ${m.bone}`);
      assert.ok(m.at.every(Number.isFinite), `${id} ${m.key}`);
    }
  }
  assert.ok(Object.keys(ELITE_AFFIXES).every((a) => ELITE_ART[a]));
  const keysOf = (def) => { const { under, over } = eliteMarks(def, FOES.wolf.shape); return [...under, ...over].map((m) => m.key); };
  const guardian = keysOf({ elite: ['armored', 'frenzied'], guardian: true });
  assert.ok(guardian.includes('elite/hoard') && guardian.includes('elite/hoardCrown') && !guardian.includes('elite/crest'));
  assert.ok(keysOf({ elite: ['swift', 'chill'], name: 'Officiante' }).includes('elite/rite'));
});

test('segno a terra: un colore per affisso, mai il rosso dei preavvisi', () => {
  for (const affix of Object.keys(ELITE_AFFIXES)) {
    const m = mobOf(eliteOf(ENEMY_TYPES.wolf, [affix]));
    const colors = record((ctx) => drawEliteRing(ctx, m, 1)).filter(([k]) => /Style/.test(k)).map(([, v]) => v);
    assert.ok(colors.includes(affix === 'vampiric' ? '#9f1239' : ELITE_AFFIXES[affix].color), affix);
    assert.ok(!colors.some((c) => /#ef4444|#f43f5e/i.test(c)), affix);
  }
  const tag = record((ctx) => drawEliteTag(ctx, mobOf(eliteOf(ENEMY_TYPES.wolf, ['swift', 'chill']))));
  const text = tag.filter(([k]) => k === 'fillText').map(([, t]) => t).join('');
  assert.match(text, /\[Élite\] Lv\.4.*Veloce.*Gelo/);
});

test('co-op: lancio senza durata e Frenesia ricavata dagli HP', () => {
  const m = mobOf(ENEMY_TYPES.shadow_cultist, { cast: { interruptible: true, time: 1, duration: 1 } });
  assert.equal(windupOf(m, recallMob(m, 10), 10), 0);
  assert.ok(windupOf(m, recallMob(m, 10.4), 10.4) > 0.5);
  assert.equal(windupOf(m, recallMob(m, 12), 12), 1);
  const wounded = mobOf(ENEMY_TYPES.ruin_raider, { hp: 20 });
  assert.equal(recallMob(wounded, 1, 'crypt').fierce, false, 'la Cripta non ha Frenesia');
  assert.equal(recallMob(wounded, 1, 'forge').fierce, true);
  assert.equal(recallMob({ ...wounded, hp: 80 }, 1, 'forge').fierce, false);
  wounded.hp = 90;
  assert.equal(recallMob(wounded, 2, 'forge').fierce, true, 'resta anche con la Rigenerazione');
});

test('Destrieri: nove pezzi, galoppo articolato e cavaliere fra corpo e testa', () => {
  const hero = { x: 0, y: 0, angle: 0.1, walkPhase: 1, mount: 'frost' };
  for (const { id } of MOUNTS) for (const part of ['body', 'tail', 'head', 'leg', 'legfar', 'haunch', 'haunchfar', 'shin', 'shinfar']) assert.ok(MANIFEST[`mount/${id}/${part}`], `${id} ${part}`);
  const pass = (now) => record((ctx) => drawMounted(ctx, hero, now, 13, () => { ctx.rider = now; }));
  pass(1);
  const still = pass(2);
  const at = still.findIndex(([k]) => k === 'rider');
  const images = (l) => l.filter(([k]) => k === 'drawImage').length;
  assert.equal(images(still.slice(0, at)), 6, 'due zampe lontane, coda e corpo');
  assert.equal(images(still.slice(at)), 5, 'testa e due zampe vicine');
  hero.x += 5;
  const run = pass(2.01).filter(([k]) => k === 'rotate').length;
  assert.ok(run > still.filter(([k]) => k === 'rotate').length);
});

test('regole di sempre: file corti, niente shadowBlur né caso, protocollo invariato', () => {
  const root = 'src/game/render/';
  const files = ['MobSprite.js', 'MobRenderer.js', 'MobStatus.js', 'EliteSigns.js', 'MountRenderer.js', 'VillageRenderer.js', 'CampRenderer.js', 'art/foeManifest.js', 'art/mobManifest.js', 'art/mobKit.js', 'art/mobRigs.js', 'art/mounts.js', 'art/worldManifest.js', 'sprites/mobPose.js', 'sprites/mobMotion.js',
    ...fs.readdirSync(`${root}art/foes`).map((f) => `art/foes/${f}`), ...fs.readdirSync(`${root}art/camp`).map((f) => `art/camp/${f}`)];
  for (const f of files) {
    const source = fs.readFileSync(root + f, 'utf8');
    assert.ok(source.split('\n').length < 350, f);
    assert.doesNotMatch(source.replace(/\/\/.*$/gm, '').replace(/shadowBlur`/g, ''), /shadowBlur|Math\.random/, f);
  }
  assert.equal(PROTOCOL, 9);
  assert.equal(FOE.r, 18);
  assert.equal(spriteId({ sprite: 'void_alpha_wolf', id: 'wolf' }), 'void_alpha_wolf');
});
