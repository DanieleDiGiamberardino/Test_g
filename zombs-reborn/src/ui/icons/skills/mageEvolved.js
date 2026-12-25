// Dardo Arcano, Scarica, Onda d'Urto e le Evolute del Mago che non avevano un'icona
import { icon, turn, orb, burst, bolt, flame, crystal, shield, ring, speed, spark, line, hourglass, disc } from './motifs.js';

export const MAGE_EVOLVED_ART = {
  arcanebolt: icon('arcane', 'arcane', line('M5 57C16 48 22 42 30 36M4 44C12 40 18 36 24 30M18 60C24 52 30 46 38 42', '#b36bef', 3.5), orb('arcane', 13, 41, 23), spark(41, 23, 8)),
  discharge: icon('storm', 'bolt', ring('#a9c8ff', 26, 2, '6 8'), turn(bolt(), -20, 0.7, -10, 0), turn(bolt(), 24, 0.6, 14, 4), spark(32, 10, 6)),
  shockwave: icon('arcane', 'arcane', ring('#d8b4fe', 29, 2.5), ring('#d8b4fe', 20, 3.5), ring('#f6e3ff', 11, 4), orb('arcane', 6)),
  flamewave: icon('fire', 'fire', line('M6 48C20 34 44 34 58 48', '#ff8a1f', 6), line('M12 58C24 48 40 48 52 58', '#fff3a6', 4), turn(flame(), 0, 0.7, 0, -12)),
  emberward: icon('fire', 'fire', shield('bronze', 'iron'), turn(flame(), 0, 0.55, 0, -1)),
  combustionburst: icon('fire', 'fire', burst('fire', 12, 31, 17), burst('holy', 8, 17, 8), spark(32, 32, 9)),
  meteor: icon('fire', 'blood', line('M6 6L30 28M18 4L38 24M4 20L24 38', '#ff8a1f', 5, 0.85), orb('iron', 17, 39, 39), line('M30 34L38 40L36 50M42 30L48 38', '#ffb347', 2.5)),
  icelance: icon('frost', 'ice', speed('#bff0ff'), turn(crystal(), 58, 0.85, 4, 0)),
  crystalbarrier: icon('frost', 'ice', shield('ice', 'ice'), turn(crystal('bolt'), 0, 0.6), spark(52, 10, 6)),
  blizzard: icon('frost', 'ice', line('M6 18C24 6 46 8 54 22C58 32 46 38 38 32M4 34C14 52 44 58 58 40', '#bff0ff', 3.5), turn(crystal(), -25, 0.4, -12, 8), turn(crystal(), 30, 0.34, 14, 10), spark(30, 20, 7), spark(52, 52, 5), spark(10, 8, 4)),
  glacialshatter: icon('frost', 'ice', burst('ice', 7, 30, 9), turn(crystal(), 45, 0.45, -14, -10), turn(crystal(), -135, 0.4, 14, 12), line('M32 32L12 56M32 32L58 14', '#fff', 2)),
  voltstep: icon('storm', 'arcane', disc(16, 46, 9, '#8ea2ff'), disc(16, 46, 5, '#0a0a1e'), turn(bolt(), 45, 0.75, 6, -4), orb('bolt', 8, 49, 15)),
  overcharge: icon('storm', 'bolt', burst('bolt', 14, 31, 22), turn(bolt('holy'), 0, 0.7)),
  balllightning: icon('storm', 'bolt', line('M32 2L27 12L34 16M62 34L52 30L49 39M32 62L37 52L29 48M2 30L12 34L15 25', '#a9c8ff', 3), orb('bolt', 17), turn(bolt('arcane'), 0, 0.42)),
  iontempest: icon('storm', 'bolt', line('M8 16C8 6 22 4 28 10C34 2 50 4 52 14C60 16 58 26 50 26H14C4 26 2 18 8 16Z', '#c4d6ff', 3.5), turn(bolt(), 0, 0.55, -14, 12), turn(bolt(), 8, 0.62, 10, 10), turn(hourglass('bolt'), 0, 0.22, 0, 24)),
};
