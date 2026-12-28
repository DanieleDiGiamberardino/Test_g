// Parata riuscita: il rintocco sul corpo dell'eroe e, dietro di lui, il segno proprio di ogni skill.
// Un lampo secco al contatto (solo il proprio), poi forma e colore. Sola lettura
import { SKILL_BY_ID } from '../../../data/config.js';
import { TAU, INK, clamp, easeOut, ink, noise, poly, seedOf, star } from './brush.js';
import { blade } from './kit/blade.js';
import { front, reach } from './kit/ground.js';
import { glow, hot } from './kit/light.js';
import { streak } from './kit/trail.js';

const WHITE_TIME = 0.12;
const LIFE = 0.5;
const at = (angle, r) => [Math.cos(angle) * r, Math.sin(angle) * r];
const scaled = (k, points) => points.map(([x, y]) => [x * k, y * k]);

// Ogni segno è disegnato attorno a (0, 0), più grande dell'eroe che gli sta davanti. `k` 0..1 = apertura
const MARKS = {
  // Due spade incrociate
  blades(ctx, k, [main, light]) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(-Math.PI / 4 - (1 - k) * 0.9);
      poly(ctx, [[-34, -3], [-22, -3], [-22, -12], [-17, -12], [-17, -5], [52, -4], [64, 0], [52, 4], [-17, 5], [-17, 12], [-22, 12], [-22, 3], [-34, 3]]);
      ink(ctx, light, 2.6);
      poly(ctx, [[-16, 0], [62, 0], [52, 4], [-16, 5]]);
      ink(ctx, main, 0);
      ctx.restore();
    }
  },
  // Torre: scudo alto a tre lastre
  tower(ctx, k, [main, light]) {
    const s = 1.1 + k * 0.35;
    poly(ctx, scaled(s, [[-30, -32], [0, -42], [30, -32], [30, 14], [0, 40], [-30, 14]]));
    ink(ctx, '#334155', 3.5);
    poly(ctx, scaled(s, [[-25, -28], [-3, -35], [-3, 33], [-25, 11]]));
    ink(ctx, light, 0);
    poly(ctx, scaled(s, [[3, -35], [25, -28], [25, 11], [3, 33]]));
    ink(ctx, main, 0);
  },
  // Quadrante: tacche e lancette che tornano indietro, ricariche ridotte
  clock(ctx, k, [main, light], alpha) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU;
      const [far, near] = [52, i % 3 ? 45 : 36];
      ctx.save();
      ctx.rotate(angle);
      poly(ctx, [[near, -2], [far, -3.5], [far, 3.5], [near, 2]]);
      ink(ctx, i % 3 ? main : light, 1.8);
      ctx.restore();
    }
    ctx.fillStyle = main;
    ctx.globalAlpha = alpha * 0.9;
    streak(ctx, 0, 0, ...at(-Math.PI / 2 - k * 5, 44), 9);
    streak(ctx, 0, 0, ...at(-Math.PI / 2 - k * 1.4, 32), 11);
    ctx.globalAlpha = alpha * 0.55;
    blade(ctx, 47, -Math.PI / 2, -Math.PI / 2 - k * 5, 9, 7, light, alpha * 0.6);
  },
  // Schegge di ghiaccio strappate a raggiera
  shards(ctx, k, [main, light]) {
    for (let i = 0; i < 9; i++) {
      const r = 24 + k * 16;
      const len = 20 + noise(i, 3) * 18;
      ctx.save();
      ctx.rotate((i / 9) * TAU + noise(i, 4) * 0.3);
      poly(ctx, [[r - 6, 0], [r + len * 0.35, -7], [r + len, 0], [r + len * 0.35, 6]]);
      ink(ctx, main, 2.2);
      poly(ctx, [[r - 5, 0], [r + len * 0.35, -6], [r + len, 0]]);
      ink(ctx, light, 0);
      ctx.restore();
    }
  },
  // Copie d'ombra che scivolano ai lati
  shade(ctx, k, [main, light], alpha) {
    for (const side of [-1, 1]) {
      for (const [d, dim] of [[0.55, 0.4], [1, 0.95]]) {
        const x = side * k * 54 * d;
        ctx.globalAlpha = alpha * dim;
        // Mantello a cappuccio, sfrangiato in basso
        poly(ctx, [[x, -36], [x + 9, -26], [x + 11, -10], [x + 17, 16], [x + 10, 10], [x + 5, 24], [x, 12], [x - 5, 24], [x - 10, 10], [x - 17, 16], [x - 11, -10], [x - 9, -26]]);
        ink(ctx, main, 2.4);
        if (d < 1) continue;
        ctx.fillStyle = light;
        poly(ctx, [[x - 6, -23], [x - 1, -21], [x - 5, -19]]);
        ctx.fill();
        poly(ctx, [[x + 6, -23], [x + 1, -21], [x + 5, -19]]);
        ctx.fill();
      }
    }
  },
  // Foglie prese in un giro di vento
  leaf(ctx, k, [main, light], alpha) {
    for (let i = 0; i < 3; i++) blade(ctx, 48 - i * 7, i * 2.1 + k * 2.4 - 1.7, i * 2.1 + k * 2.4, 11, i + 5, i % 2 ? light : main, alpha * 0.75);
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * TAU + k * 2.4);
      ctx.translate(34 + k * 18, 0);
      ctx.rotate(1.1 + i);
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.quadraticCurveTo(-1, -9, 13, 0);
      ctx.quadraticCurveTo(-1, 7, -12, 0);
      ink(ctx, i % 2 ? light : main, 2);
      ctx.restore();
    }
  },
  // Sole di giustizia: raggi lunghi e corti
  rays(ctx, k, [main, light]) {
    for (let i = 0; i < 14; i++) {
      const long = i % 2 ? 34 : 56;
      ctx.save();
      ctx.rotate((i / 14) * TAU + 0.11);
      poly(ctx, [[22, -4.5], [26 + long * k, 0], [22, 4.5]]);
      ink(ctx, i % 2 ? main : light, 2);
      ctx.restore();
    }
  },
  // Ali che si aprono dietro le spalle
  wings(ctx, k, [main, light]) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      for (let i = 4; i >= 0; i--) {
        ctx.save();
        ctx.translate(9, -6);
        ctx.rotate(0.5 - k * (0.35 + i * 0.29));
        const len = 40 + i * 6;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.quadraticCurveTo(len * 0.5, -9, len, -2);
        ctx.quadraticCurveTo(len * 0.62, 9, 0, 7);
        ctx.closePath();
        ink(ctx, i % 2 ? main : light, 2);
        ctx.restore();
      }
      ctx.restore();
    }
  },
};

