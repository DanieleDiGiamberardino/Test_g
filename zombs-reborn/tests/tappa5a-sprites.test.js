import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MANIFEST, buildSvg, variantKey, sizeOf, resOf } from '../src/game/render/art/manifest.js';
import { getRaster, pickRaster, rasterStats, clearRasters } from '../src/game/render/sprites/SpriteCache.js';
import { attack, facing, breath, stride, SWING } from '../src/game/render/sprites/anim.js';
import { formatShort } from '../src/core/format.js';
import { CLASS_IDS, RARITIES, ENEMY_TYPES, MINION_ARCHETYPES, EXPEDITIONS, DIFFICULTIES } from '../src/data/config.js';
import { VETERANS, TACTICAL, HUNTER, OBELISK } from '../src/data/variants.js';
import { STATIONS } from '../src/data/camp.js';
import { ZONES } from '../src/data/zones.js';
import { spriteId } from '../src/game/render/MobSprite.js';
import { campStage } from '../src/game/render/campStage.js';

const HERO_LAYERS = CLASS_IDS.flatMap((id) => ['body', 'main', 'off'].map((l) => `hero/${id}/${l}`)).concat('hero/archer/arrow');

// Valori per le opzioni che i dati passano agli sprite del mondo
const SAMPLE = { sw: 120, sh: 96, roof: '#b45309', lv: 5, c1: '#2e6b34', c2: '#3c8543', c3: '#4d7c5a', glow: '#f0abfc' };

// Tag bilanciati e nessun valore mancante: il parsing vero lo controlla la galleria nel browser
function checkSvg(svg, key) {
  assert.ok(!/undefined|NaN|\[object/.test(svg), key);
  const open = [];
  for (const [, close, name, self] of svg.matchAll(/<(\/)?([a-zA-Z]+)[^<>]*?(\/)?>/g)) {
    if (close) assert.equal(open.pop(), name, key);
    else if (!self) open.push(name);
  }
  assert.deepEqual(open, [], key);
}

test('sprite: ogni eroe ha i suoi layer, in ogni rarità e da entrambi i lati', () => {
  for (const key of HERO_LAYERS.concat('fx/halo')) assert.ok(MANIFEST[key], key);
  const real = Math.random;
  Math.random = () => assert.fail('Math.random negli sprite');
  try {
    for (const key of HERO_LAYERS) {
      for (const rarity of Object.keys(RARITIES)) {
        for (const west of [false, true]) checkSvg(buildSvg(key, { weapon: rarity, armor: rarity, helm: rarity, west }), key);
      }
    }
    checkSvg(buildSvg('fx/halo', { color: 'rare' }), 'fx/halo');
  } finally {
    Math.random = real;
  }
});

test('sprite: width e height espliciti a risoluzione doppia', () => {
  for (const [key, spec] of Object.entries(MANIFEST)) {
    const opts = { color: '#ffffff', ...SAMPLE };
    const [w, h] = sizeOf(spec, opts);
    const res = resOf(spec, opts);
    const head = buildSvg(key, opts).match(/^<svg [^>]*>/)[0];
    assert.ok(res >= 2 && head.includes(`width="${w * res}" height="${h * res}" viewBox="0 0 ${w} ${h}"`), key);
  }
});

test('sprite: nessuna chiave mancante per nemici, varianti, Boss, Campo Base e mondo', () => {
  const variants = [...Object.values(VETERANS), ...Object.values(TACTICAL)].map((v) => v.key);
  const mobs = [
    ...Object.keys(ENEMY_TYPES), ...Object.keys(MINION_ARCHETYPES), ...variants, ...variants.map((k) => `void_${k}`),
    'void_ratkin_king', 'void_ash_lord', HUNTER.id, OBELISK.def.id, 'training_dummy', 'training_dummy_boss',
    ...EXPEDITIONS.map((e) => `boss_${e.id}`),
  ].map((id) => `mob/${id}`);
  const zones = Object.values(ZONES);
  const world = [
    ...Object.keys(STATIONS).map((id) => `camp/${id}`), 'camp/stash', 'camp/portal', 'camp/crystal',
    ...zones.flatMap((z) => z.npcs.map((n) => `npc/${n.id}`)),
    ...zones.flatMap((z) => z.nodeTypes.map((t) => `node/${t}`)),
    'world/house', 'world/tent', 'prop/banner', 'prop/barricade', 'prop/pillar',
  ];
  const real = Math.random;
  Math.random = () => assert.fail('Math.random negli sprite');
  try {
    for (const key of [...mobs, ...world]) {
      assert.ok(MANIFEST[key], key);
      for (const west of [false, true]) checkSvg(buildSvg(key, { ...SAMPLE, west }), key);
    }
    for (const lv of [1, 2, 3, 4, 5]) for (const id of ['fire', 'forge', 'board', 'altar', 'stash', 'portal']) checkSvg(buildSvg(`camp/${id}`, { lv }), id);
    for (const tier of DIFFICULTIES.map((d) => d.id)) for (const v of variants) checkSvg(buildSvg(`mob/${v}`, { tier }), v);
  } finally {
    Math.random = real;
  }
});

test('sprite: la chiave viene dal nemico, il segno della difficoltà cambia il disegno', () => {
  assert.equal(spriteId({ id: 'ratkin' }), 'ratkin');
  assert.equal(spriteId({ id: 'shadow_cultist', archetype: 'sniper' }), 'sniper');
  assert.equal(spriteId({ id: 'ruin_raider', sprite: 'field_artillery' }), 'field_artillery');
  assert.equal(spriteId({ id: 'mythic_boss' }, 'crypt'), 'boss_crypt');
  assert.equal(spriteId({ id: 'training_dummy', dummy: true, isBoss: true }), 'training_dummy_boss');
  const looks = [undefined, 'heroic', 'nightmare', 'torment'].map((tier) => buildSvg('mob/veteran_raider', { tier }));
  assert.equal(new Set(looks).size, 4);
});

test('sprite: il Varco ha un arco diverso dal Portale', () => {
  assert.notEqual(buildSvg('camp/portal', { glow: '#fcd34d', warm: true }), buildSvg('camp/portal', { glow: '#fcd34d' }));
  assert.equal(variantKey('camp/portal', { lv: 1, warm: false }), 'camp/portal|lv=1');
});

test('numeri corti per la sfera HP', () => {
  assert.equal(formatShort(422800), '423K');
  assert.equal(formatShort(39200), '39,2K');
  assert.equal(formatShort(100_500_000), '101M');
  assert.equal(formatShort(130), '130');
});

test('sprite: Baule e Portale seguono la media delle stazioni', () => {
  assert.equal(campStage(undefined), 1);
  assert.equal(campStage({ stations: { fire: 5, forge: 5, board: 5, altar: 5 } }), 5);
  assert.equal(campStage({ stations: { fire: 5, forge: 3, board: 2, altar: 2 } }), 3);
});

test('sprite: le varianti nascono solo per le opzioni che cambiano il disegno', () => {
  const opts = { weapon: 'epic', armor: 'common', helm: undefined };
  assert.equal(variantKey('hero/warrior/body', opts), 'hero/warrior/body');
  assert.equal(variantKey('hero/warrior/main', opts), 'hero/warrior/main|weapon=epic');
  assert.equal(variantKey('hero/warrior/off', { ...opts, west: true }), 'hero/warrior/off|west');
});

test('sprite: senza DOM tutto è un no-op', () => {
  assert.equal(typeof Image, 'undefined');
  assert.equal(getRaster('hero/mage/body'), null);
  assert.equal(pickRaster('hero/mage/body', { west: true, helm: 'epic' }), null);
  assert.deepEqual(rasterStats().keys, []);
});

test('sprite: un solo raster per chiave e nessuna tinta finché non serve', () => {
  const images = [];
  globalThis.Image = class { constructor() { images.push(this); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }) }) };
  try {
    clearRasters();
    assert.deepEqual(rasterStats().keys, []);
    assert.equal(getRaster('hero/warrior/main'), null);
    getRaster('hero/warrior/main', { weapon: 'common' });
    assert.equal(images.length, 1);
    images[0].onload();
    const neutral = getRaster('hero/warrior/main');
    assert.equal(neutral.canvas.width, 80);
    // La tinta si chiede solo ora; intanto resta il disegno neutro
    assert.equal(pickRaster('hero/warrior/main', { weapon: 'epic' }), neutral);
    assert.deepEqual(rasterStats().keys, ['hero/warrior/main', 'hero/warrior/main|weapon=epic']);
    getRaster('hero/warrior/main', { weapon: 'epic' });
    assert.equal(images.length, 2);
  } finally {
    clearRasters();
    delete globalThis.Image;
    delete globalThis.document;
  }
});

