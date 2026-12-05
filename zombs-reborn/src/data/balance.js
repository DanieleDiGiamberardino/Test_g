export const WORLD_SIZE = 2800;
export const TILE_SIZE = 48;

export const DAY_DURATION = 45;
export const NIGHT_DURATION = 35;

export const MAX_TIER = 6;

export const TIERS = [
  null,
  { name: 'Legno',     border: '#1e293b', trim: '#b45309', badge: '#d97706' },
  { name: 'Pietra',    border: '#334155', trim: '#94a3b8', badge: '#94a3b8' },
  { name: 'Ferro',     border: '#1e293b', trim: '#cbd5e1', badge: '#e2e8f0' },
  { name: 'Oro',       border: '#713f12', trim: '#facc15', badge: '#facc15' },
  { name: 'Diamante',  border: '#0c4a6e', trim: '#38bdf8', badge: '#38bdf8' },
  { name: 'Ossidiana', border: '#3b0764', trim: '#c084fc', badge: '#c084fc' },
];

export const TARGET_MODES = [
  { id: 'closest',   label: 'Più vicino' },
  { id: 'strongest', label: 'Più forte' },
  { id: 'weakest',   label: 'Più debole' },
  { id: 'fastest',   label: 'Più veloce' },
];

// Medium-hard difficulty curve aligned with building Tier scaling
export function getWaveDifficulty(dayNumber = 1) {
  const w = Math.max(1, dayNumber);
  const n = w - 1;

  const hpMult = Number((1 + n * 0.30 + n * n * 0.05).toFixed(2));
  const dmgMult = Number((1 + n * 0.22 + n * n * 0.03).toFixed(2));
  const speedMult = Number(Math.min(1.35, 1 + n * 0.035).toFixed(2));
  const zombieCount = Math.round(7 + w * 4 + w * w * 0.38);
  const spawnInterval = Math.max(0.22, Number((1.15 - n * 0.075).toFixed(2)));
  const threat = Number(((hpMult + dmgMult) / 2).toFixed(1));

  return { hpMult, dmgMult, speedMult, zombieCount, spawnInterval, threat };
}