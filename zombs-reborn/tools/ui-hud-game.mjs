// Scene dell'HUD in partita per ui-hud-visual.mjs, misure dei riquadri e tempi con l'HUD visibile
import { sleep } from './skill-stage.mjs';
import { click, createRoom } from './ui-hud-shell.mjs';

const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
const { ENEMY_TYPES, DUNGEON_BOSSES } = await import('../src/data/config.js');
const { travelTo } = await import('../src/game/ZoneSystem.js');

// Partita in Solo tenuta ferma: `hold` gira a ogni passo e rimette lo stato della scena
const PREP = `const g = window.__game; const { applyBuff } = await import('/src/game/BuffSystem.js');
  const { createMob, scaleToLevel } = await import('/src/game/SpawnSystem.js');
  const { ENEMY_TYPES, DUNGEON_BOSSES } = await import('/src/data/config.js');
  const { createItem } = await import('/src/game/LootSystem.js'); const { pushItem, pushCurrency } = await import('/src/game/LootFeedSystem.js');
  window.__random(); g.zoneEventsOn = false; g.zoneEvent = null; g.auto.enabled = false; g.gold = 128400; g.fragments = 3260; g.lastBanner = null; g.toasts = [];
  const still = (def, level = 60) => ({ ...scaleToLevel(def, level), speed: 0, damage: 0, slam: undefined, cone: undefined, mortar: undefined, ring: undefined, line: undefined });
  const put = (def, x, y) => Object.assign(createMob(def, { alive: 1, spawn: {} }, x, y), { hp: 1e6, maxHp: 1e6, attackCooldown: 1e9, moveTimer: 1e9, bossTimer: 1e9, addsCalled: true });
  let at = [1440, 1600]; let cast = []; let hold = () => {};
  const go = () => { window.__each = (x) => { x.mobs = [...x.mobs.filter((m) => m.def.dummy), ...cast]; x.packs = []; Object.assign(x.hero, { x: at[0], y: at[1], guard: 1e9, swingCooldown: 9, attackTarget: null, dead: false, hp: x.hero.stats.maxHp, mana: x.hero.stats.maxMana }); hold(x); }; };`;
const LOW = "x.hero.hp = x.hero.stats.maxHp * 0.16; x.hero.mana = 6;";
const COOL = 'g.equippedSkills.forEach((id, i) => { if (id) x.skillCd[id] = [3.4, 0, 7.8, 12.6, 5][i]; }); x.dodgeState.charges = 1; x.dodgeState.recharge = 2;';
const BUFFS = "for (const id of ['chill', 'warcry', 'blessing', 'ironwall', 'frenzy', 'momentum', 'retaliation', 'ferocity', 'focus', 'agility']) applyBuff(x, id, { duration: 9, stacks: 2 });";
const BOSS = "const boss = put({ ...still(ENEMY_TYPES.ratkin), ...DUNGEON_BOSSES.crypt, level: 60, speed: 0, damage: 0 }, 1440, 2060); cast = [boss]; at = [1440, 2230];";
const HOLD_BOSS = "Object.assign(boss, { state: 'chase', hp: 6.2e5, stagger: { value: 62, breaks: 0 }, cast: { interruptible: true, time: 1, windup: 1.4, name: 'Schianto Funebre' } });";

const solo = (state, { tweak, reduced = false, open = false, after = null, steps = 24 } = {}) => async (page) => {
  await page.play('warrior', { level: 60, reduced, tweak: (g) => Object.assign(g, { dungeonClears: { crypt: 1, den: 1, forge: 1 }, discoveredPortals: ['lightshire', 'tundra'], bestiary: { ratkin_king: 1, ash_lord: 1 }, survival: 64, ...tweak }) });
  if (open) await click(page, '#hud [data-action="qtoggle"]');
  await page.run(`${PREP} ${state} go(); g.emitHud();`);
  await page.step(steps);
  if (after) await after(page);
};
// Il banner «Barriera spezzata» ha una scena propria: qui si guarda la barra del Boss
const hush = (page) => page.run("document.getElementById('event-banner')?.classList.remove('show');");
const enter = "const { enterDungeon } = await import('/src/game/DungeonSystem.js'); if (enterDungeon(g, 'crypt') === false) throw new Error('ingresso rifiutato'); g.panel = null;";

