// Tutto ciò che distingue un Élite: segno a terra, insegne sul corpo e targhetta. Sola lettura
import { ELITE, ELITE_AFFIXES } from '../../data/config.js';
import { ZONE_EVENTS } from '../../data/zoneEvents.js';
import { mobTop } from './MobSprite.js';

const TAU = Math.PI * 2;
// A terra il Vampirico è vinaccia: il suo rosa acceso si confonderebbe con i preavvisi
const GROUND = { vampiric: '#9f1239' };
const LEADERS = new Set(Object.values(ZONE_EVENTS).map((e) => e.leader).filter(Boolean));

// Ellisse sottile ai piedi, un arco per affisso, con quattro tacche dorate che girano piano
export function drawEliteRing(ctx, m, now, reduced) {
  const { x, radius: r, def } = m;
  const y = m.y + r * 0.7;
  const [rx, ry] = [r * 1.25 + 6, r * 0.5 + 4];
  ctx.fillStyle = 'rgba(250, 204, 21, 0.1)';
  ctx.strokeStyle = 'rgba(15, 12, 24, 0.6)';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  const turn = reduced ? 0.4 : 0.4 + now * 0.5;
  const arc = TAU / (def.elite.length * 2);
  ctx.lineWidth = 1.8;
  for (let i = 0; i < def.elite.length * 2; i++) {
    const id = def.elite[i % def.elite.length];
    ctx.strokeStyle = GROUND[id] || ELITE_AFFIXES[id].color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, turn + i * arc + 0.14, turn + (i + 1) * arc - 0.14);
    ctx.stroke();
  }
  ctx.fillStyle = ELITE.color;
  for (let i = 0; i < def.elite.length * 2; i++) {
    const a = turn + i * arc;
    const [cx, cy] = [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3.4);
    ctx.lineTo(cx + 3.4, cy);
    ctx.lineTo(cx, cy + 3.4);
    ctx.lineTo(cx - 3.4, cy);
    ctx.closePath();
    ctx.fill();
  }
}

// Dove va ogni affisso: osso, punto della sagoma, dietro o davanti
const PLACES = {
  swift: (p) => [['torso', p.back, true]],
  chill: (p) => [['torso', p.back, true]],
  frenzied: (p, head) => [[head, p.head, true]],
  armored: ({ shoulders: [b, f] }) => [['pads', [b[0] - 3, b[1]], false, true, 0.85], ['pads', [f[0] + 3, f[1]], false, false, 0.85]],
  vampiric: (p) => [['torso', p.chest]],
  explosive: (p) => [['torso', p.chest]],
  mortar: (p) => [['torso', p.chest]],
};
const DRAPED = { quad: [27, 29], crawler: [25, 30], rat: [24, 32] };

// La corona calza sulla testa e non cresce coi colossi: barra e targhetta le stanno sopra
const CROWN = { scale: 0.86, sink: 2, height: 15 };
export const crownTop = (shape) => shape.points.crest[1] + CROWN.sink - CROWN.height * CROWN.scale;

const composed = new WeakMap();

// Insegne di un Élite per la sua sagoma: { under, over }, una volta sola per definizione
export function eliteMarks(def, shape) {
  if (composed.has(def)) return composed.get(def);
  const { points: p, rig } = shape;
  const size = rig === 'brute' ? 1.3 : 1;
  const head = shape.parts.head ? 'head' : 'torso';
  const marks = { under: [], over: [] };
  const add = (key, bone, at, under, flip, k = 1) => marks[under ? 'under' : 'over'].push({ key: `elite/${key}`, bone, at, size: size * k, flip });
  if (DRAPED[rig]) add('drape', 'torso', DRAPED[rig]);
  else if (rig !== 'float') add('mantle', shape.pivots.cape ? 'cape' : 'torso', [p.shoulders[0][0] + 3, p.shoulders[0][1] - 1], true);
  let low = 0;
  for (const id of def.elite) {
    for (const [bone, at, under, flip, k] of PLACES[id](p, head)) {
      // Due segni sul petto non si coprono
      const chest = at === p.chest;
      add(id, bone, chest ? [at[0], at[1] + low * size] : at, under, flip, k);
      if (chest) low += 8;
    }
  }
  if (def.guardian) add('hoard', 'torso', p.chest);
  if (LEADERS.has(def.name)) add('rite', head, [p.crest[0], p.crest[1] + 2], true);
  add(def.guardian ? 'hoardCrown' : 'crest', head, [p.crest[0], p.crest[1] + CROWN.sink], false, false, CROWN.scale / size);
  composed.set(def, marks);
  return marks;
}

// Corona, nome e affissi: si disegnano dopo tutti i nemici, per restare leggibili nel branco
export function drawEliteTag(ctx, m) {
  const by = mobTop(m) - 8;
  ctx.font = '700 11px Rubik, sans-serif';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0f172a';
  const text = (value, x, y, color) => {
    ctx.strokeText(value, x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  };
  ctx.textAlign = 'center';
  const special = m.def.guardian || LEADERS.has(m.def.name);
  text(`${special ? m.def.name : '[Élite]'} Lv.${m.def.level}`, m.x, by - 17, ELITE.color);
  // Ogni affisso nel suo colore
  const names = m.def.elite.map((id, i) => (i ? ' • ' : '') + ELITE_AFFIXES[id].name);
  const widths = names.map((n) => ctx.measureText(n).width);
  let x = m.x - widths.reduce((sum, w) => sum + w, 0) / 2;
  ctx.textAlign = 'left';
  names.forEach((n, i) => {
    text(n, x, by - 5, ELITE_AFFIXES[m.def.elite[i]].color);
    x += widths[i];
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = ELITE.color;
  ctx.beginPath();
  for (const [dx, dy] of [[-8, 0], [-9, -9], [-4, -4.500], [0, -11], [4, -4.500], [9, -9], [8, 0]]) ctx.lineTo(m.x + dx, by - 30 + dy);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
}
