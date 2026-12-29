// Sprite del mondo: Campo Base, Manichino, abitanti, case, ostacoli e oggetti scenici
import { STROKE } from './bible.js';
import { mobDoc } from './mobKit.js';
import * as stations from './camp/stations.js';
import { stable } from './camp/stable.js';
import { dummy } from './camp/dummy.js';
import * as folk from './camp/folk.js';
import { house, tent } from './camp/houses.js';
import * as ruinNodes from './world/nodes.js';
import * as biomeNodes from './world/biomeNodes.js';
import * as props from './world/props.js';
import { waypoint } from './world/waypoint.js';
import * as dungeonProps from './world/dungeonProps.js';
import * as greenMarks from './world/landmarksGreen.js';
import * as sandMarks from './world/landmarksSand.js';
import * as frostMarks from './world/landmarksFrost.js';
import * as emberMarks from './world/landmarksEmber.js';

const landmarks = { ...greenMarks, ...sandMarks, ...frostMarks, ...emberMarks };

const nodes = { ...ruinNodes, ...biomeNodes };

const make = (draw, w, h, ax, ay, extra = {}) => ({ draw, w, h, ax, ay, stroke: STROKE.structure, tints: [], ...extra });

// Campo, abitanti e Manichini: tre toni e contorno sottile, come gli eroi (mobKit.js)
const FINE = { stroke: 1.25, doc: mobDoc };

// Riquadro comune delle stazioni: griglia 96×88 con margine in alto per gemme e insegne
const station = (draw, tints = ['lv']) => make((k, o) => `<g transform="translate(4 12)">${draw(k, o)}</g>`, 104, 100, 52, 80, { tints, top: 8, ...FINE });

const framed = (draw) => (k, o) => `<g transform="translate(8 10)">${draw(k, o)}</g>`;

export function worldEntries() {
  const out = {};
  for (const id of ['fire', 'forge', 'board', 'altar', 'stash']) out[`camp/${id}`] = station(stations[id]);
  out['camp/stable'] = station(stable, []);
  out['camp/portal'] = station(stations.portal, ['lv', 'glow', 'warm']);
  out['camp/crystal'] = make(stations.crystal, 32, 40, 16, 20, { tints: ['lv'], ...FINE });
  const target = { r: 22, res: 2, ...FINE };
  out['mob/training_dummy'] = make(framed((k) => dummy(k, {})), 80, 76, 40, 66, { ...target, top: 4 });
  out['mob/training_dummy_boss'] = make(framed((k) => dummy(k, { boss: true })), 80, 76, 40, 66, { ...target, top: 0 });
  for (const id of ['elder', 'guard', 'scout', 'nomad', 'warden', 'smith']) out[`npc/${id}`] = make((k) => `<g transform="translate(4 14)">${folk[id](k)}</g>`, 74, 76, 36, 70, FINE);
  const sized = { size: (o) => [o.sw + 20, o.sh + 24], ax: 10, ay: 14, stroke: STROKE.structure, tints: ['sw', 'sh', 'roof'], baked: true };
  out['world/waypoint'] = make(waypoint, 88, 92, 44, 86, { tints: ['lit'] });
  out['dprop/chest'] = make(dungeonProps.chest, 64, 64, 32, 58, { tints: ['open'] });
  out['dprop/treasure'] = make(dungeonProps.treasure, 64, 64, 32, 58, { tints: ['open'] });
  out['dprop/shrine'] = make(dungeonProps.shrine, 64, 66, 32, 60, { tints: ['rune', 'color', 'used'] });
  out['dprop/entrance'] = make(dungeonProps.entrance, 96, 102, 48, 92, { tints: ['color'], top: 6 });
  out['dprop/torch'] = make(dungeonProps.torch, 28, 44, 14, 36);
  out['dprop/brazier'] = make(dungeonProps.brazier, 44, 40, 22, 34);
  out['world/house'] = { draw: house, ...sized };
  out['world/tent'] = { draw: tent, ...sized };
  for (const id of Object.keys(nodes)) out[`node/${id}`] = make(nodes[id], 80, 80, 40, 40, { r: 32, tints: ['c1', 'c2', 'c3'] });
  for (const id of Object.keys(landmarks)) out[`landmark/${id}`] = make(landmarks[id], 160, 140, 80, 100);
  out['prop/banner'] = make(props.banner, 44, 64, 12, 56, { tints: [], baked: true });
  out['prop/barricade'] = make(props.barricade, 72, 40, 36, 22, { baked: true });
  out['prop/pillar'] = make(props.pillar, 40, 72, 20, 66, { baked: true });
  return out;
}
