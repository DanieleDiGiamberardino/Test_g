const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export class RNG {
  constructor(seed = RNG.createSeed()) {
    this.seed = (typeof seed === 'string' ? RNG.parseSeed(seed) : seed) >>> 0;
    this.state = this.seed;
  }

  static createSeed() {
    return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  }

  // Human-readable shareable seed (e.g. "K9F2-48AX")
  static formatSeed(seed) {
    let n = (seed >>> 0);
    let out = '';
    for (let i = 0; i < 8; i++) {
      out = SEED_ALPHABET[n & 31] + out;
      n = Math.floor(n / 32);
    }
    return `${out.slice(0, 4)}-${out.slice(4)}`;
  }

  static parseSeed(input) {
    const clean = String(input || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) return RNG.createSeed();
    let hash = 2166136261;
    for (let i = 0; i < clean.length; i++) {
      hash ^= clean.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  // Creates an isolated child RNG stream so map gen never shifts relic/event rolls
  fork(salt = 'default') {
    let h = this.seed ^ 0x9e3779b9;
    const str = String(salt);
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return new RNG(h >>> 0);
  }

  // Returns float in [0, 1)
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  chance(prob) {
    return this.next() < prob;
  }

  pick(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(this.next() * arr.length)];
  }

  shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  weightedPick(items, getWeight = (it) => it.weight ?? 1) {
    if (!items || items.length === 0) return null;
    let total = 0;
    for (const it of items) total += Math.max(0, getWeight(it));
    if (total <= 0) return this.pick(items);
    let roll = this.next() * total;
    for (const it of items) {
      roll -= Math.max(0, getWeight(it));
      if (roll <= 0) return it;
    }
    return items[items.length - 1];
  }
}