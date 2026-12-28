// Zone di squadra che si reggono su un segno solo: Stendardo di Guerra e Preghiera. Mai bianche, sola lettura.
// Lo Stendardo serve sia alle zone a terra (`t` = null) sia agli anelli (`t` 0..1)
import { TAU, INK, clamp, hash, ink, noise, polar, poly } from './brush.js';
import { blot, front, reach } from './kit/ground.js';
import { glow } from './kit/light.js';
import { streak } from './kit/trail.js';
import { lightCross } from './rites.js';
import { fading, frac, opening } from './zones.js';

const life = (o, t) => (t === null ? fading(o) : clamp((1 - t) * 2.5));
const BRONZE = '#c08a3e';
const GOLD = '#f2c766';
// L'asta sta di fianco: nel punto esatto c'è chi l'ha piantata
const pole = (o) => [o.x - 34, o.y + 6];

// Bordo di bronzo e oro, con punte di lancia rivolte al centro: il rosso resta ai preavvisi nemici
export const banner = {
  ground(ctx, o, t, { a, now, reduced }) {
    const alpha = a * life(o, t);
    const r = o.radius * (t === null ? opening(o) : 1);
    const seed = hash(o.radius, 71);
    blot(ctx, o, r * 0.95, '#a16207', alpha * 0.08, seed, { wild: 0.08, squash: 1 });
    glow(ctx, o.x, o.y, r * 1.05, '#d99a3c', alpha * 0.2);
    reach(ctx, o, r, BRONZE, alpha * 0.95, seed, { width: 4, pieces: 12 });
    reach(ctx, o, r * 0.93, GOLD, alpha * 0.6, seed + 1, { width: 1.8, pieces: 9 });
    ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha * 0.95;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TAU + 0.2;
      const at = (turn, k) => polar(o, angle + turn, r * k);
      poly(ctx, [at(0, 0.79), at(0.035, 0.87), at(0.012, 0.9), at(0.012, 0.96), at(-0.012, 0.96), at(-0.012, 0.9), at(-0.035, 0.87)]);
      ink(ctx, i % 2 ? BRONZE : GOLD, 2);
    }
    // Rullo di tamburo: un'onda bassa ogni due secondi
    const beat = frac(now * 0.5);
    if (!reduced) front(ctx, o, r * (0.2 + beat * 0.78), 14, GOLD, alpha * 0.26 * (1 - beat), seed);
    const [x, y] = pole(o);
    ctx.fillStyle = INK;
    ctx.globalAlpha = alpha * 0.4;
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 1, 15, 6, 0, 0, TAU);
    ctx.fill();
  },
  // Gonfalone appeso a una traversa: drappo rosso cupo, bordo d'oro e due code
  air(ctx, o, t, { a, now, reduced }) {
    const alpha = a * life(o, t);
    const [x, base] = pole(o);
    const drop = t === null ? (1 - opening(o)) * 60 : 0;
    const y = base - drop;
    const top = y - 104;
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    poly(ctx, [[x - 3, top + 8], [x + 3, top + 8], [x + 2.4, y - 3], [x, y + 3], [x - 2.4, y - 3]]);
    ink(ctx, '#6b4423', 2.5);
    poly(ctx, [[x, top - 13], [x + 5.5, top + 2], [x, top + 9], [x - 5.5, top + 2]]);
    ink(ctx, GOLD, 2.5);
    poly(ctx, [[x - 27, top + 12], [x + 27, top + 12], [x + 30, top + 14.5], [x + 27, top + 17], [x - 27, top + 17], [x - 30, top + 14.5]]);
    ink(ctx, BRONZE, 2.2);
    const sway = (k) => (reduced ? 0 : Math.sin(now * 3.2 - k * 2.4) * 5 * k);
    const cloth = (inset) => {
      const w = 22 - inset;
      const at = (dx, k) => [x + dx + sway(k), top + 17 + inset * 0.4 + k * (56 - inset)];
      poly(ctx, [at(-w, 0), at(w, 0), at(w, 0.5), at(w * 0.96, 1), at(w * 0.45, 0.86), at(0, 0.7), at(-w * 0.45, 0.86), at(-w * 0.96, 1), at(-w, 0.5)]);
    };
    cloth(0);
    ink(ctx, GOLD, 2.5);
    cloth(3.5);
    ink(ctx, '#8f2430', 0);
    // Pieghe in luce, nel colore della skill
    ctx.fillStyle = o.color;
    ctx.globalAlpha = alpha * 0.6;
    poly(ctx, [[x - 17, top + 19], [x - 8, top + 19], [x - 9 + sway(0.6), top + 52], [x - 16 + sway(0.8), top + 62]]);
    ctx.fill();
    // Insegna: spada d'oro tra due ali
    const cy = top + 36;
    const cx = x + sway(0.35);
    ctx.globalAlpha = alpha;
    poly(ctx, [[cx, cy - 13], [cx + 3, cy - 9], [cx + 2, cy + 3], [cx + 8, cy + 4], [cx + 8, cy + 7], [cx + 2, cy + 7], [cx + 1.5, cy + 13], [cx - 1.5, cy + 13], [cx - 2, cy + 7], [cx - 8, cy + 7], [cx - 8, cy + 4], [cx - 2, cy + 3], [cx - 3, cy - 9]]);
    ink(ctx, GOLD, 1.6);
  },
};

// Preghiera di Guarigione, dopo il lancio: prato di luce che segue chi prega. L'area non ha `vfx`, si riconosce dallo stile
export const prayer = {
  field: true,
  ground(ctx, o, t, { a }) {
    const r = o.radius * opening(o);
    const alpha = a * fading(o);
    const seed = hash(o.radius, 81);
    blot(ctx, o, r * 0.95, '#22c55e', alpha * 0.06, seed, { wild: 0.1, squash: 1 });
    glow(ctx, o.x, o.y, r, '#3fae68', alpha * 0.18);
    reach(ctx, o, r, o.color, alpha * 0.8, seed, { width: 2.5, pieces: 10 });
    reach(ctx, o, r * 0.9, '#fde68a', alpha * 0.4, seed + 1, { width: 1.6, pieces: 6 });
  },
  air(ctx, o, t, { a, now, reduced }) {
    const alpha = a * fading(o) * opening(o);
    ctx.lineJoin = 'round';
    for (let i = 0; i < (reduced ? 5 : 13); i++) {
      const turn = now * 0.55 + noise(i, 91);
      const k = frac(turn);
      const [x, y] = polar(o, noise(hash(i, Math.floor(turn)), 92) * TAU, o.radius * (0.2 + noise(i, 93) * 0.7));
      ctx.globalAlpha = alpha * 0.85 * Math.sin(k * Math.PI);
      if (i % 4 === 0) {
        lightCross(ctx, x, y - k * 40, 7.5, '#86efac');
        continue;
      }
      ctx.fillStyle = i % 2 ? '#86efac' : '#fde68a';
      streak(ctx, x, y - k * 40 - 8, x, y - k * 40 + 8, 3.2);
    }
  },
};
