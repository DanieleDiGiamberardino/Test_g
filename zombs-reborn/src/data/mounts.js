// Destrieri di Aldemara: sblocchi, resa e colori. La proprietà vale per tutto l'account
export const MOUNT = {
  // Moltiplicano la velocità finale dell'eroe, stivali e buff compresi
  offRoad: 1.55,
  road: 1.65,
  // Metà larghezza di strade e sentieri
  roadHalf: 48,
  // Secondi senza poter risalire dopo un colpo diretto, preso o dato
  lock: 2.5,
  // Raggio di aggro dei nemici comuni mentre si cavalca
  aggro: 0.5,
  // Di quanto l'eroe siede più in alto dei suoi piedi
  ride: 24,
};

export const MOUNTS = [
  { id: 'lightshire', name: 'Destriero di Lightshire', price: 500, level: 4, hint: 'Comprabile al Falò o gratis dal Lv. 4', coat: ['#b4713a', '#7a4520'], mane: '#3b2413', cloth: '#1d4ed8' },
  { id: 'dune', name: 'Corsiero delle Dune', bestiary: 'dune_dragon', difficulty: 'heroic', hint: 'Abbatti il Drago delle Dune o sblocca Eroica', coat: ['#e2b866', '#a8782f'], mane: '#7c2d12', cloth: '#b91c1c' },
  { id: 'frost', name: 'Destriero Glaciale', bestiary: 'frost_dragon', difficulty: 'nightmare', hint: 'Abbatti il Drago del Gelo o sblocca Incubo', coat: ['#e8f4fc', '#8fb4d1'], mane: '#38bdf8', cloth: '#334155' },
  { id: 'obsidian', name: 'Destriero d’Ossidiana', bestiary: 'obsidian_dragon', difficulty: 'torment', hint: 'Abbatti il Drago d’Ossidiana o sblocca Tormento', coat: ['#4a3560', '#221733'], mane: '#fb923c', cloth: '#7f1d1d' },
];

export const MOUNT_BY_ID = Object.fromEntries(MOUNTS.map((m) => [m.id, m]));
