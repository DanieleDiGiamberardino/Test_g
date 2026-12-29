// Schermate vere dove compaiono icone e anteprime del gear, 1280×720: node tools/gear-ui.mjs <cartella>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { errors, openStage, sleep } from './skill-stage.mjs';

const OUT = process.argv[2];
if (!OUT) throw new Error('uso: gear-ui.mjs <cartella>');
mkdirSync(OUT, { recursive: true });

// Zaino con ogni slot, fascia e rarità, tre Set e un Potere; un pezzo di Set nel Baule
const FILL = `const g = window.__game; const { createItem } = await import('/src/game/LootSystem.js'); const { powersFor } = await import('/src/data/legendaryPowers.js');
  const R = ['common', 'uncommon', 'rare', 'epic', 'legendary'], L = [5, 14, 30, 45, 60], S = ['weapon', 'helm', 'armor', 'pants', 'boots', 'ring'];
  g.zoneEventsOn = false; g.zoneEvent = null; g.auto.enabled = false; g.gold = 90000; g.fragments = 4000;
  const cls = g.hero.classId, power = powersFor(cls);
  const make = (slot, r, level, setId) => { const item = createItem(g, { slot, rarity: R[r], level, ...(setId ? { setId } : {}) }); if (slot === 'weapon') item.classId = cls; return item; };
  g.inventory.length = 0;
  for (let i = 0; i < 24; i++) g.inventory.push(make(S[i % 6], (i + Math.floor(i / 6)) % 5, L[(i * 2 + Math.floor(i / 6)) % 5]));
  for (const [i, id] of ['void', 'eclipse', 'ashen'].entries()) g.inventory.push(make(S[i + 1], 4, 60, id));
  Object.assign(g.inventory[4], { ...make('weapon', 4, 60), uid: g.inventory[4].uid, classId: cls, power: power[0].id });
  Object.assign(g.inventory[5], { ...make('ring', 4, 60), uid: g.inventory[5].uid, classId: cls, power: power[1].id });
  for (const slot of S) g.equipped[slot] = make(slot, 4, 60, ['helm', 'armor'].includes(slot) ? 'void' : null);
  Object.assign(g.equipped.weapon, { classId: cls, power: power[2].id });
  Object.assign(g.enhance, { weapon: 8, helm: 5, armor: 8 });`;

async function shots(stage, classId) {
  const page = await stage.page();
  const save = async (name) => { writeFileSync(join(OUT, `ui-${classId}-${name}.png`), Buffer.from(await page.shot(), 'base64')); console.log(`${classId} ${name}`); };
  const click = async (selector, wait = 500) => {
    if (!await page.run(`const b = document.querySelector(${JSON.stringify(selector)}); b?.click(); return Boolean(b);`)) throw new Error(`manca ${selector}`);
    await sleep(wait);
  };
  const open = async (panel) => { await page.run(`window.__game.panel = '${panel}'; window.__game.emitHud?.();`); await sleep(700); };
  await page.play(classId, { level: 60, live: true });
  await page.run(FILL);
  await sleep(1200);
  await open('role');
  await save('zaino');
  await page.run(`const g = window.__game; document.querySelector('[data-action="select"][data-arg="' + g.inventory[4].uid + '"]').click();`);
  await sleep(500);
  await save('potere');
  if (await page.run("return Boolean(window.__game.overlay);")) await page.run('window.__game.setOverlay(null);');
  await click('[data-action="tab"][data-arg="enhance"]').catch((e) => errors.push(e.message));
  await save('enhance');
  await click('[data-action="tab"][data-arg="gear"]');
  await click('[data-action="wopen"]');
  for (const slot of ['weapon', 'helm', 'armor']) {
    await click(`[data-action="wslot"][data-arg="${slot}"]`);
    // Le miniature non possedute sono spente dal CSS: per il controllo si guardano a colori
    await page.run("document.querySelectorAll('.look').forEach((b) => b.classList.remove('locked')); document.querySelectorAll('.look').forEach((b) => { b.disabled = false; });");
    await sleep(200);
    await save(`guardaroba-${slot}`);
  }
  for (const id of ['forge', 'altar', 'stash']) {
    await page.run(`const g = window.__game; g.panel = null; `);
    if (id === 'stash') await page.run(`const { depositItem } = await import('/src/game/StashSystem.js'); const g = window.__game; for (const i of g.inventory.slice(5, 14)) depositItem?.(g, i.uid);`);
    else await page.run(`window.__game.campTab = '${id}';`);
    await open(id === 'stash' ? 'stash' : 'camp');
    await page.run("document.querySelector('.camp-body')?.scrollBy(0, 230);");
    await sleep(150);
    await save(id);
  }
  await open('dungeon');
  await save('spedizioni');
  await page.run(`const g = window.__game; g.panel = null; g.summarySeq += 1; const drops = [...g.inventory].slice(0, 9).map((item) => ({ item, gold: 0, fragments: 0, salvaged: false, upgrade: item.rarity === 'legendary' }));
    g.dungeonSummary = { seq: g.summarySeq, won: true, id: 'crypt', name: 'Cripta del Sapiente', mastery: true, stats: { time: 100, ratio: 0.9, perfectDodges: 2, parries: 3, breaks: 1, interrupts: 1, avoided: 900 }, totals: { gold: 900, fragments: 40, xp: 3000, sigils: 0 }, drops, cause: null };`);
  await sleep(700);
  await save('riepilogo');
  await page.run(`const g = window.__game; g.dungeonSummary = null; g.mobs = []; const list = g.inventory.slice(0, 5).concat(g.inventory.at(-1)).map((item, i) => ({ x: g.hero.x - 150 + i * 60, y: g.hero.y + 90, item: { ...item, rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary', 'legendary'][i], setId: i === 5 ? 'void' : null }, color: ['#cbd5e1', '#4ade80', '#38bdf8', '#c084fc', '#f59e0b', '#f59e0b'][i], life: 60, uid: 'd' + i }));
    window.__each = (game) => { game.dungeonSummary = null; game.mobs = []; game.drops = list; };`);
  await sleep(900);
  await save('drop');
}

const stage = await openStage();
try { await Promise.all(['warrior', 'mage'].map((id) => shots(stage, id))); } catch (error) { errors.push(error.stack || String(error)); }
await stage.close();
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length ? 1 : 0);
