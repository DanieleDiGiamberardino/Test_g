// Blocco D2: Boss a pezzi, stati visibili uguali in Solo e in squadra, spazio tra corona, barra ed etichetta. Solo disegno
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { coopGame } from './helpers-coop.js';

const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { FOES, FOE } = await import('../src/game/render/art/foeManifest.js');
const { boxOf } = await import('../src/game/render/art/mobKit.js');
const { ELITE_ART } = await import('../src/game/render/art/foes/elite.js');
const { recallMob, windupOf } = await import('../src/game/render/sprites/mobMotion.js');
const { place } = await import('../src/game/render/art/mobRigs.js');
const { mobPose } = await import('../src/game/render/sprites/mobPose.js');
const { drawMobSprite, mobReady, mobTop } = await import('../src/game/render/MobSprite.js');
const { drawMobStatus } = await import('../src/game/render/MobStatus.js');
const { drawEliteTag, eliteMarks } = await import('../src/game/render/EliteSigns.js');
const { bossSigns } = await import('../src/game/render/BossSigns.js');
const { drawBossPreview } = await import('../src/ui/dungeon/DungeonDetail.js');
const { clearRasters } = await import('../src/game/render/sprites/SpriteCache.js');
const { buildState } = await import('../src/net/Snapshot.js');
const { applyState } = await import('../src/net/ViewState.js');
const { createView } = await import('../src/net/CoopView.js');
const { PROTOCOL } = await import('../src/net/protocol.js');
const { ENEMY_TYPES, MINION_ARCHETYPES, DUNGEON_BOSSES, EXPEDITION_BY_ID, ELITE } = await import('../src/data/config.js');
const { HUNTER, TACTICAL } = await import('../src/data/variants.js');

const REALM = Object.values(ENEMY_TYPES).filter((d) => d.isBoss);
const HALLS = Object.keys(DUNGEON_BOSSES);
const REALM_IDS = [...REALM.flatMap((d) => [d.id, `void_${d.id}`]), HUNTER.id];
const IDS = [...REALM_IDS, ...HALLS.map((id) => `boss_${id}`)];
const NOW = 40.3;

const real = Math.random;
before(() => {
  globalThis.Image = class { set src(v) { this.url = v; this.onload?.(); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }) }) };
  clearRasters();
});
after(() => { Math.random = real; delete globalThis.Image; delete globalThis.document; clearRasters(); });

const mobOf = (def, extra = {}) => ({ def: { level: 30, ...def }, radius: def.radius, x: 100, y: 100, angle: 0.2, state: 'idle', homeX: 0, attackAnim: 0, hitFlash: 0, maxHp: 1000, hp: 1000, states: {}, ...extra });
const hallBoss = (id, extra) => mobOf(DUNGEON_BOSSES[id], extra);
// Ogni chiamata al canvas; delle immagini conta quale disegno è
const names = new WeakMap();
let count = 0;
const nameOf = (o) => { if (!names.has(o)) names.set(o, `img${count += 1}`); return names.get(o); };
function record(draw) {
  const log = [];
  const state = {};
  draw(new Proxy(state, {
    get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 40 }) : (...args) => { log.push([k, ...args.map((a) => (typeof a === 'object' ? nameOf(a) : a))]); }),
    set: (t, k, v) => { t[k] = v; log.push([k, v]); return true; },
  }));
  return log;
}
const drawing = (m, now, scene = {}) => record((ctx) => assert.equal(drawMobSprite(ctx, m, now, { hit: { x: 0, y: 0 }, difficulty: 'normal', ...scene }), true));
const freeze = (o) => { for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) freeze(v); return Object.freeze(o); };

