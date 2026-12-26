import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, sound, resetWorld, restoreRandom, createItem, config, Game } from './helpers3b.js';

const { getSettings, setSetting, reloadSettings } = await import('../src/core/Settings.js');
const { SETTINGS_KEY, DEFAULT_SETTINGS } = await import('../src/data/settings.js');
const { exportSave, importSave, validateImport, BACKUP_KEY } = await import('../src/game/SaveTransfer.js');
const { listSlots, INDEX_KEY } = await import('../src/game/SlotStore.js');
const { STASH_KEY, readStash } = await import('../src/game/StashSystem.js');
const { slotKeys } = await import('../src/core/Save.js');
const { visibleTexts, visibleParticles } = await import('../src/game/render/fxFilters.js');
const icons = await import('../src/ui/icons.js');
const { SET_STYLES } = await import('../src/ui/icons/setEmblems.js');
const { withCustom } = await import('../src/ui/icons/customAssets.js');
const { CLASSES, CLASS_IDS, ITEM_SLOTS, ITEM_SETS, ITEM_NAMES, RELICS, EXPEDITIONS, DIFFICULTIES, RARITIES } = config;

beforeEach(() => { resetWorld(); reloadSettings(); });
afterEach(restoreRandom);

test('impostazioni: valori di base, persistenza e clamp', () => {
  assert.deepEqual(getSettings(), DEFAULT_SETTINGS);
  setSetting('music', 4);
  setSetting('sfx', -1);
  setSetting('damageNumbers', false);
  setSetting('reducedFx', 'sì');
  setSetting('sconosciuta', 1);
  assert.deepEqual(reloadSettings(), { music: 1, sfx: 0, damageNumbers: false, reducedFx: false, allClassLoot: false, allyFx: 'reduced' });
  setSetting('music', '0.35');
  assert.equal(reloadSettings().music, 0.35);
  setSetting('music', NaN);
  assert.equal(getSettings().music, DEFAULT_SETTINGS.music);

  store.set(SETTINGS_KEY, '{rotto');
  assert.deepEqual(reloadSettings(), DEFAULT_SETTINGS);
});

test('impostazioni: localStorage indisponibile', () => {
  const real = globalThis.localStorage;
  const denied = () => { throw new Error('storage negato'); };
  globalThis.localStorage = { getItem: denied, setItem: denied, removeItem: denied };
  try {
    assert.deepEqual(reloadSettings(), DEFAULT_SETTINGS);
    assert.equal(setSetting('sfx', 0.5).sfx, 0.5);
    assert.equal(getSettings().sfx, 0.5);
    assert.equal(exportSave().ok, false);
    assert.equal(importSave('{}').ok, false);
  } finally {
    globalThis.localStorage = real;
  }
});

test('effetti: i filtri nascondono senza toccare le liste della simulazione', () => {
  const texts = ['normal', 'crit', 'dot', 'hurt', 'heal', 'gold', 'combo'].map((kind) => ({ kind }));
  assert.equal(visibleTexts(texts, { damageNumbers: true }), texts);
  assert.deepEqual(visibleTexts(texts, { damageNumbers: false }).map((t) => t.kind), ['heal', 'gold', 'combo']);
  const particles = [{ size: 3.2 }, { size: 6 }];
  assert.equal(visibleParticles(particles, { reducedFx: false }), particles);
  assert.deepEqual(visibleParticles(particles, { reducedFx: true }), [particles[1]]);
  assert.equal(particles.length, 2);
});

// Quattro eroi e un oggetto nel Baule
function fullBrowser() {
  const game = new Game({ sound });
  ['warrior', 'mage', 'archer', 'cleric'].forEach((classId, i) => {
    assert.ok(game.createHero(i + 1, { classId, name: `Eroe${i + 1}` }));
    game.gold = 100 * (i + 1);
  });
  const item = { ...createItem({ slot: 'helm', rarity: 'epic', level: 12 }, 900), stashId: 'abc-1' };
  store.set(STASH_KEY, JSON.stringify({ seq: 1, items: [item] }));
  return game;
}

