// Trascinamento (blocco D): ridisegno sospeso, regole di rilascio, svuotamento e Auto-Cast che segue la skill
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { store, sound, Game, newGame, createItem, resetWorld, restoreRandom, saveGame, config } from './helpers3b.js';
import { coopGame, member } from './helpers-coop.js';

const { setHtml, resetSignatures } = await import('../src/ui/dom.js');
const { setDragging } = await import('../src/ui/dragState.js');
const { parseRef, canDrag, resolveDrop } = await import('../src/ui/dropRules.js');
const { equipSkill, placeComboSkill, setCombo } = await import('../src/game/LoadoutSystem.js');
const { carryAutoCast } = await import('../src/game/LoadoutRules.js');
const { savePreset, applyPreset } = await import('../src/game/PresetSystem.js');
const { depositItem } = await import('../src/game/StashSystem.js');
const { Save } = await import('../src/core/Save.js');
const { importHero } = await import('../src/coop/HeroImport.js');
const { INVENTORY_SIZE } = config;

beforeEach(() => {
  resetWorld();
  resetSignatures();
});
afterEach(() => {
  setDragging(false);
  restoreRandom();
});

const drop = (game, from, to, { fromHud = false, toHud = false } = {}) => resolveDrop(
  parseRef(from, fromHud), to === null ? null : parseRef(to, toHud), game,
);

// Guerriero con le 4 Base in barra e la scheda aperta
function ready() {
  const game = newGame(30);
  game.panel = 'role';
  return game;
}

test('setHtml: durante un trascinamento salta solo ciò che contiene sorgenti, senza salvare la firma', () => {
  const draggable = { innerHTML: '', querySelector: () => ({}) };
  const plain = { innerHTML: '', querySelector: () => null };
  setHtml(draggable, 'a', () => 'uno');
  setHtml(plain, 'a', () => 'uno');
  setDragging(true);
  assert.equal(setHtml(draggable, 'b', () => 'due'), false);
  assert.equal(draggable.innerHTML, 'uno');
  assert.equal(setHtml(plain, 'b', () => 'due'), true, 'gli altri pannelli continuano ad aggiornarsi');
  const fresh = { innerHTML: '', querySelector: () => ({}) };
  assert.equal(setHtml(fresh, 'a', () => 'primo'), true, 'un elemento mai disegnato si disegna');
  setDragging(false);
  assert.equal(setHtml(draggable, 'b', () => 'due'), true, 'al rilascio si riallinea');
  assert.equal(draggable.innerHTML, 'due');
});

test('barra di gioco: si trascina solo a scheda Personaggio aperta', () => {
  const game = ready();
  const hud = parseRef('slot:0', true);
  assert.ok(canDrag(hud, game));
  assert.deepEqual(drop(game, 'slot:0', null, { fromHud: true }), { action: 'lclear', arg: '0' });
  game.panel = null;
  assert.equal(canDrag(hud, game), false, 'in combattimento resta un clic');
  assert.equal(canDrag(parseRef('step:0:0', true), game), false);
  // La scheda chiusa a gesto iniziato: il rilascio non fa nulla
  assert.equal(drop(game, 'slot:0', null, { fromHud: true }), null);
  assert.equal(drop(game, 'slot:0', 'slot:1', { fromHud: true, toHud: true }), null);
});

test('skill: montare, scambiare, svuotare e spazi vuoti della barra', () => {
  const game = ready();
  const [first, second] = game.equippedSkills;
  assert.deepEqual(drop(game, 'slot:0', 'slot:1'), { action: 'dslot', arg: `1:${first}` });
  assert.deepEqual(drop(game, `skill:${second}`, 'slot:4'), { action: 'dslot', arg: `4:${second}` });
  assert.equal(drop(game, 'slot:0', 'slot:0'), null);
  assert.equal(drop(game, 'slot:0', 'bar'), null, 'dentro la barra ma fuori dai posti: annulla');
  assert.deepEqual(drop(game, 'slot:2', 'remove'), { action: 'lclear', arg: '2' });
  assert.equal(drop(game, `skill:${first}`, null), null, 'dal catalogo, fuori = annulla');
  assert.equal(drop(game, 'slot:4', 'slot:0'), null, 'un posto vuoto non ha nulla da trascinare');
  game.dungeon = {};
  assert.equal(drop(game, 'slot:0', 'slot:1'), null);
  assert.equal(canDrag(parseRef('slot:0'), game), false);
});

