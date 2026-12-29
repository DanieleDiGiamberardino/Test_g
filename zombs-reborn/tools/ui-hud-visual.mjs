// Interfaccia dal gioco vero, a orologio fermo, a 1280×720 e 1920×1080. Non serve la build.
//   node tools/ui-hud-visual.mjs <cartella> scatta [shell|hud|e2|<scena>,…]   per l'HUD scrive anche misure.json
//   node tools/ui-hud-visual.mjs <cartella> confronta <prima> <dopo> [shell|<scena>,…]   tavole affiancate
//   node tools/ui-hud-visual.mjs <cartella> differenze <prima> <dopo>                    pixel diversi (finestre di E2)
//   node tools/ui-hud-visual.mjs <cartella> tempi [shell|hud] [luogo,…]                    Titolo e Creazione, o Trio in partita, a orologio vero: da solo
//   node tools/ui-hud-visual.mjs <cartella> tempi modali                                 Scheda, tooltip e Mappa aperti: da solo
//   node tools/ui-hud-visual.mjs <cartella> trascina                                     trascinamenti veri col mouse
//   node tools/ui-hud-visual.mjs <cartella> rete                                         nessuna richiesta esterna, font del progetto
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { errors, openStage, sleep } from './skill-stage.mjs';
import { diffFolders } from './visual-slice-lib.mjs';
import { SHELL, closeServer } from './ui-hud-shell.mjs';
import { MODALS, E2_MEASURE } from './ui-hud-modals.mjs';
import { MODALS_COOP, dragCheck, modalTimes } from './ui-hud-modals-live.mjs';
import { HUD, MEASURE, hudTimes } from './ui-hud-game.mjs';

const [OUT, MODE = 'scatta', ...ARGS] = process.argv.slice(2);
if (!OUT || !['scatta', 'confronta', 'differenze', 'rete', 'tempi', 'trascina'].includes(MODE)) throw new Error('uso: ui-hud-visual.mjs <cartella> scatta|confronta|differenze|rete|tempi|trascina …');
mkdirSync(OUT, { recursive: true });
const SIZES = [[1280, 720], [1920, 1080]];
const E2 = { ...MODALS, ...MODALS_COOP };
// Finestre del secondo gruppo di E2 (Campo, Diario, Mappa, Spedizioni): le altre sono il primo
const WORLD = /^e2-(falo|forgia|bacheca|altare|stalla|mappa|mondo|spedizion|diario|taglie|bestiario|riepilogo|sconfitta|ridotti-(mappa|altare|riepilogo)|coop-(mondo|riepilogo))/;
const part = (world) => Object.fromEntries(Object.entries(E2).filter(([k]) => WORLD.test(k) === world));
const GROUPS = { shell: SHELL, hud: HUD, e2: E2, e2a: part(false), e2b: part(true) };
const ALL = { ...SHELL, ...HUD, ...E2 };
const pick = (list) => (list ? list.split(',').flatMap((k) => (GROUPS[k] ? Object.keys(GROUPS[k]) : [k])) : Object.keys(ALL));

// Ciò che esce dallo schermo o scorre senza volerlo nelle schermate della Shell
const FIT = `const out = []; const root = [...document.querySelectorAll('#lobby-overlay, #coop-overlay')].find((el) => !el.classList.contains('hidden')); if (!root) return out;
  const box = root.firstElementChild; if (box.scrollHeight > box.clientHeight + 1) out.push('scorre di ' + (box.scrollHeight - box.clientHeight));
  for (const el of root.querySelectorAll('button, input, strong, canvas, li')) { const r = el.getBoundingClientRect(); if (r.width && (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)) out.push((el.id || el.className || el.tagName) + ' fuori'); }
  for (const el of root.querySelectorAll('.hero-slab, .create-slab, .hero-card')) if (el.scrollHeight > el.clientHeight + 1) out.push(el.className + ' trabocca di ' + (el.scrollHeight - el.clientHeight));
  for (const el of root.querySelectorAll('button, strong')) if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') out.push('tagliato: ' + el.textContent.trim().slice(0, 30));
  return out;`;

// Solo ciò che non va, più i valori peggiori di ogni limite
function reportMeasures(measures) {
  writeFileSync(join(OUT, 'misure.json'), JSON.stringify(measures, null, 1));
  const worst = {};
  for (const { scena, altezza, out, limits } of measures) {
    if (out.length) console.log(`  ! ${scena} ${altezza}: ${out.join(' · ')}`);
    for (const [name, value, max] of limits) if (!worst[name] || value > worst[name].value) worst[name] = { value, max, scena };
  }
  for (const [name, { value, max, scena }] of Object.entries(worst)) console.log(`  ${value > max ? 'OLTRE' : 'ok'} ${name}: ${value} ≤ ${max} (${scena})`);
}

