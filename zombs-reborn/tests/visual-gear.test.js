// Blocco visivo D1: pose, strati e pennelli degli eroi, icone fatte degli stessi pezzi, sigilli dei Poteri, aure
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { lookSvg } = await import('../src/game/render/art/heroManifest.js');
const { heroPose, reach, JOINTS } = await import('../src/game/render/sprites/heroPose.js');
const { recall, castOf } = await import('../src/game/render/sprites/heroMotion.js');
const { drawWeaponAura, drawWeaponRunes, drawShoulderAura } = await import('../src/game/render/GearAuraRenderer.js');
const { drawAllies } = await import('../src/game/render/coop/AllyRenderer.js');
const { spriteOptions, heroLayers } = await import('../src/game/render/HeroLayers.js');
const { clearRasters } = await import('../src/game/render/sprites/SpriteCache.js');
const { itemIcon, powerIcon, ICON_DEFS } = await import('../src/ui/icons.js');
const { MATERIALS } = await import('../src/ui/icons/metals.js');
const { BANDS, SET_LOOKS } = await import('../src/data/gearLooks.js');
const { CLASS_IDS } = await import('../src/data/classes.js');
const { GEAR_SLOTS, RARITY_ORDER } = await import('../src/data/items.js');
const { LEGENDARY_POWERS } = await import('../src/data/legendaryPowers.js');

const PARTS = ['cape', 'thigh', 'shin', 'body', 'upper', 'fore', 'pads', 'helm', 'main', 'off'];
const LEVELS = BANDS.map((b) => b.min);
const still = (extra = {}) => ({ classId: 'warrior', now: 0, aim: 0.2, swing: { k: 0, weight: 0 }, phase: 0, dir: 1, moving: false, cast: 0, charge: 0, hurt: 0, ...extra });
const finite = (value) => (typeof value === 'object' ? Object.values(value).every(finite) : Number.isFinite(value));
const unique = (list) => new Set(list).size;

const deaf = (log) => {
  const state = { globalAlpha: 1 };
  const stack = [];
  return new Proxy(state, { get: (t, k) => {
    if (k in t) return t[k];
    if (k === 'save') return () => stack.push({ ...t });
    if (k === 'restore') return () => Object.assign(t, stack.pop());
    return (...args) => { log.push([k, args, t.globalAlpha]); };
  } });
};
const withImages = (fn) => {
  globalThis.Image = class { set src(v) { this.url = v; this.onload?.(); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }) }) };
  clearRasters();
  try { return fn(); } finally { delete globalThis.Image; delete globalThis.document; clearRasters(); }
};
after(() => clearRasters());

