// Soft minor-pentatonic frequencies (D minor) so melodic SFX always blend with ambient BGM
const FROST_NOTES = [587.33, 698.46, 880.0, 1046.5, 1174.66];

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.sfxFilter = null;
    this.reverbSend = null;
    this.musicBus = null;
    this.musicFilter = null;
    this.compressor = null;

    this.noiseBuf = null;
    this.brownBuf = null;
    this.muted = false;
    this.lastPlayed = new Map();

    this.bgmEl = null;
    this.bgmReady = false;
    this.bgmTried = false;
    this.ambienceMode = 'menu';
    this.ambienceGain = null;
    this.ambienceFilter = null;
  }

  init() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();

    // Gentle master glue compressor
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 22;
    this.compressor.ratio.value = 5;
    this.compressor.attack.value = 0.005;
    this.compressor.release.value = 0.18;

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.78;

    // Warm global roll-off on SFX so nothing ever sounds harsh or piercing
    this.sfxFilter = this.ctx.createBiquadFilter();
    this.sfxFilter.type = 'lowpass';
    this.sfxFilter.frequency.value = 4200;
    this.sfxFilter.Q.value = 0.5;

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 0.85;

    // Subtle dark room reverb so SFX sit naturally inside the flowstate atmosphere
    const reverb = this.ctx.createConvolver();
    reverb.buffer = this.buildReverbImpulse(0.48, 2.8);
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 0.24;

    this.sfxBus.connect(this.sfxFilter);
    this.sfxFilter.connect(this.compressor);
    this.sfxFilter.connect(this.reverbSend);
    this.reverbSend.connect(reverb);
    reverb.connect(this.compressor);

    // Music bus (much lower and smoother than before)
    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 1400;
    this.musicFilter.Q.value = 0.6;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.12;

    this.musicFilter.connect(this.musicBus);
    this.musicBus.connect(this.master);

    this.compressor.connect(this.master);
    this.master.connect(this.ctx.destination);

    this.buildNoiseBuffers();
    this.initAmbience();
    this.initBgm();
    return true;
  }

  buildReverbImpulse(seconds, decay) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        // Dark-filtered impulse tail
        lp = lp * 0.72 + (Math.random() * 2 - 1) * 0.28;
        data[i] = lp * env;
      }
    }
    return buf;
  }

  buildNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 1.5;

    this.noiseBuf = this.ctx.createBuffer(1, len, sr);
    const white = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      white[i] = Math.random() * 2 - 1;
    }

    this.brownBuf = this.ctx.createBuffer(1, len, sr);
    const brown = this.brownBuf.getChannelData(0);
    let acc = 0;
    for (let i = 0; i < len; i++) {
      acc = (acc + 0.04 * (Math.random() * 2 - 1)) / 1.04;
      brown[i] = Math.max(-1, Math.min(1, acc * 4.5));
    }
  }

  initAmbience() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuf;
    src.loop = true;

    this.ambienceFilter = this.ctx.createBiquadFilter();
    this.ambienceFilter.type = 'bandpass';
    this.ambienceFilter.frequency.value = 220;
    this.ambienceFilter.Q.value = 1.0;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0;

    src.connect(this.ambienceFilter);
    this.ambienceFilter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.master);
    src.start();
  }

  initBgm() {
    if (this.bgmTried) return;
    this.bgmTried = true;

    const audio = new Audio('/audio/bgm.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';

    audio.addEventListener('canplaythrough', () => {
      if (this.bgmReady || !this.ctx) return;
      this.bgmReady = true;
      try {
        const mediaNode = this.ctx.createMediaElementSource(audio);
        mediaNode.connect(this.musicFilter);
      } catch {
        // Fallback if already attached
      }
      this.bgmEl = audio;
      this.applyAmbienceTargets();
      if (!this.muted) audio.play().catch(() => {});
    }, { once: true });

    audio.addEventListener('error', () => {
      this.bgmReady = false;
    }, { once: true });
  }

  applyAmbienceTargets() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const mode = this.ambienceMode;

    // Gentle, non-intrusive BGM levels that sit cleanly underneath SFX
    if (this.musicFilter && this.musicBus) {
      const mFreq =
        mode === 'boss' ? 14000
        : mode === 'night' ? 8500
        : mode === 'day' ? 2200
        : 1100;
      const mGain =
        mode === 'boss' ? 0.23
        : mode === 'night' ? 0.19
        : mode === 'day' ? 0.13
        : 0.10;

      this.musicFilter.frequency.cancelScheduledValues(t);
      this.musicFilter.frequency.setTargetAtTime(mFreq, t, 0.8);
      this.musicBus.gain.cancelScheduledValues(t);
      this.musicBus.gain.setTargetAtTime(mGain, t, 0.7);
    }

    if (this.ambienceGain && this.ambienceFilter) {
      const bedMult = this.bgmReady ? 0.22 : 1.0;
      const aGain =
        (mode === 'boss' ? 0.08 : mode === 'night' ? 0.05 : mode === 'day' ? 0.02 : 0.01) * bedMult;
      const aFreq = mode === 'boss' ? 110 : mode === 'night' ? 175 : 320;

      this.ambienceGain.gain.cancelScheduledValues(t);
      this.ambienceGain.gain.setTargetAtTime(aGain, t, 0.6);
      this.ambienceFilter.frequency.cancelScheduledValues(t);
      this.ambienceFilter.frequency.setTargetAtTime(aFreq, t, 0.7);
    }
  }

  setAmbience(mode) {
    if (this.ambienceMode === mode) return;
    this.ambienceMode = mode;
    this.applyAmbienceTargets();
  }

  unlock() {
    if (!this.init()) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.applyAmbienceTargets();
    if (this.bgmEl && this.bgmEl.paused && !this.muted) {
      this.bgmEl.play().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.03);
    }
    if (this.bgmEl) {
      if (this.muted) this.bgmEl.pause();
      else this.bgmEl.play().catch(() => {});
    }
    return this.muted;
  }

  canPlay(id, minGapMs = 45) {
    if (this.muted || !this.init()) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = performance.now();
    const prev = this.lastPlayed.get(id) || 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayed.set(id, now);
    return true;
  }

  jitter(val, pct = 0.08) {
    return val * (1 + (Math.random() * 2 - 1) * pct);
  }

  // --- SYNTHESIS PRIMITIVES ---
  tone({
    type = 'sine',
    freq = 440,
    endFreq = null,
    dur = 0.15,
    vol = 0.18,
    attack = 0.008,
    delay = 0,
    filterFreq = null,
    filterType = 'lowpass',
  }) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    }

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    if (filterFreq) {
      const flt = this.ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(filterFreq, t);
      osc.connect(flt);
      flt.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  noise({
    dur = 0.15,
    vol = 0.16,
    attack = 0.006,
    delay = 0,
    filterType = 'bandpass',
    freq = 1000,
    endFreq = null,
    q = 1.0,
    brown = false,
  }) {
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = brown ? this.brownBuf : this.noiseBuf;

    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(Math.max(30, freq), t);
    if (endFreq !== null) {
      flt.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.sfxBus);

    const maxStart = Math.max(0, src.buffer.duration - dur - 0.05);
    src.start(t, Math.random() * maxStart, dur + 0.03);
  }

  // --- HARVESTING & CONSTRUCTION ---
  playChop() {
    if (!this.canPlay('chop', 75)) return;
    this.tone({
      type: 'sine',
      freq: this.jitter(140, 0.1),
      endFreq: 58,
      dur: 0.1,
      vol: 0.28,
      attack: 0.004,
    });
    this.noise({
      dur: 0.07,
      vol: 0.18,
      filterType: 'bandpass',
      freq: this.jitter(720, 0.14),
      endFreq: 320,
      q: 1.8,
      brown: true,
    });
  }

  playMine() {
    if (!this.canPlay('mine', 75)) return;
    const base = this.jitter(980, 0.09);
    this.tone({ type: 'sine', freq: base, endFreq: base * 0.92, dur: 0.13, vol: 0.14, attack: 0.004 });
    this.tone({ type: 'triangle', freq: 180, endFreq: 75, dur: 0.08, vol: 0.18, filterFreq: 650 });
    this.noise({ dur: 0.065, vol: 0.13, filterType: 'bandpass', freq: this.jitter(1750, 0.12), q: 2.0 });
  }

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
  }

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
  }

  playBuy() {
    if (!this.canPlay('buy', 65)) return;
    this.tone({ type: 'sine', freq: 880, dur: 0.14, vol: 0.14, attack: 0.006 });
    this.tone({ type: 'sine', freq: 1174.66, dur: 0.18, vol: 0.15, delay: 0.055, attack: 0.006 });
  }

  playSell() {
    if (!this.canPlay('sell', 65)) return;
    this.tone({ type: 'sine', freq: 587.33, dur: 0.11, vol: 0.12 });
    this.tone({ type: 'sine', freq: 440, dur: 0.15, vol: 0.12, delay: 0.06 });
  }

  // --- COMBAT & PROJECTILES (WARM, TACTILE, NON-FATIGUING) ---
  playArrow() {
    if (!this.canPlay('arrow', 65)) return;
    // Soft muted bowstring pluck + gentle feathered air rush
    this.tone({
      type: 'sine',
      freq: this.jitter(195, 0.1),
      endFreq: 82,
      dur: 0.075,
      vol: 0.14,
      attack: 0.004,
      filterFreq: 850,
    });
    this.noise({
      dur: 0.07,
      vol: 0.11,
      attack: 0.008,
      filterType: 'bandpass',
      freq: this.jitter(1650, 0.14),
      endFreq: 720,
      q: 1.4,
    });
  }

  playCannon() {
    if (!this.canPlay('cannon', 95)) return;
    // Deep warm sub-thump + low-passed powder blast
    this.tone({
      type: 'sine',
      freq: this.jitter(96, 0.07),
      endFreq: 28,
      dur: 0.28,
      vol: 0.36,
      attack: 0.006,
    });
    this.noise({
      dur: 0.26,
      vol: 0.28,
      attack: 0.008,
      filterType: 'lowpass',
      freq: 520,
      endFreq: 110,
      brown: true,
    });
  }

  playFrost() {
    if (!this.canPlay('frost', 80)) return;
    // Soft glass chime tuned to D-minor pentatonic + subtle icy mist
    const f = FROST_NOTES[Math.floor(Math.random() * FROST_NOTES.length)];
    this.tone({ type: 'sine', freq: f, dur: 0.22, vol: 0.1, attack: 0.012 });
    this.noise({
      dur: 0.11,
      vol: 0.08,
      attack: 0.015,
      filterType: 'bandpass',
      freq: 2200,
      endFreq: 1100,
      q: 1.6,
    });
  }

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
  }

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
  }

  playHitZombie() {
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
  }

  playPlayerHurt() {
    if (!this.canPlay('hurt', 130)) return;
    this.tone({ type: 'triangle', freq: 145, endFreq: 56, dur: 0.2, vol: 0.26, filterFreq: 420 });
    this.noise({ dur: 0.13, vol: 0.18, filterType: 'lowpass', freq: 620, brown: true });
  }

  playSpit() {
    if (!this.canPlay('spit', 100)) return;
    this.tone({ type: 'sine', freq: 240, endFreq: 420, dur: 0.11, vol: 0.09, attack: 0.01 });
    this.noise({
      dur: 0.1,
      vol: 0.11,
      filterType: 'bandpass',
      freq: 760,
      endFreq: 1450,
      q: 2.2,
    });
  }

  // --- HERO ABILITIES & CONSUMABLES ---
  playPotion() {
    if (!this.canPlay('potion', 140)) return;
    [440, 523.25, 659.25, 880].forEach((f, idx) => {
      this.tone({ type: 'sine', freq: f, dur: 0.24, vol: 0.13, attack: 0.015, delay: idx * 0.055 });
    });
  }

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
  }

  playShockwave() {
    if (!this.canPlay('shock', 180)) return;
    this.tone({ type: 'sine', freq: 120, endFreq: 26, dur: 0.44, vol: 0.38, attack: 0.008 });
    this.tone({ type: 'triangle', freq: 293.66, endFreq: 73.42, dur: 0.36, vol: 0.16, filterFreq: 900 });
    this.noise({ dur: 0.34, vol: 0.22, filterType: 'lowpass', freq: 820, endFreq: 140, brown: true });
  }

  // --- EVENTS, BOSS & PROGRESSION ---
  playNightAlarm() {
    if (!this.canPlay('night', 450)) return;
    // Deep atmospheric low horn in D
    for (const detune of [0.996, 1.004]) {
      this.tone({
        type: 'sawtooth',
        freq: 73.42 * detune,
        endFreq: 69.3 * detune,
        dur: 1.1,
        vol: 0.11,
        attack: 0.14,
        filterFreq: 340,
      });
    }
    this.tone({ type: 'sine', freq: 73.42, dur: 1.15, vol: 0.18, attack: 0.1 });
  }

  playBossSpawn() {
    if (!this.canPlay('boss', 500)) return;
    this.tone({ type: 'sine', freq: 73.42, endFreq: 36.71, dur: 1.05, vol: 0.36, attack: 0.04 });
    this.noise({ dur: 0.8, vol: 0.2, filterType: 'lowpass', freq: 340, brown: true });
    for (const f of [73.42, 110, 146.83]) {
      this.tone({
        type: 'sawtooth',
        freq: f,
        endFreq: f * 0.97,
        dur: 1.45,
        vol: 0.09,
        attack: 0.18,
        delay: 0.1,
        filterFreq: 420,
      });
    }
  }

  playRoar() {
    if (!this.canPlay('roar', 450)) return;
    this.tone({ type: 'sawtooth', freq: 110, endFreq: 48, dur: 0.65, vol: 0.18, attack: 0.06, filterFreq: 360 });
    this.noise({ dur: 0.58, vol: 0.2, filterType: 'lowpass', freq: 380, endFreq: 120, brown: true });
  }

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
  }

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
  }
}