async function shoot(stage) {
  const jobs = pick(ARGS[0]);
  const measures = [];
  await Promise.all(Array.from({ length: Math.min(5, jobs.length) }, async () => {
    while (jobs.length) {
      const name = jobs.shift();
      const page = await stage.page();
      try {
        const stop = await ALL[name](page);
        for (const [w, h] of SIZES) {
          await page.size(w, h);
          await page.run('window.dispatchEvent(new Event("resize")); await Promise.all([...document.fonts].map((f) => f.load())); await document.fonts.ready;');
          await page.step(8);
          await sleep(250);
          await page.step(8);
          const fit = name in SHELL ? await page.run(FIT) : [];
          if (fit.length) console.log(`  ! ${name} ${h}: ${[...new Set(fit)].join(' · ')}`);
          if (name in HUD) measures.push({ scena: name, altezza: h, ...await page.run(MEASURE) });
          if (name in E2) measures.push({ scena: name, altezza: h, ...await page.run(E2_MEASURE) });
          writeFileSync(join(OUT, `${name}-${h}.png`), Buffer.from(await page.shot(), 'base64'));
        }
        if (typeof stop === 'function') stop();
        console.log(name);
      } catch (error) { errors.push(`${name}: ${error.message}`); }
      await page.close();
    }
  }));
  if (measures.length) reportMeasures(measures);
}

async function compare(stage, [before, after, only]) {
  const page = await stage.page();
  const read = (dir, file) => readFileSync(join(dir, file)).toString('base64');
  for (const name of pick(only || 'shell')) for (const [, h] of SIZES) {
    const file = `${name}-${h}.png`;
    if (!existsSync(join(before, file)) || !existsSync(join(after, file))) continue;
    writeFileSync(join(OUT, `confronto-${file}`), Buffer.from(await page.contact(`${name} · ${h}p`, [['prima', read(before, file)], ['dopo', read(after, file)]], { cols: 2, width: 940, ratio: 9 / 16 }), 'base64'));
  }
}

async function network(stage) {
  const page = await stage.page();
  await page.load('warrior');
  const r = await page.run(`await document.fonts.ready; const urls = performance.getEntriesByType('resource').map((e) => e.name);
    return { fuori: urls.filter((u) => !u.startsWith(location.origin) && !u.startsWith('data:') && !u.startsWith('blob:')), font: [...document.fonts].map((f) => f.family + ' ' + f.weight + ' ' + f.status), link: [...document.querySelectorAll('link')].map((l) => l.href).filter((u) => !u.startsWith(location.origin)) };`);
  console.log(JSON.stringify(r, null, 1));
  if (r.fuori.length || r.link.length) errors.push('richieste esterne');
}

// Lavoro e intervallo dei fotogrammi nella Pre-Home, a riposo
async function times(stage) {
  for (const [w, h] of SIZES) {
    const page = await stage.page();
    await page.size(w, h);
    await page.load('warrior', { live: true });
    for (const view of ['titolo', 'creazione']) {
      if (view === 'creazione') await page.run("document.querySelector('[data-action=\"lnew\"]').click();");
      await sleep(2000);
      await page.run('window.__frames.length = 0;');
      await sleep(4000);
      const r = await page.run(`const f = window.__frames; const gaps = f.slice(1).map((x, i) => x[0] - f[i][0]).sort((a, b) => a - b); const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
        return { fotogrammi: f.length, lavoro: +mean(f.map((x) => x[1])).toFixed(2), intervallo: +mean(gaps).toFixed(1), p99: +gaps[Math.floor(gaps.length * 0.99)].toFixed(1) };`);
      console.log(view, h, JSON.stringify(r));
    }
    await page.run("location.href = 'about:blank'").catch(() => {});
  }
}

const stage = await openStage(MODE === 'tempi' ? { flags: ['--window-size=1280,720'] } : MODE === 'rete' ? { flags: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1'] } : {});
try {
  if (MODE === 'scatta') await shoot(stage);
  else if (MODE === 'confronta') await compare(stage, ARGS);
  else if (MODE === 'differenze') await diffFolders(stage, ...ARGS, { readdirSync, readFileSync, join });
  else if (MODE === 'trascina') await dragCheck(stage);
  else if (MODE === 'tempi' && ARGS[0] === 'modali') writeFileSync(join(OUT, 'tempi-modali.json'), JSON.stringify(await modalTimes(stage, SIZES), null, 1));
  else if (MODE === 'tempi') { if (ARGS[0] === 'hud') writeFileSync(join(OUT, 'tempi-hud.json'), JSON.stringify(await hudTimes(stage, SIZES, ARGS[1]?.split(',')), null, 1)); else await times(stage); }
  else await network(stage);
} catch (error) { errors.push(error.stack || String(error)); }
await closeServer();
await stage.close();
console.log('errori:', errors.length ? errors : 'nessuno');
process.exit(errors.length ? 1 : 0);
