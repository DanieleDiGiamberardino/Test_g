// Nebbia sulle mappe e sulle sale ignote. Maschere piccole ingrandite dal canvas: il bordo sfuma da solo
import { GRID, isPartSeen } from '../ExploreSystem.js';
import { layoutBounds } from './DungeonRenderer.js';

const FADE = 0.45;
const FOG = [9, 13, 24];
const FOG_ALPHA = 240;
const fog = { canvas: null, image: null, shown: new Float32Array(GRID * GRID), cells: null, seq: -1, busy: false, last: 0 };

function paintMask() {
  const { data } = fog.image;
  for (let i = 0; i < fog.shown.length; i++) {
    [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]] = FOG;
    data[i * 4 + 3] = (1 - fog.shown[i]) * FOG_ALPHA;
  }
  fog.canvas.getContext('2d').putImageData(fog.image, 0, 0);
}

// Una volta per fotogramma, prima di `drawFog`: rifà la maschera solo se si è svelato qualcosa
export function updateFog(game, now, reduced) {
  const cells = game.fogOn && !game.dungeon ? game.explored[game.currentZone] : null;
  if (!cells) return;
  if (!fog.canvas) {
    fog.canvas = document.createElement('canvas');
    fog.canvas.width = GRID;
    fog.canvas.height = GRID;
    fog.image = fog.canvas.getContext('2d').createImageData(GRID, GRID);
  }
  const step = Math.min(0.1, now - fog.last) / FADE;
  fog.last = now;
  const swapped = fog.cells !== cells;
  if (!swapped && !fog.busy && fog.seq === game.exploreSeq) return;
  // Regione appena caricata o effetti ridotti: nessuna dissolvenza
  const snap = swapped || reduced;
  fog.busy = false;
  for (let i = 0; i < cells.length; i++) {
    fog.shown[i] = snap ? cells[i] : Math.min(cells[i], fog.shown[i] + step);
    if (fog.shown[i] < cells[i]) fog.busy = true;
  }
  Object.assign(fog, { cells, seq: game.exploreSeq });
  paintMask();
}

export function drawFog(ctx, game, size) {
  if (!game.fogOn || !fog.canvas || fog.cells !== game.explored[game.currentZone]) return;
  ctx.drawImage(fog.canvas, 0, 0, size, size);
}

// Velo sul pavimento delle sale ignote, in scala ridotta. Si disegna subito dopo il pavimento: nemici,
// preavvisi e proiettili restano sempre sopra
const SCALE = 1 / 8;
const veil = { canvas: null, seen: null, count: -1, box: null };

function trace(ctx, { shape: s }, grow) {
  ctx.beginPath();
  if (s.radius !== undefined) ctx.arc(s.x, s.y, s.radius + grow, 0, Math.PI * 2);
  else ctx.rect(s.x - grow, s.y - grow, s.w + grow * 2, s.h + grow * 2);
  ctx.fill();
}

function paintVeil(game) {
  const { layout } = game.dungeon;
  veil.box = layoutBounds(layout);
  veil.canvas ||= document.createElement('canvas');
  veil.canvas.width = Math.ceil(veil.box.w * SCALE);
  veil.canvas.height = Math.ceil(veil.box.h * SCALE);
  const ctx = veil.canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);
  ctx.translate(-veil.box.x, -veil.box.y);
  ctx.fillStyle = 'rgb(7, 10, 18)';
  const parts = [...layout.corridors, ...layout.rooms];
  for (const p of parts) if (!isPartSeen(game, p)) trace(ctx, p, 18);
  ctx.globalCompositeOperation = 'destination-out';
  for (const p of parts) if (isPartSeen(game, p)) trace(ctx, p, 18);
}

export function drawDungeonVeil(ctx, game) {
  if (!game.fogOn || !game.dungeonSeen) return;
  const { parts } = game.dungeonSeen;
  if (veil.seen !== parts || veil.count !== parts.size) {
    paintVeil(game);
    Object.assign(veil, { seen: parts, count: parts.size });
  }
  const { x, y } = veil.box;
  ctx.globalAlpha = 0.78;
  ctx.drawImage(veil.canvas, x, y, veil.canvas.width / SCALE, veil.canvas.height / SCALE);
  ctx.globalAlpha = 1;
}
