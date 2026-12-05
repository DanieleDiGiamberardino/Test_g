export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('zombs_reborn_muted') === '1';
    this.lastPlayed = {};
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('zombs_reborn_muted', this.muted ? '1' : '0');
    return this.muted;
  }

  canPlay(key, minGapMs = 45) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return false;
    const now = performance.now();
    if (this.lastPlayed[key] && now - this.lastPlayed[key] < minGapMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  tone(freq, duration, type = 'sine', vol = 0.08, delay = 0, freqEnd = null) {
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

noise(duration, vol = 0.1, filterFreq = 800, filterType = 'lowpass') {
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    if (filterType === 'bandpass') filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    const t0 = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
  }

  // --- EFFETTI DI GIOCO ---
  playChop() {
    if (!this.canPlay('chop', 70)) return;
    this.tone(170, 0.07, 'triangle', 0.09, 0, 85);
    this.noise(0.04, 0.05, 650);
  }

playMine() {
    if (!this.canPlay('mine', 75)) return;
    const pitch = 0.92 + Math.random() * 0.16;

    // 1. Impatto sordo sulla roccia
    this.tone(135 * pitch, 0.075, 'triangle', 0.11, 0, 52 * pitch);
    // 2. Scricchiolio secco della pietra che si scheggia
    this.noise(0.06, 0.09, 1550 * pitch, 'bandpass');
    // 3. Tintinnio metallico del piccone (due armoniche brevi)
    this.tone(1720 * pitch, 0.055, 'sine', 0.032, 0, 1580 * pitch);
    this.tone(2460 * pitch, 0.04, 'sine', 0.022, 0.005, 2200 * pitch);
  }

  playPlace() {
    if (!this.canPlay('place', 40)) return;
    this.tone(240, 0.08, 'triangle', 0.09, 0, 360);
  }

  playUpgrade() {
    if (!this.canPlay('upgrade', 60)) return;
    this.tone(440, 0.1, 'triangle', 0.08, 0);
    this.tone(660, 0.14, 'triangle', 0.08, 0.07);
    this.tone(880, 0.18, 'sine', 0.07, 0.14);
  }

  playSell() {
    if (!this.canPlay('sell', 60)) return;
    this.tone(420, 0.08, 'sine', 0.07, 0, 260);
    this.tone(260, 0.1, 'sine', 0.06, 0.06, 180);
  }

  playArrow() {
    if (!this.canPlay('arrow', 55)) return;
    this.tone(680, 0.06, 'triangle', 0.045, 0, 260);
  }

  playCannon() {
    if (!this.canPlay('cannon', 90)) return;
    this.tone(120, 0.18, 'sawtooth', 0.09, 0, 38);
    this.noise(0.16, 0.09, 420);
  }

  playExplosion() {
    if (!this.canPlay('explosion', 85)) return;
    this.tone(95, 0.24, 'sawtooth', 0.1, 0, 28);
    this.noise(0.26, 0.12, 340);
  }

  playHitZombie() {
    if (!this.canPlay('hitZ', 50)) return;
    this.tone(150, 0.06, 'sawtooth', 0.05, 0, 80);
  }

  playPlayerHurt() {
    if (!this.canPlay('hurt', 180)) return;
    this.tone(180, 0.16, 'sawtooth', 0.12, 0, 70);
  }

  playNightAlarm() {
    if (!this.canPlay('night', 500)) return;
    this.tone(220, 0.35, 'sawtooth', 0.08, 0, 185);
    this.tone(185, 0.45, 'sawtooth', 0.08, 0.32, 146);
  }

  playDawn() {
    if (!this.canPlay('dawn', 500)) return;
    this.tone(523.25, 0.18, 'sine', 0.07, 0);
    this.tone(659.25, 0.2, 'sine', 0.07, 0.14);
    this.tone(783.99, 0.3, 'sine', 0.08, 0.28);
  }
  playSwordSlash() {
    if (!this.canPlay('sword', 90)) return;
    this.noise(0.11, 0.08, 1800, 'bandpass');
    this.tone(360, 0.1, 'triangle', 0.06, 0, 140);
  }

  playPotion() {
    if (!this.canPlay('potion', 150)) return;
    this.tone(420, 0.12, 'sine', 0.08, 0, 620);
    this.tone(620, 0.16, 'sine', 0.08, 0.08, 880);
  }

  playBuy() {
    if (!this.canPlay('buy', 80)) return;
    this.tone(587.33, 0.09, 'triangle', 0.08, 0);
    this.tone(880, 0.14, 'sine', 0.08, 0.07);
  }
  playFrost() {
    if (!this.canPlay('frost', 80)) return;
    this.tone(1180, 0.09, 'sine', 0.045, 0, 1760);
    this.tone(1760, 0.1, 'triangle', 0.03, 0.02, 980);
  }

  playSpit() {
    if (!this.canPlay('spit', 120)) return;
    this.tone(320, 0.09, 'sawtooth', 0.04, 0, 140);
    this.noise(0.06, 0.05, 1100, 'bandpass');
  }

  playBossSpawn() {
    if (!this.canPlay('boss', 800)) return;
    this.tone(92, 0.55, 'sawtooth', 0.12, 0, 68);
    this.tone(138, 0.55, 'sawtooth', 0.08, 0.05, 103);
    this.tone(68, 0.7, 'triangle', 0.12, 0.45, 52);
  }
  playLevelUp() {
    if (!this.canPlay('lvlup', 300)) return;
    this.tone(523.25, 0.12, 'triangle', 0.09, 0);
    this.tone(659.25, 0.12, 'triangle', 0.09, 0.09);
    this.tone(783.99, 0.14, 'triangle', 0.09, 0.18);
    this.tone(1046.5, 0.28, 'sine', 0.1, 0.27);
  }

  playDash() {
    if (!this.canPlay('dash', 120)) return;
    this.noise(0.12, 0.08, 2200, 'bandpass');
    this.tone(260, 0.11, 'sine', 0.05, 0, 520);
  }

  playShockwave() {
    if (!this.canPlay('shock', 200)) return;
    this.tone(160, 0.28, 'sawtooth', 0.11, 0, 36);
    this.noise(0.24, 0.12, 520);
  }
}