test('sei Boss all’aperto, cinque versioni del Vuoto e dieci di Spedizione: tutti a pezzi, sobri, nei due versi', () => {
  assert.equal(IDS.length, 5 * 2 + 1 + 10);
  for (const id of IDS) {
    const foe = FOES[id];
    assert.ok(foe?.boss && MANIFEST[`mob/${id}`], id);
    const worn = foe.bones.filter(({ bone }) => bone !== 'wound');
    assert.ok(worn.length >= 5 && worn.length <= 9 + (id.startsWith('void_') && id !== HUNTER.id ? 1 : 0), `${id}: ${worn.length} pezzi`);
    assert.ok(foe.bones.some(({ bone }) => bone === 'wound'), `${id}: crepe`);
    for (const key of [`mob/${id}`, ...foe.bones.map((b) => b.key)]) for (const west of [false, true]) {
      const svg = buildSvg(key, { west });
      assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), key);
      assert.doesNotMatch(svg, /undefined|NaN|\[object|Infinity/, key);
      assert.doesNotMatch(svg, /#ef4444|#14141c/i, key);
      assert.equal((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length, key);
    }
  }
  const obelisk = buildSvg('mob/obelisk');
  assert.doesNotMatch(obelisk, /undefined|NaN|#ef4444|#14141c/i);
});

test('dieci sagome di Spedizione diverse, anche senza colori e dagli altri Boss', () => {
  const outline = (id) => FOES[id].bones.filter(({ bone }) => !['mark', 'pads'].includes(bone)).map(({ key }) => (buildSvg(key).match(/ d="[^"]+"/g) || []).join()).join('|');
  const shapes = [...REALM.map((d) => d.id), HUNTER.id, ...HALLS.map((id) => `boss_${id}`)];
  assert.equal(new Set(shapes.map(outline)).size, 16);
  const box = (id) => FOES[`boss_${id}`].bones.map(({ key }) => [MANIFEST[key].w, MANIFEST[key].h].join('×')).join();
  assert.equal(new Set(HALLS.map(box)).size, 10, 'ingombri diversi');
  // Il corpo non è più condiviso: ogni busto è suo
  assert.equal(new Set(HALLS.map((id) => buildSvg(`mob/boss_${id}/torso`).match(/ d="[^"]+"/)[0])).size, 10);
});

test('i tre Draghi hanno ali, code e teste proprie sullo stesso scheletro', () => {
  const dragons = REALM.filter((d) => d.dragon).map((d) => d.id);
  assert.equal(dragons.length, 3);
  for (const id of dragons) assert.equal(FOES[id].shape.rig, 'dragon');
  for (const part of ['wingF', 'wingB', 'tail', 'head', 'torso']) assert.equal(new Set(dragons.map((id) => (buildSvg(`mob/${id}/${part}`).match(/ d="[^"]+"/g)).join())).size, 3, part);
});

test('pose finite e pezzi attaccati in ogni stato', () => {
  const states = [{}, { moving: true, phase: 2 }, { windup: 1 }, { strike: 0.9 }, { strike: 0.4 }, { hurt: 1 }, { down: 1 }, { fierce: true }, { still: true }];
  for (const id of IDS) for (const s of states) {
    const { shape, bones } = FOES[id];
    const pose = mobPose(shape.rig, { now: 3.3, seed: 2, aim: shape.aim, aimB: shape.aimB, ...s });
    for (const { bone } of bones) {
      const p = place(shape, pose, bone);
      assert.ok([p.x, p.y, p.a].every(Number.isFinite) && Math.hypot(p.x - 32, p.y - 32) < 60, `${id}/${bone} ${JSON.stringify(s)}`);
    }
  }
});

test('lancio, colpo, rottura, metà vita, Frenesia e Rigenerazione si vedono; nessuno modifica il Boss', () => {
  Math.random = () => assert.fail('Math.random nel disegno');
  for (const id of HALLS) {
    const { modifiers } = EXPEDITION_BY_ID[id];
    const scene = { dungeonId: id };
    const look = (extra) => JSON.stringify(drawing(freeze(hallBoss(id, extra)), NOW, scene));
    const rest = look();
    for (const extra of [{ cast: { interruptible: true, time: 0.2, windup: 1 } }, { broken: 3 }, { attackAnim: 0.6 }, { hp: 480 }]) assert.notEqual(look(extra), rest, `${id} ${Object.keys(extra)}`);
    const signs = (extra) => { const m = hallBoss(id, extra); return bossSigns(m, recallMob(m, NOW, id), id); };
    assert.equal(signs({ hp: 200 }).rage, modifiers.includes('frenzy'), `${id}: Frenesia`);
    assert.equal(signs({ hp: 700 }).mend, modifiers.includes('boss_regen'), `${id}: Rigenerazione`);
    assert.deepEqual(signs({}), { rage: false, mend: false }, `${id}: a vita piena niente`);
    assert.deepEqual(signs({ hp: 200, broken: 2 }), { rage: false, mend: false }, `${id}: rotto si spegne`);
  }
  // All'aperto le crepe e i segni di Spedizione non esistono
  for (const def of [...REALM, HUNTER]) {
    const m = mobOf(def, { hp: 100 });
    assert.equal(recallMob(m, NOW, undefined).wounded, false, def.id);
    assert.deepEqual(bossSigns(m, recallMob(m, NOW, undefined), undefined), { rage: false, mend: false });
  }
  Math.random = real;
});

test('sotto metà vita le crepe restano anche se la Rigenerazione riporta su gli HP', () => {
  const m = hallBoss('throne');
  const images = () => drawing(m, NOW, { dungeonId: 'throne', reduced: true }).filter(([k]) => k === 'drawImage').length;
  const whole = images();
  m.hp = 500;
  const cracked = images();
  m.hp = 990;
  assert.ok(cracked > whole);
  assert.equal(recallMob(m, NOW, 'throne').wounded, true);
  assert.equal(images(), cracked);
});

test('effetti ridotti: ogni stato resta leggibile e fermo', () => {
  for (const id of HALLS) for (const extra of [{}, { broken: 3 }, { hp: 480 }, { hp: 200 }]) {
    const still = (now) => drawing(hallBoss(id, extra), now, { dungeonId: id, reduced: true });
    assert.deepEqual(still(3), still(9.7), `${id} ${JSON.stringify(extra)}`);
    assert.notDeepEqual(drawing(hallBoss(id, extra), 3, { dungeonId: id }), drawing(hallBoss(id, extra), 9.7, { dungeonId: id }), `${id}: altrimenti si muove`);
  }
  const sign = (extra) => drawing(hallBoss('throne', extra), 3, { dungeonId: 'throne', reduced: true }).filter(([k]) => k === 'drawImage').length;
  assert.ok(sign({ hp: 200 }) > sign({ hp: 480 }) && sign({ hp: 480 }) > sign({}));
});

test('co-op: dallo snapshot vero ogni stato si disegna come in Solo', () => {
  const game = coopGame([['warrior', 80], ['cleric', 80]]);
  const guest = game.party.members.get('h2');
  for (const id of HALLS) {
    game.dungeon = { id, time: 100, wave: 1, boss: true, partySize: 2, open: true, chests: [], shrine: {}, shots: [], telegraphs: [], pools: [], hazards: [], rooms: {}, seen: [] };
    const cases = [['riposo', {}], ['rotto', { broken: 3, stun: 1 }], ['50%', { hp: 450 }], ['30%', { hp: 200 }], ['lancio', { cast: { interruptible: true, time: 0, windup: 1.5 } }]];
    for (const [label, extra] of cases) {
      const solo = hallBoss(id, { id: `${id}-${label}`, stagger: { value: 0, breaks: 0 }, ...extra });
      game.mobs = [solo];
      const view = createView({ hero: structuredClone({ ...guest.hero }), youId: 'h2' }, { sound: null });
      view.youId = 'h2';
      const state = JSON.parse(JSON.stringify(game.party.runAs('h2', () => buildState(game, guest))));
      applyState(view, state, { seed: game.worldSeed, cards: new Map(), tick: game.tick });
      const [seen] = view.mobs;
      assert.equal(seen.frenzied, undefined, 'la rete non porta la Frenesia');
      const scene = { dungeonId: id };
      // Il lancio in squadra non ha durata: parte quando si vede e arriva alla stessa posa
      if (extra.cast) { recallMob(solo, NOW - 2, id); recallMob(seen, NOW - 2, id); assert.equal(windupOf(seen, recallMob(seen, NOW, id), NOW), 1); }
      assert.deepEqual(drawing(seen, NOW, scene), drawing(solo, NOW, scene), `${id}: ${label}`);
      assert.deepEqual(drawing(seen, NOW, { ...scene, reduced: true }), drawing(solo, NOW, { ...scene, reduced: true }), `${id}: ${label}, effetti ridotti`);
    }
  }
});

// Cima vera, in pixel, di un pezzo disegnato sul suo osso a riposo; gli aloni non contano
const peakOf = (id, bone, part, m) => {
  const { shape } = FOES[id];
  const pose = mobPose(shape.rig, { now: 0, still: true, aim: shape.aim, aimB: shape.aimB });
  const [, y] = boxOf([(k) => shape.parts[part]({ ...k, glow: () => '' }, {})], 0.6);
  const scale = (m.radius / FOE.r) * (shape.size || 1);
  return m.y + m.radius * 0.7 - (FOE.feet[1] - (y + 1 + place(shape, pose, bone).y - shape.pivots[bone][1])) * scale;
};

test('corona, barra HP ed etichetta degli Élite non si toccano mai', () => {
  const crest = boxOf([ELITE_ART.crest], 1.2)[1] + 1;
  for (const def of [...Object.values(ENEMY_TYPES).filter((d) => !d.isBoss), ...Object.entries(MINION_ARCHETYPES).map(([id, a]) => ({ ...ENEMY_TYPES[a.base], ...a, archetype: id }))]) {
    const m = mobOf({ ...def, elite: ['swift', 'chill'], radius: Math.round(def.radius * ELITE.radiusMult) });
    drawing(m, 1, { reduced: true });
    const { shape } = FOES[def.archetype || def.id];
    const mark = eliteMarks(m.def, shape).over.find((o) => o.key === 'elite/crest');
    const scale = (m.radius / FOE.r) * (shape.size || 1);
    const tip = m.y + m.radius * 0.7 - (FOE.feet[1] - (mark.at[1] + crest * mark.size)) * scale;
    const bar = record((ctx) => drawMobStatus(ctx, m, 1)).find(([k]) => k === 'fillRect');
    const under = bar[2] + bar[4];
    assert.ok(tip - under >= 3, `${def.archetype || def.id}: ${(tip - under).toFixed(1)} px tra corona e barra`);
    const text = record((ctx) => drawEliteTag(ctx, m)).filter(([k]) => k === 'fillText');
    for (const [, , , y] of text) assert.ok(bar[2] - y >= 3, 'affissi sopra la barra');
  }
  // Pennacchio dello Scudiero: sotto la scritta del livello, coi 3 px di discendenti
  const shield = mobOf({ ...ENEMY_TYPES[MINION_ARCHETYPES.shielder.base], ...MINION_ARCHETYPES.shielder, archetype: 'shielder' });
  drawing(shield, 1, { reduced: true });
  assert.ok(peakOf('shielder', 'head', 'head', shield) - (mobTop(shield) - 13 + 3) >= 1);
});

test('la barra dei Boss sta sopra cappelli, corone e corna', () => {
  for (const id of HALLS) {
    const m = hallBoss(id);
    drawing(m, 1, { dungeonId: id, reduced: true });
    const peak = peakOf(`boss_${id}`, 'head', 'head', m);
    assert.ok(peak - (mobTop(m) - 3) >= 0, `${id}: ${(peak - mobTop(m) + 3).toFixed(1)}`);
  }
});

test('le unità da campo si distinguono dagli archetipi di Spedizione: stendardo e segni di difficoltà', () => {
  for (const t of Object.values(TACTICAL)) {
    const parts = (id) => FOES[id].bones.map(({ bone, key }) => [bone, (buildSvg(key, { tier: 'nightmare' }).match(/ d="[^"]+"/g) || []).join()]);
    const [base, field, hollow] = [t.archetype, t.key, `void_${t.key}`].map((id) => Object.fromEntries(parts(id)));
    assert.notEqual(field.cape, base.cape, `${t.key}: stendardo`);
    assert.ok(field.mark && !base.mark && hollow.mark, `${t.key}: segno`);
    const wider = (id) => MANIFEST[`mob/${id}/cape`];
    assert.ok(wider(t.key).ax > wider(t.archetype).ax || wider(t.key).h > wider(t.archetype).h, `${t.key}: la sagoma cambia`);
  }
});

test('anteprima del pannello Spedizioni: tutti i pezzi, dentro il canvas', () => {
  for (const id of HALLS) {
    let log;
    const canvas = { width: 120, height: 110, dataset: {}, getContext: () => ({}) };
    log = record((ctx) => { canvas.getContext = () => ctx; drawBossPreview(canvas, id); });
    const def = { ...DUNGEON_BOSSES[id], art: id };
    assert.ok(mobReady(def), id);
    assert.equal(log.filter(([k]) => k === 'drawImage').length, FOES[`boss_${id}`].bones.filter(({ bone }) => bone !== 'wound').length, `${id}: tutti i pezzi`);
    const level = log.find(([k, t]) => k === 'fillText' && /Lv\./.test(t));
    assert.ok(level[3] > 11, `${id}: la scritta non esce dall'alto`);
  }
});

test('file rimossi, limiti di sempre e protocollo invariato', () => {
  const root = 'src/game/render/';
  const list = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? list(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  for (const f of ['beasts', 'desert', 'frost', 'obsidian', 'tactical']) {
    assert.ok(!fs.existsSync(`${root}art/mobs/${f}.js`), f);
    for (const file of [...list('src'), ...list('tools')].filter((p) => /\.m?js$/.test(p))) assert.ok(!fs.readFileSync(file, 'utf8').includes(`mobs/${f}`), `${file} cita ${f}`);
  }
  for (const f of ['BossSigns.js', 'MobSprite.js', 'art/bossManifest.js', 'art/mobRigs.js', 'sprites/mobPose.js', ...fs.readdirSync(`${root}art/bosses`).map((n) => `art/bosses/${n}`)]) {
    const source = fs.readFileSync(root + f, 'utf8');
    assert.ok(source.split('\n').length < 350, f);
    assert.doesNotMatch(source.replace(/\/\/.*$/gm, ''), /shadowBlur|Math\.random/, f);
  }
  assert.equal(PROTOCOL, 9);
});
