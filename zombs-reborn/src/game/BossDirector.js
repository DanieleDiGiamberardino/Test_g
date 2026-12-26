// Schema di attacco dei Boss Mitici: mosse in ordine fisso, rinforzi a metà vita
import { TELEGRAPHS, BOSS_ADDS, soakTowers, stackMult, CORROSION } from '../data/config.js';
import { BOSS_ROOM } from '../data/dungeonLayouts.js';
import { spawnTelegraph, mechanicDamage } from './TelegraphSystem.js';
import { damageHero } from './HeroSystem.js';
import { archetypeDef, spawnDungeonMob } from './MinionSystem.js';

const FIRST_MOVE = 1.5;

function towers(game, count) {
  const { x, y, radius } = BOSS_ROOM;
  const start = game.dungeon.rng.next() * Math.PI * 2;
  const r = TELEGRAPHS.soak.radius;
  return Array.from({ length: count }, (_, i) => {
    const a = start + (i * Math.PI * 2) / count;
    // Vicino all'eroe quanto basta per arrivarci durante il preavviso
    const near = Math.min(radius - r, 170);
    return { shape: 'circle', radius: r, x: (game.hero.x + x) / 2 + Math.cos(a) * near * 0.6, y: (game.hero.y + y) / 2 + Math.sin(a) * near * 0.6 };
  });
}

function cast(game, m, key) {
  const def = TELEGRAPHS[key];
  const { hero, dungeon: d } = game;
  const angle = Math.atan2(hero.y - m.y, hero.x - m.x);
  if (def.soak) {
    const list = towers(game, soakTowers(d.partySize));
    const t = spawnTelegraph(game, key, { x: list[0].x, y: list[0].y, source: m });
    if (t) t.towers = list;
    return t;
  }
  const at = def.at === 'hero' ? hero : m;
  const damage = key === 'stack' ? mechanicDamage(game, def.mult * stackMult(d.partySize)) : null;
  m.angle = angle;
  return spawnTelegraph(game, key, { x: at.x, y: at.y, angle, source: m, damage });
}

function callAdds(game, m) {
  m.addsCalled = true;
  BOSS_ADDS.types.forEach((key, i) => {
    const a = (i / BOSS_ADDS.types.length) * Math.PI * 2;
    const at = { x: m.x + Math.cos(a) * 110, y: m.y + Math.sin(a) * 110 };
    spawnDungeonMob(game, archetypeDef(game, key), at, 30, () => game.dungeon.rng.next());
  });
  game.pushBanner('boss', m.def.name.toUpperCase(), 'CHIAMA RINFORZI', '', null, 1600);
}

// Vero mentre lancia: il Boss resta fermo
export function updateBoss(game, m, dt) {
  if (!m.addsCalled && m.hp <= m.maxHp * BOSS_ADDS.at) callAdds(game, m);
  if (m.cast) return true;
  // Ordine fisso ma partenza e ritmo variano dal seme della spedizione
  const { rng } = game.dungeon;
  m.moveIndex ??= Math.floor(rng.next() * m.def.moves.length);
  m.bossTimer = (m.bossTimer ?? FIRST_MOVE) - dt;
  if (m.bossTimer > 0) return false;
  const { moves, moveInterval } = m.def;
  if (!cast(game, m, moves[m.moveIndex % moves.length])) {
    m.bossTimer = 0.3;
    return false;
  }
  m.moveIndex += 1;
  m.bossTimer = moveInterval * (0.7 + 0.6 * rng.next());
  return true;
}

// Corrosione: danno nel tempo finché il Chierico non la purifica o scade
export function updateDebuffs(game, dt) {
  const d = game.dungeon;
  if (!game.buffs.corrosion) {
    d.corrosionTick = CORROSION.tick;
    return;
  }
  d.corrosionTick -= dt;
  if (d.corrosionTick > 0) return;
  d.corrosionTick += CORROSION.tick;
  damageHero(game, mechanicDamage(game, CORROSION.mult), null, { dodgeable: false, label: 'Corrosione' });
}
