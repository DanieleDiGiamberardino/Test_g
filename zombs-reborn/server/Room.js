// Una stanza: chi c'è, chi comanda, pronti e countdown, poi la partita
import { NET, ROOM_SIZE } from '../src/data/config.js';
import { InputBuffer } from './InputBuffer.js';
import { RoomSim } from './RoomSim.js';
import { defaultSettings, applySettings, settingsValid, unlockedFor } from './settings.js';
import { newToken } from './roomCodes.js';
import { importHero } from '../src/coop/HeroImport.js';
import { collectRewards } from '../src/coop/CoopRewards.js';
import { sanitizeAccount } from '../src/game/AccountStore.js';
import { resolveAppearance, encodeLook } from '../src/game/Appearance.js';
import { ERRORS } from '../src/net/protocol.js';
import { createRecorder } from './soundRecorder.js';
import { TeamStash } from './teamStash.js';

// L'aspetto già risolto (Trasmog, fasce, aure): viaggia con la card, non a ogni snapshot
const lookOfHero = (fields) => encodeLook(resolveAppearance({
  classId: fields.hero.classId, equipped: fields.equipped, enhance: fields.enhance, transmog: fields.transmog,
}));

// Un `UPDATE_HERO` ricarica un salvataggio intero: al massimo uno ogni quarto di secondo, vince l'ultimo
const UPDATE_EVERY = NET.tickRate / 4;

const cardOf = (fields) => ({
  name: fields.heroName, classId: fields.hero.classId, level: fields.hero.level, look: lookOfHero(fields), cp: fields.hero.stats.cp,
});

export class Room {
  constructor(code, { seed } = {}) {
    this.code = code;
    this.seed = seed;
    this.members = new Map();
    this.leader = null;
    this.settings = defaultSettings();
    this.sim = null;
    this.countdown = 0;
    this.ticks = 0;
    this.emptyAt = null;
    this.nextId = 0;
    this.stash = new TeamStash(this);
  }

  get state() {
    if (this.sim) return 'running';
    return this.countdown > 0 ? 'countdown' : 'lobby';
  }

  get time() { return this.ticks / NET.tickRate; }

  add(link, fields, profile) {
    const id = `h${++this.nextId}`;
    const member = {
      id, token: newToken(), link, fields, profile, connected: true, lostAt: 0, ready: false, lag: null,
      input: new InputBuffer(), sent: null, pending: [], rseq: 0,
      card: cardOf(fields), update: null, updatedAt: -Infinity,
    };
    this.members.set(id, member);
    this.leader ||= id;
    this.emptyAt = null;
    this.countdown = 0;
    return member;
  }

  view() {
    const leader = this.members.get(this.leader);
    return {
      code: this.code, state: this.state, leader: this.leader, countdown: Math.ceil(this.countdown),
      expedition: Boolean(this.sim?.game.dungeon),
      settings: this.settings, size: ROOM_SIZE,
      unlocked: leader ? unlockedFor(leader.profile) : { expeditions: [], difficulties: [], zones: [] },
      players: [...this.members.values()].map((m) => ({ id: m.id, ...m.card, bag: m.profile.bag, ready: m.ready, connected: m.connected })),
    };
  }

  send(message) {
    for (const m of this.members.values()) if (m.connected) m.link.send(message);
  }

  publish() {
    this.send({ t: 'ROOM', room: this.view() });
  }

  welcome(member) {
    member.link.send({ t: 'WELCOME', you: member.id, token: member.token, room: this.view() });
    for (const p of member.pending) member.link.send({ t: 'REWARD', ...p });
    this.publish();
    this.stash.publish();
  }

  reward(member, data) {
    const entry = { rseq: ++member.rseq, data };
    member.pending.push(entry);
    if (member.connected) member.link.send({ t: 'REWARD', ...entry });
  }

  setLeader(id) {
    this.leader = id;
    if (this.sim) this.sim.game.party.leaderId = id;
    else if (!settingsValid(this.settings, this.members.get(id).profile)) this.settings = defaultSettings();
  }

  migrate() {
    if (this.members.get(this.leader)?.connected) return;
    const next = [...this.members.values()].find((m) => m.connected);
    if (next) this.setLeader(next.id);
  }

  lose(member) {
    member.connected = false;
    member.lostAt = this.time;
    member.ready = false;
    this.countdown = 0;
    const ctx = this.sim?.game.party.members.get(member.id);
    if (ctx) Object.assign(ctx, { connected: false, keys: {}, reviving: null });
    this.migrate();
    this.publish();
    this.stash.publish();
  }

  restore(member, link) {
    Object.assign(member, { link, connected: true, sent: null });
    member.input.reset();
    const ctx = this.sim?.game.party.members.get(member.id);
    if (ctx) ctx.connected = true;
    this.migrate();
    this.welcome(member);
  }

  // Uscita definitiva: la squadra si ritara sui rimasti
  remove(id) {
    if (!this.members.delete(id)) return;
    this.countdown = 0;
    this.sim?.game.removeHero(id);
    if (this.leader === id) {
      this.leader = null;
      const next = [...this.members.values()].find((m) => m.connected) || this.members.values().next().value;
      if (next) this.setLeader(next.id);
    }
    if (!this.members.size) this.emptyAt = this.time;
    this.publish();
    this.stash.drop(id);
  }

