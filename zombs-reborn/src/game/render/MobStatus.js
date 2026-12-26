// Sopra i nemici: stati, barre, nomi, Élite e alone degli Obelischi. Solo lettura
import { COMBO_STATES, ELITE, ELITE_AFFIXES } from '../../data/config.js';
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

// Anello a terra del capobranco Élite
export function drawEliteRing(ctx, m, now) {
  ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
  ctx.strokeStyle = ELITE.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(m.x, m.y + 3, m.radius + 9 + Math.sin(now * 4) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Scintille in orbita: l'aura resta visibile anche dietro lo sprite
  ctx.fillStyle = '#fef08a';
  for (let i = 0; i < 5; i++) {
    const a = now * 1.6 + (i * Math.PI * 2) / 5;
    ctx.fillRect(m.x + Math.cos(a) * (m.radius + 12) - 2, m.y + 3 + Math.sin(a) * (m.radius + 12) - 2, 4, 4);
  }
}

// Corona, nome e affissi: si disegnano dopo tutti i nemici, per restare leggibili nel branco
export function drawEliteTag(ctx, m) {
  const by = mobTop(m) - 8;
  ctx.font = '700 11px Rubik, sans-serif';
  ctx.textAlign = 'center';
  const affixes = m.def.elite.map((id) => ELITE_AFFIXES[id]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0f172a';
  const text = (value, y, color) => {
    ctx.strokeText(value, m.x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, m.x, y);
  };
  text(`[Élite] Lv.${m.def.level}`, by - 17, ELITE.color);
  text(affixes.map((a) => a.name).join(' • '), by - 5, affixes[0].color);
  ctx.fillStyle = ELITE.color;
  ctx.beginPath();
  for (const [x, y] of [[-10, 0], [-10, -11], [-5, -5], [0, -13], [5, -5], [10, -11], [10, 0]]) ctx.lineTo(m.x + x, by - 31 + y);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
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
