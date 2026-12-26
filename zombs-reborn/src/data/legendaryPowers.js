// Poteri Leggendari non di Set: solo su Arma e Anello, attivi solo per la classe giusta
export const POWER_TUNING = {
  trail: { radius: 90, duration: 2.5, interval: 0.5, mult: 0.08, count: 3 },
  shock: { radius: 150, mult: 0.8 },
  quake: 0.15,
  cry: 1.2,
  jumps: 2,
  embers: { duration: 2, interval: 0.5, mult: 0.15 },
  echo: { delay: 0.8, mult: 0.4 },
  barrier: { radius: 140, mult: 0.6 },
  marked: { pierce: 0.15, rain: 0.15 },
  trap: { radius: 75, mult: 0.45, stun: 1 },
  quiver: { every: 3, arrows: 2 },
  hammer: { radius: 220, heal: 0.04 },
  tide: { duration: 4, share: 0.15 },
  grace: { shield: 0.08 },
};

const power = (id, classId, name, desc) => ({ id, classId, name, desc });

export const LEGENDARY_POWERS = [
  power('emberTrail', 'warrior', 'Scia Ardente', 'La Carica lascia una scia di fuoco sul percorso.'),
  power('counterWave', 'warrior', 'Contraccolpo', 'Una parata riuscita scatena un’onda d’urto.'),
  power('lastSpin', 'warrior', 'Ultimo Giro', 'L’ultimo giro del Turbine colpisce molto più forte.'),
  power('longCry', 'warrior', 'Voce del Re', 'Il Grido di Guerra dura 1,2s in più.'),
  power('frozenChain', 'mage', 'Catena di Gelo', 'Scarica e Catena saltano 2 volte in più partendo da un Congelato.'),
  power('arcaneEmbers', 'mage', 'Brace Arcana', 'Il Dardo Arcano lascia braci dove esplode.'),
  power('waveEcho', 'mage', 'Onda Ripetuta', 'L’Onda d’Urto si ripete con il 40% del danno.'),
  power('barrierBurst', 'mage', 'Riverbero', 'Lo Scudo Arcano esplode quando lo lanci.'),
  power('markRain', 'archer', 'Pioggia Marchiante', 'La Pioggia di Frecce Marchia e infligge +15% ai Marchiati.'),
  power('splitPoint', 'archer', 'Punta Cacciatrice', 'La Freccia Perforante infligge +15% ai Marchiati.'),
  power('leapTrap', 'archer', 'Balzo Insidioso', 'Il Balzo lascia una trappola dove parti.'),
  power('fullQuiver', 'archer', 'Faretra Colma', 'Ogni 3° Tiro Rapido scocca 2 frecce in più.'),
  power('mercyHammer', 'cleric', 'Martello Pietoso', 'Il Martello Sacro cura te e gli alleati vicini.'),
  power('holyBolt', 'cleric', 'Dardo Splendente', 'Il Dardo di Luce Consacra i colpiti.'),
  power('healingTide', 'cleric', 'Marea', 'L’Onda Curativa lascia a terra una rigenerazione.'),
  power('grace', 'cleric', 'Grazia', 'La Benedizione dà uno scudo a te e agli alleati vicini.'),
];

export const POWER_BY_ID = Object.fromEntries(LEGENDARY_POWERS.map((p) => [p.id, p]));
export const powersFor = (classId) => LEGENDARY_POWERS.filter((p) => p.classId === classId);
