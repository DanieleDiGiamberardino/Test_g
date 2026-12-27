import { SoundFx } from './SoundFx.js';
import { SoundSkills } from './SoundSkills.js';
import { musicLevel, sfxLevel } from './soundMix.js';
import { RNG } from '../core/RNG.js';

// Rumore e variazioni dei suoni: fuori dal flusso casuale della simulazione
const noise = new RNG(0xa0d10);
const ALLY_VOICE = 0.35;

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
    // Abbassa le voci dei compagni mentre nascono
    this.voice = 1;
    // Uscita della voce di skill che si sta componendo
    this.out = null;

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
    this.sfxBus.gain.value = sfxLevel();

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
        lp = lp * 0.72 + (noise.next() * 2 - 1) * 0.28;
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
      white[i] = noise.next() * 2 - 1;
    }

    this.brownBuf = this.ctx.createBuffer(1, len, sr);
    const brown = this.brownBuf.getChannelData(0);
    let acc = 0;
    for (let i = 0; i < len; i++) {
      acc = (acc + 0.04 * (noise.next() * 2 - 1)) / 1.04;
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
      this.musicBus.gain.setTargetAtTime(musicLevel(mGain), t, 0.7);
    }

    if (this.ambienceGain && this.ambienceFilter) {
      const bedMult = this.bgmReady ? 0.22 : 1.0;
      const aGain =
        (mode === 'boss' ? 0.08 : mode === 'night' ? 0.05 : mode === 'day' ? 0.02 : 0.01) * bedMult;
      const aFreq = mode === 'boss' ? 110 : mode === 'night' ? 175 : 320;

      this.ambienceGain.gain.cancelScheduledValues(t);
      this.ambienceGain.gain.setTargetAtTime(musicLevel(aGain), t, 0.6);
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

  // Suono di un compagno: stesso effetto, più piano
  playAlly(name) {
    if (!Object.hasOwn(SoundFx, name) && !Object.hasOwn(SoundSkills, name)) return;
    this.voice = ALLY_VOICE;
    try { this[name](); } finally { this.voice = 1; }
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
    return val * (1 + (noise.next() * 2 - 1) * pct);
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
    gain.gain.linearRampToValueAtTime(vol * this.voice, t + attack);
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

    gain.connect(this.out || this.sfxBus);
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
    gain.gain.linearRampToValueAtTime(vol * this.voice, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.out || this.sfxBus);

    const maxStart = Math.max(0, src.buffer.duration - dur - 0.05);
    src.start(t, noise.next() * maxStart, dur + 0.03);
  }
}

Object.assign(Sound.prototype, SoundFx, SoundSkills);
