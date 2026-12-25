// Le 15 skill Evolute dell'Arciere
import { icon, turn, arrow, bow, eye, burst, drop, ring, speed, spark, line, orb, shield, disc, flame } from './motifs.js';

const quiver = (angles, m) => angles.map((a) => turn(arrow(m), a, 0.82)).join('');

export const ARCHER_EVOLVED_ART = {
  chargedshot: icon('archer', 'holy', ring('#ffd27a', 25, 2.5, '8 6'), turn(bow(), 0, 0.9, -8, 0), turn(arrow('gold'), 45, 1, 2, 0)),
  shadowstep: icon('archer', 'arcane', speed('#8b83a8'), line('M24 8C38 14 40 24 34 32C46 36 48 48 40 58', '#453d63', 9), line('M36 10C50 16 52 26 46 34C56 40 56 50 50 56', '#b36bef', 3), disc(20, 18, 7, '#17132a')),
  huntersmark: icon('archer', 'blood', ring('#ff9a8a', 23, 3.5), line('M32 2V16M32 48V62M2 32H16M48 32H62', '#ff9a8a', 3.5), turn(eye('blood'), 0, 0.55)),
  executeshot: icon('warrior', 'blood', disc(32, 30, 16, '#cbbd9a', 2.5), disc(26, 28, 4, '#07070b'), disc(38, 28, 4, '#07070b'), line('M26 40V48M32 41V49M38 40V48', '#cbbd9a', 4), turn(arrow('blood'), 0, 1)),
  deadshot: icon('archer', 'holy', burst('gold', 4, 31, 7), turn(arrow('gold'), 0, 1.05), spark(52, 11, 10)),
  venomvolley: icon('archer', 'leaf', quiver([-24, 4, 32], 'leaf'), drop('leaf', 47, 45)),
  reactivedodge: icon('archer', 'leaf', line('M6 50C12 20 36 8 56 16', '#d9ffd2', 4), line('M14 58C22 36 40 26 58 30', '#52c56a', 3), turn(shield('leather', 'leaf'), -18, 0.55, -8, 10)),
  blasttrap: icon('fire', 'fire', burst('fire', 10, 30, 18), shape8(), orb('iron', 11, 32, 36), turn(flame(), 0, 0.3, 4, -16)),
  movingvolley: icon('archer', 'leaf', speed('#d9ffd2'), turn(bow(), 0, 0.8, 4, 0), turn(arrow(), 45, 0.7, 6, -10), turn(arrow(), 45, 0.7, 6, 10)),
  hunternet: icon('archer', 'leaf', ring('#cbbd9a', 26, 3), line('M14 14L50 50M50 14L14 50M32 6V58M6 32H58', '#cbbd9a', 2.2), ring('#cbbd9a', 14, 2.2), disc(8, 32, 4, '#70747f'), disc(56, 32, 4, '#70747f'), disc(32, 8, 4, '#70747f'), disc(32, 56, 4, '#70747f')),
  arrowfan: icon('archer', 'leaf', quiver([-76, -46, -16, 14], 'steel'), disc(12, 52, 5, '#52c56a')),
  bowfrenzy: icon('warrior', 'fire', burst('fire', 14, 31, 21), turn(bow('bronze'), -45, 0.75), turn(arrow('gold'), 0, 0.75)),
  seekers: icon('frost', 'ice', line('M6 56C6 30 20 14 40 12M10 58C28 56 46 46 52 26', '#67e8f9', 3.5), turn(arrow('ice'), 24, 0.6, 12, -12), turn(arrow('ice'), -20, 0.6, 12, 4), spark(14, 16, 6)),
  endlessrain: icon('storm', 'ice', ring('#a9c8ff', 29, 2, '5 9'), quiver([135], 'steel'), turn(arrow(), 135, 0.55, -16, -8), turn(arrow(), 135, 0.55, 16, 8), line('M10 58H54', '#a9c8ff', 3)),
  steeldeluge: icon('neutral', 'bolt', line('M6 8H58', '#9aa7ba', 4), [-18, -6, 6, 18].map((x, i) => turn(arrow(), 135, 0.62, x, i % 2 ? 8 : -2)).join(''), line('M4 58C20 50 44 50 60 58', '#f4f7fb', 3)),
};

// Base a denti della trappola
function shape8() {
  return line('M8 50L14 40L20 50L26 40L32 50L38 40L44 50L50 40L56 50', '#cbbd9a', 4);
}
