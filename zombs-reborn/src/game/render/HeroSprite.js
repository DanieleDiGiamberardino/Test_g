// L'eroe a sprite: ogni pezzo di gear è uno strato, braccia e gambe si muovono a segmenti (sprites/heroPose.js).
// Visto di 3/4 e specchiato verso il bersaglio. Solo lettura: la memoria del disegno sta in sprites/heroMotion.js
import { pickRaster, getRaster } from './sprites/SpriteCache.js';
import { drawSprite } from './sprites/drawSprite.js';
import { attack, HERO_FLASH } from './sprites/anim.js';
import { recall, sideOf, castOf } from './sprites/heroMotion.js';
import { heroPose, reach, JOINTS } from './sprites/heroPose.js';
import { lookFor, spriteOptions, heroLayers } from './HeroLayers.js';
import { drawWeaponAura, drawWeaponRunes, drawShoulderAura } from './GearAuraRenderer.js';
import { GEM_LIGHT } from './art/heroes/materials.js';
import { BOW_TIPS } from './art/heroes/weaponsRanged.js';
import { RARITY_ORDER } from '../../data/items.js';
import { getSettings } from '../../core/Settings.js';

// I piedi stanno poco sotto il centro della collisione
export const FEET = 13;
// Un filo più grandi del disegno, dai piedi in su: nel Trio devono staccare dai nemici. La collisione non cambia
const SIZE = 1.1;

const CLASSES = ['warrior', 'mage', 'archer', 'cleric'];
const NECK = { x: 1.5, y: -38 };
const GUARD_LIGHT = '#ffdf6b';
const WOUNDED = 0.3;

function halo(ctx, x, y, color, alpha, scale = 1) {
  const r = getRaster('fx/halo', { color });
  if (!r) return;
  // Moltiplica: un compagno scollegato resta sbiadito anche nell'alone
  const base = ctx.globalAlpha ?? 1;
  ctx.globalAlpha = base * alpha;
  drawSprite(ctx, r, x, y, { scale });
  ctx.globalAlpha = base;
}

// Gli arti sono disegnati verso il basso: `angle` è la direzione in cui puntano
const segment = (ctx, sprite, x, y, angle, flash) => drawSprite(ctx, sprite, x, y, { angle: angle - Math.PI / 2, flash });

function drawLeg(ctx, parts, side, { thigh, shin }, flash) {
  const { x, y } = JOINTS[side];
  segment(ctx, parts.shin, x + Math.sin(thigh) * JOINTS.thigh, y + Math.cos(thigh) * JOINTS.thigh, Math.PI / 2 - shin, flash);
  segment(ctx, parts.thigh, x, y, Math.PI / 2 - thigh, flash);
}

function string(ctx, tip, nock) {
  ctx.beginPath();
  ctx.moveTo(tip[0], -tip[1]);
  ctx.lineTo(nock.x, nock.y);
  ctx.lineTo(tip[0], tip[1]);
  ctx.stroke();
}

// La corda va da punta a punta passando per la mano che la tende
function drawString(ctx, state, pose) {
  const tip = BOW_TIPS[state.rank];
  const nock = { x: Math.min(tip[0], -10 - pose.draw * 8), y: 0 };
  if (!pose.draw) nock.x = tip[0];
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#2a2118';
  string(ctx, tip, nock);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = '#f1e9d2';
  string(ctx, tip, nock);
  const arrow = pose.draw > 0.05 && pickRaster('hero/archer/arrow', state.opts);
  if (arrow) drawSprite(ctx, arrow, nock.x, 0, { flash: state.flash });
}

