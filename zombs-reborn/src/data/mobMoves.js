// Mosse contro chi gira in tondo. Solo forme che esistono già: linea, cerchio, ventaglio.
// `leap` = balzo sul punto previsto, `dash` = carica in linea, `crack` = linea a terra,
// `zone` = cerchio sulla traiettoria (anche con pozza o gelo), `shot` = dardo o ventaglio mirato in anticipo.
// La mira si blocca quando nasce il preavviso: cambiare direzione basta sempre
export const KITING = {
  // Sotto questa quota della velocità non è una fuga: l'AFK arretra al 70%
  speed: 0.75,
  // Quota della corsa diretta verso il nemico oltre la quale ci si sta avvicinando
  closing: 0.35,
  meleeGap: 34,
  max: 5,
  // Pausa per tirare: fino a `pause` secondi il conto scende piano
  pause: 0.7,
  decay: { pause: 0.25, still: 3, closing: 1, melee: 8 },
  // Secondi di fuga dopo cui cambiano i lanci, e dopo cui si chiude la distanza
  casters: 1,
  chasers: 1.25,
};

// Chi tira correndo rallenta: `time` secondi dopo ogni attacco o abilità, della quota `brake` della classe.
// Correndo dritto via dal nemico più vicino (entro `angle`) per `flee` secondi si torna a piena velocità, ma
// l'attacco base si ferma. Vale solo per il passo a mano: in AFK non cambia nulla
export const BRAKE = { time: 0.35, flee: 0.4, angle: (50 * Math.PI) / 180, radius: 480 };

// Previsione della corsa: oltre questi limiti un dardo inseguirebbe un punto senza senso
export const LEAD = { time: 1.5, distance: 260, angle: 1.7, turn: 2.2 };

// `chaseGap`: tra due mosse che chiudono la distanza, qualunque nemico le faccia: un branco non salta in coro.
// `fleeGap`: lo stesso contro chi corre dritto da `fleeAfter` secondi, che è facile da prevedere e intanto non attacca
// `crowd`: con almeno tanti nemici in caccia si ammette un preavviso in più
export const MOVE_BUDGET = { active: 2, crowd: 3, radius: 480, gap: 0.7, chaseGap: 2.3, fleeGap: 8, fleeAfter: 1.5 };

const leap = (extra) => ({ kind: 'leap', range: 340, min: 55, radius: 58, windup: 0.75, mult: 1.2, ...extra });
const dash = (extra) => ({ kind: 'dash', range: 330, min: 55, over: 70, width: 92, windup: 0.75, mult: 1.3, ...extra });
const zone = (extra) => ({ kind: 'zone', range: 380, min: 0, radius: 75, windup: 1, mult: 1.3, ...extra });
const shot = (extra) => ({ kind: 'shot', range: 380, min: 0, count: 1, spread: 0, speed: 340, radius: 9, windup: 0.5, mult: 1.2, ...extra });
const crack = (extra) => ({ kind: 'crack', range: 340, min: 60, over: 60, width: 78, windup: 1, mult: 1.3, ...extra });

const DARK = { color: '#a78bfa', label: 'Dardo d’ombra' };
const SUN = { color: '#fbbf24', label: 'Dardo solare' };
const RIME = { color: '#f0f9ff', label: 'Scheggia di brina' };

// `swap`: al posto del lancio `on`, con la sua stessa ricarica. `chase`: chiudono la distanza, ogni `cooldown`
export const MOB_MOVES = {
  ratkin: { cooldown: 5.5, chase: [leap()] },
  wolf: { cooldown: 5, chase: [dash()] },
  ruin_raider: { cooldown: 5.5, chase: [leap()] },
  dune_scorpion: { cooldown: 5.5, chase: [dash({ width: 108 })] },
  bone_guardian: { cooldown: 4.6, chase: [zone({ radius: 90 })] },
  frost_brute: { cooldown: 5.5, chase: [zone({ radius: 82, windup: 1.1, chill: { speed: -0.3, duration: 3 } })] },
  basalt_golem: { cooldown: 4.8, chase: [crack({ width: 128, windup: 0.85 })] },
  shadow_cultist: { on: 'cast', swap: [shot(DARK), shot({ ...DARK, count: 3, spread: 0.13, mult: 1 })] },
  sun_priest: {
    on: 'cast',
    swap: [zone({ radius: 92, mult: 1.4, pool: { duration: 1.2, tick: 0.5, mult: 0.2 }, poolLabel: 'Bruciatura' }), shot(SUN)],
  },
  rime_elemental: {
    on: 'fan',
    swap: [shot({ ...RIME, count: 3, spread: 0.18, speed: 320, radius: 8, mult: 0.8, windup: 0.6 }), zone({ radius: 92, mult: 0.9, chill: { speed: -0.3, duration: 3 } })],
  },
  obsidian_fury: { on: 'mortar', swap: [zone({ radius: 88, windup: 0.75, mult: 1.2 }), leap({ mult: 1.1 })] },
};

// Spedizioni: il Cultista tira già dardi. In fuga li anticipa, e ogni terzo lancio è un ventaglio
export const DUNGEON_SHOTS = [shot({ ...DARK, windup: 0.4 }), shot({ ...DARK, windup: 0.4 }), shot({ ...DARK, windup: 0.5, count: 3, spread: 0.13 })];

// Élite e Veterani all'aperto, da Eroica: le mosse del ruolo più queste, anche senza fuga
export const ELITE_KIT = {
  gap: 2.2,
  cooldown: 4.5,
  melee: [crack({ range: 260, mult: 1.1 }), { kind: 'burst', range: 85, min: 0, radius: 95, windup: 1, mult: 1.2 }],
  caster: [zone({ mult: 1.1 }), { kind: 'burst', range: 85, min: 0, radius: 95, windup: 1, mult: 1.2 }],
};
