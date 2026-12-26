// `UPDATE_HERO`, scheda e Campo Base sul profilo, Manichino di squadra
import test from 'node:test';
import assert from 'node:assert/strict';
import { match, makeSave, coopGame, hero, member, step } from './helpers-coop.js';
import { store, sound, Game, createItem, talentState, config } from './helpers3b.js';

const { PROTOCOL } = await import('../src/net/protocol.js');
const { Save } = await import('../src/core/Save.js');
const { saveGame } = await import('../src/game/SaveSystem.js');
const { createRelic, upgradeRelic } = await import('../src/game/RelicSystem.js');
const { equipItem } = await import('../src/game/InventorySystem.js');
const { depositItem, STASH_KEY } = await import('../src/game/StashSystem.js');
const { forgeItem } = await import('../src/game/ForgeSystem.js');
const { getZone } = await import('../src/game/ZoneSystem.js');
const { orderAt } = await import('../src/game/InteractionSystem.js');
const { importHero } = await import('../src/coop/HeroImport.js');
const { createView } = await import('../src/net/CoopView.js');
const { buildState } = await import('../src/net/Snapshot.js');
const { applyState } = await import('../src/net/ViewState.js');
const { readMeter } = await import('../src/game/DpsMeter.js');
const { findDummy } = await import('../src/game/DummySystem.js');
const { damageMob } = await import('../src/game/CombatSystem.js');
const { editProfile, buildSignature, heroUpdate, mirror } = await import('../src/ui/coop/coopProfile.js');

const { RELICS } = config;
const RELIC = Object.keys(RELICS)[0];

// Cambia il salvataggio com'è su disco e ritorna il messaggio che il client manderebbe
function changed(payload, change) {
  store.clear();
  Save.save(structuredClone(payload.save));
  store.set('idle_rpg_camp_v1', JSON.stringify(payload.camp));
  const game = new Game({ sound });
  game.hero.dead = false;
  change(game);
  saveGame(game);
  return { t: 'UPDATE_HERO', save: Save.load(), camp: game.camp, slot: 1 };
}

function running(options = {}) {
  const room = match([['warrior', 30], ['cleric', 30]], { setup: { t: 'SETUP', activity: 'campaign' }, ...options });
  const [a] = room.players;
  const id = a.session.you;
  const ctx = () => room.game.party.members.get(id);
  const send = (change) => {
    a.session.send(changed(a.payload, change));
    room.play(700);
  };
  return { ...room, a, id, ctx, send };
}

test('UPDATE_HERO: equip, talenti e barra cambiano stat e CP sul server, con le stesse quote di HP e Mana', () => {
  const { ctx, send, players, id } = running();
  const h = ctx().hero;
  const before = { ...h.stats };
  const bar = [...ctx().equippedSkills];
  send((game) => {
    for (const { id: slot } of config.GEAR_SLOTS) game.equipped[slot] = createItem(game, { slot, rarity: 'legendary', level: 30 });
    game.equippedSkills = [bar[1], bar[0], ...bar.slice(2)];
  });
  assert.ok(h.stats.cp > before.cp, 'CP salito');
  assert.ok(h.stats.maxHp > before.maxHp);
  assert.deepEqual(ctx().equippedSkills.slice(0, 2), [bar[1], bar[0]]);
  const ally = players[1].session.view.allies.get(id);
  assert.equal(ally.equipped.weapon.rarity, 'legendary', 'il compagno vede la nuova rarità');
  assert.equal(ally.cp, h.stats.cp);
  assert.equal(players[0].session.view.hero.stats.cp, h.stats.cp, 'la propria HUD legge le stat del server');
  assert.equal(players[0].session.cp, h.stats.cp);
});

test('updateHero conserva le quote di HP e Mana', () => {
  const game = coopGame();
  const h = hero(game, 'h1');
  h.hp = h.stats.maxHp * 0.5;
  h.mana = h.stats.maxMana * 0.25;
  const before = h.stats.maxHp;
  const stronger = makeSave('warrior', 30, { gear: 'legendary' });
  assert.ok(game.updateHero('h1', importHero(stronger, sound)));
  assert.ok(h.stats.maxHp > before);
  assert.ok(Math.abs(h.hp / h.stats.maxHp - 0.5) < 1e-9);
  assert.ok(Math.abs(h.mana / h.stats.maxMana - 0.25) < 1e-9);
});

