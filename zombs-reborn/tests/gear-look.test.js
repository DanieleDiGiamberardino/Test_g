// Gear visibile, logica pura: fasce, catalogo, descrittore d'aspetto e forma compatta
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

const {
  bandOf, auraStage, isLook, parseLook, lookName, LOOK_CATALOG, SET_LOOKS, HIDDEN,
} = await import('../src/data/gearLooks.js');
const {
  lookOf, resolveAppearance, encodeLook, decodeLook, sanitizeTransmog, emptyTransmog,
} = await import('../src/game/Appearance.js');

const real = Math.random;
beforeEach(() => { Math.random = () => assert.fail('Math.random nell’aspetto'); });
afterEach(() => { Math.random = real; });

const item = (slot, rarity = 'rare', level = 1, setId = null) => ({ slot, rarity, level, ...(setId ? { setId } : {}) });

test('fasce e stadi d’aura ai confini', () => {
  assert.deepEqual([1, 9, 10, 24, 25, 39, 40, 59, 60, 80].map(bandOf), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  assert.deepEqual([0, 4, 5, 7, 8, 9, 10, 20].map(auraStage), [0, 0, 1, 1, 2, 2, 3, 3]);
});

test('catalogo chiuso: 25 armi, 32 elmi, 32 armature, ognuno con un nome', () => {
  assert.deepEqual(Object.values(LOOK_CATALOG).map((l) => l.length), [25, 32, 32]);
  assert.equal(SET_LOOKS.length, 7);
  for (const [slot, ids] of Object.entries(LOOK_CATALOG)) {
    for (const id of ids) {
      assert.ok(isLook(slot, id) && parseLook(id), id);
      assert.notEqual(lookName(slot, id), 'Aspetto base', id);
    }
  }
  assert.ok(!isLook('weapon', 'set.void') && !isLook('helm', 'epic.9') && !isLook('pants', 'epic.1') && !isLook('helm', ['epic.1']));
});

test('l’aspetto viene dall’oggetto; i Set valgono per elmo e armatura', () => {
  assert.equal(lookOf(item('weapon', 'epic', 45)), 'epic.3');
  assert.equal(lookOf(item('helm', 'legendary', 60, 'void')), 'set.void');
  assert.equal(lookOf(item('boots', 'epic', 45)), null);
  assert.equal(lookOf(null), null);
});

test('descrittore: Set, accento sull’arma, elmo nascosto e Trasmog', () => {
  const equipped = { weapon: item('weapon', 'legendary', 80), helm: item('helm', 'legendary', 80, 'void'), armor: item('armor', 'legendary', 80, 'void') };
  const full = resolveAppearance({ classId: 'mage', equipped, enhance: { weapon: 10, armor: 8 } });
  assert.deepEqual(full, { classId: 'mage', weapon: 'legendary.4', helm: 'set.void', armor: 'set.void', accent: 'void', auraW: 3, auraA: 2 });

  const hidden = resolveAppearance({ classId: 'mage', equipped, transmog: { ...emptyTransmog(), hideHelm: true } });
  assert.equal(hidden.helm, HIDDEN);
  assert.equal(hidden.accent, null);

  const styled = resolveAppearance({ classId: 'mage', equipped, enhance: { weapon: 10 }, transmog: { ...emptyTransmog(), weapon: 'common.0', armor: 'epic.2' } });
  assert.deepEqual([styled.weapon, styled.armor, styled.accent, styled.auraW], ['common.0', 'epic.2', null, 3]);

  const bare = resolveAppearance({ classId: 'mage', equipped: {}, enhance: { weapon: 20, armor: 20 } });
  assert.deepEqual([bare.weapon, bare.helm, bare.armor, bare.auraW, bare.auraA], [null, null, null, 0, 0]);
});

test('forma compatta: andata e ritorno, e niente fuori catalogo passa', () => {
  const look = resolveAppearance({ classId: 'archer', equipped: { weapon: item('weapon', 'epic', 30), armor: item('armor', 'rare', 30) }, enhance: { weapon: 5 } });
  assert.deepEqual(decodeLook('archer', JSON.parse(JSON.stringify(encodeLook(look)))), look);
  const evil = decodeLook('archer', ['<b>', 'set.nope', { a: 1 }, 'constructor', 99, '3']);
  assert.deepEqual(evil, { classId: 'archer', weapon: null, helm: null, armor: null, accent: null, auraW: 3, auraA: 0 });
  assert.equal(decodeLook('archer', null).weapon, null);
});

test('Trasmog salvato: resta solo ciò che è a catalogo', () => {
  assert.deepEqual(sanitizeTransmog({ weapon: 'set.void', helm: 'set.void', armor: 'x', hideHelm: 'sì' }), { ...emptyTransmog(), helm: 'set.void' });
  assert.deepEqual(sanitizeTransmog(undefined), emptyTransmog());
  assert.deepEqual(sanitizeTransmog('void'), emptyTransmog());
});