const snapshot = () => JSON.stringify([...store.entries()].filter(([k]) => k !== BACKUP_KEY).sort());

test('salvataggio: esporta, cancella e importa i 4 slot con il Baule', () => {
  const game = fullBrowser();
  const { ok, json, warnings } = exportSave(game);
  assert.ok(ok);
  assert.deepEqual(warnings, []);
  const before = listSlots();
  assert.equal(before[3].classId, 'cleric');

  game.deleteHero(1);
  game.deleteHero(3);
  store.delete(STASH_KEY);
  store.set(slotKeys(2)[0], '{rotto');
  const dirty = snapshot();

  const result = importSave(json);
  assert.ok(result.ok, result.error);
  assert.deepEqual([result.heroes, result.stashed], [4, 1]);
  assert.deepEqual(listSlots().map((s) => [s.name, s.classId, s.level]), before.map((s) => [s.name, s.classId, s.level]));
  assert.equal(readStash().items[0].stashId, 'abc-1');
  assert.equal(JSON.parse(store.get(INDEX_KEY)).active, 4);
  // La copia di sicurezza contiene lo stato di prima dell'importazione
  const backup = JSON.parse(store.get(BACKUP_KEY)).keys;
  assert.equal(JSON.stringify(Object.entries(backup).filter(([, v]) => v !== null).sort()), dirty);

  const reloaded = new Game({ sound });
  assert.equal(reloaded.heroName, 'Eroe4');
  assert.equal(reloaded.gold >= 400, true);
});

test('salvataggio: uno slot vuoto resta vuoto, i backup rotanti non riaffiorano', () => {
  const game = new Game({ sound });
  game.createHero(1, { classId: 'mage', name: 'Sola' });
  const { json } = exportSave(game);
  game.createHero(2, { classId: 'archer', name: 'Extra' });
  game.returnToMenu();
  assert.ok(importSave(json).ok);
  assert.deepEqual(listSlots().map((s) => Boolean(s.empty)), [false, true, true, true]);
});

test('salvataggio: un file corrotto o incompleto non tocca nulla', () => {
  const game = fullBrowser();
  const good = JSON.parse(exportSave(game).json);
  const broken = [
    '', 'ciao', JSON.stringify(good).slice(0, 200), '{}', '[]', 'null',
    JSON.stringify({ ...good, format: 'altro' }),
    JSON.stringify({ ...good, version: 99 }),
    JSON.stringify({ ...good, index: { active: 9 } }),
    JSON.stringify({ ...good, slots: { 1: good.slots[1] } }),
    JSON.stringify({ ...good, slots: { ...good.slots, 2: { hero: {} } } }),
    JSON.stringify({ ...good, slots: { ...good.slots, 3: { ...good.slots[3], inventory: 5 } } }),
    JSON.stringify({ ...good, slots: { 1: null, 2: null, 3: null, 4: null } }),
    JSON.stringify({ ...good, stash: { items: [{ slot: 'nessuno' }] } }),
    JSON.stringify({ ...good, stash: undefined }),
  ];
  const before = snapshot();
  for (const text of broken) {
    assert.equal(validateImport(text).ok, false, text.slice(0, 80));
    const result = importSave(text);
    assert.equal(result.ok, false);
    assert.ok(result.error.length > 10);
  }
  assert.equal(snapshot(), before);
  assert.equal(store.has(BACKUP_KEY), false);
});

test('salvataggio: spazio esaurito, prima della copia o durante la scrittura', () => {
  const game = fullBrowser();
  const { json } = exportSave(game);
  const before = snapshot();
  const real = localStorage.setItem;
  try {
    localStorage.setItem = () => { throw new Error('quota'); };
    assert.match(importSave(json).error, /nulla è stato modificato/);
    assert.equal(snapshot(), before);

    let failed = false;
    localStorage.setItem = (k, v) => {
      if (k === slotKeys(3)[0] && !failed) { failed = true; throw new Error('quota'); }
      real(k, v);
    };
    assert.match(importSave(json).error, /ripristinati/);
    assert.equal(snapshot(), before);
  } finally {
    localStorage.setItem = real;
  }
});

