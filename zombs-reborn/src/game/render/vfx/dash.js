// Scia degli scatti d'attacco: Carica, Salto Brutale, Passo Voltaico, Balzo all'Indietro. Lo scatto non viaggia in
// rete: si riconosce dalla strada fatta a schermo, che resta solo nella memoria del disegno. Nessuna casualità
import { allyAlpha } from '../allyAlpha.js';
import { clamp, hash, noise } from './brush.js';
import { bolt } from './kit/bolt.js';
import { glow } from './kit/light.js';
import { streak } from './kit/trail.js';

// Pixel al secondo da cui è uno scatto: sopra il galoppo (446) e la schivata di ognuno (580 il Guerriero, 875 il Mago)
const LOOKS = {
  warrior: { speed: 700, color: '#f0b45a', dust: '#a08a6c' },
  mage: { speed: 1600, color: '#8b5cf6', volt: true },
  archer: { speed: 1600, color: '#4ade80', dust: '#bbf7d0' },
};
const WINDOW = 0.08;
const FADE = 0.3;
// Meno è un sobbalzo della rete, più è un teletrasporto
const LENGTH = { min: 45, max: 420 };

const memory = new WeakMap();

function track(hero, look, now) {
  let m = memory.get(hero);
  if (!m || now < m.now) memory.set(hero, m = { now, samples: [], run: null });
  const last = m.samples.at(-1);
  if (last && now <= last.t) return m.run;
  m.now = now;
  // Schivata e cavalcata hanno già il loro disegno
  if (hero.dodge || hero.mount || hero.dead) { m.samples = []; return m.run; }
  m.samples.push({ x: hero.x, y: hero.y, t: now });
  while (m.samples.length > 2 && now - m.samples[1].t >= WINDOW) m.samples.shift();
  const [from] = m.samples;
  const length = Math.hypot(hero.x - from.x, hero.y - from.y);
  const jump = last ? Math.hypot(hero.x - last.x, hero.y - last.y) : 0;
  if (jump > LENGTH.max) { m.samples = [m.samples.at(-1)]; m.run = null; return null; }
  const fast = length >= LENGTH.min && length / Math.max(0.045, now - from.t) >= look.speed;
  // Ferma o lenta: la scia resta dov'è e si spegne
  if (!fast || jump < 1) return m.run;
  if (!m.run || m.run.closed || now - m.run.t > WINDOW) m.run = { x1: from.x, y1: from.y };
  Object.assign(m.run, { x2: hero.x, y2: hero.y, t: now });
  if (Math.hypot(m.run.x2 - m.run.x1, m.run.y2 - m.run.y1) > LENGTH.max) m.run = null;
  return m.run;
}

function paint(ctx, run, look, k, { a, reduced, own }) {
  const { x1, y1, x2, y2 } = run;
  const seed = hash(x1, y1);
  const [dx, dy] = [x2 - x1, y2 - y1];
  const len = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / len, dx / len];
  if (look.volt) {
    bolt(ctx, x1, y1, x2, y2, seed, { color: look.color, width: 11 * k, branches: 3, alpha: a * k, own: own && k > 0.55, reduced: reduced || !own });
    return;
  }
  // Nasce dai piedi e si chiude dietro: la coda si accorcia mentre svanisce
  const tail = 1 - k;
  const lanes = reduced ? 1 : own ? 5 : 3;
  for (let i = 0; i < lanes; i++) {
    const side = (i - (lanes - 1) / 2) * 7;
    const from = clamp(tail * 0.7 + noise(seed, i) * 0.22);
    ctx.globalAlpha = a * k * (i % 2 ? 0.5 : 0.8);
    ctx.fillStyle = i % 2 && look.dust ? look.dust : look.color;
    streak(ctx, x2 + nx * side, y2 + 8 + ny * side, x1 + dx * from + nx * side * 0.4, y1 + 8 + dy * from + ny * side * 0.4, lanes === 1 ? 16 : 9 - Math.abs(side) * 0.3);
  }
  if (!reduced) glow(ctx, x2, y2, 60, look.color, a * k * 0.5, { own });
}

function trail(ctx, hero, classId, now, view) {
  const look = Object.hasOwn(LOOKS, classId) ? LOOKS[classId] : null;
  if (!look || !hero) return;
  const run = track(hero, look, now);
  const k = run ? 1 - (now - run.t) / FADE : 0;
  if (k <= 0 || !view.a) return;
  ctx.save();
  paint(ctx, run, look, Math.min(1, k), view);
  ctx.restore();
}

export function drawDashTrails(ctx, game, now, reduced = false) {
  trail(ctx, game.hero, game.hero.classId, now, { a: 1, reduced, own: true });
  const a = game.allies ? allyAlpha({ ally: true }) : 0;
  for (const ally of game.allies?.values() || []) if (!ally.down) trail(ctx, ally.hero, ally.classId, now, { a, reduced, own: a >= 1 });
}