function drawMain(ctx, parts, hand, pose, state) {
  const { classId, look, aura, rank, flash } = state;
  const bow = classId === 'archer';
  const length = parts.main.w - parts.main.ax;
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(pose.angle);
  // Bagliore dell'arma: solo da Epica in su, fermo, dimezzato con gli effetti ridotti
  if (GEM_LIGHT[rank]) halo(ctx, bow ? 4 : length * 0.7, 0, GEM_LIGHT[rank], state.shine, 1.15);
  if (aura) drawWeaponAura(ctx, look.auraW, look.accent, length, bow, aura);
  if (bow) drawString(ctx, state, pose);
  drawSprite(ctx, parts.main, 0, 0, { flash });
  if (aura) drawWeaponRunes(ctx, look.auraW, look.accent, length, bow, aura);
  ctx.restore();
}

function drawOff(ctx, parts, hand, state) {
  const { classId, parry, flash, now } = state;
  if (parry) halo(ctx, hand.x, hand.y, GUARD_LIGHT, 0.75, 1.1);
  if (classId === 'archer') return;
  // Il focus del Mago galleggia sopra il palmo
  const y = classId === 'mage' ? hand.y - 10 + (state.reduced ? 0 : Math.sin(now * 3) * 1.4) : hand.y;
  const scale = classId === 'warrior' ? 0.92 : 0.95;
  drawSprite(ctx, parts.off, hand.x, y, { flash, scale: parry ? scale * 1.12 : scale });
}

// Busto, testa e braccia: tutto ciò che si inclina con la vita
function drawTorso(ctx, parts, pose, state) {
  const { flash, classId, look, aura } = state;
  const main = reach(JOINTS.main, pose.main, JOINTS.upper, JOINTS.fore, 1);
  const off = reach(JOINTS.off, pose.off, JOINTS.upper, JOINTS.fore, classId === 'archer' ? 1 : -1);
  if (aura) drawShoulderAura(ctx, look.auraA, look.accent, aura);
  drawSprite(ctx, parts.body, 0, 0, { flash });
  ctx.save();
  ctx.translate(NECK.x, NECK.y - pose.chest);
  ctx.rotate(pose.nod);
  drawSprite(ctx, parts.head, -NECK.x, -NECK.y, { flash });
  ctx.restore();
  const arm = (joint, at) => segment(ctx, parts.upper, joint.x, joint.y - pose.chest, at.first, flash);
  const forearm = (at) => segment(ctx, parts.fore, at.x, at.y, at.second, flash);
  arm(JOINTS.off, off);
  arm(JOINTS.main, main);
  if (classId !== 'archer') forearm(off);
  drawSprite(ctx, parts.pads, 0, -pose.chest, { flash });
  // In guardia lo scudo (o il tomo) passa davanti all'arma
  if (!state.parry) drawOff(ctx, parts, off.hand, state);
  drawMain(ctx, parts, main.hand, pose, state);
  forearm(main);
  if (classId === 'archer') forearm(off);
  if (state.parry) drawOff(ctx, parts, off.hand, state);
}

function drawBack(ctx, parts, pose, state) {
  const { flash } = state;
  if (state.classId === 'archer') drawSprite(ctx, parts.off, -9, -31, { flash, angle: -0.3 });
  ctx.save();
  ctx.translate(0, -36);
  ctx.transform(1, 0, -pose.cape, 1, 0, 0);
  drawSprite(ctx, parts.cape, 0, 36, { flash });
  ctx.restore();
}

// Attorno alla vita, così i piedi restano a terra
function leaning(ctx, angle, draw) {
  ctx.save();
  ctx.translate(0, JOINTS.waist);
  ctx.rotate(angle);
  ctx.translate(0, -JOINTS.waist);
  draw();
  ctx.restore();
}

function drawFigure(ctx, parts, pose, state) {
  leaning(ctx, pose.lean, () => drawBack(ctx, parts, pose, state));
  // In sella la gamba lontana sta dietro il destriero
  if (!state.mounted) drawLeg(ctx, parts, 'back', pose.legs.back, state.flash);
  drawLeg(ctx, parts, 'front', pose.legs.front, state.flash);
  leaning(ctx, pose.lean, () => drawTorso(ctx, parts, pose, state));
}

