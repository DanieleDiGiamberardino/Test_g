// Voci delle abilità: strati per le primitive `tone` e `noise` di Sound (`t: 'n'` = rumore, altrimenti tono).
// `freq` → `endFreq` in Hz, tempi in secondi. Suonano il metodo `play<Nome>` di SoundSkills.js:
// il server ne registra solo il nome, quindi ogni voce è un metodo a sé
const N = (o) => ({ t: 'n', ...o });
const chord = (freqs, o, step = 0) => freqs.map((freq, i) => ({ type: 'sine', freq, ...o, delay: (o.delay || 0) + i * step }));

// Priorità: 3 = firma, 2 = colpo pesante o Parata, 1 = il resto
export const VOICES = {
  // Meteora: il fischio dura quanto l'attesa (0,9 s), il boom parte con l'impatto
  MeteorFall: { rank: 3, layers: [
    { type: 'sine', freq: 1500, endFreq: 230, dur: 0.92, vol: 0.12, attack: 0.25 },
    N({ dur: 0.92, vol: 0.2, attack: 0.6, filterType: 'bandpass', freq: 380, endFreq: 1500, q: 0.8, brown: true }),
  ] },
  MeteorImpact: { rank: 3, layers: [
    { type: 'sine', freq: 82, endFreq: 22, dur: 0.95, vol: 0.55, attack: 0.004 },
    { type: 'triangle', freq: 160, endFreq: 40, dur: 0.3, vol: 0.24, attack: 0.002, filterFreq: 700 },
    N({ dur: 0.8, vol: 0.44, attack: 0.004, filterType: 'lowpass', freq: 1500, endFreq: 90, brown: true }),
    N({ dur: 0.5, vol: 0.08, attack: 0.05, delay: 0.18, filterType: 'bandpass', freq: 2200, endFreq: 700 }),
  ] },
  // Fuoco, gelo, fulmine, arcano
  FireCast: { layers: [
    N({ dur: 0.26, vol: 0.2, attack: 0.03, filterType: 'bandpass', freq: 420, endFreq: 1300, q: 0.8, brown: true }),
    { type: 'sine', freq: 190, endFreq: 320, dur: 0.18, vol: 0.08 },
  ] },
  FireBurst: { rank: 2, layers: [
    { type: 'sine', freq: 100, endFreq: 30, dur: 0.38, vol: 0.36, attack: 0.005 },
    N({ dur: 0.42, vol: 0.32, attack: 0.006, filterType: 'lowpass', freq: 1100, endFreq: 140, brown: true }),
  ] },
  Ice: { layers: [
    ...chord([1760, 2349, 2794], { type: 'triangle', dur: 0.16, vol: 0.055, attack: 0.003 }, 0.035),
    N({ dur: 0.14, vol: 0.1, filterType: 'highpass', freq: 2600 }),
  ] },
  IceShatter: { rank: 3, layers: [
    { type: 'sine', freq: 130, endFreq: 38, dur: 0.4, vol: 0.34, attack: 0.004 },
    ...chord([3136, 2637, 2093, 1568, 1175], { type: 'triangle', dur: 0.22, vol: 0.07, attack: 0.002, delay: 0.02 }, 0.045),
    N({ dur: 0.3, vol: 0.2, attack: 0.003, filterType: 'highpass', freq: 2200 }),
  ] },
  Blizzard: { layers: [N({ dur: 0.8, vol: 0.2, attack: 0.25, filterType: 'bandpass', freq: 500, endFreq: 1200, q: 2 })] },
  Zap: { rank: 1, layers: [
    { type: 'sawtooth', freq: 1200, endFreq: 140, dur: 0.12, vol: 0.09, attack: 0.002, filterFreq: 3000 },
    { type: 'sawtooth', freq: 900, endFreq: 110, dur: 0.12, vol: 0.07, attack: 0.002, delay: 0.07, filterFreq: 2600 },
    N({ dur: 0.18, vol: 0.14, attack: 0.002, filterType: 'highpass', freq: 1800 }),
  ] },
  Thunder: { rank: 3, layers: [
    N({ dur: 0.12, vol: 0.3, attack: 0.002, filterType: 'highpass', freq: 1400 }),
    { type: 'sine', freq: 74, endFreq: 26, dur: 0.9, vol: 0.42, attack: 0.01 },
    N({ dur: 1.1, vol: 0.34, attack: 0.03, delay: 0.05, filterType: 'lowpass', freq: 520, endFreq: 60, brown: true }),
  ] },
  Arcane: { layers: [
    { type: 'sine', freq: 520, endFreq: 1040, dur: 0.16, vol: 0.1, attack: 0.01 },
    { type: 'triangle', freq: 780, endFreq: 390, dur: 0.22, vol: 0.06, delay: 0.05 },
  ] },
  Force: { rank: 2, layers: [
    { type: 'sine', freq: 210, endFreq: 40, dur: 0.36, vol: 0.32, attack: 0.006 },
    { type: 'triangle', freq: 440, endFreq: 110, dur: 0.3, vol: 0.1, filterFreq: 1200 },
  ] },
  // Lame, scudi, corno
  Blade: { layers: [
    N({ dur: 0.17, vol: 0.24, attack: 0.012, filterType: 'bandpass', freq: 1500, endFreq: 380, q: 1.2 }),
    { type: 'triangle', freq: 1320, endFreq: 660, dur: 0.12, vol: 0.05, attack: 0.002, delay: 0.03 },
  ] },
  Carnage: { rank: 3, layers: [
    N({ dur: 0.15, vol: 0.28, attack: 0.008, filterType: 'bandpass', freq: 1900, endFreq: 420, q: 1.1 }),
    N({ dur: 0.18, vol: 0.32, attack: 0.008, delay: 0.09, filterType: 'bandpass', freq: 1500, endFreq: 260, q: 1.1 }),
    { type: 'sine', freq: 110, endFreq: 34, dur: 0.34, vol: 0.34, attack: 0.004, delay: 0.1 },
  ] },
  Blood: { rank: 2, layers: [
    { type: 'sine', freq: 95, endFreq: 38, dur: 0.32, vol: 0.32, attack: 0.01 },
    N({ dur: 0.26, vol: 0.18, attack: 0.02, filterType: 'lowpass', freq: 700, endFreq: 180, brown: true }),
  ] },
  Slam: { rank: 2, layers: [
    { type: 'square', freq: 330, endFreq: 165, dur: 0.16, vol: 0.09, attack: 0.002, filterFreq: 1800 },
    { type: 'sine', freq: 105, endFreq: 34, dur: 0.32, vol: 0.38, attack: 0.004 },
    N({ dur: 0.16, vol: 0.2, filterType: 'lowpass', freq: 900, brown: true }),
  ] },
  BastionRise: { rank: 3, layers: [
    ...[0, 0.09, 0.18].map((delay) => N({ dur: 0.14, vol: 0.24, attack: 0.004, delay, filterType: 'lowpass', freq: 640, brown: true })),
    { type: 'triangle', freq: 98, endFreq: 147, dur: 0.5, vol: 0.18, attack: 0.05, filterFreq: 600 },
  ] },
  BastionBreak: { rank: 3, layers: [
    { type: 'sine', freq: 90, endFreq: 24, dur: 0.7, vol: 0.5, attack: 0.004 },
    { type: 'square', freq: 247, endFreq: 123, dur: 0.24, vol: 0.09, attack: 0.002, filterFreq: 1600 },
    N({ dur: 0.6, vol: 0.38, attack: 0.004, filterType: 'lowpass', freq: 1000, endFreq: 110, brown: true }),
  ] },
  Horn: { rank: 3, layers: [
    ...chord([146.8, 220], { type: 'sawtooth', dur: 0.42, vol: 0.13, attack: 0.05, filterFreq: 900 }),
    ...chord([196, 293.7], { type: 'sawtooth', dur: 0.75, vol: 0.14, attack: 0.05, delay: 0.3, filterFreq: 1000 }),
    ...[0.1, 0.22, 0.34, 0.46, 0.58].map((delay) => N({ dur: 0.07, vol: 0.18, attack: 0.004, delay, filterType: 'lowpass', freq: 420, brown: true })),
  ] },
  Shout: { rank: 2, layers: [
    { type: 'sawtooth', freq: 175, endFreq: 92, dur: 0.45, vol: 0.16, attack: 0.04, filterFreq: 700 },
    N({ dur: 0.4, vol: 0.16, attack: 0.03, filterType: 'bandpass', freq: 600, endFreq: 240, brown: true }),
  ] },
  Iron: { layers: chord([392, 587.3, 784], { type: 'triangle', dur: 0.3, vol: 0.09, attack: 0.003, filterFreq: 2400 }, 0.05) },
  Banner: { layers: [
    N({ dur: 0.16, vol: 0.16, attack: 0.02, filterType: 'bandpass', freq: 700, endFreq: 300, brown: true }),
    ...chord([196, 293.7], { type: 'sawtooth', dur: 0.5, vol: 0.1, attack: 0.04, delay: 0.08, filterFreq: 900 }),
  ] },
  Haste: { layers: [N({ dur: 0.24, vol: 0.16, attack: 0.05, filterType: 'bandpass', freq: 500, endFreq: 1900, q: 1.4 }), { type: 'sine', freq: 440, endFreq: 880, dur: 0.2, vol: 0.07 }] },
  // Arco: corda che scatta, tensione, raffica
  Bowstring: { layers: [
    { type: 'triangle', freq: 330, endFreq: 150, dur: 0.09, vol: 0.2, attack: 0.002, filterFreq: 1800 },
    N({ dur: 0.12, vol: 0.12, attack: 0.008, delay: 0.015, filterType: 'bandpass', freq: 2400, endFreq: 900, q: 1.6 }),
  ] },
  Volley: { layers: [0, 0.045, 0.09, 0.135].flatMap((delay, i) => [
    { type: 'triangle', freq: 340 - i * 18, endFreq: 150, dur: 0.07, vol: 0.13, attack: 0.002, delay, filterFreq: 1800 },
    N({ dur: 0.08, vol: 0.08, attack: 0.006, delay: delay + 0.01, filterType: 'bandpass', freq: 2300, endFreq: 1000, q: 1.6 }),
  ]) },
  HeavyShot: { rank: 2, layers: [
    { type: 'triangle', freq: 220, endFreq: 70, dur: 0.16, vol: 0.28, attack: 0.002, filterFreq: 1400 },
    N({ dur: 0.26, vol: 0.18, attack: 0.01, delay: 0.01, filterType: 'bandpass', freq: 1900, endFreq: 500, q: 1.3 }),
  ] },
  BowDraw: { layers: [
    { type: 'triangle', freq: 110, endFreq: 260, dur: 0.34, vol: 0.09, attack: 0.08, filterFreq: 900 },
    N({ dur: 0.3, vol: 0.06, attack: 0.1, filterType: 'bandpass', freq: 700, endFreq: 1500, q: 4 }),
  ] },
  DeadAim: { rank: 3, layers: [
    { type: 'triangle', freq: 98, endFreq: 392, dur: 0.6, vol: 0.12, attack: 0.3, filterFreq: 1200 },
    ...chord([1046.5, 1318.5, 1568], { dur: 0.1, vol: 0.05, attack: 0.004, delay: 0.12 }, 0.17),
  ] },
  Deadshot: { rank: 3, layers: [
    N({ dur: 0.1, vol: 0.32, attack: 0.001, filterType: 'highpass', freq: 1200 }),
    { type: 'sine', freq: 150, endFreq: 28, dur: 0.6, vol: 0.46, attack: 0.003 },
    N({ dur: 0.7, vol: 0.2, attack: 0.02, delay: 0.04, filterType: 'bandpass', freq: 1600, endFreq: 260, q: 0.9 }),
  ] },
  ArrowRain: { rank: 1, layers: [
    N({ dur: 0.4, vol: 0.15, attack: 0.1, filterType: 'bandpass', freq: 2600, endFreq: 1000, q: 1.5 }),
    ...[0.26, 0.33, 0.39, 0.47].map((delay) => ({ type: 'triangle', freq: 210, endFreq: 90, dur: 0.05, vol: 0.12, attack: 0.002, delay, filterFreq: 1000 })),
  ] },
  Deluge: { rank: 3, layers: [
    { type: 'sine', freq: 62, endFreq: 40, dur: 0.9, vol: 0.28, attack: 0.15 },
    N({ dur: 0.9, vol: 0.24, attack: 0.25, filterType: 'bandpass', freq: 3000, endFreq: 800, q: 1.2 }),
    ...[0.3, 0.37, 0.43, 0.5, 0.58, 0.67].map((delay) => ({ type: 'square', freq: 520, endFreq: 260, dur: 0.05, vol: 0.05, attack: 0.002, delay, filterFreq: 2000 })),
  ] },
  Net: { rank: 3, layers: [
    N({ dur: 0.2, vol: 0.18, attack: 0.05, filterType: 'bandpass', freq: 500, endFreq: 1100, q: 1 }),
    ...[0.17, 0.19, 0.22, 0.24].map((delay) => ({ type: 'sine', freq: 150, endFreq: 60, dur: 0.12, vol: 0.2, attack: 0.003, delay })),
  ] },
  TrapSet: { layers: [0, 0.07].map((delay) => ({ type: 'square', freq: 620, endFreq: 310, dur: 0.04, vol: 0.08, attack: 0.001, delay, filterFreq: 2200 })) },
  // Luce: dardo, coro, spade, campana
  HolyBolt: { layers: chord([880, 1318.5], { dur: 0.18, vol: 0.09, attack: 0.004 }, 0.04) },
  Hammer: { rank: 1, layers: [
    { type: 'sine', freq: 130, endFreq: 48, dur: 0.24, vol: 0.28, attack: 0.004 },
    { type: 'triangle', freq: 784, dur: 0.24, vol: 0.07, attack: 0.002, delay: 0.02 },
  ] },
  HolyBurst: { rank: 2, layers: [
    { type: 'sine', freq: 110, endFreq: 40, dur: 0.36, vol: 0.32, attack: 0.005 },
    ...chord([523.3, 784, 1046.5], { dur: 0.45, vol: 0.08, attack: 0.01 }),
  ] },
  Choir: { layers: chord([261.6, 329.6, 392, 523.3], { type: 'triangle', dur: 0.8, vol: 0.07, attack: 0.16, filterFreq: 1500 }) },
  Judgement: { rank: 3, layers: [
    ...chord([392, 587.3, 784], { type: 'triangle', dur: 0.65, vol: 0.08, attack: 0.35, filterFreq: 1800 }),
    { type: 'sine', freq: 392, endFreq: 1174.7, dur: 0.6, vol: 0.06, attack: 0.3 },
  ] },
  JudgementFall: { rank: 3, layers: [
    { type: 'sine', freq: 98, endFreq: 28, dur: 0.7, vol: 0.46, attack: 0.004 },
    ...chord([523.3, 659.3, 784, 1046.5], { type: 'triangle', dur: 0.9, vol: 0.075, attack: 0.01, filterFreq: 2600 }),
    N({ dur: 0.3, vol: 0.18, attack: 0.004, filterType: 'lowpass', freq: 1400, endFreq: 200, brown: true }),
  ] },
  HolySword: { rank: 3, layers: [
    { type: 'triangle', freq: 1568, endFreq: 1175, dur: 0.5, vol: 0.09, attack: 0.002 },
    { type: 'sine', freq: 120, endFreq: 32, dur: 0.5, vol: 0.4, attack: 0.004 },
    N({ dur: 0.16, vol: 0.2, attack: 0.002, filterType: 'highpass', freq: 1700 }),
  ] },
  Miracle: { rank: 3, layers: [
    ...chord([261.6, 392, 523.3, 659.3, 784], { type: 'triangle', dur: 1.4, vol: 0.075, attack: 0.25, filterFreq: 2000 }, 0.08),
    ...chord([1046.5, 1318.5, 1568, 2093], { dur: 0.6, vol: 0.06, attack: 0.01, delay: 0.5 }, 0.09),
  ] },
  LightBanner: { rank: 3, layers: [
    { type: 'sine', freq: 130, endFreq: 52, dur: 0.3, vol: 0.32, attack: 0.004, delay: 0.14 },
    ...chord([392, 523.3, 659.3, 784], { type: 'triangle', dur: 0.9, vol: 0.075, attack: 0.05, delay: 0.16, filterFreq: 2200 }),
  ] },
  Curse: { rank: 2, layers: [
    ...chord([233, 277.2, 329.6], { type: 'triangle', dur: 0.5, vol: 0.09, attack: 0.02, filterFreq: 1000 }),
    { type: 'sine', freq: 90, endFreq: 45, dur: 0.4, vol: 0.26, attack: 0.01 },
  ] },
  // Parata riuscita: acciaio, cristallo, soffio, bronzo
  ParryWarrior: { rank: 2, layers: [
    { type: 'square', freq: 1175, endFreq: 587, dur: 0.14, vol: 0.13, attack: 0.001, filterFreq: 3600 },
    { type: 'triangle', freq: 1760, dur: 0.34, vol: 0.12, attack: 0.002, delay: 0.01 },
    { type: 'sine', freq: 140, endFreq: 52, dur: 0.16, vol: 0.28, attack: 0.002 },
    N({ dur: 0.09, vol: 0.18, filterType: 'highpass', freq: 2200 }),
  ] },
  ParryMage: { rank: 2, layers: [
    ...chord([2093, 2637, 3136], { type: 'triangle', dur: 0.36, vol: 0.08, attack: 0.002 }, 0.028),
    N({ dur: 0.12, vol: 0.12, filterType: 'highpass', freq: 3000 }),
  ] },
  ParryArcher: { rank: 2, layers: [
    N({ dur: 0.16, vol: 0.22, attack: 0.006, filterType: 'bandpass', freq: 2600, endFreq: 700, q: 1.4 }),
    { type: 'triangle', freq: 1480, endFreq: 1976, dur: 0.18, vol: 0.12, attack: 0.002 },
  ] },
  ParryCleric: { rank: 2, layers: [
    ...chord([784, 1174.7, 1960], { type: 'triangle', dur: 0.7, vol: 0.1, attack: 0.002 }),
    { type: 'sine', freq: 196, dur: 0.4, vol: 0.18, attack: 0.002 },
  ] },
};

