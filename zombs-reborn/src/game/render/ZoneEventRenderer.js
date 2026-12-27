// Evento di Zona sul campo e sulle mappe: cerchio a terra, richiamo sopra il landmark, segnalini
import { ZONE_EVENTS } from '../../data/zoneEvents.js';
import { drawLabel } from './LandmarkRenderer.js';

const TAU = Math.PI * 2;

function arc(ctx, x, y, r, from, to, width, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, from, to);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

// A terra, sotto landmark ed eroi. `reduced`: niente pulsazione né rotazione
export function drawZoneEvent(ctx, game, now, reduced = false) {
  const ev = game.zoneEvent;
  if (!ev) return;
  const def = ZONE_EVENTS[ev.type];
  const { x, y } = ev.spot;
  const wave = reduced ? 0.5 : (Math.sin(now * 3) + 1) / 2;
  ctx.save();
  ctx.lineCap = 'round';
  if (ev.state === 'offer') {
    ctx.globalAlpha = 0.16 + wave * 0.1;
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 92, 60, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.55 + wave * 0.35;
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 92 + wave * 8, 60 + wave * 5, 0, 0, TAU);
    ctx.lineWidth = 4;
    ctx.strokeStyle = def.color;
    ctx.stroke();
    ctx.restore();
    return;
  }
  // Il raggio conta solo per la Pietra: lì è pieno e mostra l'avanzamento, altrove è un segno tratteggiato
  const holds = Boolean(def.hold);
  if (holds) {
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(x, y, def.radius, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 0.9;
  if (!holds) ctx.setLineDash([26, 20]);
  if (!holds && !reduced) ctx.lineDashOffset = -now * 24;
  arc(ctx, x, y, def.radius, 0, TAU, holds ? 7 : 5, 'rgba(12, 14, 22, 0.55)');
  arc(ctx, x, y, def.radius, 0, TAU, 3, def.color);
  ctx.setLineDash([]);
  if (holds && ev.progress > 0) arc(ctx, x, y, def.radius, -Math.PI / 2, -Math.PI / 2 + TAU * (ev.progress / ev.goal), 8, '#fef3c7');
  ctx.restore();
}

// Sopra nemici ed eroi: cosa c'è e come si avvia
const BANNER_TIME = 2.6;
export function drawEventLabel(ctx, game) {
  const ev = game.zoneEvent;
  if (!ev) return;
  const def = ZONE_EVENTS[ev.type];
  // All'avvio il titolo a tutto schermo dice già tutto
  if (ev.state === 'active' && def.limit - ev.time < BANNER_TIME) return;
  const text = ev.state === 'offer' ? `[E] ${def.name}` : `${def.name} • ${ev.progress}/${ev.goal}${def.unit}`;
  drawLabel(ctx, text, ev.spot.x, ev.spot.y - 112, def.color);
}

function diamond(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.8, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.8, y);
  ctx.closePath();
}

// Segnalino pulsante dell'evento, `scale` = pixel della mappa per unità di mondo
export function drawEventMark(ctx, ev, scale, r, now) {
  const { color } = ZONE_EVENTS[ev.type];
  const x = ev.spot.x * scale;
  const y = ev.spot.y * scale;
  const pulse = (now * (ev.state === 'active' ? 1.4 : 0.8)) % 1;
  ctx.save();
  ctx.globalAlpha = 1 - pulse;
  arc(ctx, x, y, r + pulse * r * 1.6, 0, TAU, 2, color);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#0b0e16';
  ctx.stroke();
  ctx.fillStyle = '#0b0e16';
  ctx.font = `900 ${Math.round(r * 1.7)}px Rubik, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('!', x, y + r * 0.6);
  ctx.restore();
}

// Taglia in evidenza: un rombo scuro col bordo chiaro, per non competere col cerchio giallo della Campagna
export function drawBountyMark(ctx, x, y, r) {
  diamond(ctx, x, y, r);
  ctx.fillStyle = 'rgba(11, 14, 22, 0.7)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(11, 14, 22, 0.8)';
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#e8c98a';
  ctx.stroke();
}
