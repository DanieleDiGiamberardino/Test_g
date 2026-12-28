// Blocco Visivo C2: le 13 firme e le 7 skill di C1 sono approvate. Qui se ne fissa ogni tratto (chiamate, stili,
// opacità) in tutte le fasi: un ritocco ai pennelli condivisi che le cambia si vede subito.
// `UPDATE_VFX=1` rigenera la fixture: solo se il cambio di una firma è voluto
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import './helpers3b.js';

const { drawAirVfx, drawGroundVfx } = await import('../src/game/render/SkillVfxRenderer.js');
const { drawProjectiles } = await import('../src/game/render/ProjectileRenderer.js');
const { drawCharge } = await import('../src/game/render/vfx/windup.js');
const { archetype } = await import('../src/game/render/vfx/registry.js');
const { SKILL_BY_ID } = await import('../src/data/config.js');
const { VFX_LIFE, SUPPORT_VFX } = await import('../src/data/vfx.js');
const { setSetting } = await import('../src/core/Settings.js');

const FILE = new URL('./fixtures/vfx-golden.json', import.meta.url);
const UPDATE = process.env.UPDATE_VFX === '1';

afterEach(() => { delete globalThis.document; setSetting('reducedFx', false); setSetting('allyFx', 'reduced'); });

// Aloni finti: al posto del canvas resta il colore
function withCanvas() {
  globalThis.document = {
    createElement: () => {
      const canvas = {};
      canvas.getContext = () => ({ createRadialGradient: () => ({ addColorStop: (_, c) => { canvas.tint ||= c.slice(0, 7); } }), fillRect() {} });
      return canvas;
    },
  };
}

const plain = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v?.tint ?? (typeof v === 'object' ? 'obj' : v));
function recorder() {
  const [log, saved] = [[], []];
  let state = { globalAlpha: 1, globalCompositeOperation: 'source-over' };
  const ctx = new Proxy({}, {
    get: (_, key) => (key in state ? state[key] : (...args) => {
      log.push([key, ...args.map(plain)]);
      if (key === 'save') saved.push({ ...state });
      else if (key === 'restore') state = saved.pop();
      return key === 'createLinearGradient' ? { addColorStop: (...stop) => log.push(['stop', ...stop]) } : undefined;
    }),
    set: (_, key, value) => { state[key] = value; log.push([`=${key}`, plain(value)]); return true; },
  });
  return { ctx, log };
}

const AGES = [0.02, 0.12, 0.3, 0.55, 0.85];
const at = { x: 412, y: 296 };
const RINGS = ['sky', 'glacial', 'ionstorm', 'bastion', 'pierced', 'huntnet', 'deluge', 'judgement', 'verdict', 'miracle', 'blessed', 'lightbanner', 'novaFire'];
const SLASHES = ['slash', 'carnage', 'cavalry', 'deadshot'];
const MARKS = ['sky', 'glacial', 'ionstorm', 'bastion', 'huntnet', 'deluge', 'judgement', 'verdict'];

// Ogni scena: una fase della skill, con ciò che la simulazione lascia in partita
function scenes() {
  const out = {};
  const add = (name, make) => { out[name] = AGES.map(make); };
  const life = (vfx, k, max = VFX_LIFE[vfx]) => ({ vfx, theme: vfx, life: max * (1 - k), maxLife: max });
  for (const vfx of RINGS) add(`${vfx} anello`, (k) => ({ rings: [{ ...at, radius: 130, color: '#fb923c', ...life(vfx, k) }] }));
  for (const vfx of SLASHES) {
    for (const arc of [1, Math.PI * 2]) add(`${vfx} fendente ${arc.toFixed(0)}`, (k) => ({ slashes: [{ ...at, radius: 150, angle: 0.7, arc, color: '#fbbf24', ...life(vfx, k) }] }));
  }
  for (const vfx of MARKS) add(`${vfx} residuo`, (k) => ({ impacts: [{ ...at, radius: 130, weight: 3, ...life(vfx, k, 3) }, { ...at, radius: 130, weight: 3, ...life(vfx, k, 3) }] }));
  for (const vfx of Object.keys(VFX_LIFE)) {
    const art = archetype(vfx);
    if (!RINGS.includes(vfx) && !SLASHES.includes(vfx) && vfx !== 'rainFire') continue;
    if (art?.wait || art?.fall || ['sky', 'judgement', 'verdict', 'bastion'].includes(vfx)) {
      add(`${vfx} attesa`, (k) => ({ areas: [{ ...at, radius: 130, color: '#fb923c', vfx, windup: 0.9, duration: 0.1, interval: 0.1, time: 0.1 + 0.9 * (1 - k) }] }));
    }
    if (art?.field) add(`${vfx} zona`, (k) => ({ areas: [{ ...at, radius: 130, color: '#86efac', vfx, style: 'banner', duration: 5, interval: 0.5, time: 5 * (1 - k) }] }));
  }
  add('consecrate zona', (k) => ({ areas: [{ ...at, radius: 168, style: 'consecrate', duration: 6, interval: 0.5, time: 6 * (1 - k) }] }));
  add('boltFire volo', (k) => ({ projectiles: [{ ...at, x: 412 + k * 300, angle: 0.4, size: 12, color: '#fb923c', style: 'fire', vfx: 'boltFire' }] }));
  add('deadshot volo', (k) => ({ projectiles: [{ ...at, x: 412 + k * 300, angle: 0.4, size: 12, color: '#fbbf24', style: 'arrow', vfx: 'deadshot' }] }));
  add('knight volo', (k) => ({ projectiles: [-34, 0, 34].map((y) => ({ x: 412 + k * 300, y: 296 + y, angle: k > 0.5 ? 2.8 : 0.4, size: 20, color: '#60a5fa', style: 'knight', vfx: 'knight' })) }));
  return out;
}