// Dal disegno (`vfx`) alla voce: `cast` al lancio, `hit` quando il colpo arriva
const both = (cast, hit) => ({ cast, hit });
export const THEME_SOUNDS = {
  sky: both('MeteorFall', 'MeteorImpact'), judgement: both('Judgement', 'JudgementFall'), verdict: both('Judgement', 'HolySword'),
  bastion: both('BastionRise', 'BastionBreak'), glacial: { hit: 'IceShatter' }, ionstorm: both('Thunder', 'Thunder'), carnage: { cast: 'Carnage' },
  cavalry: { cast: 'Horn' }, deadshot: { draw: 'DeadAim', cast: 'Deadshot' }, huntnet: { hit: 'Net' }, deluge: { cast: 'Deluge' },
  miracle: { cast: 'Miracle' }, lightbanner: { cast: 'LightBanner' },
  slash: { cast: 'Blade' }, slam: { cast: 'Slam' }, cone: { cast: 'FireBurst' }, crack: both(null, 'Slam'), force: { hit: 'Force' },
  novaFrost: { hit: 'Ice' }, novaBlood: { hit: 'Blood' }, novaFire: { hit: 'FireBurst' }, novaHoly: { hit: 'HolyBurst' }, novaHeal: { cast: 'Choir', hit: 'Choir' }, novaShout: { hit: 'Shout' },
  volt: { hit: 'Zap' }, brand: { hit: 'Curse' }, arc: { cast: 'Zap' }, storm: { cast: 'Zap' }, blizzard: { cast: 'Blizzard' },
  banner: { cast: 'Banner' }, well: { cast: 'Choir' }, ward: { cast: 'Choir' }, aura: { cast: 'Choir' }, mine: both('TrapSet', 'FireBurst'),
  rainFire: { cast: 'ArrowRain' }, rainMire: { cast: 'ArrowRain' },
  auraWar: { cast: 'Shout' }, auraIron: { cast: 'Iron' }, auraArcane: { cast: 'Arcane' }, auraFire: { hit: 'FireCast' }, auraHaste: { cast: 'Haste' }, auraHoly: { cast: 'Choir' },
  arrow: { cast: 'Bowstring' }, heavyarrow: { draw: 'BowDraw', cast: 'HeavyShot' }, icelance: { cast: 'Ice' }, beam: { cast: 'HolyBolt' },
  boltArcane: both('Arcane', 'Force'), boltFire: both('FireCast', 'FireBurst'), boltHoly: both('HolyBolt', 'HolyBurst'),
};
// Skill che non seguono il loro disegno
export const SKILL_SOUNDS = {
  rapidshot: { cast: 'Volley' }, venomvolley: { cast: 'Volley' }, movingvolley: { cast: 'Volley' }, arrowfan: { cast: 'Volley' }, seekers: { cast: 'Volley' },
  hammer: { cast: 'Hammer' },
};

export const PARRY_SOUNDS = { warrior: 'ParryWarrior', mage: 'ParryMage', archer: 'ParryArcher', cleric: 'ParryCleric' };

// Voci di skill insieme: oltre il tetto cede la meno importante
export const VOICE_CAP = 6;
