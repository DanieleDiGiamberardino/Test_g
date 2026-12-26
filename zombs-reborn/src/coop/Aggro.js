// Minaccia per nemico, con isteresi: si cambia bersaglio solo superando di un margine quello attuale
import { AGGRO, getClass, CLASSES } from '../data/config.js';

export function roleFactor(ctx) {
  if (getClass(ctx.hero.classId).id !== 'warrior') return AGGRO.role.other;
  const spent = CLASSES.warrior.talents.branches.map((b) => [b.id, b.ids.reduce((s, id) => s + (ctx.talents.ranks[id] || 0), 0)]);
  const [top, points] = spent.sort((a, b) => b[1] - a[1])[0];
  return top === 'bulwark' && points > 0 ? AGGRO.role.bulwark : AGGRO.role.warrior;
}

export function addThreat(mob, id, amount) {
  if (!id || !(amount > 0) || mob.dead) return;
  mob.threat ||= {};
  mob.threat[id] = (mob.threat[id] || 0) + amount;
}

// La cura vale metà, divisa tra i nemici che stanno combattendo
export function healThreat(mobs, id, amount) {
  const engaged = mobs.filter((m) => !m.dead && m.state === 'chase' && !m.def.dummy);
  for (const m of engaged) addThreat(m, id, (amount * AGGRO.healFactor) / engaged.length);
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// `candidates`: contesti che possono essere bersaglio (vivi e connessi)
export function pickTarget(mob, candidates) {
  if (!candidates.length) return null;
  const byId = (id) => candidates.find((c) => c.id === id);
  if (mob.fixate && byId(mob.fixate.id)) return (mob.targetId = mob.fixate.id);
  const threat = (c) => mob.threat?.[c.id] || 0;
  let current = byId(mob.targetId);
  // Senza minaccia si va sul più vicino
  if (!current || !threat(current)) {
    const top = candidates.reduce((a, b) => (threat(b) > threat(a) || (threat(b) === threat(a) && dist(b.hero, mob) < dist(a.hero, mob)) ? b : a));
    if (!current || threat(top) > 0) current = top;
  }
  for (const c of candidates) {
    if (c === current) continue;
    const margin = dist(c.hero, mob) - mob.radius <= AGGRO.melee ? AGGRO.meleeSwitch : AGGRO.rangedSwitch;
    if (threat(current) > 0 && threat(c) > threat(current) * margin) current = c;
  }
  return (mob.targetId = current.id);
}

// Provocazione: in testa alla classifica del 15% e bersaglio forzato per qualche secondo
export function taunt(mobs, id, at) {
  const { lead, fixate, radius } = AGGRO.taunt;
  for (const m of mobs) {
    if (m.dead || m.def.dummy || dist(m, at) > radius + m.radius) continue;
    m.threat ||= {};
    m.threat[id] = Math.max(1, ...Object.values(m.threat)) * lead;
    m.fixate = { id, time: fixate };
    m.targetId = id;
    m.state = 'chase';
  }
}

export function updateFixate(mob, dt) {
  if (!mob.fixate) return;
  mob.fixate.time -= dt;
  if (mob.fixate.time <= 0) mob.fixate = null;
}
