export const TILE_SIZE = 48;
export const WORLD_TILES = 60;
export const WORLD_SIZE = TILE_SIZE * WORLD_TILES; // 2880px exact grid alignment

export const DAY_DURATION = 45;
export const NIGHT_DURATION = 35;
export const WAVES_PER_CHAPTER = 5;

export const TIERS = [
  null,
  { name: 'Legno',      border: '#1e293b', trim: '#b45309', badge: '#d97706' },
  { name: 'Pietra',     border: '#334155', trim: '#94a3b8', badge: '#94a3b8' },
  { name: 'Ferro',      border: '#1e293b', trim: '#cbd5e1', badge: '#e2e8f0' },
  { name: 'Oro',        border: '#713f12', trim: '#facc15', badge: '#facc15' },
  { name: 'Diamante',   border: '#0c4a6e', trim: '#38bdf8', badge: '#38bdf8' },
  { name: 'Ossidiana',  border: '#3b0764', trim: '#c084fc', badge: '#c084fc' },
  { name: 'Mitril',     border: '#064e3b', trim: '#34d399', badge: '#34d399' },
  { name: 'Celestiale', border: '#7c2d12', trim: '#fb7185', badge: '#fda4af' },
];

export const MAX_TIER = TIERS.length - 1;

export const TARGET_MODES = [
  { id: 'closest',   label: 'Più vicino' },
  { id: 'strongest', label: 'Più forte' },
  { id: 'weakest',   label: 'Più debole' },
  { id: 'fastest',   label: 'Più veloce' },
];

const MAX_ZOMBIES_PER_WAVE = 135;

// Curva geometrica a dente di sega:
// - HP ~ 1.15^(w-1) con respiro -14% alla prima notte di ogni nuovo capitolo
// - Danno più dolce (lineare + quadratico leggero) per un Time-To-Breach leggibile
export function getWaveDifficulty(dayNumber = 1) {
  const w = Math.max(1, Math.floor(dayNumber));
  const chapterIdx = Math.floor((w - 1) / WAVES_PER_CHAPTER);
  const waveInChapter = ((w - 1) % WAVES_PER_CHAPTER) + 1; // 1..5
  const chapterBreather = chapterIdx > 0 && waveInChapter === 1 ? 0.86 : 1;

  const hpMult = Number((Math.pow(1.15, w - 1) * chapterBreather).toFixed(2));
  const dmgMult = Number(((1 + (w - 1) * 0.14 + (w - 1) * (w - 1) * 0.008) * chapterBreather).toFixed(2));
  const speedMult = Number(Math.min(1.3, 1 + chapterIdx * 0.06 + (waveInChapter - 1) * 0.018).toFixed(2));
  const zombieCount = Math.min(MAX_ZOMBIES_PER_WAVE, Math.round(10 + chapterIdx * 13 + waveInChapter * 4));
  const spawnInterval = Math.max(0.24, Number((1.15 - chapterIdx * 0.15 - (waveInChapter - 1) * 0.05).toFixed(2)));
  const threat = Number(((hpMult * 0.6 + dmgMult * 0.4)).toFixed(1));

  return { hpMult, dmgMult, speedMult, zombieCount, spawnInterval, threat };
}