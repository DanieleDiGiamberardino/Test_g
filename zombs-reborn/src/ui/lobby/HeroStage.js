// Il palco della Shell: eroe grande sul piedistallo e medaglioni. I canvas prendono la misura reale a schermo,
// così a ogni risoluzione il disegno resta nitido
import { drawClassPreview } from '../HeroPreview.js';

// Dove poggia l'eroe e quanto è grande, in quota all'altezza del canvas
const STAGE = { ground: 0.763, size: 0.0076 };
const STATION = { ground: 0.838, size: 0.0077, x: -5 };
// Testa e spalle: altezza inquadrata e centro del volto, in unità dell'eroe
const BUST = { span: 36, x: 4, y: -24 };
const FEET = 27;
// I medaglioni bastano a un ritmo più lento: uno ogni tanti fotogrammi, a turno
const MEDAL_EVERY = 5;
const drawn = new WeakSet();
let frame = 0;

export const stageHtml = (body = '', color = '#8a6a3c') => `<div class="stage-glow" style="--cls:${color}"></div><div class="stage">${body || '<canvas class="stage-hero" width="640" height="612"></canvas>'}</div>`;

// Allinea il buffer ai pixel dello schermo; `false` se il canvas non è visibile
function fit(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * ratio);
  const h = Math.round(canvas.clientHeight * ratio);
  if (!w || !h) return false;
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
  return true;
}

export function drawStage(canvas, classId, source, now, { ground, size, x = 0 } = STAGE) {
  if (!canvas || !fit(canvas)) return;
  const { height } = canvas;
  const scale = height * size;
  drawClassPreview(canvas, classId, source, now, { scale, lift: height * (0.5 - ground) + FEET * scale, shift: x * scale });
}

// Membro della squadra nella sua nicchia
export const drawStation = (canvas, classId, look, now) => drawStage(canvas, classId, { look }, now, STATION);

// Busto nel medaglione. `turn`: il suo turno nel giro
export function drawMedal(canvas, classId, source, now, turn = 0) {
  if (!canvas || (drawn.has(canvas) && (frame + turn) % MEDAL_EVERY)) return;
  if (!fit(canvas)) return;
  drawn.add(canvas);
  drawBust(canvas, classId, source, now);
}

// Testa e spalle alla misura che il canvas ha già: nell'HUD non si legge il layout a ogni fotogramma
export function drawBust(canvas, classId, source, now) {
  const scale = canvas.height / BUST.span;
  drawClassPreview(canvas, classId, source, now, { scale, attack: false, lift: BUST.y * scale, shift: -BUST.x * scale });
}

export const nextFrame = () => { frame += 1; };
