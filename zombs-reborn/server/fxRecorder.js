// Effetti e suoni prodotti dal server: si raccolgono per il prossimo snapshot e si buttano
import { NET } from '../src/data/config.js';

const MAX = 24;
const MAX_RINGS = 8;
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

// Cure, scudi, livelli e combo si vedono sempre a piena intensità, di chiunque siano
const SUPPORT_RINGS = new Set(['#4ade80', '#fde68a']);
// Verde = cure, azzurro = colpo assorbito dallo scudo
const SUPPORT_COLORS = new Set(['#4ade80', '#7dd3fc']);
const SUPPORT_TEXT = new Set(['heal', 'level', 'combo']);

// Ogni voce porta di chi è: decide il filtro per giocatore
const owned = (o, support, wire) => ({ by: support ? 0 : o.by ?? 0, wire });

export function drainFx(game) {
  const fx = game.party.fx.splice(0).map((wire) => ({ by: 0, wire }));
  for (const t of game.floatingTexts.slice(-MAX)) {
    fx.push(owned(t, SUPPORT_TEXT.has(t.kind) || SUPPORT_COLORS.has(t.color), ['t', r(t.x), r(t.y), t.text, t.color, t.kind]));
  }
  // Gli anelli delle skill (`vfx`) passano per primi: le combo ne creano molti nello stesso tick
  const tagged = game.rings.filter((o) => o.vfx).slice(-MAX_RINGS);
  const room = MAX_RINGS - tagged.length;
  const plain = room > 0 ? game.rings.filter((o) => !o.vfx).slice(-room) : [];
  // Un colpo con archetipo non è un aiuto, anche se è dorato
  for (const o of [...plain, ...tagged]) fx.push(owned(o, o.support || (!o.vfx && SUPPORT_RINGS.has(o.color)), ['r', r(o.x), r(o.y), r(o.radius), o.color, o.vfx || 0]));
  for (const o of game.slashes.slice(-6)) {
    fx.push(owned(o, false, ['s', r(o.x), r(o.y), Math.round(o.angle * 100) / 100, r(o.radius), Math.round(o.arc * 100) / 100, o.color, o.vfx || 0]));
  }
  for (const o of game.lightnings.slice(-6)) fx.push(owned(o, false, ['l', r(o.x1), r(o.y1), r(o.x2), r(o.y2)]));
  for (const list of [game.floatingTexts, game.rings, game.slashes, game.lightnings, game.particles, game.decals, game.fx]) list.length = 0;
  return fx;
}

// Ciò che vede un giocatore: in Campagna solo il vicino; gli effetti dei compagni hanno un 1 in coda
export function fxFor(fx, game, ctx) {
  const { x, y } = ctx.hero;
  const out = [];
  for (const { by, wire } of fx) {
    if (!game.dungeon && Math.hypot(wire[1] - x, wire[2] - y) > NET.viewRadius) continue;
    out.push(by && by !== ctx.id ? [...wire, 1] : wire);
  }
  return out;
}
