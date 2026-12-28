import { BUFFS } from '../../data/config.js';
import { INK } from './vfx/brush.js';

// Segni dei buff sull'eroe: sola lettura, nessuna casualità, nessuna allocazione a ogni frame.
// Al massimo 2 livelli, per priorità: aura a terra, orbitali, scia, contorno del debuff

const MAX_LAYERS = 2;
const MAX_ORBS = 5;
const TRAIL = 10;
const TRAIL_STEP = 0.035;
const SPRITE = 64;

const sprites = new Map();
// Scia: posizioni in un anello preallocato
const trailX = new Float32Array(TRAIL);
const trailY = new Float32Array(TRAIL);
let head = 0;
let length = 0;
let sampled = 0;

const view = { aura: null, auraOrder: -1, orbs: 0, orbColor: null, trail: null, tint: null };

function makeSprite(color) {
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE;
  canvas.height = SPRITE;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
  glow.addColorStop(0, `${color}ff`);
  glow.addColorStop(0.55, `${color}66`);
  glow.addColorStop(1, `${color}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SPRITE, SPRITE);
  return canvas;
}

// Gli aloni si disegnano una volta sola, per tutte le tinte del catalogo
function sprite(color) {
  if (!sprites.size) for (const { color: c } of Object.values(BUFFS)) if (!sprites.has(c)) sprites.set(c, makeSprite(c));
  return sprites.get(color);
}

function stamp(ctx, color, x, y, size, alpha) {
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite(color), x - size / 2, y - size / 2, size, size);
}

function add(def, stacks) {
  const hint = def.visualHint;
  if (hint === 'aura' && def.order > view.auraOrder) {
    view.aura = def.color;
    view.auraOrder = def.order;
  } else if (hint === 'orbit' && stacks > view.orbs) {
    view.orbs = stacks;
    view.orbColor = def.color;
  } else if (hint === 'trail') view.trail = def.color;
  else if (hint === 'tint') view.tint = def.color;
}

// Cosa c'è da mostrare, con i livelli oltre il secondo spenti
export function readVisuals(game) {
  view.aura = view.orbColor = view.trail = view.tint = null;
  view.auraOrder = -1;
  view.orbs = 0;
  const { hero } = game;
  for (const id in game.buffs) add(BUFFS[id], game.buffs[id].stacks);
  if (hero.buffTimer > 0) add(BUFFS.skill_buff, 1);
  if (hero.eclipseTime > 0) add(BUFFS.eclipse, 1);
  if (hero.hunterStacks > 0) add(BUFFS.hunter, hero.hunterStacks);
  if (game.dungeon?.poison) add(BUFFS.poison, 1);

  let layers = view.aura ? 1 : 0;
  if (view.orbs && ++layers > MAX_LAYERS) view.orbs = 0;
  if (view.trail && ++layers > MAX_LAYERS) view.trail = null;
  if (view.tint && ++layers > MAX_LAYERS) view.tint = null;
  return view;
}

// Tratti disuguali: il giro sembra inciso, non tracciato a compasso
const CARVED = [34, 5, 15, 4, 26, 6];
const WHOLE = [];
const SQUASH = 0.55;
const RUNES = 6;

function ring(ctx, color, x, y, radius, width, alpha) {
  ctx.setLineDash(CARVED);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash(WHOLE);
}

// Rombi attorno ai piedi, grandi e piccoli, in un tracciato solo
function runes(ctx, radius, turn) {
  ctx.beginPath();
  for (let i = 0; i < RUNES; i++) {
    const a = turn + (i * Math.PI * 2) / RUNES;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const size = i % 2 ? 4 : 6.5;
    ctx.moveTo(c * (radius + size), s * (radius + size));
    ctx.lineTo(c * radius - s * size, s * radius + c * size);
    ctx.lineTo(c * (radius - size), s * (radius - size));
    ctx.lineTo(c * radius + s * size, s * radius - c * size);
    ctx.closePath();
  }
}

// Scudo assorbente: guscio di lastre a spigoli attorno all'eroe, con un filo di luce in alto a sinistra
const FACETS = 8;
export function drawShieldShell(ctx, hero, now, reduced) {
  const r = hero.radius + 14;
  const turn = Math.PI / FACETS;
  ctx.save();
  ctx.translate(hero.x, hero.y - 2);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < FACETS; i++) {
    const a = turn + (i * Math.PI * 2) / FACETS;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#38bdf8';
  ctx.fill();
  // Spigoli interrotti: ogni lastra è staccata dalla vicina
  ctx.beginPath();
  for (let i = 0; i < FACETS; i++) {
    const a = turn + (i * Math.PI * 2) / FACETS;
    const b = a + (Math.PI * 2) / FACETS;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const dx = Math.cos(b) * r - x;
    const dy = Math.sin(b) * r - y;
    ctx.moveTo(x + dx * 0.1, y + dy * 0.1);
    ctx.lineTo(x + dx * 0.9, y + dy * 0.9);
  }
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.3;
  ctx.stroke();
  // Venature verso il centro
  ctx.beginPath();
  for (let i = 0; i < FACETS; i += 2) {
    const a = turn + (i * Math.PI * 2) / FACETS;
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74);
  }
  ctx.globalAlpha = reduced ? 0.4 : 0.42 + Math.sin(now * 3) * 0.16;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawTrail(ctx, hero, color, now) {
  if (now - sampled >= TRAIL_STEP) {
    sampled = now;
    trailX[head] = hero.x;
    trailY[head] = hero.y;
    head = (head + 1) % TRAIL;
    if (length < TRAIL) length += 1;
  }
  for (let i = 1; i < length; i++) {
    const at = (head - 1 - i + TRAIL * 2) % TRAIL;
    // Da fermo non lascia scia
    if (Math.abs(trailX[at] - hero.x) + Math.abs(trailY[at] - hero.y) < 6) continue;
    stamp(ctx, color, trailX[at], trailY[at], hero.radius * (2.2 - i * 0.12), 0.32 * (1 - i / TRAIL));
  }
}

// Sotto l'eroe: scia e aura runica
export function drawBuffGround(ctx, game, now, reduced) {
  // Le anteprime della scheda non hanno buff (e non devono toccare la scia)
  if (!game.buffs) return;
  const { hero } = game;
  const v = readVisuals(game);
  if (!v.trail || reduced) length = 0;
  ctx.save();
  if (v.trail && !reduced) drawTrail(ctx, hero, v.trail, now);
  if (v.aura) {
    const pulse = reduced ? 0 : Math.sin(now * 5) * 0.5 + 0.5;
    if (!reduced) stamp(ctx, v.aura, hero.x, hero.y, hero.radius * 4.4, 0.34 + pulse * 0.16);
    // Ai piedi, in prospettiva; le rune girano piano
    ctx.save();
    ctx.translate(hero.x, hero.y + 10);
    ctx.scale(1, SQUASH);
    if (!reduced) {
      runes(ctx, hero.radius + 19, now * 0.6);
      ctx.globalAlpha = 0.75 + pulse * 0.2;
      ctx.fillStyle = v.aura;
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ring(ctx, v.aura, 0, 0, hero.radius + 9, 3.5, 0.85);
    ctx.restore();
  }
  ctx.restore();
}

// Sopra l'eroe: una sfera per carica e il contorno del debuff
export function drawBuffOver(ctx, game, now, reduced) {
  if (reduced || !game.buffs) return;
  const { hero } = game;
  const v = view;
  ctx.save();
  const orbs = Math.min(MAX_ORBS, v.orbs);
  for (let i = 0; i < orbs; i++) {
    const a = now * 2.4 + (i * Math.PI * 2) / orbs;
    stamp(ctx, v.orbColor, hero.x + Math.cos(a) * (hero.radius + 13), hero.y + Math.sin(a) * (hero.radius + 9), 13, 1);
  }
  if (v.tint) ring(ctx, v.tint, hero.x, hero.y, hero.radius + 4, 2, 0.45 + Math.sin(now * 8) * 0.3);
  ctx.restore();
}