test('UPDATE_HERO: Reliquia cambiata e potenziata all’Altare, subito sul server', () => {
  const { ctx, a, play } = running();
  let signature = null;
  const equip = changed(a.payload, (game) => {
    game.fragments = 1e6;
    const relic = createRelic(game, RELIC);
    game.inventory.push(relic);
    equipItem(game, relic.uid);
    signature = buildSignature(game, 1);
  });
  a.session.send(equip);
  play(700);
  assert.equal(ctx().equipped.relic?.relicId, RELIC);
  assert.equal(ctx().equipped.relic.grade, 1);
  const upgraded = changed({ save: equip.save, camp: equip.camp }, (game) => {
    assert.ok(upgradeRelic(game, game.equipped.relic.uid));
    assert.notEqual(buildSignature(game, 1), signature, 'il Grado è nella firma');
  });
  a.session.send(upgraded);
  play(700);
  assert.equal(ctx().equipped.relic.grade, 2);
});

test('UPDATE_HERO: il Calore del Falò vale per XP e Oro calcolati dal server, e uno vecchio non lo spegne', () => {
  const { ctx, send, play } = running();
  ctx().warmth = 0;
  Object.assign(ctx().hero, { x: 1440, y: 200 });
  send(() => {});
  const cold = { xp: ctx().hero.stats.xpPct, gold: ctx().hero.stats.goldPct };
  send((game) => { game.warmth = 600; });
  assert.ok(ctx().warmth > 590);
  assert.ok(ctx().hero.stats.xpPct > cold.xp);
  assert.ok(ctx().hero.stats.goldPct > cold.gold);
  send((game) => { game.warmth = 0; });
  play(100);
  assert.ok(ctx().warmth > 590);
});

test('UPDATE_HERO: nessun premio perso o contato due volte', () => {
  const { ctx, a, play } = running();
  const before = a.rewards.reduce((s, r) => s + r.gold, 0);
  ctx().gold += 500;
  a.session.send(changed(a.payload, (game) => { game.gold = 42; }));
  play(700);
  assert.equal(a.rewards.reduce((s, r) => s + r.gold, 0) - before, 500, 'il guadagno parte prima del riallineamento');
  assert.equal(ctx().gold, 42);
  assert.equal(ctx().sent.gold, 42);
});

test('UPDATE_HERO: in Spedizione talenti e barra restano, lo zaino si aggiorna', () => {
  const { ctx, send } = running({ setup: { t: 'SETUP', activity: 'dungeon', expedition: 'crypt' } });
  const bar = [...ctx().equippedSkills];
  const talents = ctx().talents;
  const cp = ctx().hero.stats.cp;
  send((game) => {
    game.equippedSkills = [bar[1], bar[0], ...bar.slice(2)];
    game.talents = talentState('unknown');
    game.equipped.weapon = createItem(game, { slot: 'weapon', rarity: 'legendary', level: 30 });
  });
  assert.deepEqual(ctx().equippedSkills, bar);
  assert.equal(ctx().talents, talents);
  assert.ok(ctx().hero.stats.cp > cp);
});

test('UPDATE_HERO: Level Sync ricalcolato, classe diversa o salvataggio rotto rifiutati', () => {
  const { ctx, send, a, play } = running();
  send((game) => { game.hero.level = 60; });
  assert.equal(ctx().hero.level, 60);
  assert.equal(ctx().syncKey, `${a.session.view.squad.content}|60`);
  const stats = ctx().hero.stats;
  for (const bad of [{ save: null }, makeSave('mage', 80)]) {
    let error = null;
    a.session.send({ t: 'UPDATE_HERO', slot: 1, ...bad });
    play(700, () => { error ||= a.session.error?.code; });
    assert.equal(error, 'bad_hero');
    assert.equal(ctx().hero.stats.maxHp, stats.maxHp);
    a.session.error = null;
  }
});

test('UPDATE_HERO nella stanza: la card cambia e la partita parte con la nuova build', () => {
  const room = match([['warrior', 30], ['cleric', 30]], { setup: { t: 'SETUP', activity: 'campaign' } });
  const { hub, client, run } = room;
  const c = client();
  c.send({ t: 'HELLO_HERO', v: PROTOCOL, action: 'create', ...makeSave('warrior', 30) });
  run(400);
  const { code } = c.last('WELCOME').room;
  c.send(changed(makeSave('warrior', 30), (game) => { game.hero.level = 45; }));
  run(700);
  assert.equal(c.last('ROOM').room.players[0].level, 45);
  assert.ok(c.last('HERO_UPDATED').cp > 0);
  assert.equal([...hub.rooms.get(code).members.values()][0].fields.hero.level, 45);
});

