// Tane dei Draghi, cotte nel terreno, e bordo spezzato del raggio oltre il quale il Drago torna indietro
import { ENEMY_TYPES } from '../../../data/config.js';
import { LEASH } from '../../MobAI.js';
import { blob, jaggedRing, polyline, scatter, trace } from './paint.js';

// Avorio scaldato dalla sabbia
const BONE = '#e6d8bd';

export function lairOf(zone, landscape) {
  if (!landscape.lair) return null;
  const spawn = zone.spawns.find((s) => s.id === landscape.lair.spawn);
  if (!spawn) return null;
  return { x: spawn.x, y: spawn.y, radius: spawn.radius, kind: landscape.lair.kind, reach: ENEMY_TYPES[spawn.type].leash || LEASH };
}

function solid(ctx, points, fill, stroke = '#14141c', width = 2.5) {
  trace(ctx, points);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

// Punta rivolta in alto, con la faccia in luce. `lean` sposta la cima di lato
function shard(ctx, x, y, w, h, lean, [dark, light]) {
  const tip = x - w * 0.2 + lean;
  solid(ctx, [[x - w, y], [tip, y - h], [x + w * 0.35 + lean * 0.5, y - h * 0.55], [x + w, y]], dark);
  solid(ctx, [[x - w * 0.7, y - 3], [tip, y - h * 0.9], [x, y - 3]], light, light, 1);
}

// Ghiaccio della cresta: ombra e luce, dal ciano al blu profondo
const ICE = [['#6fa6c8', '#e6f6ff'], ['#4b8bb5', '#bfe4f7'], ['#83bdd6', '#f1fbff'], ['#3d749f', '#9fd2ee']];

const PAINTERS = {
  bones(ctx, l, rng) {
    blob(ctx, l.x, l.y, l.radius * 1.18, l.radius * 0.98, 0, 'rgba(255, 214, 150, 0.3)');
    solid(ctx, jaggedRing(rng, l.x, l.y, l.radius * 0.92, 30, 0.12), 'rgba(96, 44, 18, 0.55)', 'rgba(255, 220, 160, 0.55)', 10);
    blob(ctx, l.x, l.y + 8, l.radius * 0.6, l.radius * 0.52, 0, 'rgba(60, 24, 10, 0.45)');
    ctx.lineCap = 'round';
    // Cassa toracica e colonna di una preda enorme
    for (let i = 0; i < 6; i++) {
      const x = l.x - 130 + i * 48;
      const h = 74 - Math.abs(i - 2.5) * 12;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x, l.y + 70);
        ctx.quadraticCurveTo(x + 30 * side, l.y + 70 + h * side * 0.4, x + 20, l.y + 70 + h * side);
        ctx.lineWidth = 11;
        ctx.strokeStyle = '#4a2e16';
        ctx.stroke();
        ctx.lineWidth = 7;
        ctx.strokeStyle = BONE;
        ctx.stroke();
      }
    }
    polyline(ctx, [[l.x - 160, l.y + 74], [l.x + 150, l.y + 68]], 12, BONE);
    solid(ctx, [[l.x + 140, l.y + 40], [l.x + 196, l.y + 46], [l.x + 208, l.y + 68], [l.x + 186, l.y + 92], [l.x + 140, l.y + 96]], BONE);
    blob(ctx, l.x + 170, l.y + 62, 9, 11, 0, '#3a2410');
    for (let i = 0; i < 16; i++) {
      const a = rng.next() * Math.PI * 2;
      const d = l.radius * rng.range(0.5, 1.05);
      const x = l.x + Math.cos(a) * d;
      const y = l.y + Math.sin(a) * d;
      const b = rng.next() * Math.PI;
      polyline(ctx, [[x, y], [x + Math.cos(b) * 26, y + Math.sin(b) * 26]], 5, '#d8c6a4');
    }
  },
  glacier(ctx, l, rng) {
    solid(ctx, jaggedRing(rng, l.x, l.y, l.radius * 1.05, 26, 0.18), 'rgba(196, 232, 255, 0.6)', 'rgba(255, 255, 255, 0.75)', 6);
    solid(ctx, jaggedRing(rng, l.x, l.y, l.radius * 0.66, 18, 0.14), 'rgba(92, 164, 208, 0.5)', 'rgba(235, 248, 255, 0.6)', 3);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      polyline(ctx, [[l.x, l.y], [l.x + Math.cos(a) * l.radius * 0.4, l.y + Math.sin(a + 0.25) * l.radius * 0.4], [l.x + Math.cos(a) * l.radius * 0.95, l.y + Math.sin(a) * l.radius * 0.95]], 2, 'rgba(255, 255, 255, 0.6)');
    }
    // Cresta frastagliata sul lato nord e ai fianchi: a sud si entra
    for (let i = 0; i < 17; i++) {
      const a = Math.PI * 0.82 + (i / 16) * Math.PI * 1.36;
      const x = l.x + Math.cos(a) * l.radius * 1.02;
      const y = l.y + Math.sin(a) * l.radius * 0.96;
      // Alte e basse alternate, piegate verso l'esterno come spinte dal ghiaccio
      const h = i % 3 === 0 ? rng.range(98, 132) : rng.range(38, 84);
      const lean = Math.cos(a) * h * 0.28 + rng.range(-12, 12);
      const w = rng.range(17, 30);
      if (i % 2) shard(ctx, x + rng.range(14, 24), y + 16, w * 0.6, h * 0.5, lean * 0.6 + rng.range(-6, 6), rng.pick(ICE));
      shard(ctx, x, y + 14, w, h, lean, rng.pick(ICE));
    }
  },
  magma(ctx, l, rng) {
    solid(ctx, jaggedRing(rng, l.x, l.y, l.radius * 1.02, 24, 0.14), 'rgba(12, 6, 18, 0.72)', 'rgba(150, 60, 34, 0.55)', 7);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + rng.range(-0.2, 0.2);
      const points = [0.18, 0.42, 0.68, 0.94].map((k) => [l.x + Math.cos(a + rng.range(-0.18, 0.18)) * l.radius * k, l.y + Math.sin(a + rng.range(-0.18, 0.18)) * l.radius * k]);
      polyline(ctx, points, 14, 'rgba(180, 52, 14, 0.35)');
      polyline(ctx, points, 4, '#fb923c');
      polyline(ctx, points, 1.5, '#fde68a');
    }
    solid(ctx, jaggedRing(rng, l.x, l.y, l.radius * 0.24, 14, 0.2), '#a8360f', '#fdba74', 4);
    scatter(ctx, rng, l.x, l.y, l.radius * 0.18, 12, [3, 9], '#fbbf24');
    // Colonne di basalto a gruppi lungo il bordo
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * 0.8 + (i / 14) * Math.PI * 1.4;
      const x = l.x + Math.cos(a) * l.radius * 1.04;
      const y = l.y + Math.sin(a) * l.radius * 0.98;
      for (const dx of [-17, 1, 18]) {
        const h = rng.range(30, 78);
        solid(ctx, [[x + dx - 10, y + 12], [x + dx - 10, y - h], [x + dx - 1, y - h - 6], [x + dx + 9, y - h], [x + dx + 9, y + 12]], '#2c2636');
        solid(ctx, [[x + dx - 10, y - h], [x + dx - 1, y - h - 6], [x + dx + 9, y - h], [x + dx - 1, y - h + 5]], '#5b5470', '#14141c', 1.5);
      }
    }
  },
};

