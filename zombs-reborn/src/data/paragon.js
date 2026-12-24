// Livelli Paragon: oltre il livello massimo ogni livello dà 1 Punto Stella
export const PARAGON_XP = { base: 13000, perLevel: 500 };

export function getParagonXp(level) {
  return PARAGON_XP.base + PARAGON_XP.perLevel * level;
}

export function getParagonResetCost(level) {
  return 200 + 20 * level;
}

const pct = (v) => `${Math.round(v * 1000) / 10}%`;
const star = (id, name, key, perRank, maxRank, text) => ({
  id, name, key, perRank, maxRank, desc: (rank) => text(pct(perRank * rank)),
});

export const PARAGON_NODES = [
  star('star_attack', 'Stella del Guerriero', 'attackPct', 0.01, Infinity, (v) => `+${v} Attacco`),
  star('star_hp', 'Stella del Colosso', 'hpPct', 0.015, Infinity, (v) => `+${v} HP massimi`),
  star('star_dungeon', 'Stella Mitica', 'dungeonDamage', 0.02, Infinity, (v) => `+${v} Danno nei Dungeon`),
  star('star_drop', 'Stella della Fortuna', 'dropRate', 0.02, 50, (v) => `+${v} Magic Find / Drop`),
  star('star_gold', 'Stella del Mercante', 'afkGoldPct', 0.03, 50, (v) => `+${v} Oro AFK`),
  star('star_speed', 'Stella del Vento', 'atkSpeed', 0.01, 30, (v) => `+${v} Velocità d’Attacco`),
];
