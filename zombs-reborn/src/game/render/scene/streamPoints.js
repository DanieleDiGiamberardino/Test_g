// Punti lungo corsi e specchi, per riflessi, aloni, bruma e fumo: gli stessi tracciati cotti nel terreno
import { landscapeOf } from '../../../data/landscape.js';
import { RNG } from '../../../core/RNG.js';
import { roadPaths } from '../world/roads.js';
import { nearestOnRoads } from '../world/plazas.js';
import { streamPaths } from '../world/streams.js';
import { noise } from '../vfx/seed.js';

const SHINY = ['water', 'ice'];

let cache = { key: '', shine: [], lava: [], ice: [] };

// `shine`: dove brilla l'acqua o il ghiaccio; `ice` e `lava`: il centro del letto. In `lava` il terzo valore
// è la forza dell'alone, che cala verso ponti e strade: lì devono staccare i preavvisi
export function streamPoints(game, zone) {
  const key = `${zone.id}|${game.worldSeed}`;
  if (cache.key === key) return cache;
  const { streams, pools = [] } = landscapeOf(zone.id);
  const scene = new RNG(game.worldSeed).fork(`scene_${zone.id}`);
  const paths = streamPaths(streams, scene);
  const shine = [];
  for (const s of paths.filter((o) => SHINY.includes(o.kind))) {
    s.points.forEach(([x, y], i) => { if (i % 2) shine.push([x, y + (noise(s.seed, i) - 0.5) * s.width * 0.6]); });
  }
  for (const p of pools) for (let i = 0; i < 7; i++) shine.push([p.x + (noise(71, i) - 0.5) * p.rx * 1.3, p.y + (noise(72, i) - 0.5) * p.ry * 1.1]);
  // Non su ponti, guadi e isolotti
  const roads = roadPaths(zone, scene);
  const road = (x, y) => nearestOnRoads(roads, { x, y })?.d ?? 999;
  const dry = ([x, y]) => road(x, y) < 70 || game.nodes.some((n) => Math.hypot(n.x - x, n.y - y) < n.radius + 22);
  const bed = (kind) => paths.filter((o) => o.kind === kind).flatMap((s) => s.points.filter((_, i) => i % 3 === 0));
  const lava = bed('lava').map(([x, y]) => [x, y, Math.max(0.2, Math.min(1, (road(x, y) - 60) / 120))]);
  cache = { key, shine: shine.filter((p) => !dry(p)), lava, ice: bed('ice') };
  return cache;
}
