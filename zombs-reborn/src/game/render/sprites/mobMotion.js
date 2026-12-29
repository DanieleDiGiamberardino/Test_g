// Memoria del disegno per ogni nemico: lato, strada fatta, inizio del lancio, Frenesia. Si legge da ciò che cambia tra due
// fotogrammi e sta in una WeakMap: lo stato di gioco non si tocca, e in co-op vale uguale (la rete non porta altro)
import { EXPEDITION_BY_ID, DUNGEON_MODIFIERS, BOSS_ADDS } from '../../../data/config.js';
import { facing } from './anim.js';

const memory = new WeakMap();
// Un lancio senza durata nota (vista di squadra) si carica in questo tempo
const CAST = 1;

export function recallMob(m, now, dungeonId) {
  let r = memory.get(m);
  if (!r) memory.set(m, r = { side: 1, x: m.x, y: m.y, phase: (m.homeX || 0) % 6, movingUntil: -1, castAt: null, fierce: false, wounded: false });
  const d = Math.hypot(m.x - r.x, m.y - r.y);
  // Un balzo lungo è un teletrasporto o una mossa, non un passo
  if (d > 0.25) { r.movingUntil = now + 0.12; if (d < 40) r.phase += d * 0.115 * Math.sqrt(18 / m.radius); }
  r.x = m.x;
  r.y = m.y;
  r.side = m.def.obelisk || m.def.dummy ? 1 : facing(m.angle, r.side);
  if (!(m.telegraph || m.cast)) r.castAt = null;
  else r.castAt ??= now;
  // Scatta sotto soglia e resta, anche se la Rigenerazione riporta su la vita
  if (!r.fierce && dungeonId && EXPEDITION_BY_ID[dungeonId]?.modifiers.includes('frenzy') && m.hp < m.maxHp * DUNGEON_MODIFIERS.frenzy.threshold) r.fierce = true;
  // Metà vita: il Boss di Spedizione ha chiamato i rinforzi e il corpo si crepa
  if (!r.wounded && dungeonId && m.def.isBoss && m.hp <= m.maxHp * BOSS_ADDS.at) r.wounded = true;
  return r;
}

// 0 → 1 mentre il colpo annunciato si prepara
export function windupOf(m, r, now) {
  const t = m.telegraph || m.cast;
  if (!t) return 0;
  const u = t.windup > 0 ? 1 - t.time / t.windup : (now - r.castAt) / CAST;
  return Math.max(0, Math.min(1, u * 1.6));
}
