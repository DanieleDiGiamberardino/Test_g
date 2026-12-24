// 1 punto per livello oltre il primo. `requires` = punti già spesi nel ramo
export const TALENT_SHIELD = { threshold: 0.35, duration: 6, cooldown: 30 };

export function getTalentResetCost(level) {
  return 50 + 10 * level;
}

const pct = (v) => `${Math.round(v * 100)}%`;
const node = (id, name, ranks, requires, key, perRank, text) => ({
  id, name, ranks, requires, bonus: { key, perRank }, desc: (rank) => text(perRank * rank),
});

export const TALENT_BRANCHES = [
  {
    id: 'fury', name: 'Furia', color: '#f87171', desc: 'Danno e speedfarm',
    nodes: [
      node('fury_speed', 'Frenesia', 5, 0, 'atkSpeed', 0.04, (v) => `+${pct(v)} Velocità d’Attacco`),
      node('fury_crit', 'Occhio Spietato', 5, 0, 'crit', 0.02, (v) => `+${pct(v)} Critico`),
      node('fury_bleed', 'Lacerazione', 3, 5, 'bleedChance', 0.1, (v) => `${pct(v)} di far sanguinare con i colpi base`),
      node('fury_critdmg', 'Ferocia', 3, 8, 'critDamage', 0.1, (v) => `+${pct(v)} Danno Critico`),
      node('fury_execute', 'Esecuzione', 5, 12, 'executeDamage', 0.06, (v) => `+${pct(v)} danno ai nemici sotto il 40% HP`),
    ],
  },
  {
    id: 'bastion', name: 'Bastione', color: '#38bdf8', desc: 'Tank e AFK sicuro',
    nodes: [
      node('bas_hp', 'Tempra', 5, 0, 'hpPct', 0.04, (v) => `+${pct(v)} HP massimi`),
      node('bas_def', 'Baluardo', 5, 0, 'defensePct', 0.06, (v) => `+${pct(v)} Difesa`),
      node('bas_leech', 'Sete di Vita', 3, 5, 'lifesteal', 0.01, (v) => `+${pct(v)} Rubavita`),
      node('bas_thorns', 'Spine', 3, 8, 'thorns', 0.06, (v) => `Riflette il ${pct(v)} dei danni`),
      node('bas_shield', 'Ultima Difesa', 3, 12, 'shieldPct', 0.08, (v) => `Sotto il 35% HP: scudo pari a ${pct(v)} degli HP (ogni 30s)`),
    ],
  },
  {
    id: 'warlord', name: 'Maestro di Guerra', color: '#c084fc', desc: 'Abilità e danni ad area',
    nodes: [
      node('war_mana', 'Concentrazione', 5, 0, 'manaRegen', 0.8, (v) => `+${v.toFixed(1)} Mana al secondo`),
      node('war_cdr', 'Disciplina', 5, 0, 'cdr', 0.03, (v) => `-${pct(v)} Cooldown`),
      node('war_radius', 'Turbine Ampio', 3, 5, 'whirlwindRadiusPct', 0.1, (v) => `+${pct(v)} raggio del Turbine`),
      node('war_stun', 'Impatto', 3, 8, 'chargeStun', 0.5, (v) => `La Carica stordisce per ${v.toFixed(1)}s (non i boss)`),
      node('war_blast', 'Meteora', 3, 12, 'chargeExplode', 0.4, (v) => `La Carica esplode: ${pct(v)} dell’Attacco`),
    ],
  },
];

export const TALENT_NODES = Object.fromEntries(
  TALENT_BRANCHES.flatMap((b) => b.nodes.map((n) => [n.id, { ...n, branch: b.id }])),
);
