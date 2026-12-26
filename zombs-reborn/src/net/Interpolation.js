// Le altre entità si vedono 100 ms indietro, tra due snapshot, con un orologio del server ammorbidito
import { NET } from '../data/config.js';

const DELAY = NET.interpDelay * NET.tickRate;
const KEEP = 20;
const SECTIONS = ['h', 'm', 'pr', 'sh'];

export class Interpolation {
  constructor() {
    this.reset();
  }

  reset() {
    this.frames = [];
    this.clock = null;
  }

  // Posizioni di uno snapshot già ricostruito
  push(tick, state) {
    const frame = { tick };
    for (const s of SECTIONS) {
      frame[s] = new Map(Object.entries(state[s] || {}).map(([id, o]) => [id, { x: o.x, y: o.y }]));
    }
    this.frames.push(frame);
    if (this.frames.length > KEEP) this.frames.shift();
    if (this.clock === null || Math.abs(tick - this.clock) > NET.tickRate) this.clock = tick;
    else this.clock += (tick - this.clock) * 0.1;
  }

  advance(dt) {
    if (this.clock !== null) this.clock += dt * NET.tickRate;
  }

  get renderTick() { return this.clock - DELAY; }

  // Posizione di `id` al tempo mostrato; null se non è mai arrivato
  at(section, id) {
    const when = this.renderTick;
    let before = null;
    let after = null;
    for (const frame of this.frames) {
      const p = frame[section].get(id);
      if (!p) continue;
      if (frame.tick <= when) before = { tick: frame.tick, ...p };
      else {
        after = { tick: frame.tick, ...p };
        break;
      }
    }
    if (!before || !after) return before || after;
    const k = (when - before.tick) / (after.tick - before.tick);
    return { x: before.x + (after.x - before.x) * k, y: before.y + (after.y - before.y) * k };
  }
}
