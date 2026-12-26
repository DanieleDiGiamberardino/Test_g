// La simulazione di squadra: gli stessi sistemi del Solo, con i campi dell'eroe scambiati a turno.
// Non salva mai (`started` resta falso) e non tocca il DOM
import { NET, DIFFICULTY_BY_ID, ZONES } from '../data/config.js';
import { Game } from '../game/Game.js';
import { loadZone, getZone } from '../game/ZoneSystem.js';
import { refreshHeroStats } from '../game/HeroStats.js';
import { createAutoState } from '../game/AutoPilot.js';
import { createBuffState } from '../game/BuffSystem.js';
import { createStorage, withStorage } from './memoryStorage.js';
import { HERO_FIELDS, pluck, createContext } from './HeroContext.js';
import { Party } from './PartyHooks.js';
import { stepCoop, assignIds } from './CoopStep.js';
import { applyCommand } from './CoopCommands.js';
import { ABANDONED } from '../game/DungeonSystem.js';
import { enterCoopDungeon, failCoopDungeon } from './CoopDungeon.js';
import { rescaleParty } from './Scaling.js';
import { sanitizePortals } from '../game/Portals.js';
import { carryAutoCast } from '../game/LoadoutRules.js';
import { BUILD_FIELDS, DUNGEON_LOCKED_FIELDS } from './buildFields.js';

export class CoopGame extends Game {
  constructor({ sound, seed, difficulty = 'normal', zone = 'lightshire' }) {
    withStorage(createStorage(), () => super({ sound }));
    this.active = createContext(null, pluck(this));
    for (const key of HERO_FIELDS) {
      Object.defineProperty(this, key, {
        configurable: true,
        enumerable: true,
        get: () => this.active[key],
        set: (value) => { this.active[key] = value; },
      });
    }
    this.party = new Party(this);
    this.started = false;
    this.inMenu = false;
    this.paused = false;
    this.pings = [];
    this.pingSeq = 0;
    this.scaledSize = 1;
    this.worldSeed = seed ?? this.worldSeed;
    this.difficulty = Object.hasOwn(DIFFICULTY_BY_ID, difficulty) ? difficulty : 'normal';
    this.currentZone = ZONES[zone] ? zone : 'lightshire';
    loadZone(this);
    assignIds(this);
  }

  get heroes() { return [...this.party.members.values()].map((m) => m.hero); }

  get localHeroId() { return null; }

  addHero(id, fields) {
    const ctx = createContext(id, { ...pluck(this.party.current() || this.active), ...fields }, { idleSince: this.time });
    ctx.drops = [];
    ctx.auto = createAutoState();
    ctx.keys = {};
    this.party.add(ctx);
    const village = getZone(this).village;
    const at = this.dungeon ? { x: this.party.members.get(this.party.leaderId).hero.x, y: this.party.members.get(this.party.leaderId).hero.y } : village;
    this.party.runAs(id, () => {
      createBuffState(this);
      refreshHeroStats(this);
      Object.assign(this.hero, { x: at.x + (this.party.size - 1) * 34, y: at.y, hp: this.hero.stats.maxHp, mana: this.hero.stats.maxMana, dead: false });
    });
    // Anche chi c'era già ricalcola il Level Sync (chi giocava da solo non lo aveva)
    for (const m of this.party.members.values()) m.syncKey = null;
    this.scaledSize = this.party.size;
    return ctx;
  }

  // Uscita definitiva: spariscono i suoi colpi e la sua minaccia, poi si ritara tutto
  removeHero(id) {
    const { party } = this;
    if (!party.members.has(id)) return;
    party.lag.drop(id);
    this.projectiles = this.projectiles.filter((p) => p.owner !== id);
    this.areas = this.areas.filter((a) => a.owner !== id);
    for (const m of this.mobs) {
      if (m.threat) delete m.threat[id];
      if (m.fixate?.id === id) m.fixate = null;
      if (m.targetId === id) m.targetId = null;
    }
    party.members.delete(id);
    this.commands = this.commands.filter((c) => c.heroId !== id);
    if (party.leaderId === id) party.leaderId = party.members.keys().next().value ?? null;
    for (const m of party.members.values()) {
      if (m.reviving === id) m.reviving = null;
      m.syncKey = null;
    }
    rescaleParty(this, party.size);
  }

  // `UPDATE_HERO`: cambia la build, non lo stato in campo (posizione, ricariche, buff, ordini, Manichino).
  // Quote di HP e Mana restano; il Level Sync si ricalcola al passo dopo
  updateHero(id, fields) {
    const ctx = this.party.members.get(id);
    if (!ctx || fields.hero.classId !== ctx.hero.classId) return false;
    const h = ctx.hero;
    const hp = h.hp / h.stats.maxHp;
    const mana = h.mana / (h.stats.maxMana || 1);
    const nextUid = Math.max(ctx.nextUid, fields.nextUid);
    const skillCd = { ...fields.skillCd, ...ctx.skillCd };
    // Barra cambiata: l'Auto-Cast del server segue le skill, come sul client
    if (!this.dungeon) ctx.skillAutoCast = carryAutoCast(ctx.equippedSkills, fields.equippedSkills, ctx.skillAutoCast);
    for (const key of BUILD_FIELDS) {
      if (!this.dungeon || !DUNGEON_LOCKED_FIELDS.includes(key)) ctx[key] = fields[key];
    }
    Object.assign(ctx, {
      nextUid, skillCd, gold: fields.gold, fragments: fields.fragments,
      // Unione: un salvataggio in ritardo non cancella un Portale appena scoperto qui
      discoveredPortals: sanitizePortals(ctx.discoveredPortals, fields.discoveredPortals),
      // Un salvataggio un po' vecchio non spegne il Falò acceso qui
      warmth: Math.max(ctx.warmth || 0, fields.warmth || 0),
      // La Sopravvivenza resta quella del server: il salvataggio del client può essere vecchio
      sent: { ...ctx.sent, gold: fields.gold, fragments: fields.fragments }, syncKey: null,
    });
    Object.assign(h, { level: fields.hero.level, xp: fields.hero.xp });
    this.party.runAs(id, () => {
      const before = h.hp;
      refreshHeroStats(this);
      h.hp = h.dead || ctx.down ? before : h.stats.maxHp * hp;
      h.mana = h.stats.maxMana * mana;
    });
    return true;
  }

  command(id, type, payload) {
    return applyCommand(this, id, type, payload);
  }

  startDungeon(expeditionId) {
    return enterCoopDungeon(this, expeditionId);
  }

  abandon() {
    if (this.dungeon) failCoopDungeon(this, ABANDONED);
  }

  update(dt) {
    stepCoop(this, dt);
    if (this.pings.length) this.pings = this.pings.filter((p) => this.time - p.time < NET.ping.life);
  }

  emitHud() {}
}
