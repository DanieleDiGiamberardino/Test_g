// Differenziazione del gear: nessuna classe veste le sagome di un'altra, e fasce e rarità cambiano la forma, non la tinta
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { MANIFEST, buildSvg } = await import('../src/game/render/art/manifest.js');
const { BOW_SIZES, BOW_TIPS } = await import('../src/game/render/art/heroes/weaponsRanged.js');
const { CLASS_METAL } = await import('../src/game/render/art/heroes/materials.js');
const { itemIcon, SLOT_SVGS } = await import('../src/ui/icons.js');
const { BANDS, SET_LOOKS } = await import('../src/data/gearLooks.js');
const { CLASS_IDS } = await import('../src/data/classes.js');
const { ITEM_SLOTS } = await import('../src/data/config.js');
const { GEAR_SLOTS, RARITY_ORDER } = await import('../src/data/items.js');

// Solo i contorni dei pezzi, senza colori: due disegni che differiscono per tinta danno la stessa impronta
const outlines = (svg) => [...svg.matchAll(/ d="([^"]+)"[^>]* fill="(?:url|#)/g)].map((m) => m[1]).filter((d) => d.length > 24);
// Il viso sotto l'elmo è lo stesso per tutti: non è gear
const FACES = new Set(CLASS_IDS.flatMap((id) => outlines(buildSvg(`hero/${id}/head`))));
const forms = (svg) => new Set(outlines(svg).filter((d) => !FACES.has(d)));
const print = (svg) => svg.replace(/ (?:fill|stroke|stop-color)="[^"]*"/g, '').replace(/<defs>.*?<\/defs>/, '').replace(/<(linear|radial)Gradient.*?<\/\1Gradient>/g, '');
const unique = (list) => new Set(list).size;
const wear = (part, rarity, band, set) => {
  const [r, b, s] = part === 'main' ? ['weapon', 'wband'] : part === 'helm' ? ['helm', 'hband', 'hset'] : ['armor', 'aband', 'aset'];
  return { [r]: rarity, ...(set ? { [s]: set } : { [b]: band }) };
};
const shared = (a, b) => [...a].filter((d) => b.has(d)).length / Math.max(1, Math.min(a.size, b.size));
const couples = CLASS_IDS.flatMap((a, i) => CLASS_IDS.slice(i + 1).map((b) => [a, b]));

test('classi: busto, spallacci, elmo, mantello, arma e mano secondaria non si ripetono, neppure in parte', () => {
  for (const part of ['body', 'pads', 'helm', 'cape', 'main', 'off']) for (const rarity of ['common', 'epic', 'legendary']) for (let band = 0; band < 5; band++) {
    const of = Object.fromEntries(CLASS_IDS.map((id) => [id, forms(buildSvg(`hero/${id}/${part}`, wear(part, rarity, band)))]));
    // Cinture e fibbie restano in comune: conta la maggioranza delle sagome
    for (const [a, b] of couples) assert.ok(shared(of[a], of[b]) < 0.35, `${part} ${rarity}.${band}: ${a} e ${b} condividono ${shared(of[a], of[b]).toFixed(2)}`);
  }
});

test('Set: ognuno dei sette ha quattro elmi, busti, mantelli e spallacci diversi', () => {
  // Il segno del Set sul mantello è voluto uguale: lì deve cambiare il taglio
  for (const set of SET_LOOKS) assert.equal(unique(CLASS_IDS.map((id) => outlines(buildSvg(`hero/${id}/cape`, wear('cape', 'legendary', 4, set)))[0])), 4, `${set} cape`);
  for (const set of SET_LOOKS) for (const part of ['helm', 'pads', 'body']) {
    const list = CLASS_IDS.map((id) => forms(buildSvg(`hero/${id}/${part}`, wear(part, 'legendary', 4, set))));
    for (const [a, b] of couples) assert.ok(shared(list[CLASS_IDS.indexOf(a)], list[CLASS_IDS.indexOf(b)]) < 0.5, `${set} ${part}: ${a} e ${b}`);
  }
});

test('sull’eroe: a parità di colore ogni fascia e ogni rarità ha la sua sagoma', () => {
  for (const id of CLASS_IDS) for (const part of ['body', 'pads', 'helm', 'main']) {
    const at = (rarity, band) => print(buildSvg(`hero/${id}/${part}`, wear(part, rarity, band)));
    for (const rarity of RARITY_ORDER) assert.equal(unique(BANDS.map((_, band) => at(rarity, band))), 5, `${id}/${part} ${rarity}: fasce`);
    for (let band = 0; band < 5; band++) assert.equal(unique(RARITY_ORDER.map((rarity) => at(rarity, band))), 5, `${id}/${part} fascia ${band}: rarità`);
  }
  // Scudo, tomo e faretra seguono la fascia dell'armatura
  for (const id of ['warrior', 'archer', 'cleric']) assert.equal(unique(BANDS.map((_, band) => print(buildSvg(`hero/${id}/off`, wear('off', 'rare', band))))), 5, id);
});

test('icone: anche in bianco e nero le 25 caselle di ogni griglia sono 25 forme', () => {
  for (const id of CLASS_IDS) for (const { id: slot } of GEAR_SLOTS) {
    const grid = RARITY_ORDER.flatMap((rarity) => BANDS.map((b) => print(itemIcon({ slot, rarity, level: b.min }, id)).replace(/<circle[^>]*r="30"[^>]*>/, '')));
    assert.equal(unique(grid), 25, `${id} ${slot}`);
  }
  for (const slot of ['weapon', 'helm', 'armor', 'pants', 'boots']) for (const b of BANDS) {
    assert.equal(unique(CLASS_IDS.map((id) => print(itemIcon({ slot, rarity: 'rare', level: b.min }, id)))), 4, `${slot} ${b.name}`);
  }
});

test('slot vuoti: ogni slot ha la sua icona generica', () => {
  for (const { id } of ITEM_SLOTS) assert.match(SLOT_SVGS[id], /^<svg class="art"/, id);
});

test('metalli: dal Ferro in su ogni classe ha i suoi', () => {
  for (let band = 1; band < 5; band++) assert.equal(unique(CLASS_IDS.map((id) => CLASS_METAL[id][band][1])), 4, `fascia ${band}`);
});

test('arco: la corda si aggancia dentro il disegno, per ogni rarità', () => {
  BOW_TIPS.forEach(([x, y], r) => {
    const [w, h] = BOW_SIZES[r];
    assert.ok(15 + x > 0 && 15 + x < w && y < h / 2, RARITY_ORDER[r]);
    assert.deepEqual(MANIFEST['hero/archer/main'].size({ weapon: RARITY_ORDER[r] }), BOW_SIZES[r]);
  });
});

test('regole dei disegni nuovi: niente caso, sfocature o rosso dei telegraph; file corti', () => {
  const root = new URL('../src/', import.meta.url);
  const files = [...fs.readdirSync(new URL('game/render/art/heroes/', root)).map((f) => `game/render/art/heroes/${f}`), ...['legwear', 'gear', 'gearKit', 'itemIcon'].map((f) => `ui/icons/${f}.js`)];
  for (const file of files) {
    const code = fs.readFileSync(new URL(file, root), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(code, /Math\.random|shadowBlur|#ef4444/i, file);
    assert.ok(code.split('\n').length < 350, file);
  }
});