  canStart() {
    const list = [...this.members.values()];
    return list.length >= 2 && list.every((m) => m.ready && m.connected) && settingsValid(this.settings, this.members.get(this.leader).profile);
  }

  checkReady() {
    const go = !this.sim && this.canStart();
    if (go && this.countdown <= 0) this.countdown = NET.countdown;
    else if (!go) this.countdown = 0;
    this.publish();
  }

  applyUpdate(member) {
    const message = member.update;
    member.update = null;
    member.updatedAt = this.ticks;
    let fields = null;
    try {
      fields = importHero(message, createRecorder());
    } catch { /* salvataggio rifiutato */ }
    if (!fields || fields.hero.classId !== member.card.classId) {
      member.link.send({ t: 'ERROR', code: 'bad_hero', message: ERRORS.bad_hero });
      return;
    }
    const { classId, level } = fields.hero;
    member.profile = {
      classId, level, bestiary: fields.bestiary, dungeonClears: fields.dungeonClears, discoveredPortals: fields.discoveredPortals, account: sanitizeAccount(message.camp),
      bag: message.save.inventory?.length || 0,
    };
    const ctx = this.sim?.game.party.members.get(member.id);
    if (ctx) {
      // Ciò che è già stato guadagnato parte prima di riallineare i totali
      const rewards = collectRewards(ctx);
      if (rewards) this.reward(member, rewards);
      this.sim.game.updateHero(member.id, fields);
      // Dal contesto: in Spedizione ciò che è bloccato resta quello con cui si è entrati
      member.card = { ...cardOf({ ...fields, transmog: ctx.transmog }), cp: ctx.hero.stats.cp };
    } else {
      member.fields = fields;
      member.card = cardOf(fields);
      if (member.id === this.leader && !settingsValid(this.settings, member.profile)) this.settings = defaultSettings();
    }
    member.link.send({ t: 'HERO_UPDATED', cp: member.card.cp });
    this.publish();
  }

  // Il Leader chiude la partita: spedizione abbandonata, premi consegnati, Baule di Squadra conservato
  toLobby() {
    const { game } = this.sim;
    game.abandon();
    for (const member of this.members.values()) {
      const ctx = game.party.members.get(member.id);
      const rewards = ctx && collectRewards(ctx);
      if (rewards) this.reward(member, rewards);
      Object.assign(member, { ready: false, sent: null });
      member.input.reset();
    }
    this.sim = null;
    this.countdown = 0;
    if (!settingsValid(this.settings, this.members.get(this.leader).profile)) this.settings = defaultSettings();
    this.publish();
  }

  // Messaggi di un giocatore già dentro
  handle(member, message) {
    const leader = member.id === this.leader;
    const lobby = !this.sim;
    if (message.t === 'CMD') {
      if (this.sim) member.input.push(message, this.sim.game.tick);
    } else if (message.t === 'UPDATE_HERO') {
      member.update = message;
    } else if (message.t === 'NET') {
      const clamp = (v, max) => (Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0);
      member.lag = { rtt: clamp(message.rtt, 400), jitter: clamp(message.jitter, 100) };
      const ctx = this.sim?.game.party.members.get(member.id);
      if (ctx) ctx.lag = member.lag;
    } else if (message.t === 'ACK') {
      const done = member.pending.filter((p) => p.rseq <= message.rseq);
      member.pending = member.pending.filter((p) => p.rseq > message.rseq);
      for (const { rseq, data } of done) {
        if (data.transfer) this.stash.acked(member, data.transfer.eid, rseq === message.rseq && message.refused === true);
      }
    } else if (['STASH_PUT', 'STASH_TAKE', 'SEND_ITEM'].includes(message.t)) {
      this.stash.handle(member, message);
    } else if (message.t === 'READY' && lobby) {
      member.ready = message.ready === true;
      this.checkReady();
    } else if (message.t === 'SETUP' && lobby && leader) {
      this.settings = applySettings(this.settings, message, member.profile);
      // Cambiare attività chiede di nuovo il pronto
      for (const m of this.members.values()) if (m.id !== this.leader) m.ready = false;
      this.checkReady();
    } else if (message.t === 'ENTER' && this.sim && leader) {
      if (!this.sim.game.startDungeon(String(message.id))) member.link.send({ t: 'ERROR', code: 'locked' });
    } else if (message.t === 'ABANDON' && this.sim && leader) {
      this.sim.game.abandon();
    } else if (message.t === 'LOBBY' && this.sim && leader) {
      this.toLobby();
    }
  }

  step() {
    this.ticks += 1;
    for (const m of [...this.members.values()]) {
      if (!m.connected && this.time - m.lostAt >= NET.grace) this.remove(m.id);
      else if (m.update && this.ticks - m.updatedAt >= UPDATE_EVERY) this.applyUpdate(m);
    }
    if (this.sim) this.sim.step();
    else if (this.countdown > 0) {
      const before = Math.ceil(this.countdown);
      this.countdown -= 1 / NET.tickRate;
      if (this.countdown <= 1e-9) {
        this.countdown = 0;
        this.sim = new RoomSim(this, { seed: this.seed });
        this.publish();
      } else if (Math.ceil(this.countdown) !== before) this.publish();
    }
  }

  get expired() {
    return !this.members.size && (Boolean(this.sim) || this.time - this.emptyAt >= NET.emptyRoom);
  }
}
