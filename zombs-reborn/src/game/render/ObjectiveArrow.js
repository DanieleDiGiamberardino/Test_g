// Freccia d'oro al bordo dello schermo verso la meta della Campagna, con la distanza. Sparisce quando la
// meta è inquadrata: lì ci sono già la tana, il varco o l'ingresso
import { campaignGuide } from '../CampaignGuide.js';
import { edgePoint, PIXELS_PER_METER } from './coop/OffscreenArrows.js';

const GOLD = '#facc15';
const PAD = 40;

export function drawObjectiveArrow(ctx, game, camX, camY, w, h, now, reduced = false) {
  if (game.dungeon || game.inMenu || game.hero.dead) return;
  const guide = campaignGuide(game);
  const target = guide?.target;
  if (!target) return;
  const sx = target.x - camX;
  const sy = target.y - camY;
  if (sx >= PAD && sx <= w - PAD && sy >= PAD && sy <= h - PAD) return;
  const angle = Math.atan2(sy - h / 2, sx - w / 2);
  const edge = edgePoint(angle, w, h);
  // In squadra il bordo è delle frecce dei compagni
  const inset = game.allies?.size ? 48 : 0;
  const bob = reduced ? 0 : Math.sin(now * 4) * 3;
  const training = target === guide.training;
  ctx.save();
  ctx.translate(edge.x - Math.cos(angle) * (inset + bob), edge.y - Math.sin(angle) * (inset + bob));
  ctx.save();
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-9, -13);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-9, 13);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(10, 10, 16, 0.85)';
  ctx.stroke();
  // Vuota verso l'allenamento, piena verso la meta: come gli anelli delle mappe
  ctx.fillStyle = training ? 'rgba(10, 10, 16, 0.85)' : GOLD;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = training ? GOLD : '#fef3c7';
  ctx.stroke();
  ctx.restore();
  const text = `${Math.round(Math.hypot(target.x - game.hero.x, target.y - game.hero.y) / PIXELS_PER_METER)} m`;
  ctx.font = '800 12px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(10, 10, 16, 0.9)';
  ctx.strokeText(text, 0, 32);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(text, 0, 32);
  ctx.restore();
}