test('strati: ogni classe, fascia, rarità e Set dà un SVG sano, anche da sinistra', () => {
  for (const id of CLASS_IDS) for (const part of PARTS) {
    assert.ok(MANIFEST[`hero/${id}/${part}`], `${id}/${part}`);
    for (const rarity of RARITY_ORDER) for (let band = 0; band < 5; band++) {
      const svg = buildSvg(`hero/${id}/${part}`, { armor: rarity, aband: band, helm: rarity, hband: band, weapon: rarity, wband: band, west: band % 2 === 1 });
      assert.doesNotMatch(svg, /undefined|NaN|\[object|null|false/, `${id}/${part} ${rarity}.${band}`);
    }
    for (const set of SET_LOOKS) assert.doesNotMatch(buildSvg(`hero/${id}/${part}`, { armor: 'legendary', aset: set, helm: 'legendary', hset: set, accent: set }), /undefined|NaN|\[object|null|false/);
  }
});

test('il gear si distingue: 25 combinazioni e 7 Set diversi per spallacci e copricapo', () => {
  for (const id of CLASS_IDS) for (const [part, r, b, s] of [['pads', 'armor', 'aband', 'aset'], ['helm', 'helm', 'hband', 'hset']]) {
    const sets = SET_LOOKS.map((set) => buildSvg(`hero/${id}/${part}`, { [r]: 'legendary', [s]: set }));
    assert.equal(unique(sets), 7, `${id}/${part}`);
    // Stessa rarità: la fascia cambia sempre il pezzo
    for (const rarity of RARITY_ORDER) assert.equal(unique(LEVELS.map((_, band) => buildSvg(`hero/${id}/${part}`, { [r]: rarity, [b]: band }))), 5, `${id}/${part} ${rarity}`);
  }
});

test('pose: numeri finiti in ogni stato e mani alla portata delle braccia', () => {
  const states = [{}, { moving: true }, { moving: true, dir: -1 }, { cast: 1 }, { charge: 0.8 }, { parry: true }, { wounded: true }, { mounted: true }, { hurt: 1 }, { swing: { k: -1, weight: 1 } }, { swing: { k: 1, weight: 1 } }];
  for (const classId of CLASS_IDS) for (const extra of states) for (const phase of [0, 1, 2, 3, 4, 5, 6]) for (const aim of [-1.5, 0, 1.5]) {
    const pose = heroPose(still({ classId, phase, aim, ...extra }));
    assert.ok(finite(pose), `${classId} ${JSON.stringify(extra)}`);
    for (const side of ['main', 'off']) {
      const at = reach(JOINTS[side], pose[side], JOINTS.upper, JOINTS.fore, 1);
      assert.ok(finite(at));
      assert.ok(Math.hypot(at.hand.x - JOINTS[side].x, at.hand.y - JOINTS[side].y) <= JOINTS.upper + JOINTS.fore + 1e-6);
      // Il gomito sta davvero a un avambraccio dalla mano
      assert.ok(Math.abs(Math.hypot(at.hand.x - at.x, at.hand.y - at.y) - JOINTS.fore) < 1e-6);
    }
  }
});

test('pose: corsa, colpo, ferita e arco teso si vedono', () => {
  const rest = heroPose(still());
  const run = [0.5, 2].map((phase) => heroPose(still({ moving: true, phase })).legs.front.thigh);
  assert.notEqual(run[0], run[1]);
  assert.equal(heroPose(still({ phase: 2 })).legs.front.thigh, rest.legs.front.thigh);
  assert.ok(heroPose(still({ swing: { k: 1, weight: 1 } })).angle > heroPose(still({ swing: { k: -1, weight: 1 } })).angle + 1);
  assert.ok(heroPose(still({ wounded: true })).lean > rest.lean);
  assert.ok(heroPose(still({ classId: 'archer', charge: 1 })).draw > 0.9);
  assert.equal(heroPose(still({ classId: 'archer' })).draw, 0);
});

test('lancio: dalla ricarica per sé, dal calo di mana per un compagno', () => {
  const hero = () => ({ x: 0, y: 0, angle: 0, mana: 100 });
  const own = { hero: hero(), skillCd: { a: 0 } };
  recall(own, 1);
  own.skillCd.a = 8;
  assert.ok(castOf(recall(own, 2), 2.1) > 0);
  assert.equal(castOf(recall(own, 3), 3), 0);
  // La ricarica che scende non è un lancio
  own.skillCd.a = 4;
  assert.equal(castOf(recall(own, 4), 4.1), 0);
  // Il compagno eredita `skillCd` dalla propria partita: non deve muoversi per i lanci altrui
  const ally = Object.assign(Object.create(own), { hero: hero(), look: {} });
  recall(ally, 1);
  own.skillCd.a = 9;
  assert.equal(castOf(recall(ally, 2), 2.1), 0);
  ally.hero.mana = 60;
  assert.ok(castOf(recall(ally, 3), 3.1) > 0);
});

test('strati in memoria: stesso aspetto, stessi raster; mappa e ritratto HD restano separati', () => withImages(() => {
  const look = { weapon: 'epic.3', helm: 'epic.3', armor: 'epic.3' };
  const opts = spriteOptions(look, 1);
  heroLayers('warrior', opts);
  const parts = heroLayers('warrior', opts);
  assert.equal(heroLayers('warrior', opts), parts);
  assert.equal(spriteOptions(look, 1), opts);
  const hd = heroLayers('warrior', spriteOptions(look, 1, true));
  assert.equal(hd.body.canvas.width, parts.body.canvas.width * 2);
  assert.equal(hd.body.w, parts.body.w);
}));

const defined = new Set([...ICON_DEFS.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
const icons = (slot, classId) => [
  ...RARITY_ORDER.flatMap((rarity) => LEVELS.map((level) => itemIcon({ slot, rarity, level }, classId))),
  ...SET_LOOKS.map((setId) => itemIcon({ slot, rarity: 'legendary', level: 60, setId }, classId)),
];

test('icone: ogni slot distingue 25 combinazioni e 7 Set, con i soli gradienti condivisi', () => {
  for (const classId of CLASS_IDS) for (const { id: slot } of GEAR_SLOTS) {
    const list = icons(slot, classId);
    assert.equal(unique(list), 32, `${classId} ${slot}`);
    for (const svg of list) {
      assert.match(svg, /^<svg class="art" viewBox="0 0 64 64"/);
      assert.doesNotMatch(svg, /undefined|NaN|\[object|null|false|<defs|clip-path/, `${classId} ${slot}`);
      for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(defined.has(id), `${slot}: manca #${id}`);
      assert.ok(svg.length < 8000, `${slot}: ${svg.length} caratteri`);
    }
  }
});

test('icone: arma, elmo e armatura cambiano con la classe e hanno le sagome del pezzo indossato', () => {
  for (const slot of ['weapon', 'helm', 'armor']) assert.equal(unique(CLASS_IDS.map((id) => itemIcon({ slot, rarity: 'rare', level: 30 }, id))), 4, slot);
  const outlines = (svg) => new Set([...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]));
  for (const id of CLASS_IDS) {
    const worn = outlines(lookSvg('weapon', id, { weapon: 'epic', wband: 3 }));
    const icon = outlines(itemIcon({ slot: 'weapon', rarity: 'epic', level: 45 }, id));
    assert.ok([...icon].every((d) => worn.has(d)), id);
  }
  // Un oggetto di un'altra classe resta della sua classe
  assert.equal(itemIcon({ slot: 'weapon', rarity: 'epic', level: 45, classId: 'mage' }, 'warrior'), itemIcon({ slot: 'weapon', rarity: 'epic', level: 45 }, 'mage'));
});

test('Poteri: sedici sigilli diversi, sull’icona e nella card', () => {
  assert.equal(LEGENDARY_POWERS.length, 16);
  const sigils = LEGENDARY_POWERS.map((p) => powerIcon(p.id));
  assert.equal(unique(sigils), 16);
  for (const p of LEGENDARY_POWERS) for (const slot of ['weapon', 'ring']) {
    const base = { slot, rarity: 'legendary', level: 60, classId: p.classId };
    const marked = itemIcon({ ...base, power: p.id });
    assert.notEqual(marked, itemIcon(base), p.id);
    for (const svg of [marked, powerIcon(p.id)]) {
      assert.doesNotMatch(svg, /undefined|NaN|\[object|null|false/, p.id);
      for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(defined.has(id), `${p.id}: manca #${id}`);
    }
  }
  assert.equal(powerIcon('ignoto'), '');
  assert.equal(itemIcon({ slot: 'ring', rarity: 'epic', power: 'ignoto' }), itemIcon({ slot: 'ring', rarity: 'epic' }));
});

test('aure: a +5 solo l’arma, a +8 anche le spalle, a +10 le rune; ridotte senza particelle', () => {
  const marks = (stage, reduced = false) => {
    const logs = [[], [], []];
    const fx = { now: 1.2, reduced, fade: 1 };
    drawWeaponAura(deaf(logs[0]), stage, null, 40, false, fx);
    drawShoulderAura(deaf(logs[1]), stage, null, fx);
    drawWeaponRunes(deaf(logs[2]), stage, null, 40, false, fx);
    return logs.map((log) => log.filter(([k]) => k === 'fill').length);
  };
  assert.deepEqual(marks(0), [0, 0, 0]);
  const [five, eight, ten] = [1, 2, 3].map((s) => marks(s));
  assert.equal(five[1], 0);
  assert.ok(five[0] > 0 && eight[0] > five[0] && eight[1] > 0 && ten[1] > eight[1]);
  assert.ok(five[2] < eight[2] && eight[2] < ten[2]);
  for (const stage of [1, 2, 3]) assert.equal(marks(stage, true)[2], 0);
  assert.equal(marks(3, true)[1], eight[1], 'ridotte: solo gli aloni');
});

test('compagno a terra: corpo sotto il buio, anello e nome sopra', () => {
  const hero = { classId: 'cleric', x: 50, y: 50, radius: 16, angle: 0, swingTimer: 0, walkPhase: 0, hitFlash: 0, dead: true, stats: { maxHp: 10 }, hp: 0 };
  const allies = new Map([['a', { classId: 'cleric', name: 'Lia', connected: true, hero, look: { weapon: 'rare.2', helm: 'rare.2', armor: 'rare.2' }, down: { progress: 0.4, out: false } }]]);
  const game = { allies, hero: { x: 0, y: 0 } };
  const calls = (only) => withImages(() => { const log = []; drawAllies(deaf(log), game, 1, only); drawAllies(deaf(log), game, 1, only); return log.map(([k]) => k); });
  const [bodies, signs] = ['bodies', 'signs'].map(calls);
  assert.ok(bodies.filter((k) => k === 'drawImage').length > 8 && !bodies.includes('fillText'));
  assert.ok(signs.includes('fillText') && signs.includes('arc') && !signs.includes('drawImage'));
});

test('Set del Vuoto: viola-magenta profondo, non rosa acceso', () => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(MATERIALS['set-void'][1].slice(i, i + 2), 16));
  assert.ok(b >= r && r > g && Math.max(r, g, b) < 0xa0);
});

test('regole dei disegni: niente caso, sfocature o rosso dei telegraph; file corti', () => {
  const root = new URL('../src/', import.meta.url);
  const list = (dir) => fs.readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.js')).map((f) => dir + f);
  const files = [...list('game/render/art/heroes/'), ...list('game/render/heroes/'), ...['gear', 'gearKit', 'itemIcon', 'metals', 'powers', 'defs'].map((f) => `ui/icons/${f}.js`),
    'game/render/art/heroKit.js', 'game/render/art/heroManifest.js', 'game/render/sprites/heroPose.js', 'game/render/sprites/heroMotion.js', 'game/render/HeroSprite.js', 'game/render/HeroLayers.js', 'game/render/GearAuraRenderer.js', 'game/render/coop/AllyRenderer.js'];
  for (const file of files) {
    const code = fs.readFileSync(new URL(file, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(code, /Math\.random|shadowBlur|#ef4444/i, file);
    assert.ok(code.split('\n').length < 350, file);
  }
});
