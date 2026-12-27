// Effetti sonori, aggiunti al prototipo di Sound
export const SoundFx = {
  playPlace() {
    if (!this.canPlay('place', 45)) return;
    this.tone({
      type: 'sine',
      freq: this.jitter(135, 0.08),
      endFreq: 48,
      dur: 0.11,
      vol: 0.3,
      attack: 0.004,
    });
    this.noise({ dur: 0.055, vol: 0.14, filterType: 'lowpass', freq: 560, brown: true });
  },

  // Raro: due rintocchi brevi
  playRareDrop() {
    if (!this.canPlay('raredrop', 300)) return;
    [659.25, 987.77].forEach((f, idx) => {
      this.tone({ type: 'sine', freq: f, dur: 0.34, vol: 0.13, attack: 0.006, delay: idx * 0.09 });
    });
  },

  // Epico: arpeggio di quattro note con un basso leggero
  playEpicDrop() {
    if (!this.canPlay('epicdrop', 300)) return;
    [587.33, 880, 1174.66, 1479.98].forEach((f, idx) => {
      this.tone({ type: 'sine', freq: f, dur: 0.5, vol: 0.15, attack: 0.008, delay: idx * 0.075 });
    });
    this.tone({ type: 'triangle', freq: 146.83, dur: 0.55, vol: 0.14, attack: 0.02, filterFreq: 600 });
  },

  // Set: due campane in quinta e la loro eco, in minore
  playSetDrop() {
    if (!this.canPlay('setdrop', 500)) return;
    [[392, 0], [587.33, 0], [466.16, 0.22], [698.46, 0.22], [783.99, 0.44], [1174.66, 0.44]].forEach(([freq, delay]) => {
      this.tone({ type: 'triangle', freq, dur: 0.95, vol: 0.12, attack: 0.004, delay, filterFreq: 2600 });
    });
    this.tone({ type: 'sine', freq: 98, dur: 1.1, vol: 0.2, attack: 0.01 });
  },

  // Leggendario: rintocco basso e arpeggio alto
  playLegendaryDrop() {
    if (!this.canPlay('legendary', 500)) return;
    this.tone({ type: 'triangle', freq: 98, dur: 0.9, vol: 0.2, attack: 0.01, filterFreq: 500 });
    [523.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
      this.tone({ type: 'sine', freq: f, dur: 0.75, vol: 0.14, attack: 0.006, delay: 0.12 + idx * 0.09 });
    });
  },

  playUpgrade() {
    if (!this.canPlay('upgrade', 80)) return;
    [293.66, 349.23, 440, 587.33].forEach((f, idx) => {
      this.tone({
        type: 'sine',
        freq: f,
        dur: 0.28,
        vol: 0.15,
        attack: 0.012,
        delay: idx * 0.06,
      });
    });
  },

  playBuy() {
    if (!this.canPlay('buy', 65)) return;
    this.tone({ type: 'sine', freq: 880, dur: 0.14, vol: 0.14, attack: 0.006 });
    this.tone({ type: 'sine', freq: 1174.66, dur: 0.18, vol: 0.15, delay: 0.055, attack: 0.006 });
  },

  playSell() {
    if (!this.canPlay('sell', 65)) return;
    this.tone({ type: 'sine', freq: 587.33, dur: 0.11, vol: 0.12 });
    this.tone({ type: 'sine', freq: 440, dur: 0.15, vol: 0.12, delay: 0.06 });
  },

  playExplosion() {
    if (!this.canPlay('explosion', 90)) return;
    // Cinematic deep impact without harsh high-end static
    this.tone({
      type: 'sine',
      freq: this.jitter(88, 0.08),
      endFreq: 24,
      dur: 0.42,
      vol: 0.42,
      attack: 0.006,
    });
    this.noise({
      dur: 0.46,
      vol: 0.34,
      attack: 0.008,
      filterType: 'lowpass',
      freq: 680,
      endFreq: 95,
      brown: true,
    });
  },

  playSwordSlash() {
    if (!this.canPlay('slash', 95)) return;
    // Smooth low air whoosh + subtle steel whisper
    this.noise({
      dur: 0.15,
      vol: 0.2,
      attack: 0.014,
      filterType: 'bandpass',
      freq: this.jitter(980, 0.1),
      endFreq: 310,
      q: 1.2,
      brown: true,
    });
    this.tone({
      type: 'sine',
      freq: this.jitter(220, 0.1),
      endFreq: 95,
      dur: 0.1,
      vol: 0.11,
    });
  },

  playHitMob() {
    if (!this.canPlay('hit', 60)) return;
    // Muted organic body thud
    this.tone({
      type: 'sine',
      freq: this.jitter(115, 0.14),
      endFreq: 46,
      dur: 0.075,
      vol: 0.17,
      attack: 0.004,
    });
    this.noise({
      dur: 0.05,
      vol: 0.1,
      filterType: 'lowpass',
      freq: 520,
      brown: true,
    });
  },

  playPlayerHurt() {
    if (!this.canPlay('hurt', 130)) return;
    this.tone({ type: 'triangle', freq: 145, endFreq: 56, dur: 0.2, vol: 0.26, filterFreq: 420 });
    this.noise({ dur: 0.13, vol: 0.18, filterType: 'lowpass', freq: 620, brown: true });
  },

  playHeal() {
    if (!this.canPlay('heal', 140)) return;
    [440, 523.25, 659.25, 880].forEach((f, idx) => {
      this.tone({ type: 'sine', freq: f, dur: 0.24, vol: 0.13, attack: 0.015, delay: idx * 0.055 });
    });
  },

  playDash() {
    if (!this.canPlay('dash', 100)) return;
    this.noise({
      dur: 0.16,
      vol: 0.18,
      attack: 0.015,
      filterType: 'bandpass',
      freq: 520,
      endFreq: 1450,
      q: 1.0,
      brown: true,
    });
    this.tone({ type: 'sine', freq: 190, endFreq: 340, dur: 0.12, vol: 0.09 });
  },

  playDodge() {
    if (!this.canPlay('dodge', 90)) return;
    this.noise({ dur: 0.14, vol: 0.14, attack: 0.01, filterType: 'bandpass', freq: 900, endFreq: 320 });
  },

  // Schivata perfetta: due rintocchi acuti
  playPerfectDodge() {
    if (!this.canPlay('perfect', 300)) return;
    this.tone({ type: 'sine', freq: 1318.5, dur: 0.22, vol: 0.18, attack: 0.004 });
    this.tone({ type: 'sine', freq: 1975.5, dur: 0.34, vol: 0.14, attack: 0.006, delay: 0.06 });
    this.noise({ dur: 0.2, vol: 0.08, filterType: 'highpass', freq: 3200 });
  },

  // Parata riuscita: colpo metallico
  playParry() {
    if (!this.canPlay('parry', 120)) return;
    this.tone({ type: 'square', freq: 1760, endFreq: 880, dur: 0.12, vol: 0.12, attack: 0.002, filterFreq: 4200 });
    this.tone({ type: 'triangle', freq: 2637, dur: 0.3, vol: 0.12, attack: 0.002, delay: 0.01 });
    this.noise({ dur: 0.09, vol: 0.18, filterType: 'highpass', freq: 2400 });
  },

  playShockwave() {
    if (!this.canPlay('shock', 180)) return;
    this.tone({ type: 'sine', freq: 120, endFreq: 26, dur: 0.44, vol: 0.38, attack: 0.008 });
    this.tone({ type: 'triangle', freq: 293.66, endFreq: 73.42, dur: 0.36, vol: 0.16, filterFreq: 900 });
    this.noise({ dur: 0.34, vol: 0.22, filterType: 'lowpass', freq: 820, endFreq: 140, brown: true });
  },

  playRoar() {
    if (!this.canPlay('roar', 450)) return;
    this.tone({ type: 'sawtooth', freq: 110, endFreq: 48, dur: 0.65, vol: 0.18, attack: 0.06, filterFreq: 360 });
    this.noise({ dur: 0.58, vol: 0.2, filterType: 'lowpass', freq: 380, endFreq: 120, brown: true });
  },

  playDawn() {
    if (!this.canPlay('dawn', 450)) return;
    // Warm D-minor/major-9th calm sunrise chord
    [293.66, 349.23, 440, 587.33].forEach((f, idx) => {
      this.tone({
        type: 'sine',
        freq: f,
        dur: 0.75,
        vol: 0.12,
        attack: 0.06,
        delay: idx * 0.11,
      });
    });
  },

  playLevelUp() {
    if (!this.canPlay('levelup', 250)) return;
    [293.66, 440, 587.33, 698.46].forEach((f, idx) => {
      this.tone({
        type: 'sine',
        freq: f,
        dur: 0.42,
        vol: 0.14,
        attack: 0.02,
        delay: idx * 0.08,
      });
    });
  },
};
