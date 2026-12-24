export function drawAmbientWeather(ctx, weatherMotes, chId, w, h, now) {
  ctx.save();
  for (let i = 0; i < weatherMotes.length; i++) {
    const m = weatherMotes[i];
    let px, py;

    if (chId === 1) {
      px = ((m.x * w + now * 16 * m.speed + Math.sin(now + m.phase) * 18) % w + w) % w;
      py = ((m.y * h + Math.cos(now * 0.8 + m.phase) * 22) % h + h) % h;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.beginPath();
      ctx.arc(px, py, m.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    } else if (chId === 2) {
      px = ((m.x * w + now * 130 * m.speed) % w + w) % w;
      py = ((m.y * h + now * 18 * m.speed) % h + h) % h;
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 10 * m.speed, py + 1.5);
      ctx.stroke();
    } else if (chId === 3) {
      px = ((m.x * w + Math.sin(now * 1.4 + m.phase) * 24 + now * 18) % w + w) % w;
      py = ((m.y * h + now * 52 * m.speed) % h + h) % h;
      ctx.fillStyle = 'rgba(240, 249, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(px, py, m.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (chId === 5) {
      // Cenere che scende piano, con qualche brace
      px = ((m.x * w + Math.sin(now + m.phase) * 26) % w + w) % w;
      py = ((m.y * h + now * 24 * m.speed) % h + h) % h;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(251, 146, 60, 0.55)' : 'rgba(203, 213, 225, 0.28)';
      ctx.beginPath();
      ctx.arc(px, py, m.size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      px = ((m.x * w + Math.sin(now * 2 + m.phase) * 20) % w + w) % w;
      py = ((m.y * h - now * 42 * m.speed) % h + h) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.45)' : 'rgba(192, 132, 252, 0.45)';
      ctx.beginPath();
      ctx.arc(px, py, m.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawVignette(ctx, w, h, darkness) {
  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.72);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, `rgba(2, 6, 23, ${0.24 + darkness * 0.22})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}