test('sprite: il fendente parte da fermo, colpisce e torna a riposo', () => {
  assert.deepEqual(attack(0), { k: 0, weight: 0 });
  assert.ok(attack(SWING * 0.82).k < -0.5);
  assert.ok(attack(SWING * 0.46).k > 0.9);
  assert.ok(Math.abs(attack(0.0001).k) < 0.01);
  assert.equal(facing(Math.PI / 2, -1), -1);
  assert.equal(facing(Math.PI, 1), -1);
  for (const t of [0, 0.7, 1.9]) assert.ok(Math.abs(breath(t).sy - 1) <= 0.031);
  assert.ok(stride(Math.PI / 2).bob < -3);
});

test('sprite: nessun Math.random né shadowBlur nei moduli nuovi', () => {
  const root = new URL('../src/game/render/', import.meta.url);
  const files = ['HeroSprite.js', 'HeroRenderer.js', 'heroes/shared.js', 'DodgeFxRenderer.js', 'MobSprite.js', 'MobRenderer.js', 'MobStatus.js',
    'CampRenderer.js', 'campStage.js', 'VillageRenderer.js', 'TerrainRenderer.js', 'DifficultyScenery.js', 'DungeonRenderer.js', 'ProjectileRenderer.js',
    ...['art', 'sprites'].flatMap((dir) => fs.readdirSync(new URL(`${dir}/`, root), { recursive: true }).map((f) => `${dir}/${f}`))];
  for (const f of files.filter((name) => name.endsWith('.js'))) {
    const code = fs.readFileSync(new URL(f.replaceAll('\\', '/'), root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.ok(!code.includes('Math.random') && !code.includes('shadowBlur'), f);
    assert.ok(code.split('\n').length < 350, f);
  }
});