test('Manichino: parser per eroe nello snapshot, Azzera personale, Tipo condiviso', () => {
  const game = coopGame();
  const spot = getZone(game).camp.dummy;
  // Il Leader è lontano: basta l'altro per tenerlo in campo
  Object.assign(hero(game, 'h1'), { x: spot.x + 1200, y: spot.y });
  Object.assign(hero(game, 'h2'), { x: spot.x + 40, y: spot.y });
  step(game, 0.5);
  const dummy = findDummy(game);
  assert.ok(dummy);
  game.party.runAs('h2', () => damageMob(game, dummy, 500, { silent: true }));
  step(game, 0.1);
  assert.ok(member(game, 'h2').meter.total > 0);
  assert.equal(member(game, 'h1').meter.total, 0);

  const view = createView(importHero(makeSave('cleric', 30), sound), { sound });
  view.youId = 'h2';
  view.time = 12;
  const state = buildState(game, member(game, 'h2'));
  applyState(view, state, { seed: game.worldSeed, cards: new Map(), tick: game.tick });
  assert.equal(readMeter(view.meter).total, Math.round(member(game, 'h2').meter.total));
  assert.ok(readMeter(view.meter).dps > 0);
  assert.equal(view.dummyMode, 'normal');

  game.command('h1', 'DUMMY', { action: 'practice' });
  assert.equal(member(game, 'h1').dummyPractice, true);
  assert.equal(member(game, 'h2').dummyPractice, false);
  game.command('h1', 'DUMMY', { action: 'reset' });
  assert.ok(member(game, 'h2').meter.total > 0);
  game.command('h1', 'DUMMY', { action: 'mode', mode: 'boss' });
  assert.equal(member(game, 'h2').meter.total, 0);
  assert.equal(buildState(game, member(game, 'h2')).g.dm, 'boss');
});

test('stazioni in squadra: il server cammina ma non apre finestre né fa parlare gli NPC', () => {
  const game = coopGame();
  const { forge } = getZone(game).camp;
  Object.assign(hero(game, 'h1'), { x: forge.x + 20, y: forge.y });
  const texts = game.floatingTexts.length;
  game.party.runAs('h1', () => {
    orderAt(game, forge.x, forge.y);
    orderAt(game, getZone(game).npcs[0].x, getZone(game).npcs[0].y);
  });
  assert.equal(member(game, 'h1').panel, null);
  assert.equal(game.floatingTexts.length, texts);
});

test('Baule e Forgia dalla stanza: salva solo lo slot attivo, senza spostare l’eroe', () => {
  const payload = makeSave('warrior', 30, { tweak: (game) => { game.gold = 1e6; game.inventory.push(createItem(game, { slot: 'weapon', rarity: 'epic', level: 30 })); } });
  store.set('idle_rpg_save_v1_s2', 'altro slot');
  const profile = new Game({ sound });
  profile.startFromMenu(true);
  const view = createView(importHero(payload, sound), { sound });
  mirror(view, profile);
  const { village } = getZone(view);
  Object.assign(view.hero, { x: village.x + 10, y: village.y });
  const at = { x: profile.hero.x, y: profile.hero.y };
  profile.hero.x = at.x = 1440;
  profile.hero.y = at.y = 200;
  const uid = profile.inventory[0].uid;

  editProfile(profile, view, () => depositItem(profile, uid));
  assert.equal(view.inventory.some((i) => i.uid === uid), false);
  assert.equal(JSON.parse(store.get(STASH_KEY)).items.length, 1);
  editProfile(profile, view, () => forgeItem(profile, 'weapon', 'standard'));
  assert.equal(view.inventory.length, 1);
  assert.equal(view.gold, profile.gold);
  assert.ok(view.toasts.some((t) => t.title.startsWith('Forgiato')));
  const saved = Save.load();
  assert.deepEqual([saved.hero.x, saved.hero.y], [at.x, at.y]);
  assert.equal(saved.gold, profile.gold);
  assert.equal(store.get('idle_rpg_save_v1_s2'), 'altro slot');
  assert.equal(profile.panel, null);
  assert.equal(heroUpdate(profile, 1).save.gold, profile.gold);
});
