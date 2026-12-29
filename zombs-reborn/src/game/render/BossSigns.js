// Stati visibili dei Boss oltre alla posa: Frenesia e Rigenerazione. Si leggono da HP e modificatori della Spedizione, quindi
// valgono uguali in Solo e nella vista di squadra. Con gli effetti ridotti restano, fermi. Sola lettura
import { EXPEDITION_BY_ID } from '../../data/config.js';
import { getRaster } from './sprites/SpriteCache.js';

const has = (id, mod) => Boolean(id && EXPEDITION_BY_ID[id]?.modifiers.includes(mod));

// Rotto dallo Stagger tutto si spegne; a vita piena non c'è niente da ricucire
export const bossSigns = (m, memory, dungeonId) => {
  const boss = Boolean(m.def.isBoss && dungeonId) && !(m.broken > 0);
  return { rage: boss && memory.fierce, mend: boss && has(dungeonId, 'boss_regen') && m.hp > 0 && m.hp < m.maxHp };
};

function stamp(ctx, key, x, y, { scale = 1, alpha = 1, turn = 0 } = {}) {
  const raster = getRaster(key);
  if (!raster) return;
  ctx.save();
  ctx.translate(x, y);
  if (turn) ctx.rotate(turn);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.drawImage(raster.canvas, -raster.ax, -raster.ay, raster.w, raster.h);
  ctx.restore();
}

// Dietro la figura: vampe sulle spalle
export function drawBossUnder(ctx, points, signs, now, still) {
  if (!signs.rage) return;
  const [[lx, ly], [rx, ry]] = points.shoulders;
  const beat = still ? 0 : Math.sin(now * 11);
  stamp(ctx, 'boss/rage', (lx + rx) / 2, (ly + ry) / 2 - 7, { scale: 1.2 + beat * 0.05, alpha: 0.9 + beat * 0.08 });
}

// Davanti: braci che salgono e filamenti che rientrano nel petto
export function drawBossOver(ctx, points, signs, now, still) {
  const [cx, cy] = points.chest;
  if (signs.rage) for (let i = 0; i < 5; i++) {
    const u = still ? 0.15 + i * 0.17 : (now * 0.7 + i * 0.37) % 1;
    stamp(ctx, 'boss/ember', cx + [-19, 14, -7, 22, 4][i] + (still ? 0 : Math.sin(now * 3 + i * 2) * 2), cy + 12 - u * 46, { scale: 1.7 - u * 0.8, alpha: 1 - u * 0.8 });
  }
  if (!signs.mend) return;
  stamp(ctx, 'boss/heart', cx, cy, { alpha: still ? 0.8 : 0.75 + Math.sin(now * 3) * 0.2 });
  for (let i = 0; i < 4; i++) {
    const u = still ? 0.35 : (now * 0.55 + i * 0.25) % 1;
    const a = [0.5, 2.5, 3.9, 5.5][i];
    const reach = 16 * (1 - u);
    stamp(ctx, 'boss/thread', cx - Math.cos(a) * reach, cy - Math.sin(a) * reach, { turn: a, alpha: Math.min(1, u * 4) * (1 - u * 0.5) });
  }
}
