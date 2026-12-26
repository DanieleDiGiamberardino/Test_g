// Effetti e suoni prodotti dal server: si raccolgono per il prossimo snapshot e si buttano
const MAX = 24;
const r = Math.round;

export function createRecorder() {
  const sounds = new Set();
  const target = {
    muted: false,
    drain() {
      const list = [...sounds];
      sounds.clear();
      return list;
    },
  };
  return new Proxy(target, {
    get: (t, key) => (key in t ? t[key] : () => { if (typeof key === 'string' && key.startsWith('play')) sounds.add(key); }),
  });
}

export function drainFx(game) {
  const fx = game.party.fx.splice(0);
  for (const t of game.floatingTexts.slice(-MAX)) fx.push(['t', r(t.x), r(t.y), t.text, t.color, t.kind]);
  for (const o of game.rings.slice(-8)) fx.push(['r', r(o.x), r(o.y), r(o.radius), o.color]);
  for (const o of game.slashes.slice(-6)) fx.push(['s', r(o.x), r(o.y), Math.round(o.angle * 100) / 100, r(o.radius), Math.round(o.arc * 100) / 100, o.color]);
  for (const o of game.lightnings.slice(-6)) fx.push(['l', r(o.x1), r(o.y1), r(o.x2), r(o.y2)]);
  for (const list of [game.floatingTexts, game.rings, game.slashes, game.lightnings, game.particles, game.decals, game.fx]) list.length = 0;
  return fx;
}