const LOOKS = {
  riposte: ['#fb7185', '#fecdd3', 'blades'], steelguard: ['#94a3b8', '#cbd5e1', 'tower'], tacticalparry: ['#60a5fa', '#bfdbfe', 'clock'],
  crystalbarrier: ['#38bdf8', '#bae6fd', 'shards'], shadowstep: ['#5b21b6', '#c4b5fd', 'shade'], reactivedodge: ['#22c55e', '#bbf7d0', 'leaf'],
  avengingshield: ['#f59e0b', '#fde68a', 'rays'], divineaegis: ['#fbbf24', '#fde68a', 'wings'],
};

// Scudo Vendicativo risponde a tutti i vicini: la sua portata si vede qui, non nell'anello generico
const burstOf = (id) => SKILL_BY_ID[id].counter.radius || 0;

const clang = (id, [main, light, mark]) => {
  const burst = burstOf(id);
  return {
    ground(ctx, o, t, { a, reduced, own = true }) {
      const s = t * (o.maxLife || LIFE);
      const seed = seedOf(o);
      const k = easeOut(s / 0.16);
      const wave = clamp(1 - s / 0.32);
      if (!reduced) glow(ctx, o.x, o.y, (burst || o.radius) * 1.7, main, a * 0.42 * clamp(1 - s / 0.34), { own });
      if (burst) {
        front(ctx, o, burst * k, 26 * wave + 4, main, a * wave * 0.85, seed);
        reach(ctx, o, burst * k, light, a * 0.8 * clamp(1.6 - t * 1.8), seed, { width: 2.4 });
      }
      ctx.translate(o.x, o.y - 6);
      ctx.lineJoin = 'round';
      const alpha = a * clamp((1 - t) * 2.2) * 0.94;
      ctx.globalAlpha = alpha;
      MARKS[mark](ctx, k, [main, light], alpha);
    },
    air(ctx, o, t, { a, reduced, own = true }) {
      const s = t * (o.maxLife || LIFE);
      const seed = seedOf(o);
      const k = easeOut(s / 0.16);
      const wave = clamp(1 - s / 0.26);
      const body = { x: o.x, y: o.y - 6 };
      // Onda corta attorno alla guardia: due falci, mai un anello chiuso
      ctx.save();
      ctx.translate(body.x, body.y);
      for (const from of [0.3, 0.3 + Math.PI]) {
        blade(ctx, o.radius * (0.7 + k * 0.55), from, from + 2.3, 13 * wave + 3, 15, INK, a * wave * 0.35);
        blade(ctx, o.radius * (0.68 + k * 0.55), from, from + 2.3, 10 * wave + 2, 15, light, a * wave * 0.95);
      }
      ctx.restore();
      const hit = clamp(1 - s / WHITE_TIME);
      if (!reduced) glow(ctx, body.x, body.y, 62, main, a * 0.6 * clamp(1 - s / 0.2), { own, core: hit });
      if (hit > 0 && own) {
        ctx.fillStyle = hot(true);
        ctx.globalAlpha = a * hit * 0.75;
        star(ctx, body.x, body.y, 12 + 14 * hit, seed, 6, 0.24);
      }
      const fly = clamp(s / 0.32);
      if (fly >= 1) return;
      ctx.fillStyle = light;
      for (let i = 0; i < (reduced ? 4 : own ? 13 : 6); i++) {
        const angle = (i / 13) * TAU * (reduced || !own ? 2.4 : 1) + noise(seed, i) * 0.4;
        const d = 24 + easeOut(fly) * (34 + noise(seed, i + 7) * 34);
        const [cx, cy] = [Math.cos(angle), Math.sin(angle)];
        ctx.globalAlpha = a * (1 - fly);
        streak(ctx, body.x + cx * d, body.y + cy * d, body.x + cx * (d - 15), body.y + cy * (d - 15), 3.6);
      }
    },
  };
};

export const PARRIES = Object.fromEntries(Object.entries(LOOKS).map(([id, look]) => [id, clang(id, look)]));

// L'anello generico della risposta ad area: stesso punto e stesso istante del rintocco che già la mostra
export const isParryRing = (ring, rings = []) => !ring.vfx && rings.some((o) => Object.hasOwn(PARRIES, o.vfx) && burstOf(o.vfx) > 0
  && Math.abs(ring.radius - burstOf(o.vfx)) <= 1 && Math.hypot(o.x - ring.x, o.y - ring.y) < 4 && Math.abs((o.maxLife - o.life) - (ring.maxLife - ring.life)) < 0.12);
