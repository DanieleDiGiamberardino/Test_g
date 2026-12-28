// Il peso dei colpi: fermo immagine, spinta dei nemici, frammenti e numeri. Legge lo stato e basta:
// la memoria del disegno sta qui, la simulazione e la rete non si fermano mai. Nessuna casualità
import { CLASS_SKILLS, CLASS_IDS } from '../../data/config.js';
import { HITSTOP, NUMBERS, PUNCH, SHARDS, SUMMED_KINDS } from '../../data/juice.js';
import { BURST_VFX } from '../../data/vfx.js';
import { formatNumber, parseNumber } from '../../core/format.js';

const age = (o) => o.maxLife - o.life;

// Un colpo nemico annunciato sta per arrivare? Allora lo schermo non si ferma
export function dangerSoon(game, within = HITSTOP.warning) {
  const soon = (t) => t && !t.harmless && t.time > 0 && t.time <= within;
  return game.mobs.some((m) => !m.dead && soon(m.telegraph))
    || (game.blasts || []).some(soon)
    || (game.dungeon?.telegraphs || []).some(soon);
}

// Decide quando fermare l'immagine. Un'istanza per Renderer
export class Hitstop {
  constructor() {
    this.seq = 0;
    this.seen = new WeakSet();
    this.until = 0;
    this.last = -1e9;
  }

  // `true` finché il fotogramma va tenuto fermo; `now` in secondi. Il primo passa sempre: si ferma
  // sull'immagine del contatto, non su quella appena prima
  frozen(game, now, reduced) {
    let ms = 0;
    if (game.hitstopSeq !== this.seq) {
      if (game.hitstopSeq > 0) ms = HITSTOP.perfect;
      this.seq = game.hitstopSeq;
    }
    let weight = 0;
    for (const o of game.impacts || []) {
      if (this.seen.has(o)) continue;
      this.seen.add(o);
      // Solo i propri colpi; in AFK solo le firme
      if (o.ally || age(o) > HITSTOP.fresh || (game.auto?.enabled && o.weight < 3)) continue;
      weight = Math.max(weight, o.weight);
    }
    if (weight && now - this.last >= HITSTOP.gap && !dangerSoon(game)) ms = Math.max(ms, HITSTOP.byWeight[weight]);
    if (ms && !reduced) {
      this.last = now;
      this.until = now + ms / 1000;
      return false;
    }
    return now < this.until;
  }
}

// Spinta in più per chi sta dentro un impatto fresco: via dal centro del colpo, scalata sul peso
export function impactPunch(m, impacts, reduced = false) {
  let best = null;
  for (const o of impacts || []) {
    if (o.ally || age(o) >= PUNCH.time || (best && o.weight <= best.weight)) continue;
    if (Math.hypot(m.x - o.x, m.y - o.y) <= o.radius + m.radius) best = o;
  }
  if (!best) return null;
  const k = 1 - age(best) / PUNCH.time;
  const [dx, dy] = [m.x - best.x, m.y - best.y];
  const d = Math.hypot(dx, dy) || 1;
  const push = reduced ? 0 : PUNCH.push[best.weight] * k * k * (m.def.isBoss ? PUNCH.boss : 1);
  return { x: (dx / d) * push, y: (dy / d) * push, flash: PUNCH.flash[best.weight] };
}

// Colore dell'elemento per archetipo: quello della prima skill che lo usa
const ELEMENT = {};
for (const def of CLASS_IDS.flatMap((c) => CLASS_SKILLS[c])) {
  for (const vfx of [def.vfx, BURST_VFX[def.vfx]]) if (vfx && def.color) ELEMENT[vfx] ||= def.color;
}
// La Meteora ha nei dati il rosso dei preavvisi nemici: lampi e frammenti del giocatore sono arancio
ELEMENT.sky = '#ff8a2e';
export const elementColor = (theme) => (Object.hasOwn(ELEMENT, theme) ? ELEMENT[theme] : null);

// Che colpo ha abbattuto il nemico: l'impatto appena precedente che copriva quel punto
export function shardColor(game, fx) {
  let found = null;
  for (const o of game.impacts || []) {
    const before = age(o) - age(fx);
    if (before < -0.05 || before > SHARDS.window || Math.hypot(fx.x - o.x, fx.y - o.y) > o.radius + 40) continue;
    found = elementColor(o.theme) || found;
  }
  return found;
}

const totals = new WeakMap();

// Danni a zona e nel tempo: su ogni bersaglio resta un solo numero, che sale a ogni colpo
export function groupTexts(texts) {
  const out = [];
  const lines = [];
  // Dal più vecchio: ogni numero raccoglie quello prima di lui
  for (const t of [...texts].sort((a, b) => age(b) - age(a))) {
    if (!SUMMED_KINDS.includes(t.kind)) { out.push(t); continue; }
    const line = lines.find((l) => l.t.kind === t.kind && Boolean(l.t.ally) === Boolean(t.ally)
      && Math.abs(l.t.x - t.x) < NUMBERS.groupX && Math.abs(l.t.y - t.y) < NUMBERS.groupY && age(l.t) - age(t) < NUMBERS.groupTime);
    if (!totals.has(t)) totals.set(t, parseNumber(t.text) + (line ? totals.get(line.t) : 0));
    if (line) line.t = t;
    else lines.push({ t });
  }
  for (const { t } of lines) out.push({ ...t, text: formatNumber(totals.get(t)) });
  return out;
}

// Critico: scatto grande, piccolo rimbalzo sotto misura, poi fermo; intanto scarta di lato ad arco
export function textMotion(t, style, reduced = false) {
  if (t.ally) return { x: 0, y: 0, scale: NUMBERS.ally };
  const a = age(t);
  const pop = reduced ? 0 : style.pop || 0;
  let scale = 1 + pop * Math.max(0, 1 - a / NUMBERS.snap);
  if (t.kind !== 'crit' || reduced) return { x: 0, y: 0, scale };
  const dip = (a - NUMBERS.snap) / NUMBERS.dip;
  if (dip > 0 && dip < 1) scale -= Math.sin(dip * Math.PI) * 0.12;
  const k = Math.min(1, a / t.maxLife);
  const side = Math.round(t.x) % 2 ? 1 : -1;
  return { x: side * NUMBERS.arc * (1 - (1 - k) ** 2), y: -Math.sin(Math.min(1, k * 1.6) * Math.PI) * NUMBERS.lift, scale };
}
