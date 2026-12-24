import { RARITIES } from '../../data/config.js';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawHero(ctx, game, now) {
  const p = game.hero;
  const swing = Math.sin((p.swingTimer / 0.2) * Math.PI) * 1.45;
  const sway = Math.sin(p.walkPhase) * 2.2;
  const flash = p.hitFlash > 0.2;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 7, p.radius, p.radius * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.buffTimer > 0) {
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.55 + Math.sin(now * 9) * 0.25})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius + 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (p.shield > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
    ctx.lineWidth = 2.5;
    circle(ctx, p.x, p.y, p.radius + 13);
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.strokeStyle = '#1e293b';

  // Spada: il colore della lama segue la rarità dell'arma
  const weapon = game.equipped.weapon;
  ctx.save();
  ctx.rotate(-0.65 + swing);
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(10, 11, 10, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(18, 5, 4, 17);
  ctx.strokeRect(18, 5, 4, 17);
  ctx.fillStyle = weapon ? RARITIES[weapon.rarity].color : '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.lineTo(50, 13.5);
  ctx.lineTo(22, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.lineWidth = 3.5;
  ctx.fillStyle = flash ? '#fca5a5' : '#fcd34d';
  circle(ctx, 14 + sway, -15, 7);
  circle(ctx, 14 - sway, 15, 7);

  const armor = game.equipped.armor;
  ctx.fillStyle = flash ? '#ef4444' : '#2563eb';
  circle(ctx, 0, 0, p.radius);
  if (armor) {
    ctx.strokeStyle = RARITIES[armor.rarity].color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius - 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
  }

  const helm = game.equipped.helm;
  ctx.fillStyle = flash ? '#fca5a5' : '#fbbf24';
  circle(ctx, 3, 0, 11);
  if (helm) {
    ctx.fillStyle = RARITIES[helm.rarity].color;
    ctx.beginPath();
    ctx.arc(3, 0, 11, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(10, -4, 2.2, 0, Math.PI * 2);
  ctx.arc(10, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
