// Sopra i nemici: stati, barre, nomi e alone degli Obelischi. Le insegne degli Élite stanno in EliteSigns.js. Solo lettura
import { COMBO_STATES } from '../../data/config.js';
import { mobTop } from './MobSprite.js';

// Stati di Combo: alone sul corpo se Congelato o Consacrato, un rombo per gli altri sopra il livello
function drawStates(ctx, m, by) {
  const on = Object.keys(COMBO_STATES).filter((id) => m.states?.[id] > 0);
  for (const id of ['frozen', 'consecrated']) {
    if (!on.includes(id)) continue;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = COMBO_STATES[id].color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.radius + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  on.forEach((id, i) => {
    const x = m.x + (i - (on.length - 1) / 2) * 11;
    const y = by - 19;
    ctx.fillStyle = COMBO_STATES[id].color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + 4.5, y);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x - 4.5, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

// Alone degli Obelischi: chi ci sta dentro è potenziato
export function drawObeliskAuras(ctx, mobs, now) {
  for (const o of mobs) {
    if (!o.def.obelisk || o.dead) continue;
    ctx.fillStyle = 'rgba(244, 63, 94, 0.07)';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = -now * 14;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.def.buffRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawMobStatus(ctx, m, now) {
  const { def, radius: r } = m;
  const bw = Math.max(30, r * 2);
  const by = mobTop(m) - 8;
  if (m.hp < m.maxHp || def.isBoss || def.elite) {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(m.x - bw / 2 - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = def.isBoss ? '#c084fc' : '#ef4444';
    ctx.fillRect(m.x - bw / 2, by, bw * Math.max(0, m.hp / m.maxHp), 4);
  }
  if (m.bleed) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(m.x + bw / 2 + 7, by + 2 + Math.sin(now * 8) * 1.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Incenerito dal Set delle Ceneri
  if (m.ash > 0) {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(m.x - bw / 2 - 7, by + 2 + Math.sin(now * 9) * 1.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Marchiato dal Set del Conquistatore
  if (m.mark > 0) {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(m.x, m.y, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (m.stun > 0) {
    ctx.fillStyle = '#facc15';
    for (let i = 0; i < 3; i++) {
      const a = now * 5 + (i * Math.PI * 2) / 3;
      ctx.fillRect(m.x + Math.cos(a) * r - 2, mobTop(m) + Math.sin(a) * 4 - 2, 4, 4);
    }
  }
  // Gli Élite hanno più righe di testo: gli stati di Combo salgono sopra
  drawStates(ctx, m, def.elite ? by - 40 : by);
  ctx.font = '700 11px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = def.isBoss ? '#e9d5ff' : '#f1f5f9';
  const named = def.isBoss || def.variant || def.obelisk || def.dummy;
  if (def.elite) return;
  // Contorno scuro: il nome resta leggibile anche su sabbia e neve
  const title = named ? `${def.name} Lv.${def.level}` : `Lv.${def.level}`;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000000';
  ctx.strokeText(title, m.x, by - 5);
  ctx.fillText(title, m.x, by - 5);
}