// Trio col server vero: la pagina è il Leader, i compagni sono sessioni Node
async function team(page, { activity = 'campaign', zone = null, live = false } = {}, hold = () => {}) {
  const { room, mates } = await createRoom(page, { friends: 2, ready: true, activity, live });
  await click(page, '[data-action="cready"]');
  for (let i = 0; i < 200 && !room.sim; i++) { await page.step(1); await sleep(50); }
  if (!room.sim) throw new Error('la partita non è partita');
  const { game } = room.sim;
  if (activity === 'dungeon' && !game.dungeon && !game.startDungeon('crypt')) throw new Error('ingresso rifiutato');
  if (zone && !game.party.runAs(room.leader, () => travelTo(game, zone))) throw new Error('viaggio rifiutato');
  const heroes = [...game.party.members.values()];
  const timer = setInterval(() => hold(game, heroes), 8);
  timer.unref();
  const settle = async (n) => { for (let i = 0; i < n; i++) { await page.step(3); await sleep(45); } };
  return { room, mates, game, heroes, settle, stop: () => clearInterval(timer) };
}
const still = (def, level = 60) => ({ ...scaleToLevel(def, level), speed: 0, damage: 0 });
const put = (def, x, y, hp = 1e6) => Object.assign(createMob(def, { alive: 1, spawn: {} }, x, y), { hp, maxHp: 1e6, attackCooldown: 1e9, moveTimer: 1e9, bossTimer: 1e9, addsCalled: true });
const stand = (heroes, [x, y]) => heroes.forEach((m, i) => {
  Object.assign(m.hero, { x: x + [-60, 20, 110][i], y: y + [0, 34, 6][i], angle: 0.2, swingCooldown: 9, attackTarget: null, guard: 1e9 });
  if (!m.down) m.hero.hp = m.hero.stats.maxHp * [0.82, 1, 0.46][i];
});
const down = (m, progress, bleed = 21) => { m.hero.hp = 0; m.hero.dead = true; m.down = { bleed, progress, pause: 9, wait: 0, out: false }; };

const trio = (options, setup) => async (page) => {
  let boss = null;
  const act = await team(page, options, (game, heroes) => {
    game.packs = [];
    game.mobs = game.mobs.filter((m) => m.def.dummy);
    if (options.activity === 'dungeon') {
      boss ||= put({ ...still(ENEMY_TYPES.ratkin), ...DUNGEON_BOSSES.crypt, level: 60, speed: 0, damage: 0 }, 1440, 2060, 6e5);
      Object.assign(boss, { state: 'chase', hp: 6.2e5, stagger: { value: 90, breaks: 0 }, targetId: heroes[1].id });
      game.mobs.push(boss);
    }
    game.zoneEvent = null;
    const dummy = options.at === 'dummy' && game.mobs.find((m) => m.def.dummy);
    stand(heroes, dummy ? [dummy.x - 90, dummy.y + 60] : options.activity === 'dungeon' ? [1440, 2230] : options.at ? [1440, 1990] : [1440, 1600]);
    setup?.(game, heroes);
  });
  await act.settle(45);
  return act.stop;
};

