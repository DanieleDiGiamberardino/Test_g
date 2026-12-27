// L'eroe a sprite: mantello, corpo, testa, arma e mano secondaria su layer separati, visto di 3/4 e specchiato verso
// il bersaglio. Solo lettura: la memoria del disegno (lato e movimento) sta in una WeakMap locale
import { pickRaster, getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { breath, stride, attack, facing, HERO_FLASH } from './sprites/anim.js';
import { lookFor, spriteOptions, heroLayers } from './HeroLayers.js';
import { drawWeaponAura, drawShoulderAura } from './GearAuraRenderer.js';
import { getSettings } from '../../core/Settings.js';

// I piedi stanno poco sotto il centro della collisione
export const FEET = 13;

// Mani rispetto ai piedi (guardando a destra). `rest`: inclinazione a riposo, `follow`: quanto
// segue la mira, `arc`: ampiezza del colpo, `push`: affondo, `tip`: punta per l'alone
const RIGS = {
  warrior: { main: { x: 13, y: -18, rest: -1.15, follow: 0.35, arc: 1.3, push: 2, tip: 24, size: 1.18, raise: 7 }, off: { x: -10, y: -17, parry: [15, -20] } },
  mage: { main: { x: 15, y: -18, rest: -1.38, follow: 0.15, arc: 0.25, push: 3, tip: 28, tuck: 4 }, off: { x: -20, y: -34, float: 2.5, parry: [18, -22] } },
  archer: { main: { x: 4, y: -21, rest: 0, follow: 1, arc: 0, push: -4, tip: 3, orbit: 16, lift: 12 }, off: { x: -16, y: -33, behind: true, parry: [-16, -33] } },
  cleric: { main: { x: 14, y: -18, rest: -1.25, follow: 0.3, arc: 1.3, push: 2, tip: 24, tuck: 3 }, off: { x: -13, y: -17, parry: [16, -20] } },
};

const BASE_HALO = { mage: 'arcane', cleric: 'holy' };
const HALO_COLORS = { rare: '#38bdf8', epic: '#c084fc', legendary: '#f59e0b', arcane: '#b36bef', holy: '#ffdf6b' };

const memory = new WeakMap();

function recall(hero, now) {
  let m = memory.get(hero);
  if (!m) {
    m = { side: 1, x: hero.x, y: hero.y, movingUntil: 0 };
    memory.set(hero, m);
  }
  if (Math.hypot(hero.x - m.x, hero.y - m.y) > 0.4) m.movingUntil = now + 0.12;
  m.x = hero.x;
  m.y = hero.y;
  m.side = facing(hero.angle, m.side);
  return m;
}

function halo(ctx, x, y, color, now) {
  const r = getRaster('fx/halo', { color });
  if (!r) return;
  // Moltiplica: un compagno scollegato resta sbiadito anche nell'alone
  const base = ctx.globalAlpha ?? 1;
  ctx.globalAlpha = base * (0.7 + Math.sin(now * 5) * 0.2);
  drawSprite(ctx, r, x, y);
  ctx.globalAlpha = base;
}

function drawMain(ctx, parts, rig, state) {
  const { aim, swing, sway, flash, parry, classId, glow, now } = state;
  const rest = rig.rest + aim * rig.follow + sway;
  const strike = aim + swing.k * rig.arc;
  let angle = rest + (strike - rest) * swing.weight;
  if (parry) angle = classId === 'archer' ? aim : -1.57;
  const reach = (rig.orbit || 0) + swing.k * rig.push;
  // Colpo: la mano rientra verso il corpo. Carica: si alza, la lama esce dalla sagoma
  const tuck = Math.max(0, swing.k) * (rig.tuck || 0);
  // Carica: il Guerriero alza la lama. Mira in alto: l'arco sale sopra il viso
  const raise = Math.max(0, -swing.k) * (rig.raise || 0) + Math.max(0, -Math.sin(aim)) * (rig.lift || 0);
  ctx.save();
  ctx.translate(rig.x + Math.cos(aim) * reach - tuck, rig.y + Math.sin(aim) * reach - raise);
  ctx.rotate(angle);
  if (rig.size) ctx.scale(rig.size, rig.size);
  if (glow) halo(ctx, rig.tip, 0, HALO_COLORS[glow], now);
  drawSprite(ctx, parts.main, 0, 0, { flash });
  if (state.aura) drawWeaponAura(ctx, state.look.auraW, state.look.accent, parts.main.w - parts.main.ax, classId === 'archer', state.aura);
  if (classId === 'archer' && swing.k < -0.1) {
    const arrow = pickRaster('hero/archer/arrow', state.opts);
    if (arrow) drawSprite(ctx, arrow, swing.k * 5, 0, { flash });
  }
  ctx.restore();
}

function drawOff(ctx, parts, rig, state) {
  const { parry, flash, now } = state;
  const [x, y] = parry ? rig.parry : [rig.x, rig.y + (rig.float ? Math.sin(now * 3) * rig.float : 0)];
  if (parry) halo(ctx, x, y, '#ffdf6b', now);
  drawSprite(ctx, parts.off, x, y, { flash, scale: parry ? 1.25 : 1 });
}

// `false` se gli sprite non sono pronti: chi chiama usa il disegno vettoriale
export function drawHeroSprite(ctx, game, now) {
  const p = game.hero;
  const m = recall(p, now);
  const classId = RIGS[p.classId] ? p.classId : 'warrior';
  const look = lookFor(game);
  const opts = spriteOptions(look, m.side, p.hd);
  const parts = heroLayers(classId, opts);
  if (!parts) return false;

  const rig = RIGS[classId];
  // In sella le gambe non camminano
  const moving = !p.mount && now < m.movingUntil;
  const pose = moving ? stride(p.walkPhase) : { ...breath(now), bob: 0, tilt: 0 };
  const rarity = opts.weapon;
  // In guardia e in schivata l'aura si spegne: non deve coprire la lettura del momento
  const aura = p.parry || p.dodge ? null : { now, reduced: getSettings().reducedFx, fade: game.auraAlpha ?? 1 };
  const state = {
    classId, opts, now, look, aura,
    aim: Math.atan2(Math.sin(p.angle), Math.cos(p.angle) * m.side),
    swing: attack(p.swingTimer),
    sway: Math.sin(now * 2.6 + 1) * 0.05,
    flash: p.hitFlash > HERO_FLASH,
    parry: Boolean(p.parry),
    glow: HALO_COLORS[rarity] ? rarity : BASE_HALO[classId],
  };

  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.dodge) {
    // Allungamento lungo la direzione della schivata
    const a = Math.atan2(p.dodge.uy, p.dodge.ux);
    ctx.rotate(a);
    ctx.scale(1.2, 0.84);
    ctx.rotate(-a);
  }
  ctx.translate(0, FEET + pose.bob);
  ctx.scale(m.side, 1);
  ctx.rotate(pose.tilt + Math.max(0, state.swing.k) * 0.08);
  ctx.scale(pose.sx, pose.sy);

  // L'arco resta davanti: dietro il corpo se ne vedrebbe solo un flettente
  const mainBehind = !state.parry && !rig.main.orbit && state.aim < -0.75;
  if (rig.off.behind) drawOff(ctx, parts, rig.off, state);
  if (mainBehind) drawMain(ctx, parts, rig.main, state);
  drawSprite(ctx, parts.cape, 0, 0, { flash: state.flash });
  drawSprite(ctx, parts.body, 0, 0, { flash: state.flash });
  drawSprite(ctx, parts.head, 0, 0, { flash: state.flash });
  if (aura) drawShoulderAura(ctx, look.auraA, look.accent, aura);
  // In guardia lo scudo (o il tomo) passa davanti all'arma
  const offOnTop = state.parry && !rig.off.behind;
  if (!rig.off.behind && !offOnTop) drawOff(ctx, parts, rig.off, state);
  if (!mainBehind) drawMain(ctx, parts, rig.main, state);
  if (offOnTop) drawOff(ctx, parts, rig.off, state);
  ctx.restore();
  return true;
}

// Immagine residua della schivata: mantello, corpo e testa
export function drawHeroGhost(ctx, game, x, y, alpha) {
  const side = memory.get(game.hero)?.side || 1;
  const parts = heroLayers(game.hero.classId, spriteOptions(lookFor(game), side, game.hero.hd));
  if (!parts) return false;
  const layers = [parts.cape, parts.body, parts.head];
  ctx.save();
  ctx.translate(x, y + FEET);
  ctx.scale(side, 1);
  ctx.globalAlpha = alpha;
  for (const layer of layers) drawSprite(ctx, layer, 0, 0, { flash: true });
  ctx.globalAlpha = alpha * 0.8;
  for (const layer of layers) drawSprite(ctx, layer, 0, 0);
  ctx.restore();
  return true;
}
