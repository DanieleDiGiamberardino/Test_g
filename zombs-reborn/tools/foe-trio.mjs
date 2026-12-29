// Boss, Élite e nemici visti da tre giocatori nella stessa stanza (server autoritativo e socket veri), con i preavvisi rossi
// sotto. `stati-*`: i cinque stati di un Boss imposti sul server e fotografati dalla vista di un compagno. Lo lancia foe-visual.mjs
import { openStage, sleep } from './skill-stage.mjs';
import { openDuo } from './skill-duo.mjs';

const TEAM = ['warrior', 'mage', 'archer'];
const CLEARS = Object.fromEntries(['crypt', 'den', 'forge', 'ossuary', 'citadel', 'bastion', 'vault', 'furnace', 'spire'].map((id) => [id, 1]));
const BROKEN = { broken: 3, stun: 3 };
const SCENES = {
  cripta: { dungeon: 'crypt', at: [1440, 2130], pack: ['ratkin', 'wolf', 'shadow_cultist'], elites: ['bone_guardian', 'wolf'], boss: { cast: true } },
  trono: { dungeon: 'throne', at: [1440, 2130], pack: ['obsidian_fury', 'shadow_cultist', 'wolf'], elites: ['basalt_golem', 'obsidian_fury'], boss: { hp: 0.25 } },
  tundra: { zone: 'tundra', at: [1500, 800], boss: 'frost_dragon', pack: ['rime_elemental', 'rime_elemental'], elites: ['frost_brute', 'rime_elemental'] },
  'stati-trono': { dungeon: 'throne', at: [1440, 2130], states: true },
  'stati-trono-ridotti': { dungeon: 'throne', at: [1440, 2130], states: true, reduced: true },
  'stati-ossa': { dungeon: 'ossuary', at: [1440, 2130], states: true },
  'stati-fucina': { dungeon: 'forge', at: [1440, 2130], states: true },
};
const STATES = [['riposo', {}], ['lancio', { cast: true }], ['rotto', BROKEN], ['50', { hp: 0.45 }], ['30', { hp: 0.2 }]];

async function scene(stage, write, name, port) {
  const s = SCENES[name];
  const tweak = (g) => Object.assign(g, { dungeonClears: { ...CLEARS }, discoveredPortals: ['lightshire', 'valscura', 'deserto', 'tundra', 'ossidiana'], bestiary: { ratkin_king: 1, ash_lord: 1 } });
  await openDuo(stage, write, TEAM, async ({ pages, tick, game, heroes }) => {
    const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
    const { makeElite } = await import('../src/game/EliteSystem.js');
    const { spawnTelegraph } = await import('../src/game/TelegraphSystem.js');
    const { travelTo } = await import('../src/game/ZoneSystem.js');
    const { ENEMY_TYPES, DUNGEON_BOSSES } = await import('../src/data/config.js');
    if (s.dungeon) { if (!game.startDungeon(s.dungeon)) throw new Error('ingresso rifiutato'); }
    else if (!game.party.runAs('h1', () => travelTo(game, s.zone))) throw new Error('viaggio rifiutato');
    Object.assign(game, { nodes: [], packs: [], spawns: [], zoneEventsOn: false });
    game.nodeGrid.rebuild([]);
    const [x, y] = s.at;
    const still = (def) => ({ ...scaleToLevel(def, 1), level: 60, speed: 0, damage: 0, slam: undefined, cone: undefined, mortar: undefined, ring: undefined, line: undefined });
    const put = (def, dx, dy, extra = {}) => Object.assign(createMob(def, { alive: 1, spawn: {} }, x + dx, y + dy), { hp: 1e6, maxHp: 1e6, attackCooldown: 1e9, moveTimer: 1e9, bossTimer: 1e9, addsCalled: true, ...extra });
    const bossDef = still(s.dungeon ? { ...ENEMY_TYPES.ratkin, ...DUNGEON_BOSSES[s.dungeon], level: 1 } : ENEMY_TYPES[s.boss]);
    const boss = put(bossDef, s.states ? 60 : 30, s.states ? 10 : 5);
    const elites = (s.elites || []).map((id, i) => put(makeElite(still(ENEMY_TYPES[id]), [['armored', 'vampiric'], ['swift', 'explosive']][i], {}), [-230, 255][i], [10, 0][i], { hp: 7e5 }));
    game.mobs = [boss, ...elites, ...(s.pack || []).map((id, i) => put(still(ENEMY_TYPES[id]), [-120, 170, -300][i], [75, 100, 110][i], { hp: [1e6, 4e5, 8e5][i] }))];
    const cast = [...game.mobs];
    let state = s.states ? {} : typeof s.boss === 'object' ? s.boss : {};
    const hold = async (n) => {
      for (let i = 0; i < n; i++) {
        heroes.forEach((m, j) => { Object.assign(m.hero, { x: x + [-60, 20, 110][j], y: y + [95, 125, 100][j], angle: -1.4, swingCooldown: 1e9, attackTarget: null, guard: 1e9 }); m.hero.hp = m.hero.stats.maxHp; });
        // Le ondate della sala restano fuori dallo scatto
        game.mobs = [...cast];
        Object.assign(boss, { hp: 1e6 * (state.hp || 1), broken: state.broken || 0, stun: state.stun || 0, state: 'chase', angle: state.cast ? 0.3 : 0.4, cast: state.cast ? { interruptible: true, time: 1, windup: 1.4 } : null });
        await tick(1);
      }
    };
    for (let i = 0; i < 10; i++) { await hold(10); await sleep(150); }
    if (s.states) {
      for (const [label, next] of STATES) {
        state = next;
        await hold(45);
        write(`${name}-${label}`, await pages[1].shot({ x: 500, y: 40, width: 360, height: 330 }));
      }
      return;
    }
    // Preavvisi veri: sotto il Boss e sotto un Élite
    if (game.dungeon) {
      for (const [key, m] of [['slam', boss], ['cataclysm', elites[0]]]) Object.assign(spawnTelegraph(game, key, { x: m.x, y: m.y + 20, angle: 0.3, time: 2.4, windup: 2.4 }), { time: 2.4, windup: 2.4 });
    } else {
      const mark = (m, radius) => { m.telegraph = { shape: 'circle', x: m.x, y: m.y + 25, radius, time: 1.8, windup: 2.4, mult: 0, harmless: true }; };
      mark(boss, 150);
      mark(elites[0], 95);
    }
    await hold(45);
    const views = await Promise.all(pages.map((p) => p.shot()));
    views.forEach((data, i) => write(`trio-${name}-${TEAM[i]}`, data));
  }, { port, options: { tweak, reduced: s.reduced, level: 80 } });
}

export const TRIO = Object.keys(SCENES);
export async function trio(write, names = TRIO) {
  const stage = await openStage();
  const jobs = [...names];
  // Stanze indipendenti, una porta ciascuna: tre alla volta
  const worker = async () => { while (jobs.length) { const name = jobs.shift(); await scene(stage, write, name, 8830 + TRIO.indexOf(name)); } };
  try { await Promise.all([worker(), worker(), worker()]); } finally { await stage.close(); }
}