function stateOf(game, now, side) {
  const p = game.hero;
  const look = lookFor(game);
  const opts = spriteOptions(look, side, p.hd);
  const { reducedFx } = getSettings();
  const fade = game.auraAlpha ?? 1;
  return {
    classId: CLASSES.includes(p.classId) ? p.classId : 'warrior',
    opts, look, now,
    rank: Math.max(0, RARITY_ORDER.indexOf(opts.weapon)),
    flash: p.hitFlash > HERO_FLASH,
    parry: Boolean(p.parry),
    mounted: Boolean(p.mount),
    reduced: reducedFx,
    shine: 0.5 * fade * (reducedFx ? 0.5 : 1),
    // In guardia e in schivata l'aura si spegne: non deve coprire la lettura del momento
    aura: p.parry || p.dodge ? null : { now, reduced: reducedFx, fade },
  };
}

// `false` se gli sprite non sono pronti: chi chiama usa il disegno vettoriale
export function drawHeroSprite(ctx, game, now) {
  const p = game.hero;
  const m = recall(game, now);
  const state = stateOf(game, now, m.side);
  const parts = heroLayers(state.classId, state.opts);
  if (!parts) return false;

  const { charge } = p;
  const pose = heroPose({
    classId: state.classId, now,
    aim: Math.atan2(Math.sin(p.angle), Math.cos(p.angle) * m.side),
    swing: attack(p.swingTimer),
    phase: p.walkPhase, dir: m.dir,
    moving: Boolean(p.dodge) || now < m.movingUntil,
    cast: castOf(m, now),
    charge: charge ? 1 - Math.max(0, Math.min(1, charge.time / charge.windup)) * 0.7 : 0,
    parry: state.parry,
    wounded: p.stats?.maxHp > 0 && p.hp / p.stats.maxHp < WOUNDED,
    hurt: Math.max(0, Math.min(1, p.hitFlash)),
    mounted: state.mounted,
    still: state.reduced,
  });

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
  ctx.scale(m.side * SIZE, SIZE);
  drawFigure(ctx, parts, pose, state);
  ctx.restore();
  return true;
}

// Chi è a terra: lo stesso eroe steso sul fianco, senza aure. `false` se gli sprite non sono pronti
export function drawFallenHero(ctx, game, now) {
  const { hero } = game;
  const side = sideOf(hero);
  const state = { ...stateOf(game, now, side), aura: null, parry: false, mounted: false, flash: false, rank: 0, reduced: true };
  const parts = heroLayers(state.classId, state.opts);
  if (!parts) return false;
  state.rank = Math.max(0, RARITY_ORDER.indexOf(state.opts.weapon));
  state.shine = 0;
  const pose = heroPose({ classId: state.classId, now: 0, aim: 0.5, swing: { k: 0, weight: 0 }, phase: 0, dir: 1, cast: 0, charge: 0, hurt: 0, wounded: true, still: true });
  // L'arma è scivolata lungo il fianco
  Object.assign(pose, { main: { x: 13, y: -20 }, angle: 1.25, bob: 0 });
  ctx.save();
  ctx.translate(hero.x + side * 26, hero.y + 12);
  ctx.scale(side * SIZE, SIZE);
  ctx.rotate(-1.42);
  drawFigure(ctx, parts, pose, state);
  ctx.restore();
  return true;
}

// Immagine residua della schivata: mantello, corpo e testa
export function drawHeroGhost(ctx, game, x, y, alpha) {
  const side = sideOf(game.hero);
  const parts = heroLayers(game.hero.classId, spriteOptions(lookFor(game), side, game.hero.hd));
  if (!parts) return false;
  const layers = [parts.cape, parts.body, parts.head, parts.pads];
  ctx.save();
  ctx.translate(x, y + FEET);
  ctx.scale(side * SIZE, SIZE);
  ctx.globalAlpha = alpha;
  for (const layer of layers) drawSprite(ctx, layer, 0, 0, { flash: true });
  ctx.globalAlpha = alpha * 0.8;
  for (const layer of layers) drawSprite(ctx, layer, 0, 0);
  ctx.restore();
  return true;
}