export const HUD = {
  'hud-lightshire': solo("at = [1440, 1760]; cast = [put(still(ENEMY_TYPES.wolf, 60), 1620, 1800)];"),
  'hud-manichino': solo("const d = g.mobs.find((m) => m.def.dummy); at = [d.x - 90, d.y + 40]; g.dummyMode = 'boss';"),
  'hud-tracker': solo("g.zoneEventsOn = true; const { offerZoneEvent, eventSpots } = await import('/src/game/ZoneEventSystem.js'); offerZoneEvent(g, eventSpots('lightshire')[0].id); const ev = g.zoneEvent; hold = (x) => { x.zoneEvent = ev; };", { open: true }),
  'hud-tundra': solo('g.hero.x = 1150;', { tweak: { currentZone: 'tundra' } }),
  'hud-cripta-boss': solo(`${enter} ${BOSS} hold = (x) => { ${HOLD_BOSS} x.dungeon.telegraphs = []; x.dungeon.poison = { time: 4, duration: 6 }; };`, { after: hush }),
  'hud-hp-bassi': solo(`hold = (x) => { ${LOW} };`),
  'hud-ricariche': solo(`g.skillAutoCast = [true, false, true, false, false]; hold = (x) => { ${COOL} x.hero.shield = x.hero.stats.maxHp * 0.42; x.hero.shieldTime = 5; x.auto.enabled = false; };`),
  'hud-buff': solo(`hold = (x) => { ${BUFFS} x.hero.shield = x.hero.stats.maxHp * 0.2; x.hero.shieldTime = 5; };`),
  'hud-banner': solo("g.pushBanner('chapter', 'NUOVA REGIONE', 'TUNDRA GLACIALE', 'Livelli 34–46', null, 60000);", { tweak: { currentZone: 'tundra' }, after: () => sleep(700) }),
  'hud-tormento': solo("g.difficulty = 'torment'; hold = (x) => { x.threat[x.currentZone] = 68; x.survival = 100; x.hero.mount = null; };"),
  'hud-bottino': solo("for (const [slot, rarity] of [['weapon', 'legendary'], ['helm', 'epic'], ['ring', 'rare']]) { const it = createItem(g, { slot, rarity, level: 60 }); g.inventory.push(it); pushItem(g, it); } pushCurrency(g, 'gold', 18400); pushCurrency(g, 'fragments', 42); g.pushToast('Taglia completata', 'Strage: riscattala dal tracker', 60000); g.pushToast('Nuova Reliquia', 'Cuore di Brace: +12% danni da fuoco', 60000);"),
  'hud-ridotti': solo(`g.skillAutoCast = [true, false, false, false, false]; hold = (x) => { ${LOW} ${COOL} ${BUFFS} };`, { reduced: true }),
  'hud-trio': trio({}),
  'hud-trio-terra': trio({ activity: 'dungeon' }, (game, heroes) => { if (heroes[1].down) Object.assign(heroes[1].down, { bleed: 21, progress: 0, pause: 9 }); else down(heroes[1], 0); if (heroes[2].down) Object.assign(heroes[2].down, { progress: 0.58, bleed: 12, pause: 9 }); else down(heroes[2], 0.58, 12); }),
  // Il caso più stretto a destra e a sinistra: Tormento, Minaccia, Manichino e due compagni
  'hud-trio-campo': trio({ at: 'dummy' }, (game) => { game.difficulty = 'torment'; game.threat[game.currentZone] = 68; }),
  'hud-trio-io-a-terra': trio({}, (game, heroes) => { if (heroes[0].down) Object.assign(heroes[0].down, { wait: 0, progress: 0 }); else down(heroes[0], 0); }),
};

// Limiti a 1280×720 decisi nel piano: [descrizione, valore, massimo]
export const MEASURE = `const box = (id) => { const el = typeof id === 'string' ? document.querySelector(id) : id; if (!el || el.closest('.hidden') || getComputedStyle(el).display === 'none') return null; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? r : null; };
  const ids = ['hero-panel', 'survival-pill', 'quest-tracker', 'toast-stack', 'side-column', 'threat-hud', 'dummy-panel', 'coop-pill', 'coop-allies', 'coop-revive', 'loot-feed', 'boss-bar', 'dungeon-hud', 'death-note', 'buff-bar', 'action-bar', 'menu-bar'];
  const inside = { 'side-column': ['threat-hud', 'dummy-panel'], 'action-bar': ['buff-bar'] };
  const boxes = ids.map((id) => [id, box('#' + id)]).filter(([, r]) => r); const out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = 0; j < boxes.length; j++) { const [a, p] = boxes[i], [b, q] = boxes[j];
    if (i === j || inside[a]?.includes(b) || inside[b]?.includes(a) || i > j) continue;
    if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(a + '×' + b); }
  for (const [id, r] of boxes) if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(id + ' fuori schermo');
  for (const el of document.querySelectorAll('#hud .panel, #hud .ally-card, #coop-pill')) if (box(el) && !el.matches('.window') && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && !el.querySelector('#buff-bar')) out.push((el.id || el.className) + ' trabocca');
  const limits = []; const lim = (name, value, max) => { if (value !== null && value !== undefined) limits.push([name, Math.round(value * 10) / 10, max]); };
  if (innerHeight === 720) {
    const coop = document.body.classList.contains('coop');
    const bar = box('#action-bar'); const menu = box('#menu-bar');
    lim('barra, larghezza', bar?.width, 656); lim('barra, altezza dal fondo', bar && innerHeight - bar.top, 126); lim('barra sopra i menu', bar && menu && bar.bottom - menu.top, 0);
    lim('minimappa, fondo', box('.minimap-box')?.bottom, 286); lim('colonna sinistra, larghezza', box('#left-column')?.width, 260);
    if (coop) lim('colonna sinistra, fondo', box('#left-column')?.bottom, 502);
    const pill = box('#coop-pill'); lim('pillola, larghezza', pill?.width, 232); lim('pillola, altezza', pill?.height, 32); lim('pillola, inizio', pill && 294 - pill.top, 0);
    const card = box('.ally-card'); lim('card alleato, larghezza', card?.width, 232); lim('card alleato, altezza', card?.height, 74); lim('alleati, fondo', box('#coop-allies')?.bottom, 520);
    lim('barra Boss, larghezza', box('#boss-bar')?.width, 440);
  }
  return { out, limits };`;