test('equipSkill: svuota un posto, e l’Auto-Cast segue la skill scambiata', () => {
  const game = ready();
  const [a, b] = game.equippedSkills;
  game.skillAutoCast = [true, false, false, false, false];
  assert.ok(equipSkill(game, 1, a));
  assert.deepEqual(game.equippedSkills.slice(0, 2), [b, a]);
  assert.deepEqual(game.skillAutoCast.slice(0, 2), [false, true]);
  assert.ok(equipSkill(game, 1, null));
  assert.equal(game.equippedSkills[1], null);
  assert.deepEqual(game.skillAutoCast, [false, false, false, false, false]);
  assert.equal(equipSkill(game, 1, null), false, 'già vuoto');
  assert.deepEqual(carryAutoCast(['a', null], ['x', 'a'], [true, false]), [true, true], 'una skill nuova prende il flag del posto');
});

test('Preset: l’Auto-Cast segue le skill rimontate', () => {
  const game = ready();
  const [a, b] = game.equippedSkills;
  savePreset(game, 0);
  equipSkill(game, 1, a);
  game.skillAutoCast = [false, true, false, false, false];
  applyPreset(game, 0);
  assert.deepEqual(game.equippedSkills.slice(0, 2), [a, b]);
  assert.deepEqual(game.skillAutoCast.slice(0, 2), [true, false]);
});

test('combo: in coda, in posizione, riordino, spostamento e rimozione', () => {
  const game = ready();
  const [a, b, c, d] = game.equippedSkills;
  setCombo(game, 0, [a, b]);
  assert.deepEqual(drop(game, `skill:${c}`, 'combo:0'), { action: 'cbput', arg: `0::${c}:` });
  assert.deepEqual(drop(game, 'slot:3', 'step:0:1'), { action: 'cbput', arg: `0:1:${d}:` });
  assert.deepEqual(drop(game, 'step:0:0', 'step:0:1'), { action: 'cbput', arg: `0:1:${a}:0` });
  assert.equal(drop(game, 'step:0:0', 'combo:0'), null);
  assert.deepEqual(drop(game, 'step:0:0', 'combo:1'), { action: 'cbput', arg: `1::${a}:0` });
  assert.deepEqual(drop(game, 'step:0:1', null), { action: 'cbdrop', arg: '0:1' });
  assert.equal(drop(game, 'step:0:1', 'slot:0'), null);
  assert.ok(placeComboSkill(game, 0, a, 1, 0));
  assert.deepEqual(game.skillCombos[0], [b, a]);
  assert.ok(placeComboSkill(game, 1, a, null, 0));
  assert.deepEqual([game.skillCombos[0], game.skillCombos[1]], [[b], [a]]);
  setCombo(game, 0, [a, b, c]);
  assert.equal(drop(game, `skill:${d}`, 'combo:0'), null, 'catena piena');
  assert.equal(placeComboSkill(game, 0, d), false);
});

