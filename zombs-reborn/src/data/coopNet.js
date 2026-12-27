// Tempi e limiti della rete co-op
export const NET = {
  tickRate: 60,
  snapshotEvery: 3, // 20 Hz
  interpDelay: 0.1,
  sendHz: 25,
  rewindMax: 12, // tick (200 ms)
  grace: 45,
  emptyRoom: 300,
  countdown: 3,
  idle: 35,
  heartbeat: 25,
  maxPayload: 256 * 1024,
  rate: { capacity: 90, perSecond: 60 },
  maxRooms: 40,
  viewRadius: 900,
  // Oltre questa distanza i suoni dei compagni non arrivano
  hearRadius: 650,
  smooth: { limit: 64, time: 0.09 },
  ping: { max: 3, window: 5, life: 4 },
  localPort: 8787,
};

export const PING_KINDS = {
  focus: { name: 'Focus', color: '#f87171', icon: '◎' },
  danger: { name: 'Pericolo', color: '#fb923c', icon: '!' },
  soak: { name: 'Soak', color: '#a78bfa', icon: '⬤' },
  help: { name: 'Aiuto / Rianima', color: '#4ade80', icon: '✚' },
};

export const ROOM_SIZE = 3;
export const TEAM_STASH_SIZE = 16;
// TP su un alleato in Campagna: distanza d'arrivo (px), ricarica e invulnerabilità (s)
export const TEAM_TP = { distance: 80, cooldown: 10, guard: 2 };

export const CLASS_ROLE = { warrior: 'Tank', cleric: 'Cure', mage: 'Area', archer: 'Danno' };
// Senza vocali né caratteri ambigui (0/O, 1/I/L)
export const CODE_ALPHABET = 'BCDFGHJKMNPQRSTVWXZ23456789';
export const CODE_LENGTH = 6;
// Durata di un passo della simulazione in millisecondi
export const FIXED_STEP_MS = 1000 / 60;
