// Tre eroi veri nella stessa stanza (server autoritativo e socket), classi miste, in Cripta: skill sovrapposte sopra
// un preavviso nemico. Si scattano le viste di tutti. Lo lancia vfx-catalog.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openStage, sleep } from './skill-stage.mjs';
import { openDuo } from './skill-duo.mjs';

// `casts`: una skill per eroe; `see`: ciò che il server deve aver creato, o la scena non vale
const SCENES = {
  zone: { team: ['warrior', 'mage', 'cleric'], casts: ['warbanner', 'blizzard', 'lightwell'], see: ['banner', 'blizzard', 'well'] },
  scoppi: { team: ['warrior', 'mage', 'cleric'], casts: ['taunt', 'frostnova', 'healwave'], see: ['novaShout', 'novaFrost', 'novaHeal'] },
  pioggia: { team: ['archer', 'mage', 'cleric'], casts: ['endlessrain', 'emberward', 'hereticmark'], see: ['rainMire', 'auraFire', 'brand'] },
  difese: { team: ['warrior', 'archer', 'cleric'], casts: ['ironwall', 'blasttrap', 'aurabarrier'], see: ['auraIron', 'mine', 'ward'], parry: 'steelguard' },
};
const STEPS = [[10, '1-lancio'], [9, '2-picco'], [45, '3-durata']];

async function scene(stage, out, name, port) {
  const { team, casts, see, parry } = SCENES[name];
  const save = (file, data) => { writeFileSync(join(out, `${file}.png`), Buffer.from(data, 'base64')); console.log(`${file}.png`); };
  await openDuo(stage, save, team, async ({ pages, tick, game, heroes }) => {
    const { createMob, scaleToLevel } = await import('../src/game/SpawnSystem.js');
    const { damageHero } = await import('../src/game/HeroSystem.js');
    const { ENEMY_TYPES } = await import('../src/data/config.js');
    const { spawnTelegraph } = await import('../src/game/TelegraphSystem.js');
    Object.assign(game, { nodes: [], packs: [], spawns: [] });
    game.nodeGrid.rebuild([]);
    for (const m of heroes) m.dungeonClears = { crypt: 1 };
    if (!game.startDungeon('crypt')) throw new Error('ingresso rifiutato');
    const [x, y] = [1440, 2150];
    const place = () => heroes.forEach((m, i) => {
      Object.assign(m.hero, { x: x + [-50, -150, 60][i], y: y + [0, 90, 70][i], swingCooldown: 1e9, mana: 1e6, attackTarget: null });
      m.hero.guard = 1e9;
      m.hero.hp = m.hero.stats.maxHp;
    });
    const def = { ...scaleToLevel(Object.values(ENEMY_TYPES)[0], 1), speed: 0, damage: 0 };
    game.mobs = [[30, -40], [90, 10], [-10, 70], [130, 80]].map(([dx, dy]) => Object.assign(createMob(def, { alive: 1, spawn: {} }, x + dx, y + dy), { hp: 7e8, maxHp: 1e9, attackCooldown: 1e9 }));
    game.mobGrid.rebuild(game.mobs);
    for (let i = 0; i < 8; i++) { place(); await tick(10); await sleep(120); }
    Object.assign(spawnTelegraph(game, 'cataclysm', { x: x + 40, y: y + 20, angle: 0.2, time: 2.4, windup: 2.4 }), { time: 2.4, windup: 2.4 });
    await tick(8);
    const cast = (m, i, id) => {
      m.hero.attackTarget = game.mobs[1];
      m.equippedSkills = [id, null, null, null, null];
      m.skillCd[id] = 0;
      game.command(`h${i + 1}`, 'CAST_SKILL', { skillId: id });
    };
    const made = new Set();
    const watch = async (n) => {
      for (let i = 0; i < n; i++) {
        await tick(1);
        for (const o of [...game.areas, ...game.rings]) made.add(o.vfx);
      }
    };
    heroes.forEach((m, i) => cast(m, i, casts[i]));
    for (const [i, [when, label]] of STEPS.entries()) {
      if (parry && i === 1) {
        cast(heroes[0], 0, parry);
        await watch(8);
        game.party.runAs('h1', () => { game.hero.guard = 0; damageHero(game, 100, game.mobs[1]); });
      }
      await watch(when);
      const views = await Promise.all(pages.map((p) => p.shot()));
      views.forEach((data, n) => save(`trio-${name}-${label}-${team[n]}`, data));
    }
    const missing = see.filter((vfx) => !made.has(vfx));
    if (missing.length) throw new Error(`${name}: skill non partite: ${missing}`);
  }, { port });
}

export async function trio(out, names = Object.keys(SCENES)) {
  mkdirSync(out, { recursive: true });
  const stage = await openStage();
  // Una stanza alla volta: porta diversa, stesso Chrome
  try { for (const name of names) await scene(stage, out, name, 8810 + Object.keys(SCENES).indexOf(name)); } finally { await stage.close(); }
}