test('oggetti: equip, zaino e Baule, con i bersagli non validi spenti', () => {
  const game = ready();
  Object.assign(game.hero, config.ZONES.lightshire.village);
  const item = createItem(game, { slot: 'helm', rarity: 'rare', level: 10 });
  game.inventory = [item];
  game.equipped.boots = createItem(game, { slot: 'boots', rarity: 'rare', level: 10 });
  assert.deepEqual(drop(game, `bag:${item.uid}`, 'equip:helm'), { action: 'equip', arg: String(item.uid) });
  assert.equal(drop(game, `bag:${item.uid}`, 'equip:boots'), null);
  assert.equal(drop(game, `bag:${item.uid}`, 'bag'), null);
  assert.equal(drop(game, `bag:${item.uid}`, null), null);
  assert.deepEqual(drop(game, 'equip:boots', 'bag'), { action: 'unequip', arg: 'boots' });
  assert.deepEqual(drop(game, `bag:${item.uid}`, 'stash'), { action: 'stput', arg: String(item.uid) });
  assert.ok(depositItem(game, item.uid));
  const { stashId } = JSON.parse(store.get('idle_rpg_stash_v1')).items[0];
  assert.deepEqual(drop(game, `stash:${stashId}`, 'bag'), { action: 'sttake', arg: stashId });
  game.inventory = Array.from({ length: INVENTORY_SIZE }, () => createItem(game, { slot: 'ring', rarity: 'common' }));
  assert.equal(drop(game, 'equip:boots', 'bag'), null, 'zaino pieno');
  assert.equal(drop(game, `stash:${stashId}`, 'bag'), null);
  game.batch = {};
  assert.equal(canDrag(parseRef('bag:1'), game), false, 'in selezione non si trascina');
});

test('Baule di Squadra: metti e prendi, non i prestiti di chi è scollegato', () => {
  const game = ready();
  Object.assign(game.hero, config.ZONES.lightshire.village);
  const item = createItem(game, { slot: 'ring', rarity: 'rare' });
  game.inventory = [item];
  game.net = { you: 'h1', stash: [{ eid: 'x1', owner: 'h2', locked: true }, { eid: 'x2', owner: 'h2' }] };
  assert.deepEqual(drop(game, `bag:${item.uid}`, 'team'), { action: 'tput', arg: String(item.uid) });
  assert.equal(drop(game, 'team:x1', 'bag'), null);
  assert.deepEqual(drop(game, 'team:x2', 'bag'), { action: 'ttake', arg: 'x2' });
});

test('UPDATE_HERO: sul server l’Auto-Cast segue la skill scambiata, non resta sul posto', () => {
  const game = coopGame();
  const ctx = member(game, 'h1');
  const [a, b] = ctx.equippedSkills;
  ctx.skillAutoCast = [true, false, false, false, false];
  store.clear();
  const local = new Game({ sound });
  local.startFromMenu(false);
  local.hero.level = 30;
  assert.ok(equipSkill(local, 1, a));
  saveGame(local);
  const fields = importHero({ save: Save.load(), camp: local.camp, slot: 1 }, sound);
  assert.ok(game.updateHero('h1', fields));
  assert.deepEqual(ctx.equippedSkills.slice(0, 2), [b, a]);
  assert.deepEqual(ctx.skillAutoCast.slice(0, 2), [false, true]);
});

test('le azioni del trascinamento sono registrate in co-op e bloccate in Spedizione', async () => {
  const { readFileSync } = await import('node:fs');
  const source = readFileSync(new URL('../src/ui/coop/coopActions.js', import.meta.url), 'utf8');
  const profile = source.match(/const PROFILE_ACTIONS = \[([\s\S]*?)\];/)[1];
  const locked = source.match(/const DUNGEON_LOCKED = \[(.*?)\];/)[1];
  for (const name of ['dslot', 'lclear', 'cbput', 'cbdrop']) {
    assert.ok(profile.includes(`'${name}'`), name);
    assert.ok(locked.includes(`'${name}'`), name);
  }
  const { loadoutActions } = await import('../src/ui/loadoutActions.js');
  const game = ready();
  const actions = loadoutActions(game);
  const [a] = game.equippedSkills;
  actions.dslot(`4:${a}`);
  assert.equal(game.equippedSkills[4], a);
  actions.lclear('4');
  assert.equal(game.equippedSkills[4], null);
  actions.cbput(`0::${a}:`);
  assert.deepEqual(game.skillCombos[0], [a]);
  actions.cbdrop('0:0');
  assert.deepEqual(game.skillCombos[0], []);
});
