// Predizione del proprio eroe: passi e schivata si vedono subito. Lo stato del server, riferito al tick
// `ackCt` del client, sostituisce il passato e ciò che è successo dopo si ripete sopra
import { NET, DODGE, FIXED_STEP_MS } from '../data/config.js';
import { stepKeys } from '../game/HeroMovement.js';
import { updateDodge } from '../game/DodgeSystem.js';

const DT = FIXED_STEP_MS / 1000;
const HISTORY = 240;

export class Prediction {
  // `world` offre `dungeon` e `nodeGrid` per le collisioni
  constructor(world, classId) {
    this.world = world;
    this.classId = classId;
    this.hero = { x: 0, y: 0, angle: 0, walkPhase: 0, radius: world.hero.radius, dodge: null, stats: { speed: 0 } };
    this.history = [];
    this.ct = 0;
    this.charges = DODGE.charges;
    this.offset = { x: 0, y: 0 };
    this.lastError = 0;
    this.placed = false;
  }

  get x() { return this.hero.x + this.offset.x; }

  get y() { return this.hero.y + this.offset.y; }

  get game() { return { hero: this.hero, dungeon: this.world.dungeon, nodeGrid: this.world.nodeGrid, currentZone: this.world.currentZone }; }

  startDodge(dx, dy) {
    const { hero } = this;
    if (hero.dodge || this.charges < 1 || this.down) return false;
    const len = Math.hypot(dx, dy);
    const { dist, dur, startup, iframes, rec } = DODGE.classes[this.classId];
    hero.angle = len > 1e-6 ? Math.atan2(dy, dx) : hero.angle;
    this.charges -= 1;
    hero.mount = null;
    hero.dodge = {
      f: 0, ux: Math.cos(hero.angle), uy: Math.sin(hero.angle), dist, dur, startup, iframes, rec, cancelled: false,
      trail: [{ x: hero.x, y: hero.y }],
    };
    return true;
  }

  step(input) {
    const game = this.game;
    if (input.dodge) this.startDodge(input.dodge.dx, input.dodge.dy);
    if (this.hero.dodge) updateDodge(game, DT);
    else if ((input.x || input.y) && !this.down) stepKeys(game, this.hero, input.x, input.y, DT);
  }

  // Un passo del client: ritorna il numero del tick a cui appartiene l'ordine
  tick(x, y, dodge = null) {
    const input = { ct: ++this.ct, x, y, dodge };
    this.history.push(input);
    if (this.history.length > HISTORY) this.history.shift();
    this.step(input);
    const keep = Math.exp(-DT / NET.smooth.time * 3);
    this.offset.x *= keep;
    this.offset.y *= keep;
    return input.ct;
  }

  reconcile(server, ackCt) {
    const { hero } = this;
    const before = { x: this.x, y: this.y };
    const predicted = { x: hero.x, y: hero.y };
    this.down = Boolean(server.dn) || Boolean(server.dd);
    hero.stats.speed = server.speed;
    hero.mount = server.mount || null;
    this.charges = server.charges;
    hero.x = server.x;
    hero.y = server.y;
    hero.dodge = server.dodge ? this.restoreDodge(server.dodge) : null;
    while (this.history.length && this.history[0].ct <= ackCt) this.history.shift();
    for (const input of this.history) {
      // Le cariche del server contano già le schivate che ha visto
      this.step(input);
    }
    const error = Math.hypot(hero.x - predicted.x, hero.y - predicted.y);
    this.lastError = this.placed ? error : 0;
    const smooth = this.placed && error > 0 && Math.hypot(before.x - hero.x, before.y - hero.y) <= NET.smooth.limit;
    this.offset = smooth ? { x: before.x - hero.x, y: before.y - hero.y } : { x: 0, y: 0 };
    this.placed = true;
  }

  restoreDodge([f, ux, uy, cancelled]) {
    const { dist, dur, startup, iframes, rec } = DODGE.classes[this.classId];
    return { f, ux, uy, dist, dur, startup, iframes, rec, cancelled: Boolean(cancelled), trail: [] };
  }
}