const defined = new Set([...icons.ICON_DEFS.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));

// SVG ben formato, con ogni riferimento presente nei gradienti condivisi
function assertIcon(svg, name) {
  assert.match(svg, /^<svg class="art" viewBox="0 0 64 64"[\s\S]*<\/svg>$/, name);
  assert.doesNotMatch(svg, /undefined|null|NaN|\[object/, name);
  const open = (svg.match(/<(path|circle|ellipse|rect|g|svg)[\s>]/g) || []).length;
  const closed = (svg.match(/\/>|<\/(g|svg)>/g) || []).length;
  assert.equal(closed, open, `${name}: tag non chiusi`);
  for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(defined.has(id), `${name}: manca #${id}`);
}

const distinct = (list) => assert.equal(new Set(list).size, list.length, 'icone ripetute');

test('icone: tutte le abilità, gli artefatti, le spedizioni e le difficoltà', () => {
  const skills = CLASS_IDS.flatMap((id) => config.CLASS_SKILLS[id].map((s) => icons.skillIcon(s.id)));
  assert.equal(skills.length, 76);
  const groups = [
    skills,
    Object.keys(RELICS).map(icons.relicIcon),
    EXPEDITIONS.map((e) => icons.crestIcon(e.id)),
    DIFFICULTIES.map((d) => icons.difficultyIcon(d.id)),
  ];
  for (const list of groups) {
    list.forEach((svg, i) => assertIcon(svg, `gruppo ${i}`));
    distinct(list);
  }
  assert.equal(defined.size, [...icons.ICON_DEFS.matchAll(/ id="/g)].length, 'id di gradiente ripetuti');
});

test('icone: armi di classe, sei slot, sette Set e rarità', () => {
  const weapons = CLASS_IDS.map((id) => icons.itemIcon({ slot: 'weapon', rarity: 'rare' }, id));
  const slots = ITEM_SLOTS.map((s) => icons.itemIcon({ slot: s.id, rarity: 'rare' }, 'warrior'));
  weapons.concat(slots).forEach((svg, i) => assertIcon(svg, `pezzo ${i}`));
  distinct(weapons);
  distinct(slots);
  assert.deepEqual(Object.keys(SET_STYLES).sort(), Object.keys(ITEM_SETS).sort());
  assert.equal(Object.keys(ITEM_SETS).length, 7);
  for (const { id } of ITEM_SLOTS) {
    const variants = [undefined, ...Object.keys(ITEM_SETS)].map((setId) => icons.itemIcon({ slot: id, setId, rarity: 'legendary' }, 'mage'));
    variants.forEach((svg) => assertIcon(svg, id));
    distinct(variants);
  }
  distinct(Object.keys(RARITIES).map((rarity) => icons.itemIcon({ slot: 'helm', rarity })));
});

test('icone: l’arma segue originClass, poi il nome, poi l’eroe attivo', () => {
  assert.equal(icons.weaponClass({ originClass: 'cleric', name: ITEM_NAMES.weapon[0] }, 'mage'), 'cleric');
  for (const id of CLASS_IDS) {
    for (const name of CLASSES[id].weaponNames || ITEM_NAMES.weapon) {
      // L'eroe attivo decide solo tra le classi che usano quel nome
      assert.equal(icons.weaponClass({ name }, id), id, name);
    }
  }
  assert.equal(icons.weaponClass({ name: CLASSES.archer.weaponNames[0] }, 'mage'), 'archer');
  assert.equal(icons.weaponClass({ name: 'Scettro del Drago' }, 'warrior'), 'mage');
  assert.equal(icons.weaponClass({ name: 'Arma ignota' }, 'archer'), 'archer');
  assert.equal(icons.weaponClass(null), 'warrior');
});

test('icone: un PNG esterno ha la precedenza solo se esiste', () => {
  assert.equal(withCustom('skills/fireball', '<svg/>', new Set()), '<svg/>');
  assert.match(withCustom('skills/fireball', '<svg/>', new Set(['skills/fireball'])), /assets\/icons\/skills\/fireball\.png/);
});
