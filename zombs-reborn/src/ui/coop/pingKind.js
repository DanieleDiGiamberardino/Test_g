// Il tipo di ping si capisce da ciò che si indica
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;

export const downedAt = (view, at) => [...view.allies.values()].find((a) => a.down && near(a.hero, at, 34))?.id || null;

export function pingKind(view, at) {
  if (view.down || downedAt(view, at)) return 'help';
  if (view.mobs.some((m) => near(m, at, m.radius + 20))) return 'focus';
  const towers = view.dungeon?.telegraphs.flatMap((t) => t.towers || []) || [];
  return towers.some((t) => near(t, at, t.radius)) ? 'soak' : 'danger';
}
