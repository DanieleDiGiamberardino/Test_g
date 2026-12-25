// Le 15 skill Evolute del Guerriero
import { icon, turn, sword, axe, shield, horn, banner, burst, drop, ring, speed, spark, line, heart } from './motifs.js';

export const WARRIOR_EVOLVED_ART = {
  ragingrend: icon('warrior', 'blood', line('M8 14L40 50M18 8L52 46M30 6L60 38', '#e0453b', 5), turn(axe(), -30, 0.8), drop('blood', 14, 44)),
  riposte: icon('warrior', 'blood', turn(shield('steel', 'blood'), -12, 0.8, -8, 4), turn(sword(), 40, 0.85, 8, 0), spark(46, 14, 8)),
  bloodthirst: icon('warrior', 'blood', heart(), turn(sword(), 45, 0.8), drop('blood', 50, 44)),
  brutalleap: icon('warrior', 'fire', burst('bronze', 9, 28, 14), turn(axe(), 140, 0.8, 0, -4), line('M8 6C22 2 38 8 40 22', '#ffd9a0', 3)),
  carnagestrike: icon('warrior', 'blood', burst('blood', 12, 30, 16), turn(axe(), -35, 0.7, -8, 0), turn(axe(), 35, 0.7, 8, 0)),
  shieldslam: icon('warrior', 'fire', burst('fire', 8, 30, 12), turn(shield('iron', 'steel'), 18, 0.75), speed('#ffd9a0')),
  steelguard: icon('neutral', 'ice', ring('#cfe0f5', 29, 2.5), shield('steel', 'iron'), spark(14, 12, 6), spark(52, 46, 5)),
  ironwall: icon('neutral', 'fire', turn(shield('iron', 'iron'), 0, 0.65, -17, 3), turn(shield('iron', 'iron'), 0, 0.65, 17, 3), turn(shield('steel', 'gold'), 0, 0.78)),
  taunt: icon('warrior', 'blood', ring('#ff9a8a', 27, 3, '10 7'), turn(horn('iron'), 0, 0.8), line('M46 6L54 2M52 14L62 12M42 4L44 0', '#ff9a8a', 3)),
  unbreakable: icon('warrior', 'holy', burst('gold', 16, 31, 23), turn(shield('steel', 'blood'), 0, 0.72)),
  coordinated: icon('warrior', 'fire', turn(sword(), -40, 0.85), turn(sword('bronze'), 40, 0.85), spark(32, 24, 9)),
  tacticalparry: icon('neutral', 'holy', ring('#ffd27a', 28, 2, '4 5'), turn(shield('bronze', 'gold'), 0, 0.72, -6, 0), turn(sword(), 35, 0.7, 12, 2)),
  warbanner: icon('warrior', 'fire', banner(), turn(sword(), 20, 0.5, 6, -8)),
  resoundingshout: icon('warrior', 'fire', ring('#ffd27a', 30, 2), ring('#ffd27a', 22, 2.5, '14 8'), turn(horn(), -8, 0.75)),
  chargeorder: icon('warrior', 'blood', speed('#ffd9a0'), turn(banner('gold'), 14, 0.9, 4, 2), line('M36 46L50 52L36 58', '#fff3a6', 4)),
};