function paint(scene, { reduced = false, ally = false } = {}) {
  const { ctx, log } = recorder();
  const mark = (list = []) => (ally ? list.map((o) => ({ ...o, ally: true })) : list);
  const game = Object.fromEntries(['rings', 'slashes', 'areas', 'impacts', 'projectiles', 'lightnings'].map((k) => [k, mark(scene[k])]));
  setSetting('reducedFx', reduced);
  drawGroundVfx(ctx, game, 1.3, reduced);
  drawProjectiles(ctx, game, 1.3);
  drawAirVfx(ctx, game, 1.3, reduced);
  return log;
}

function prints() {
  const out = {};
  const seal = (name, logs) => {
    const calls = logs.reduce((n, l) => n + l.length, 0);
    out[name] = `${calls}:${createHash('sha1').update(JSON.stringify(logs)).digest('hex').slice(0, 16)}`;
  };
  for (const [name, list] of Object.entries(scenes())) {
    for (const [mode, view] of [['proprio', {}], ['alleato', { ally: true }], ['ridotto', { reduced: true }]]) seal(`${name} · ${mode}`, list.map((s) => paint(s, view)));
  }
  seal('deadshot carica', AGES.map((k) => {
    const { ctx, log } = recorder();
    drawCharge(ctx, { ...at, radius: 18, angle: 0.4, charge: { id: 'deadshot', time: 1 - k, windup: 1 } });
    return log;
  }));
  return out;
}

test('firme e skill di C1: ogni tratto identico a quello approvato', () => {
  withCanvas();
  const now = prints();
  if (UPDATE) fs.writeFileSync(FILE, `${JSON.stringify(now, null, 1)}\n`);
  const golden = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const changed = Object.keys({ ...golden, ...now }).filter((k) => golden[k] !== now[k]);
  assert.deepEqual(changed, [], 'disegni cambiati');
  // Una scena vuota non proverebbe nulla
  for (const [name, print] of Object.entries(now)) assert.ok(Number(print.split(':')[0]) > 0, name);
});

test('la fixture copre tutte le 13 firme e le 7 skill di C1', () => {
  const names = Object.keys(JSON.parse(fs.readFileSync(FILE, 'utf8')));
  const signatures = ['carnagestrike', 'unbreakable', 'chargeorder', 'meteor', 'glacialshatter', 'iontempest', 'deadshot', 'hunternet', 'steeldeluge', 'heavenjudgement', 'divineverdict', 'miracle', 'lightbanner'];
  const pilots = ['cleave', 'ragingrend', 'coordinated', 'fireball', 'combustionburst', 'rain'];
  for (const id of [...signatures, ...pilots]) {
    const { vfx, hitVfx, touch } = SKILL_BY_ID[id];
    for (const name of [vfx, hitVfx, touch].filter(Boolean)) assert.ok(names.some((n) => n.startsWith(`${name} `)), `${id}: ${name}`);
  }
  assert.ok(names.includes('consecrate zona · proprio'));
  assert.ok([...SUPPORT_VFX].filter((v) => ['miracle', 'blessed'].includes(v)).every((v) => names.some((n) => n.startsWith(v))));
});
