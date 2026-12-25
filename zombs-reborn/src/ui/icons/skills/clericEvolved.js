// Dardo di Luce e le Evolute del Chierico
import { icon, turn, orb, burst, shield, cross, banner, heart, eye, flame, ring, speed, spark, line, sword, horn, hourglass, disc, drop } from './motifs.js';

export const CLERIC_EVOLVED_ART = {
  lightbolt: icon('holy', 'holy', line('M4 58L32 30M6 44L24 28M20 60L36 42', '#ffdf6b', 4), orb('holy', 12, 42, 22), spark(42, 22, 13)),
  radiantlance: icon('holy', 'holy', speed('#fff1b0'), turn(sword('holy'), 62, 1.05), spark(50, 22, 9)),
  avengingshield: icon('holy', 'blood', burst('blood', 10, 31, 20), turn(shield('gold', 'holy'), -10, 0.72), turn(sword(), 45, 0.5, 14, 12)),
  hereticmark: icon('arcane', 'blood', ring('#ff9a8a', 28, 3, '16 6'), line('M32 8L46 52L9 24H55L18 52Z', '#ff9a8a', 2.5), turn(eye('blood'), 0, 0.4)),
  heavenjudgement: icon('holy', 'holy', shapeBeam(), turn(cross(), 180, 0.62, 0, -6), line('M8 56C20 46 44 46 56 56', '#fff1b0', 4)),
  divineverdict: icon('holy', 'fire', burst('holy', 16, 31, 19), turn(sword('gold'), 180, 0.85), spark(32, 56, 10)),
  holysmite: icon('holy', 'fire', burst('fire', 7, 29, 11), turn(cross(), 45, 0.66), spark(14, 14, 6), spark(52, 50, 6)),
  divineaegis: icon('holy', 'holy', ring('#fff1b0', 30, 2.5), shield('holy', 'gold'), turn(cross('steel'), 0, 0.36)),
  lightwell: icon('frost', 'holy', line('M14 46H50L44 58H20Z', '#fff1b0', 4), line('M32 44V14M24 40C20 28 22 20 26 14M40 40C44 28 42 20 38 14', '#ffdf6b', 3.5), orb('holy', 8, 32, 14), drop('ice', 52, 30)),
  healingprayer: icon('holy', 'leaf', heart('leaf'), turn(cross(), 0, 0.42, 0, -3), spark(10, 12, 6), spark(54, 10, 5), spark(52, 52, 4)),
  miracle: icon('holy', 'holy', burst('gold', 20, 32, 22), heart('holy'), spark(32, 30, 11)),
  aurabarrier: icon('holy', 'arcane', ring('#ffdf6b', 29, 3), ring('#fff1b0', 21, 2, '6 5'), disc(32, 20, 6, '#fdf6e3', 2), line('M20 48C20 26 44 26 44 48', '#fdf6e3', 6)),
  fervorhymn: icon('holy', 'fire', turn(horn('gold'), 0, 0.8, -4, 2), line('M42 30V8L58 4V24', '#fff1b0', 3.5), disc(38, 30, 5, '#fff1b0', 1.5), disc(54, 24, 5, '#fff1b0', 1.5)),
  holydetonation: icon('holy', 'fire', burst('fire', 14, 31, 16), burst('holy', 7, 20, 7), turn(cross('steel'), 0, 0.32), turn(flame(), 0, 0.28, 18, -18)),
  lightbanner: icon('holy', 'holy', banner('holy'), turn(cross('gold'), 0, 0.34, 3, -8), turn(hourglass(), 0, 0.24, 18, 20)),
};

// Raggio dal cielo
function shapeBeam() {
  return '<path d="M22 1H42L52 56H12Z" fill="#fff1b0" fill-opacity="0.45"/>';
}
