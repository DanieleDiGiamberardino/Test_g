// Stalla di Lightshire: stessa griglia delle stazioni (96×88, terra in y = 68), senza livelli
import { join, taper, DARK_LEATHER, LEATHER } from '../foes/palette.js';
import { GOLD, IRON, round } from '../mobKit.js';
import { MOUNTS } from '../../../../data/mounts.js';
import { MOUNT_PARTS, mountStyle } from '../mounts.js';

const PLANK = ['#dba76c', '#9a6538', '#4e2f17'];
const BEAM = ['#a87443', '#69401f', '#321b0c'];
const TILE = ['#d07a58', '#8f3b2a', '#451512'];
const HAY = ['#fdeaa0', '#d3a53b', '#775516'];

const bale = (k, x, y) => join([k.solid(`M${x} ${y + 1}Q${x + 9} ${y - 1.5} ${x + 18} ${y + 1}V${y + 12}H${x}Z`, HAY), k.line(`M${x + 2} ${y + 4}H${x + 8}M${x + 10} ${y + 6}H${x + 16}M${x + 3} ${y + 9}H${x + 9}`, HAY[2], 0.9, 0.7), k.trim(`M${x + 5} ${y}V${y + 12}M${x + 13} ${y}V${y + 12}`, LEATHER, 1.1)]);

export function stable(k) {
  const horse = MOUNT_PARTS.head(k, mountStyle(MOUNTS[0]));
  return join([
    k.solid('M12 34H84V74H12Z', PLANK), k.line('M12 42H28M12 50H28M12 58H28M12 66H28M68 42H84M68 50H84M68 58H84M68 66H84', PLANK[2], 1, 0.7), k.solid('M11 33H16V75H11ZM80 33H85V75H80Z', BEAM),
    k.solid('M27 75V45Q48 31 69 45V75Z', ['#4a3226', '#1f130e', '#0c0605']), k.trim('M27 74V45Q48 31 69 45V74', BEAM, 3), k.glow(48, 58, 18, '#ffb347', 0.25),
    `<g transform="translate(43 69) scale(0.92)">${horse}</g>`,
    k.solid('M28 63H68V75H28Z', BEAM), k.trim('M30 73L66 65M30 65L66 73', PLANK, 1.8), k.trim('M29 63.500H67', IRON, 1.300),
    k.solid('M3 38.500L17 13Q48 9.500 79 13L93 38.500Q48 45.500 3 38.500Z', TILE), k.line('M13 21.500Q48 17.500 83.500 21.500M8.500 30Q48 26 88 30', TILE[2], 1.300), k.line('M27 12.300L25 20M42 11.300L41 19M57 11.300L58 19M71 12.300L73 20M19 21L15.500 29M33 19.300L31 27.500M48 19V27M63 19.300L65 27.500M77 21L80.500 29M12 30L8 38M26 28L23 40M40 27.500L39 42M56 27.500L57 42M70 28L73 40M84 30L88 38', TILE[2], 1, 0.7),
    k.trim('M17 13Q48 9.500 79 13', BEAM, 2.400), k.trim('M4 38.500Q48 45.500 92 38.500', BEAM, 1.800),
    k.solid(round(48, 27, 9.500), BEAM), k.trim('M44 32Q40.500 20.500 48 20.500Q55.500 20.500 52 32', GOLD, 2.300), ...[[44.700, 24], [51.300, 24], [44, 28.500], [52, 28.500]].map(([x, y]) => k.dot(x, y, 0.600, '#3a2008')),
    // Lanterna e fieno
    k.trim('M76 41V46', IRON, 1), k.glow(76, 51, 9, '#ffcf6b', 0.7), k.solid('M72.500 46H79.500L80.500 55H71.500Z', GOLD, { w: 0.9 }), k.dot(76, 51, 2.300, '#fff4c4'), k.solid(taper(20, 60, 20, 72, 3, 2.600), DARK_LEATHER, { w: 0.9 }), bale(k, 74, 64), bale(k, 2, 65),
  ]);
}