const BORDER = { bones: BONE, glacier: '#1e3a52', magma: '#fb923c' };
const BORDER_ALPHA = { bones: 0.45, glacier: 0.75, magma: 0.45 };

// Archi interrotti con una pietra a ogni ripresa: si vede dove finisce la caccia del Drago
function drawReach(ctx, l, rng) {
  const parts = 44;
  ctx.lineCap = 'round';
  for (let i = 0; i < parts; i++) {
    const a = (i / parts) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.reach, a, a + (Math.PI * 2 / parts) * 0.45);
    ctx.globalAlpha = BORDER_ALPHA[l.kind];
    ctx.lineWidth = 5;
    ctx.strokeStyle = BORDER[l.kind];
    ctx.stroke();
    ctx.globalAlpha = BORDER_ALPHA[l.kind] + 0.25;
    const x = l.x + Math.cos(a) * l.reach;
    const y = l.y + Math.sin(a) * l.reach;
    blob(ctx, x, y, rng.range(5, 9), rng.range(4, 7), a, BORDER[l.kind]);
  }
  ctx.globalAlpha = 1;
}

export function drawLair(ctx, lair, rng) {
  if (!lair) return;
  ctx.save();
  PAINTERS[lair.kind](ctx, lair, rng);
  drawReach(ctx, lair, rng);
  ctx.restore();
}