const PACK = ['ratkin', 'wolf', 'wolf', 'dune_scorpion', 'shadow_cultist', 'sun_priest', 'rime_elemental', 'obsidian_fury'];
const PLACES = { lightshire: { at: [1440, 1150] }, tundra: { zone: 'tundra', at: [1150, 900] }, cripta: { activity: 'dungeon', at: [1440, 2230] } };

// Trio in movimento contro otto nemici: vita, mana, scudo, ricariche e buff cambiano di continuo
export async function hudTimes(stage, sizes, only) {
  const rows = [];
  for (const [name, place] of Object.entries(PLACES).filter(([id]) => !only || only.includes(id))) {
    const page = await stage.page();
    let pack = null;
    const act = await team(page, { ...place, live: true }, (game, heroes) => {
      pack ||= PACK.map((t, i) => Object.assign(createMob(scaleToLevel(ENEMY_TYPES[t], 20), { spawn: { id: 'x', respawn: 99 }, alive: 8 }, place.at[0] + (i % 4) * 44, place.at[1] - 60 + Math.floor(i / 4) * 50), { hp: 1e12, maxHp: 1e12, state: 'chase' }));
      game.packs = [];
      game.mobs = pack;
      game.zoneEvent = null;
      const t = performance.now() / 1000;
      heroes.forEach((m, i) => {
        Object.assign(m.hero, { guard: 1e9, hp: m.hero.stats.maxHp * (0.6 + 0.38 * Math.sin(t * 2 + i)), shield: m.hero.stats.maxHp * (0.2 + 0.2 * Math.sin(t + i)), shieldTime: 5, mana: m.hero.stats.maxMana * (0.5 + 0.45 * Math.cos(t * 1.7)) });
        if (Math.hypot(m.hero.x - place.at[0], m.hero.y - place.at[1]) > 260) Object.assign(m.hero, { x: place.at[0] + i * 40, y: place.at[1] + 90 });
        m.equippedSkills.forEach((id, s) => { if (id && !(m.skillCd[id] > 0)) m.skillCd[id] = 3 + s; });
      });
    });
    await page.run(`const keys = ['d', 's', 'a', 'w']; let i = 0; setInterval(() => { window.dispatchEvent(new KeyboardEvent('keyup', { key: keys[i % 4] })); i++; window.dispatchEvent(new KeyboardEvent('keydown', { key: keys[i % 4] })); }, 420);`);
    for (const [w, h] of sizes) {
      await page.size(w, h);
      await page.run('window.dispatchEvent(new Event("resize"));');
      await sleep(2200);
      await page.run('window.__frames.length = 0;');
      const from = await page.metrics();
      await sleep(5000);
      const to = await page.metrics();
      const { frames, seen } = await page.run("return { frames: window.__frames, seen: [document.querySelectorAll('.ally-card').length, Boolean(document.querySelector('#bottom-dock').offsetWidth)] };");
      if (seen[0] !== 2 || !seen[1]) throw new Error(`HUD non visibile: ${name}`);
      const work = frames.map((f) => f[1]);
      const gaps = frames.slice(1).map(([t], i) => t - frames[i][0]);
      const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
      const p99 = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.99)];
      const per = (key) => ((to[key] - from[key]) * 1000) / frames.length;
      const row = { luogo: name, altezza: h, fotogrammi: frames.length, lavoro: mean(work), lavoro99: p99(work), intervallo: mean(gaps), intervallo99: p99(gaps), stile: per('RecalcStyleDuration'), layout: per('LayoutDuration'), attivita: per('TaskDuration') };
      for (const k of Object.keys(row)) if (typeof row[k] === 'number') row[k] = Math.round(row[k] * 100) / 100;
      rows.push(row);
      console.log(JSON.stringify(row));
    }
    act.stop();
    for (const m of act.mates) m.close?.();
    await page.run("location.href = 'about:blank'").catch(() => {});
  }
  return rows;
}
